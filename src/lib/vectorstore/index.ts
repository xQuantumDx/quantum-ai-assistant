/**
 * Vector store implementations: In-Memory, Pinecone, Chroma
 */

import { v4 as uuidv4 } from 'uuid';
import { 
  VectorStore, 
  VectorStoreConfig, 
  DocumentChunk, 
  SearchResult, 
  VectorStoreStats 
} from '@/types';
import { cosineSimilarity } from '@/lib/utils';

// ============================================================================
// In-Memory Vector Store (Default for Development)
// ============================================================================

export class InMemoryVectorStore implements VectorStore {
  name = 'memory';
  private chunks: Map<string, DocumentChunk> = new Map();
  private documentIndex: Map<string, Set<string>> = new Map(); // documentId -> chunkIds
  private dimensions: number = 1536;
  private initialized = false;

  async initialize(): Promise<void> {
    this.chunks.clear();
    this.documentIndex.clear();
    this.initialized = true;
  }

  async addDocuments(documents: DocumentChunk[]): Promise<void> {
    if (!this.initialized) await this.initialize();
    
    for (const chunk of documents) {
      this.chunks.set(chunk.id, chunk);
      
      if (!this.documentIndex.has(chunk.documentId)) {
        this.documentIndex.set(chunk.documentId, new Set());
      }
      this.documentIndex.get(chunk.documentId)!.add(chunk.id);
    }
  }

  async similaritySearch(
    query: number[],
    topK: number,
    filter?: Record<string, unknown>
  ): Promise<SearchResult[]> {
    if (!this.initialized) await this.initialize();
    
    const results: SearchResult[] = [];
    const documentFilter = filter?.documentIds as string[] | undefined;

    for (const chunk of this.chunks.values()) {
      // Apply document filter if provided
      if (documentFilter && !documentFilter.includes(chunk.documentId)) {
        continue;
      }

      if (chunk.embedding) {
        const score = cosineSimilarity(query, chunk.embedding);
        results.push({ chunk, score });
      }
    }

    // Sort by score descending and return top K
    return results
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }

  async deleteDocument(documentId: string): Promise<void> {
    const chunkIds = this.documentIndex.get(documentId);
    if (chunkIds) {
      for (const chunkId of chunkIds) {
        this.chunks.delete(chunkId);
      }
      this.documentIndex.delete(documentId);
    }
  }

  async deleteAll(): Promise<void> {
    this.chunks.clear();
    this.documentIndex.clear();
  }

  async getStats(): Promise<VectorStoreStats> {
    return {
      totalVectors: this.chunks.size,
      dimensions: this.dimensions,
    };
  }

  // Helper methods for direct access
  getChunk(chunkId: string): DocumentChunk | undefined {
    return this.chunks.get(chunkId);
  }

  getDocumentChunks(documentId: string): DocumentChunk[] {
    const chunkIds = this.documentIndex.get(documentId);
    if (!chunkIds) return [];
    return Array.from(chunkIds).map(id => this.chunks.get(id)!).filter(Boolean);
  }

  setDimensions(dimensions: number): void {
    this.dimensions = dimensions;
  }
}

// ============================================================================
// Pinecone Vector Store
// ============================================================================

export class PineconeVectorStore implements VectorStore {
  name = 'pinecone';
  private client: PineconeClient | null = null;
  private index: PineconeIndex | null = null;
  private config: VectorStoreConfig;
  private initialized = false;

