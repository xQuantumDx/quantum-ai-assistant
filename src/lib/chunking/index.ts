/**
 * Text chunking strategies for RAG pipeline
 */

import { v4 as uuidv4 } from 'uuid';
import { 
  DocumentChunk, 
  ChunkingStrategy, 
  ChunkingMetadata, 
  ParsedDocument 
} from '@/types';

/**
 * Recursive character text splitter - splits by separators recursively
 */
export class RecursiveCharacterChunker implements ChunkingStrategy {
  name = 'recursive';

  private separators = ['\n\n', '\n', '. ', '! ', '? ', '; ', ', ', ' ', ''];

  chunk(text: string, metadata: ChunkingMetadata): DocumentChunk[] {
    const chunks = this.splitText(text, metadata.chunkSize, metadata.chunkOverlap);
    
    return chunks.map((chunkText, index) => {
      const startChar = text.indexOf(chunkText, index === 0 ? 0 : chunks[index - 1].length);
      
      return {
        id: uuidv4(),
        documentId: metadata.documentId,
        content: chunkText,
        metadata: {
          chunkIndex: index,
          startChar,
          endChar: startChar + chunkText.length,
        },
      };
    });
  }

  private splitText(text: string, chunkSize: number, chunkOverlap: number): string[] {
    if (text.length <= chunkSize) return [text];

    const chunks: string[] = [];
    let start = 0;

    while (start < text.length) {
      let end = Math.min(start + chunkSize, text.length);

      // Try to find a good break point
      if (end < text.length) {
        // Look for separators near the end
        for (const sep of this.separators) {
          const sepIndex = text.lastIndexOf(sep, end);
          if (sepIndex > start) {
            end = sepIndex + sep.length;
            break;
          }
        }
      }

      chunks.push(text.slice(start, end).trim());
      
      if (end >= text.length) break;
      
      // Move start with overlap
      start = Math.max(start + 1, end - chunkOverlap);
    }

    return chunks.filter(c => c.length > 0);
  }
}

/**
 * Fixed size chunker - simple fixed-size chunks with overlap
 */
export class FixedSizeChunker implements ChunkingStrategy {
  name = 'fixed';

  chunk(text: string, metadata: ChunkingMetadata): DocumentChunk[] {
    const { chunkSize, chunkOverlap } = metadata;
    const chunks: string[] = [];
    let start = 0;

    while (start < text.length) {
      const end = Math.min(start + chunkSize, text.length);
      chunks.push(text.slice(start, end));
      
      if (end >= text.length) break;
      start = end - chunkOverlap;
    }

    return chunks.map((chunkText, index) => ({
      id: uuidv4(),
      documentId: metadata.documentId,
      content: chunkText,
      metadata: {
        chunkIndex: index,
        startChar: index * (chunkSize - chunkOverlap),
        endChar: Math.min((index + 1) * chunkSize, text.length),
      },
    }));
  }
}

/**
 * Semantic chunker - attempts to split at semantic boundaries
 * (Uses simple heuristics; for production, consider using an embedding-based approach)
 */
export class SemanticChunker implements ChunkingStrategy {
  name = 'semantic';

  private readonly headingPatterns = [
    /^#{1,6}\s+.+$/gm,           // Markdown headings
    /^[A-Z][A-Z\s]{2,}:?$/gm,    // ALL CAPS headings
    /^\d+(\.\d+)*\s+.+$/gm,      // Numbered sections
    /^[A-Z][a-z]+(\s+[A-Z][a-z]+)*$/gm, // Title Case lines
  ];

  chunk(text: string, metadata: ChunkingMetadata): DocumentChunk[] {
    // First, try to identify semantic boundaries
    const boundaries = this.findSemanticBoundaries(text);
    
    if (boundaries.length <= 1) {
      // Fall back to recursive chunking
      return new RecursiveCharacterChunker().chunk(text, metadata);
    }

    const chunks: string[] = [];
    let start = 0;

    for (const boundary of boundaries) {
      if (boundary > start) {
        chunks.push(text.slice(start, boundary).trim());
      }
      start = boundary;
    }

    // Add remaining text
    if (start < text.length) {
      chunks.push(text.slice(start).trim());
    }

    // If chunks are too large, recursively split them
    const finalChunks: string[] = [];
    for (const chunk of chunks) {
      if (chunk.length > metadata.chunkSize) {
        const subChunks = new RecursiveCharacterChunker().chunk(chunk, metadata);
        finalChunks.push(...subChunks.map(c => c.content));
      } else {
        finalChunks.push(chunk);
      }
    }

    return finalChunks.map((chunkText, index) => ({
      id: uuidv4(),
      documentId: metadata.documentId,
      content: chunkText,
      metadata: {
        chunkIndex: index,
        startChar: text.indexOf(chunkText),
        endChar: text.indexOf(chunkText) + chunkText.length,
      },
    }));
  }

  private findSemanticBoundaries(text: string): number[] {
    const boundaries = new Set<number>();
    boundaries.add(0);

    for (const pattern of this.headingPatterns) {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        boundaries.add(match.index);
      }
    }

    // Also look for double newlines (paragraph breaks)
    let index = 0;
    while ((index = text.indexOf('\n\n', index)) !== -1) {
      boundaries.add(index);
      index += 2;
    }

    return Array.from(boundaries).sort((a, b) => a - b);
  }
}

/**
 * Chunker factory
 */
export class ChunkerFactory {
  private chunkers: Map<string, ChunkingStrategy> = new Map([
    ['recursive', new RecursiveCharacterChunker()],
    ['fixed', new FixedSizeChunker()],
    ['semantic', new SemanticChunker()],
  ]);

  getChunker(name: string): ChunkingStrategy {
    const chunker = this.chunkers.get(name);
    if (!chunker) {
      throw new Error(`Unknown chunker: ${name}. Available: ${Array.from(this.chunkers.keys()).join(', ')}`);
    }
    return chunker;
  }

  getAvailableChunkers(): string[] {
    return Array.from(this.chunkers.keys());
  }
}

export const chunkerFactory = new ChunkerFactory();

/**
 * Main chunking function - processes a parsed document into chunks
 */
export function chunkDocument(
  parsedDoc: ParsedDocument,
  documentId: string,
  documentName: string,
  strategy: 'recursive' | 'fixed' | 'semantic' = 'recursive',
  chunkSize: number = 1000,
  chunkOverlap: number = 200
): DocumentChunk[] {
  const chunker = chunkerFactory.getChunker(strategy);
  
  const metadata: ChunkingMetadata = {
    documentId,
    documentName,
    chunkSize,
    chunkOverlap,
  };

  return chunker.chunk(parsedDoc.text, metadata);
}