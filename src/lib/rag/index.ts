/**
 * RAG Pipeline - Orchestrates the complete Retrieval-Augmented Generation flow
 */

import { v4 as uuidv4 } from 'uuid';
import {
  DocumentChunk,
  DocumentMetadata,
  ParsedDocument,
  ChatMessage,
  ChatRequest,
  ChatResponse,
  RagConfig,
  RagPipeline,
  SourceCitation,
  VectorStoreConfig,
  EmbeddingConfig,
} from '@/types';
import { embeddingProviderFactory } from '@/lib/embeddings';
import { vectorStoreFactory } from '@/lib/vectorstore';
import { chunkDocument } from '@/lib/chunking';
import { parserFactory } from '@/lib/parsers';
import { cosineSimilarity } from '@/lib/utils';

// ============================================================================
// System Prompts
// ============================================================================

const DEFAULT_SYSTEM_PROMPT = `You are a helpful AI assistant that answers questions based ONLY on the provided document context.

Rules:
1. Only use information from the provided document chunks to answer
2. If the answer is not in the context, say "I cannot find this information in the uploaded documents"
3. Cite your sources using the provided document references
4. Be concise but thorough
5. If asked about something not in the documents, politely decline to answer`;

const CITATION_PROMPT = `When citing sources, use the format: [Document Name, Chunk X]
Only cite sources that are directly relevant to your answer.`;

// ============================================================================
// RAG Pipeline Implementation
// ============================================================================

export class QuantumRagPipeline implements RagPipeline {
  private config: RagConfig;
  private vectorStore: ReturnType<typeof vectorStoreFactory.getStore>;
  private embeddingProvider: ReturnType<typeof embeddingProviderFactory.getProvider>;
  private initialized = false;

  constructor(config: Partial<RagConfig> = {}) {
    this.config = this.mergeConfig(config);
  }

  private mergeConfig(config: Partial<RagConfig>): RagConfig {
    // Default embedding config from environment
    const embeddingProvider = process.env.OPENAI_API_KEY ? 'openai' : 
                             process.env.OPENROUTER_API_KEY ? 'openrouter' : 'mock';
    
    const embeddingModel = process.env.OPENAI_API_KEY ? 'text-embedding-3-small' :
                          process.env.OPENROUTER_API_KEY ? 'openai/text-embedding-3-small' : 'mock';

    return {
      embeddingProvider: {
        provider: embeddingProvider as 'openai' | 'openrouter' | 'custom',
        model: embeddingModel,
        apiKey: process.env.OPENAI_API_KEY || process.env.OPENROUTER_API_KEY || '',
        ...config.embeddingProvider,
      },
      vectorStore: {
        provider: (process.env.PINECONE_API_KEY ? 'pinecone' : 
                  process.env.CHROMA_URL ? 'chroma' : 'memory') as 'memory' | 'pinecone' | 'chroma',
        pineconeApiKey: process.env.PINECONE_API_KEY,
        pineconeIndex: process.env.PINECONE_INDEX,
        pineconeEnvironment: process.env.PINECONE_ENVIRONMENT,
        chromaUrl: process.env.CHROMA_URL,
        ...config.vectorStore,
      },
      chunking: {
        strategy: 'recursive',
        chunkSize: parseInt(process.env.RAG_CHUNK_SIZE || '1000'),
        chunkOverlap: parseInt(process.env.RAG_CHUNK_OVERLAP || '200'),
        ...config.chunking,
      },
      retrieval: {
        topK: parseInt(process.env.RAG_TOP_K || '4'),
        scoreThreshold: 0.5,
        ...config.retrieval,
      },
      generation: {
        model: process.env.RAG_MODEL || 'gpt-4o-mini',
        temperature: parseFloat(process.env.RAG_TEMPERATURE || '0.7'),
        maxTokens: 2000,
        systemPrompt: DEFAULT_SYSTEM_PROMPT,
        ...config.generation,
      },
    };
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;

    // Initialize embedding provider
    this.embeddingProvider = embeddingProviderFactory.createFromConfig(this.config.embeddingProvider);
    
    // Initialize vector store
    this.vectorStore = vectorStoreFactory.createFromConfig(this.config.vectorStore);
    
    // Set dimensions on in-memory store
    if (this.config.vectorStore.provider === 'memory') {
      const memoryStore = this.vectorStore as any;
      if (memoryStore.setDimensions) {
        memoryStore.setDimensions(this.embeddingProvider.getDimensions());
      }
    }

    await this.vectorStore.initialize();
    this.initialized = true;
  }

  async processDocument(
    parsedDoc: ParsedDocument, 
    metadata: DocumentMetadata
  ): Promise<DocumentChunk[]> {
    await this.initialize();

    // Chunk the document
    const chunks = chunkDocument(
      parsedDoc,
      metadata.id,
      metadata.name,
      this.config.chunking.strategy,
      this.config.chunking.chunkSize,
      this.config.chunking.chunkOverlap
    );

    // Generate embeddings for all chunks
    const texts = chunks.map(c => c.content);
    const embeddings = await this.embeddingProvider.embed(texts);

    // Attach embeddings to chunks
    const chunksWithEmbeddings = chunks.map((chunk, index) => ({
      ...chunk,
      embedding: embeddings[index],
    }));

    // Store in vector database
    await this.vectorStore.addDocuments(chunksWithEmbeddings);

    return chunksWithEmbeddings;
  }