  constructor(config: VectorStoreConfig) {
    this.config = config;
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      // Dynamic import to avoid bundling issues
      const { Pinecone } = await import('@pinecone-database/pinecone');
      
      if (!this.config.pineconeApiKey) {
        throw new Error('Pinecone API key is required');
      }

      this.client = new Pinecone({
        apiKey: this.config.pineconeApiKey,
        environment: this.config.pineconeEnvironment || 'us-east-1',
      });

      const indexName = this.config.pineconeIndex || 'quantum-rag';
      this.index = this.client.index(indexName);

      // Verify index exists
      const indexList = await this.client.listIndexes();
      const exists = indexList.indexes?.some((idx: { name: string }) => idx.name === indexName);
      
      if (!exists) {
        throw new Error(`Pinecone index "${indexName}" does not exist. Please create it first.`);
      }

      this.initialized = true;
    } catch (error) {
      throw new Error(`Failed to initialize Pinecone: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async addDocuments(documents: DocumentChunk[]): Promise<void> {
    if (!this.initialized || !this.index) await this.initialize();
    
    const vectors = documents.map(chunk => ({
      id: chunk.id,
      values: chunk.embedding || [],
      metadata: {
        documentId: chunk.documentId,
        content: chunk.content,
        chunkIndex: chunk.metadata.chunkIndex,
        ...chunk.metadata,
      },
    }));

    // Batch upsert (Pinecone recommends batches of 100)
    const batchSize = 100;
    for (let i = 0; i < vectors.length; i += batchSize) {
      const batch = vectors.slice(i, i + batchSize);
      await this.index!.upsert(batch);
    }
  }

  async similaritySearch(
    query: number[],
    topK: number,
    filter?: Record<string, unknown>
  ): Promise<SearchResult[]> {
    if (!this.initialized || !this.index) await this.initialize();

    const pineconeFilter = filter?.documentIds 
      ? { documentId: { $in: filter.documentIds as string[] } }
      : undefined;

    const results = await this.index!.query({
      vector: query,
      topK,
      filter: pineconeFilter,
      includeMetadata: true,
      includeValues: false,
    });

    return (results.matches || []).map(match => ({
      chunk: {
        id: match.id,
        documentId: match.metadata?.documentId as string,
        content: match.metadata?.content as string,
        metadata: {
          chunkIndex: match.metadata?.chunkIndex as number,
          startChar: match.metadata?.startChar as number,
          endChar: match.metadata?.endChar as number,
        },
      },
      score: match.score || 0,
    }));
  }

  async deleteDocument(documentId: string): Promise<void> {
    if (!this.initialized || !this.index) await this.initialize();
    
    await this.index!.deleteMany({
      filter: { documentId: { $eq: documentId } },
    });
  }

  async deleteAll(): Promise<void> {
    if (!this.initialized || !this.index) await this.initialize();
    
    await this.index!.deleteAll();
  }

  async getStats(): Promise<VectorStoreStats> {
    if (!this.initialized || !this.index) await this.initialize();
    
    const stats = await this.index!.describeIndexStats();
    return {
      totalVectors: stats.totalVectorCount || 0,
      dimensions: stats.dimension || 1536,
      indexName: this.config.pineconeIndex,
    };
  }
}

// Type declarations for Pinecone (avoid importing full package)
interface PineconeClient {
  index(name: string): PineconeIndex;
  listIndexes(): Promise<{ indexes?: { name: string }[] }>;
}

interface PineconeIndex {
  upsert(vectors: unknown[]): Promise<void>;
  query(options: {
    vector: number[];
    topK: number;
    filter?: Record<string, unknown>;
    includeMetadata: boolean;
    includeValues: boolean;
  }): Promise<{ matches: { id: string; score: number; metadata?: Record<string, unknown> }[] }>;
  deleteMany(options: { filter: Record<string, unknown> }): Promise<void>;
  deleteAll(): Promise<void>;
  describeIndexStats(): Promise<{ totalVectorCount?: number; dimension?: number }>;
}

// ============================================================================
// Chroma Vector Store
// ============================================================================

export class ChromaVectorStore implements VectorStore {
  name = 'chroma';
  private client: ChromaClient | null = null;
  private collection: ChromaCollection | null = null;
  private config: VectorStoreConfig;
  private initialized = false;

  constructor(config: VectorStoreConfig) {
    this.config = config;
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      const { ChromaClient } = await import('chromadb');
      
      const url = this.config.chromaUrl || 'http://localhost:8000';
      this.client = new ChromaClient({ path: url });

      const collectionName = this.config.chromaCollection || 'quantum-rag';
      this.collection = await this.client.getOrCreateCollection({
        name: collectionName,
        metadata: { 'hnsw:space': 'cosine' },
      });

      this.initialized = true;
    } catch (error) {
      throw new Error(`Failed to initialize Chroma: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async addDocuments(documents: DocumentChunk[]): Promise<void> {
    if (!this.initialized || !this.collection) await this.initialize();

    const ids = documents.map(c => c.id);
    const embeddings = documents.map(c => c.embedding || []);
    const metadatas = documents.map(c => ({
      documentId: c.documentId,
      content: c.content,
      chunkIndex: c.metadata.chunkIndex,
      ...c.metadata,
    }));
    const documentsText = documents.map(c => c.content);

    await this.collection!.add({
      ids,
      embeddings,
      metadatas,
      documents: documentsText,
    });
  }

  async similaritySearch(
    query: number[],
    topK: number,
    filter?: Record<string, unknown>
  ): Promise<SearchResult[]> {
    if (!this.initialized || !this.collection) await this.initialize();

    const where = filter?.documentIds 
      ? { documentId: { $in: filter.documentIds as string[] } }
      : undefined;

    const results = await this.collection!.query({
      queryEmbeddings: [query],
      nResults: topK,
      where,
      include: ['metadatas', 'documents', 'distances'],
    });

    const matches = results.ids[0] || [];
    return matches.map((id: string, idx: number) => ({
      chunk: {
        id,
        documentId: results.metadatas?.[0]?.[idx]?.documentId as string,
        content: results.documents?.[0]?.[idx] as string,
        metadata: {
          chunkIndex: results.metadatas?.[0]?.[idx]?.chunkIndex as number,
          startChar: results.metadatas?.[0]?.[idx]?.startChar as number,
          endChar: results.metadatas?.[0]?.[idx]?.endChar as number,
        },
      },
      score: 1 - (results.distances?.[0]?.[idx] || 0), // Convert distance to similarity
    }));
  }

  async deleteDocument(documentId: string): Promise<void> {
    if (!this.initialized || !this.collection) await this.initialize();
    
    await this.collection!.delete({
      where: { documentId },
    });
  }

  async deleteAll(): Promise<void> {
    if (!this.initialized || !this.collection) await this.initialize();
    
    // Get all IDs and delete them
    const all = await this.collection!.get();
    if (all.ids.length > 0) {
      await this.collection!.delete({ ids: all.ids });
    }
  }

  async getStats(): Promise<VectorStoreStats> {
    if (!this.initialized || !this.collection) await this.initialize();
    
    const count = await this.collection!.count();
    return {
      totalVectors: count,
      dimensions: 1536, // Chroma doesn't expose this easily
    };
  }
}

// Type declarations for Chroma
interface ChromaClient {
  getOrCreateCollection(options: { name: string; metadata?: Record<string, string> }): Promise<ChromaCollection>;
}

interface ChromaCollection {
  add(options: {
    ids: string[];
    embeddings: number[][];
    metadatas: Record<string, unknown>[];
    documents: string[];
  }): Promise<void>;
  query(options: {
    queryEmbeddings: number[][];
    nResults: number;
    where?: Record<string, unknown>;
    include: string[];
  }): Promise<{
    ids: string[][];
    metadatas: Record<string, unknown>[][];
    documents: string[][];
    distances: number[][];
  }>;
  delete(options: { where?: Record<string, unknown>; ids?: string[] }): Promise<void>;
  get(): Promise<{ ids: string[] }>;
  count(): Promise<number>;
}

// ============================================================================
// Vector Store Factory
// ============================================================================

export class VectorStoreFactory {
  private stores: Map<string, VectorStore> = new Map();
  private defaultStore: VectorStore | null = null;

  registerStore(name: string, store: VectorStore, setAsDefault = false): void {
    this.stores.set(name, store);
    if (setAsDefault || this.defaultStore === null) {
      this.defaultStore = store;
    }
  }

  getStore(name?: string): VectorStore {
    if (name) {
      const store = this.stores.get(name);
      if (!store) {
        throw new Error(`Vector store not found: ${name}`);
      }
      return store;
    }
    
    if (!this.defaultStore) {
      throw new Error('No default vector store configured');
    }
    return this.defaultStore;
  }

  createFromConfig(config: VectorStoreConfig): VectorStore {
    switch (config.provider) {
      case 'memory':
        return new InMemoryVectorStore();
      case 'pinecone':
        return new PineconeVectorStore(config);
      case 'chroma':
        return new ChromaVectorStore(config);
      default:
        throw new Error(`Unknown vector store provider: ${config.provider}`);
    }
  }

  getAvailableStores(): string[] {
    return Array.from(this.stores.keys());
  }
}

export const vectorStoreFactory = new VectorStoreFactory();

// Initialize with in-memory store as default
vectorStoreFactory.registerStore('memory', new InMemoryVectorStore(), true);