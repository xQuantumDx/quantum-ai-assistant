/**
 * Embedding providers for OpenAI and OpenRouter
 */

import { EmbeddingProvider, EmbeddingConfig } from '@/types';

// ============================================================================
// OpenAI Embeddings
// ============================================================================

export class OpenAIEmbeddingProvider implements EmbeddingProvider {
  name = 'openai';
  private apiKey: string;
  private model: string;
  private baseUrl: string;
  private dimensions: number;

  constructor(config: EmbeddingConfig) {
    this.apiKey = config.apiKey;
    this.model = config.model || 'text-embedding-3-small';
    this.baseUrl = config.baseUrl || 'https://api.openai.com/v1';
    this.dimensions = config.dimensions || this.getDefaultDimensions(this.model);
  }

  private getDefaultDimensions(model: string): number {
    const dimensions: Record<string, number> = {
      'text-embedding-3-small': 1536,
      'text-embedding-3-large': 3072,
      'text-embedding-ada-002': 1536,
    };
    return dimensions[model] || 1536;
  }

  getDimensions(): number {
    return this.dimensions;
  }

  async embed(texts: string[]): Promise<number[][]> {
    if (texts.length === 0) return [];

    const response = await fetch(`${this.baseUrl}/embeddings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        input: texts,
        model: this.model,
        ...(this.model.startsWith('text-embedding-3') && { dimensions: this.dimensions }),
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(`OpenAI Embedding API error: ${response.status} - ${error.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    return data.data.map((item: { embedding: number[] }) => item.embedding);
  }

  async embedQuery(text: string): Promise<number[]> {
    const embeddings = await this.embed([text]);
    return embeddings[0];
  }
}

// ============================================================================
// OpenRouter Embeddings
// ============================================================================

export class OpenRouterEmbeddingProvider implements EmbeddingProvider {
  name = 'openrouter';
  private apiKey: string;
  private model: string;
  private baseUrl: string;
  private dimensions: number;

  constructor(config: EmbeddingConfig) {
    this.apiKey = config.apiKey;
    this.model = config.model || 'openai/text-embedding-3-small';
    this.baseUrl = config.baseUrl || 'https://openrouter.ai/api/v1';
    this.dimensions = config.dimensions || 1536;
  }

  getDimensions(): number {
    return this.dimensions;
  }

  async embed(texts: string[]): Promise<number[][]> {
    if (texts.length === 0) return [];

    const response = await fetch(`${this.baseUrl}/embeddings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
        'HTTP-Referer': 'https://quantum-rag-assistant.vercel.app',
        'X-Title': 'Quantum RAG Assistant',
      },
      body: JSON.stringify({
        input: texts,
        model: this.model,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(`OpenRouter Embedding API error: ${response.status} - ${error.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    return data.data.map((item: { embedding: number[] }) => item.embedding);
  }

  async embedQuery(text: string): Promise<number[]> {
    const embeddings = await this.embed([text]);
    return embeddings[0];
  }
}

// ============================================================================
// Mock/In-Memory Embedding Provider (for testing)
// ============================================================================

export class MockEmbeddingProvider implements EmbeddingProvider {
  name = 'mock';
  private dimensions: number;

  constructor(dimensions: number = 384) {
    this.dimensions = dimensions;
  }

  getDimensions(): number {
    return this.dimensions;
  }

  async embed(texts: string[]): Promise<number[][]> {
    // Generate deterministic pseudo-random embeddings based on text content
    return texts.map(text => this.generateEmbedding(text));
  }

  async embedQuery(text: string): Promise<number[]> {
    return this.generateEmbedding(text);
  }

  private generateEmbedding(text: string): number[] {
    // Simple hash-based embedding for testing
    const embedding = new Array(this.dimensions).fill(0);
    let hash = 0;
    
    for (let i = 0; i < text.length; i++) {
      hash = ((hash << 5) - hash) + text.charCodeAt(i);
      hash |= 0; // Convert to 32bit integer
    }

    // Use hash to seed pseudo-random values
    let seed = Math.abs(hash);
    for (let i = 0; i < this.dimensions; i++) {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      embedding[i] = (seed / 4294967296) * 2 - 1; // Normalize to [-1, 1]
    }

    // Normalize to unit vector
    const norm = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    return norm > 0 ? embedding.map(val => val / norm) : embedding;
  }
}

// ============================================================================
// Embedding Provider Factory
// ============================================================================

export class EmbeddingProviderFactory {
  private providers: Map<string, EmbeddingProvider> = new Map();
  private defaultProvider: EmbeddingProvider | null = null;

  registerProvider(name: string, provider: EmbeddingProvider, setAsDefault = false): void {
    this.providers.set(name, provider);
    if (setAsDefault || this.defaultProvider === null) {
      this.defaultProvider = provider;
    }
  }

  getProvider(name?: string): EmbeddingProvider {
    if (name) {
      const provider = this.providers.get(name);
      if (!provider) {
        throw new Error(`Embedding provider not found: ${name}`);
      }
      return provider;
    }
    
    if (!this.defaultProvider) {
      throw new Error('No default embedding provider configured');
    }
    return this.defaultProvider;
  }

  createFromConfig(config: EmbeddingConfig): EmbeddingProvider {
    switch (config.provider) {
      case 'openai':
        return new OpenAIEmbeddingProvider(config);
      case 'openrouter':
        return new OpenRouterEmbeddingProvider(config);
      case 'custom':
        throw new Error('Custom provider must be registered manually');
      default:
        throw new Error(`Unknown embedding provider: ${config.provider}`);
    }
  }

  getAvailableProviders(): string[] {
    return Array.from(this.providers.keys());
  }
}

export const embeddingProviderFactory = new EmbeddingProviderFactory();

// Initialize with mock provider as fallback for development
if (process.env.NODE_ENV === 'development' && !process.env.OPENAI_API_KEY && !process.env.OPENROUTER_API_KEY) {
  embeddingProviderFactory.registerProvider('mock', new MockEmbeddingProvider(), true);
}