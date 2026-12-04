/**
 * Document parsers for PDF, DOCX, and TXT files
 */

import pdfParse from 'pdf-parse';
import { convert } from 'mammoth';
import { DocumentParser, ParsedDocument, ParsedMetadata } from '@/types';

export class PdfParser implements DocumentParser {
  supportedTypes = ['application/pdf'];

  async parse(buffer: Buffer, mimeType: string): Promise<ParsedDocument> {
    if (!this.supportedTypes.includes(mimeType)) {
      throw new Error(`Unsupported MIME type: ${mimeType}`);
    }

    try {
      const data = await pdfParse(buffer);
      
      const metadata: ParsedMetadata = {
        pageCount: data.numpages,
        wordCount: data.text.split(/\s+/).filter(Boolean).length,
        characterCount: data.text.length,
        title: data.info?.Title,
        author: data.info?.Author,
        subject: data.info?.Subject,
        creator: data.info?.Creator,
        producer: data.info?.Producer,
        creationDate: data.info?.CreationDate ? new Date(data.info.CreationDate) : undefined,
        modificationDate: data.info?.ModDate ? new Date(data.info.ModDate) : undefined,
      };

      // Extract pages if available
      const pages = data.numpages > 0 
        ? Array.from({ length: data.numpages }, (_, i) => ({
            pageNumber: i + 1,
            text: '', // pdf-parse doesn't easily separate by page
          }))
        : [];

      return {
        text: data.text,
        metadata,
        pages,
      };
    } catch (error) {
      throw new Error(`Failed to parse PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

export class DocxParser implements DocumentParser {
  supportedTypes = [
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];

  async parse(buffer: Buffer, mimeType: string): Promise<ParsedDocument> {
    if (!this.supportedTypes.includes(mimeType)) {
      throw new Error(`Unsupported MIME type: ${mimeType}`);
    }

    try {
      const result = await convert({ buffer });
      const text = result.value;
      const messages = result.messages;

      // Extract metadata from DOCX core properties if available
      // mammoth doesn't expose core properties directly, so we'll use basic metadata
      const metadata: ParsedMetadata = {
        wordCount: text.split(/\s+/).filter(Boolean).length,
        characterCount: text.length,
        // DOCX metadata would require additional parsing
      };

      return {
        text,
        metadata,
        messages: messages.map(m => ({ type: m.type, message: m.message })),
      };
    } catch (error) {
      throw new Error(`Failed to parse DOCX: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

export class TxtParser implements DocumentParser {
  supportedTypes = ['text/plain'];

  async parse(buffer: Buffer, mimeType: string): Promise<ParsedDocument> {
    if (!this.supportedTypes.includes(mimeType)) {
      throw new Error(`Unsupported MIME type: ${mimeType}`);
    }

    try {
      // Try UTF-8 first, fallback to latin1
      let text: string;
      try {
        text = buffer.toString('utf-8');
      } catch {
        text = buffer.toString('latin1');
      }

      const metadata: ParsedMetadata = {
        wordCount: text.split(/\s+/).filter(Boolean).length,
        characterCount: text.length,
      };

      return {
        text,
        metadata,
      };
    } catch (error) {
      throw new Error(`Failed to parse TXT: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

/**
 * Parser factory - automatically selects the right parser
 */
export class ParserFactory {
  private parsers: DocumentParser[] = [
    new PdfParser(),
    new DocxParser(),
    new TxtParser(),
  ];

  getParser(mimeType: string): DocumentParser | null {
    return this.parsers.find(p => p.supportedTypes.includes(mimeType)) || null;
  }

  getSupportedTypes(): string[] {
    return this.parsers.flatMap(p => p.supportedTypes);
  }

  async parse(buffer: Buffer, mimeType: string): Promise<ParsedDocument> {
    const parser = this.getParser(mimeType);
    if (!parser) {
      throw new Error(`No parser available for MIME type: ${mimeType}`);
    }
    return parser.parse(buffer, mimeType);
  }
}

// Singleton instance
export const parserFactory = new ParserFactory();