/**
 * Custom hook for document state management
 */

'use client';

import { useState, useCallback, useEffect } from 'react';
import { DocumentMetadata, DocumentStatus } from '@/types';

export interface UseDocumentsReturn {
  documents: DocumentMetadata[];
  isLoading: boolean;
  error: Error | null;
  fetchDocuments: () => Promise<void>;
  uploadDocuments: (files: File[]) => Promise<DocumentMetadata[]>;
  deleteDocument: (id: string) => Promise<void>;
  updateDocumentStatus: (id: string, status: DocumentStatus) => void;
  getDocument: (id: string) => DocumentMetadata | undefined;
}

export function useDocuments(): UseDocumentsReturn {
  const [documents, setDocuments] = useState<DocumentMetadata[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchDocuments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/documents');
      if (!response.ok) {
        throw new Error('Failed to fetch documents');
      }
      const data = await response.json();
      setDocuments(data.documents || []);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const uploadDocuments = useCallback(async (files: File[]): Promise<DocumentMetadata[]> => {
    setIsLoading(true);
    setError(null);
    
    const uploadedDocs: DocumentMetadata[] = [];

    for (const file of files) {
      try {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || `Upload failed for ${file.name}`);
        }

        const data = await response.json();
        if (data.document) {
          uploadedDocs.push(data.document);
        }
      } catch (err) {
        console.error(`Failed to upload ${file.name}:`, err);
        // Continue with other files
      }
    }

    // Refresh document list
    await fetchDocuments();
    return uploadedDocs;
  }, [fetchDocuments]);

  const deleteDocument = useCallback(async (id: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/documents/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete document');
      }

      setDocuments(prev => prev.filter(doc => doc.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateDocumentStatus = useCallback((id: string, status: DocumentStatus) => {
    setDocuments(prev => prev.map(doc => 
      doc.id === id ? { ...doc, status } : doc
    ));
  }, []);

  const getDocument = useCallback((id: string) => {
    return documents.find(doc => doc.id === id);
  }, [documents]);

  // Initial fetch
  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  return {
    documents,
    isLoading,
    error,
    fetchDocuments,
    uploadDocuments,
    deleteDocument,
    updateDocumentStatus,
    getDocument,
  };
}

/**
 * Hook for managing upload progress
 */
export interface UploadProgress {
  fileId: string;
  fileName: string;
  progress: number;
  status: 'pending' | 'uploading' | 'processing' | 'complete' | 'error';
  error?: string;
}

export function useUpload() {
  const [uploads, setUploads] = useState<UploadProgress[]>([]);

  const addUpload = useCallback((file: File) => {
    const upload: UploadProgress = {
      fileId: crypto.randomUUID(),
      fileName: file.name,
      progress: 0,
      status: 'pending',
    };
    setUploads(prev => [...prev, upload]);
    return upload.fileId;
  }, []);

  const updateProgress = useCallback((fileId: string, progress: number, status?: UploadProgress['status']) => {
    setUploads(prev => prev.map(u => 
      u.fileId === fileId ? { ...u, progress, status: status || u.status } : u
    ));
  }, []);

  const setError = useCallback((fileId: string, error: string) => {
    setUploads(prev => prev.map(u => 
      u.fileId === fileId ? { ...u, status: 'error', error } : u
    ));
  }, []);

  const removeUpload = useCallback((fileId: string) => {
    setUploads(prev => prev.filter(u => u.fileId !== fileId));
  }, []);

  const clearCompleted = useCallback(() => {
    setUploads(prev => prev.filter(u => u.status !== 'complete'));
  }, []);

  return {
    uploads,
    addUpload,
    updateProgress,
    setError,
    removeUpload,
    clearCompleted,
  };
}