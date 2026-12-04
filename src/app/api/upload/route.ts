/**
 * File upload API endpoint
 */

import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { getRagPipeline } from '@/lib/rag';
import { parserFactory } from '@/lib/parsers';
import { SUPPORTED_FILE_TYPES, MAX_FILE_SIZE } from '@/constants';
import { DocumentMetadata, DocumentStatus } from '@/types';

import { createDocument } from '@/lib/store/documentStore';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const files = formData.getAll('files') as File[];
    
    if (!files || files.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No files provided' },
        { status: 400 }
      );
    }

    const pipeline = getRagPipeline();
    await pipeline.initialize();

    const uploadedDocuments: DocumentMetadata[] = [];

    for (const file of files) {
      // Validate file
      const mimeType = file.type || SUPPORTED_FILE_TYPES[file.name.split('.').pop()?.toLowerCase() || ''];
      
      if (!SUPPORTED_FILE_TYPES[mimeType as keyof typeof SUPPORTED_FILE_TYPES]) {
        return NextResponse.json(
          { success: false, error: `Unsupported file type: ${file.type}` },
          { status: 400 }
        );
      }

      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { success: false, error: `File too large: ${file.name}` },
          { status: 400 }
        );
      }

      // Create document metadata
      const documentId = uuidv4();
      const document: DocumentMetadata = {
        id: documentId,
        name: file.name,
        originalName: file.name,
        type: SUPPORTED_FILE_TYPES[mimeType as keyof typeof SUPPORTED_FILE_TYPES].type,
        size: file.size,
        mimeType,
        chunkCount: 0,
        uploadedAt: new Date(),
        status: 'uploaded',
      };

      createDocument(document);

      // Process file asynchronously
      processDocument(file, document, pipeline).catch(console.error);

      uploadedDocuments.push(document);
    }

    return NextResponse.json({
      success: true,
      documents: uploadedDocuments,
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { success: false, error: 'Upload failed' },
      { status: 500 }
    );
  }
}

async function processDocument(
  file: File,
  document: DocumentMetadata,
  pipeline: ReturnType<typeof getRagPipeline>
) {
  try {
    // Update status to processing
    document.status = 'processing';
    documentStore.set(document.id, document);

    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    // Parse document
    const parsedDoc = await parserFactory.parse(buffer, document.mimeType);

    // Process through RAG pipeline
    const chunks = await pipeline.processDocument(parsedDoc, document);

    // Update document with results
    document.chunkCount = chunks.length;
    document.status = 'processed';
    document.processedAt = new Date();
    documentStore.set(document.id, document);
  } catch (error) {
    console.error('Document processing error:', error);
    document.status = 'failed';
    documentStore.set(document.id, document);
  }
}

export async function GET() {
  const documents = Array.from(documentStore.values())
    .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());

  return NextResponse.json({
    success: true,
    documents,
    total: documents.length,
  });
}