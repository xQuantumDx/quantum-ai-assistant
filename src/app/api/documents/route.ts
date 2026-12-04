/**
 * Documents list API endpoint
 */

import { NextResponse } from 'next/server';
import { getAllDocuments } from '@/lib/store/documentStore';

export async function GET() {
  const documents = getAllDocuments();

  return NextResponse.json({
    success: true,
    documents,
    total: documents.length,
  });
}