/**
 * Shared in-memory document store
 * In production, replace with a proper database (PostgreSQL, MongoDB, etc.)
 */

import { DocumentMetadata, DocumentStatus } from '@/types';

interface StoredDocument extends DocumentMetadata {}

const documentStore = new Map<string, StoredDocument>();

export function getDocumentStore(): Map<string, StoredDocument> {
  return documentStore;
}

export function getAllDocuments(): StoredDocument[] {
  return Array.from(documentStore.values())
    .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
}

export function getDocument(id: string): StoredDocument | undefined {
  return documentStore.get(id);
}

export function createDocument(document: StoredDocument): void {
  documentStore.set(document.id, document);
}

export function updateDocument(id: string, updates: Partial<StoredDocument>): StoredDocument | undefined {
  const doc = documentStore.get(id);
  if (!doc) return undefined;
  
  const updated = { ...doc, ...updates };
  documentStore.set(id, updated);
  return updated;
}

export function deleteDocument(id: string): boolean {
  return documentStore.delete(id);
}

export function clearDocuments(): void {
  documentStore.clear();
}

export function getDocumentsByStatus(status: DocumentStatus): StoredDocument[] {
  return Array.from(documentStore.values()).filter(d => d.status === status);
}

export function getDocumentsByUser(userId: string): StoredDocument[] {
  return Array.from(documentStore.values()).filter(d => d.userId === userId);
}