  async query(request: ChatRequest): Promise<ChatResponse> {
    await this.initialize();

    const { message, documentIds, temperature, topK, model } = request;

    // Generate query embedding
    const queryEmbedding = await this.embeddingProvider.embedQuery(message);

    // Retrieve relevant chunks
    const searchResults = await this.vectorStore.similaritySearch(
      queryEmbedding,
      topK || this.config.retrieval.topK,
      { documentIds }
    );

    // Filter by score threshold
    const filteredResults = searchResults.filter(
      r => r.score >= (this.config.retrieval.scoreThreshold || 0.5)
    );

    // Prepare context for LLM
    const context = filteredResults
      .map((result, index) => 
        `[Source ${index + 1}: ${result.chunk.metadata.documentName || 'Unknown'}, Chunk ${result.chunk.metadata.chunkIndex}]\n${result.chunk.content}`
      )
      .join('\n\n---\n\n');

    // Build messages for LLM
    const systemPrompt = this.config.generation.systemPrompt + '\n\n' + CITATION_PROMPT;
    
    const messages = [
      { role: 'system' as const, content: systemPrompt },
      { role: 'user' as const, content: `Context:\n${context}\n\nQuestion: ${message}` },
    ];

    // Call LLM (using OpenAI-compatible API)
    const llmResponse = await this.callLLM(messages, temperature || this.config.generation.temperature, model || this.config.generation.model);

    // Create source citations
    const sources: SourceCitation[] = filteredResults.map(result => ({
      documentId: result.chunk.documentId,
      documentName: result.chunk.metadata.documentName || 'Unknown',
      chunkId: result.chunk.id,
      content: result.chunk.content.slice(0, 500) + (result.chunk.content.length > 500 ? '...' : ''),
      relevanceScore: result.score,
      metadata: result.chunk.metadata,
    }));

    const responseMessage: ChatMessage = {
      id: uuidv4(),
      role: 'assistant',
      content: llmResponse.content,
      timestamp: new Date(),
      sources,
      metadata: {
        model: llmResponse.model,
        tokensUsed: llmResponse.tokensUsed,
        processingTime: llmResponse.processingTime,
        temperature: temperature || this.config.generation.temperature,
      },
    };

    return {
      message: responseMessage,
      sessionId: request.sessionId || uuidv4(),
    };
  }

  async deleteDocument(documentId: string): Promise<void> {
    await this.initialize();
    await this.vectorStore.deleteDocument(documentId);
  }

  private async callLLM(
    messages: { role: 'system' | 'user' | 'assistant'; content: string }[],
    temperature: number,
    model: string
  ): Promise<{ content: string; model: string; tokensUsed?: number; processingTime?: number }> {
    const startTime = Date.now();
    
    // Determine API endpoint based on model/provider
    const isOpenRouter = model.includes('/') || process.env.OPENROUTER_API_KEY;
    const apiKey = isOpenRouter ? process.env.OPENROUTER_API_KEY : process.env.OPENAI_API_KEY;
    const baseUrl = isOpenRouter ? 'https://openrouter.ai/api/v1' : 'https://api.openai.com/v1';
    const actualModel = isOpenRouter ? model : model;

    if (!apiKey) {
      // Mock response for development without API keys
      return this.mockLLMResponse(messages[1].content);
    }

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        ...(isOpenRouter ? {
          'HTTP-Referer': 'https://quantum-rag-assistant.vercel.app',
          'X-Title': 'Quantum RAG Assistant',
        } : {}),
      },
      body: JSON.stringify({
        model: actualModel,
        messages,
        temperature,
        max_tokens: this.config.generation.maxTokens,
        stream: false,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(`LLM API error: ${response.status} - ${error.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    const processingTime = Date.now() - startTime;

    return {
      content: data.choices[0].message.content,
      model: data.model,
      tokensUsed: data.usage?.total_tokens,
      processingTime,
    };
  }

  private async mockLLMResponse(userMessage: string): Promise<{ content: string; model: string; tokensUsed?: number; processingTime?: number }> {
    // Simple mock response for development
    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (userMessage.includes('Context:')) {
      return {
        content: 'This is a mock response. In production, this would be generated by an LLM based on the provided document context.',
        model: 'mock-model',
        tokensUsed: 50,
        processingTime: 500,
      };
    }
    
    return {
      content: 'I cannot find this information in the uploaded documents.',
      model: 'mock-model',
      tokensUsed: 20,
      processingTime: 100,
    };
  }
}

// ============================================================================
// Pipeline Factory
// ============================================================================

let pipelineInstance: QuantumRagPipeline | null = null;

export function getRagPipeline(config?: Partial<RagConfig>): QuantumRagPipeline {
  if (!pipelineInstance) {
    pipelineInstance = new QuantumRagPipeline(config);
  }
  return pipelineInstance;
}

export function resetRagPipeline(): void {
  pipelineInstance = null;
}