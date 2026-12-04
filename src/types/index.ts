/**
 * Core type definitions for Quantum RAG Assistant
 */

// ============================================================================
// Document Types
// ============================================================================

export interface DocumentMetadata {
  id: string;
  name: string;
  originalName: string;
  type: DocumentType;
  size: number;
  mimeType: string;
  chunkCount: number;
  uploadedAt: Date;
  processedAt?: Date;
  status: DocumentStatus;
  userId?: string; // For future multi-user support
}

export type DocumentType = 'pdf' | 'docx' | 'txt';

export type DocumentStatus = 
  | 'uploading' 
  | 'uploaded' 
  | 'processing' 
  | 'processed' 
  | 'failed' 
  | 'deleted';

export interface DocumentChunk {
  id: string;
  documentId: string;
  content: string;
  metadata: ChunkMetadata;
  embedding?: number[];
}

export interface ChunkMetadata {
  chunkIndex: number;
  startChar: number;
  endChar: number;
  pageNumber?: number;
  sectionTitle?: string;
}

// ============================================================================
// Chat Types
// ============================================================================

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  sources?: SourceCitation[];
  metadata?: MessageMetadata;
}

export interface SourceCitation {
  documentId: string;
  documentName: string;
  chunkId: string;
  content: string;
  relevanceScore: number;
  metadata: ChunkMetadata;
}

export interface MessageMetadata {
  model?: string;
  tokensUsed?: number;
  processingTime?: number;
  temperature?: number;
}

export interface ChatSession {
  id: string;
  userId?: string; // For future multi-user support
  title: string;
  messages: ChatMessage[];
  documentIds: string[];
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================================
// API Types
// ============================================================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: ApiError;
  timestamp: string;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface UploadResponse {
  document: DocumentMetadata;
  chunksCreated: number;
}

export interface ChatRequest {
  message: string;
  documentIds: string[];
  sessionId?: string;
  temperature?: number;
  topK?: number;
  model?: string;
}

export interface ChatResponse {
  message: ChatMessage;
  sessionId: string;
}

export interface DocumentListResponse {
  documents: DocumentMetadata[];
  total: number;
  page: number;
  pageSize: number;
}

// ============================================================================
// Embedding Types
// ============================================================================

export interface EmbeddingProvider {
  name: string;
  embed(texts: string[]): Promise<number[][]>;
  embedQuery(text: string): Promise<number[]>;
  getDimensions(): number;
}

export interface EmbeddingConfig {
  provider: 'openai' | 'openrouter' | 'custom';
  model: string;
  apiKey: string;
  baseUrl?: string;
  dimensions?: number;
}

// ============================================================================
// Vector Store Types
// ============================================================================

export interface VectorStore {
  name: string;
  initialize(): Promise<void>;
  addDocuments(documents: DocumentChunk[]): Promise<void>;
  similaritySearch(
    query: number[],
    topK: number,
    filter?: Record<string, unknown>
  ): Promise<SearchResult[]>;
  deleteDocument(documentId: string): Promise<void>;
  deleteAll(): Promise<void>;
  getStats(): Promise<VectorStoreStats>;
}

export interface SearchResult {
  chunk: DocumentChunk;
  score: number;
}

export interface VectorStoreStats {
  totalVectors: number;
  dimensions: number;
  indexName?: string;
}

export interface VectorStoreConfig {
  provider: 'memory' | 'pinecone' | 'chroma';
  // Pinecone
  pineconeApiKey?: string;
  pineconeIndex?: string;
  pineconeEnvironment?: string;
  // Chroma
  chromaUrl?: string;
  chromaCollection?: string;
}

// ============================================================================
// Parser Types
// ============================================================================

export interface DocumentParser {
  parse(buffer: Buffer, mimeType: string): Promise<ParsedDocument>;
  supportedTypes: string[];
}

export interface ParsedDocument {
  text: string;
  metadata: ParsedMetadata;
  pages?: ParsedPage[];
}

export interface ParsedMetadata {
  pageCount?: number;
  wordCount?: number;
  characterCount: number;
  author?: string;
  title?: string;
  subject?: string;
  creator?: string;
  producer?: string;
  creationDate?: Date;
  modificationDate?: Date;
}

export interface ParsedPage {
  pageNumber: number;
  text: string;
}

// ============================================================================
// Chunking Types
// ============================================================================

export interface ChunkingStrategy {
  name: string;
  chunk(text: string, metadata: ChunkingMetadata): DocumentChunk[];
}

export interface ChunkingMetadata {
  documentId: string;
  documentName: string;
  chunkSize: number;
  chunkOverlap: number;
}

// ============================================================================
// RAG Pipeline Types
// ============================================================================

export interface RagConfig {
  embeddingProvider: EmbeddingConfig;
  vectorStore: VectorStoreConfig;
  chunking: {
    strategy: 'recursive' | 'semantic' | 'fixed';
    chunkSize: number;
    chunkOverlap: number;
  };
  retrieval: {
    topK: number;
    scoreThreshold?: number;
  };
  generation: {
    model: string;
    temperature: number;
    maxTokens?: number;
    systemPrompt: string;
  };
}

export interface RagPipeline {
  processDocument(document: ParsedDocument, metadata: DocumentMetadata): Promise<DocumentChunk[]>;
  query(request: ChatRequest): Promise<ChatResponse>;
  deleteDocument(documentId: string): Promise<void>;
}

// ============================================================================
// Utility Types
// ============================================================================

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;