/**
 * Upload page for Quantum RAG Assistant
 */

'use client';

import { useState } from 'react';
import { FileUploader } from '@/components/FileUploader/FileUploader';
import { DocumentList } from '@/components/DocumentList/DocumentList';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Sparkles, ArrowLeft, Upload, FileText, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { DocumentMetadata } from '@/types';

export default function UploadPage() {
  const [documents, setDocuments] = useState<DocumentMetadata[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const handleUpload = async (files: File[]) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      files.forEach(file => formData.append('files', file));

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const data = await response.json();
      if (data.documents) {
        setDocuments(prev => [...data.documents, ...prev]);
      }
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/documents/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setDocuments(prev => prev.filter(d => d.id !== id));
        setSelectedIds(prev => prev.filter(s => s !== id));
      }
    } catch (error) {
      console.error('Delete failed:', error);
    }
  };

  const handleSelectionChange = (ids: string[]) => {
    setSelectedIds(ids);
  };

  const handleDocumentSelect = (doc: DocumentMetadata) => {
    // Could navigate to document detail page
  };

  return (
    <div className="min-h-screen bg-white dark:bg-dark-950">
      {/* Header */}
      <header className="border-b border-dark-200 dark:border-dark-800 bg-white/80 dark:bg-dark-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <span className="font-bold text-xl text-dark-900 dark:text-dark-100">Quantum RAG</span>
            </Link>
            
            <div className="flex items-center gap-4">
              <Link href="/chat">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Back to Chat
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Title */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
              <Upload className="h-7 w-7 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-dark-900 dark:text-dark-100">Upload Documents</h1>
              <p className="text-dark-600 dark:text-dark-400">
                Add PDF, Word, or Text files to start chatting with your documents
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-3 text-sm text-dark-500 dark:text-dark-400">
            <Badge variant="secondary">PDF</Badge>
            <Badge variant="secondary">DOCX</Badge>
            <Badge variant="secondary">TXT</Badge>
            <span>Max 10MB per file</span>
            <span>Up to 10 files at once</span>
          </div>
        </div>

        {/* Upload Area */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Upload Form */}
          <div className="lg:col-span-2">
            <Card className="h-full">
              <FileUploader
                onUpload={handleUpload}
                maxFiles={10}
                maxSize={10 * 1024 * 1024}
              />
            </Card>
          </div>

          {/* Recent Documents */}
          <div>
            <Card className="h-full">
              <div className="p-4 border-b border-dark-200 dark:border-dark-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-dark-900 dark:text-dark-100 flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Recent Documents
                  </h2>
                  <span className="text-sm text-dark-500 dark:text-dark-400">
                    {documents.length}
                  </span>
                </div>
              </div>
              
              <div className="flex-1 overflow-hidden">
                {documents.length === 0 ? (
                  <div className="p-8 text-center">
                    <FileText className="h-12 w-12 text-dark-300 dark:text-dark-600 mx-auto mb-4" />
                    <p className="text-dark-500 dark:text-dark-400">
                      No documents uploaded yet
                    </p>
                    <p className="text-sm text-dark-400 dark:text-dark-500 mt-1">
                      Upload your first document to get started
                    </p>
                  </div>
                ) : (
                  <DocumentList
                    documents={documents}
                    isLoading={isLoading}
                    selectedIds={selectedIds}
                    onSelectionChange={handleSelectionChange}
                    onDelete={handleDelete}
                    onSelect={handleDocumentSelect}
                  />
                )}
              </div>
            </Card>
          </div>
        </div>

        {/* Next Steps */}
        {documents.length > 0 && (
          <div className="mt-8">
            <Card className="bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800">
              <div className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary-600 flex items-center justify-center">
                    <CheckCircle className="h-7 w-7 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-dark-900 dark:text-dark-100">
                      Ready to chat!
                    </h3>
                    <p className="text-dark-600 dark:text-dark-400">
                      You have {documents.length} document{documents.length !== 1 ? 's' : ''} ready. Start asking questions.
                    </p>
                  </div>
                </div>
                <Link href="/chat">
                  <Button size="lg" className="w-full sm:w-auto">
                    Go to Chat
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}