/**
 * Chat page for Quantum RAG Assistant
 */

'use client';

import { useState, useCallback, useEffect } from 'react';
import { ChatInterface } from '@/components/ChatInterface/ChatInterface';
import { FileUploader } from '@/components/FileUploader/FileUploader';
import { DocumentList } from '@/components/DocumentList/DocumentList';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Sparkles, ArrowLeft, MessageSquare, FileText, ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { DocumentMetadata, ChatMessage, ChatRequest } from '@/types';

export default function ChatPage() {
  const [documents, setDocuments] = useState<DocumentMetadata[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);

  // Fetch documents on mount
  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const response = await fetch('/api/documents');
      if (response.ok) {
        const data = await response.json();
        setDocuments(data.documents || []);
      }
    } catch (error) {
      console.error('Failed to fetch documents:', error);
    }
  };

  const handleUpload = async (files: File[]) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      files.forEach(file => formData.append('files', file));

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Upload failed');

      const data = await response.json();
      if (data.documents) {
        setDocuments(prev => [...data.documents, ...prev]);
      }
      setShowUploadModal(false);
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

  const handleSendMessage = async (request: ChatRequest) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });

      if (!response.ok) throw new Error('Chat failed');

      // Handle streaming response
      if (response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let assistantMessage: ChatMessage | null = null;
        let messageId = crypto.randomUUID();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));
                
                if (data.type === 'start') {
                  messageId = data.messageId;
                  assistantMessage = {
                    id: messageId,
                    role: 'assistant',
                    content: '',
                    timestamp: new Date(),
                    sources: data.sources,
                    metadata: data.metadata,
                  };
                  setMessages(prev => [...prev, assistantMessage!]);
                } else if (data.type === 'token' && assistantMessage) {
                  assistantMessage.content += data.token;
                  setMessages(prev => prev.map(m => 
                    m.id === messageId ? { ...assistantMessage! } : m
                  ));
                } else if (data.type === 'complete') {
                  if (assistantMessage) {
                    assistantMessage.content = data.content;
                    assistantMessage.sources = data.sources;
                    assistantMessage.metadata = data.metadata;
                    setMessages(prev => prev.map(m => 
                      m.id === messageId ? { ...assistantMessage! } : m
                    ));
                  }
                }
              } catch (e) {
                // Ignore parse errors
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Chat failed:', error);
      // Add error message
      const errorMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        timestamp: new Date(),
        metadata: { isError: true },
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectionChange = (ids: string[]) => {
    setSelectedIds(ids);
  };

  const handleDocumentSelect = (doc: DocumentMetadata) => {
    // Could show document preview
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
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className={cn(sidebarOpen && 'bg-primary-50 dark:bg-primary-900/20')}
              >
                {sidebarOpen ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
              </Button>
              
              <Link href="/upload">
                <Button variant="ghost" size="sm">
                  <FileText className="h-4 w-4 mr-1" />
                  Upload
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Chat Interface */}
        <div className={cn('flex-1 flex flex-col min-w-0 transition-all duration-300', !sidebarOpen && 'md:max-w-3xl mx-auto')}>
          <ChatInterface
            documents={documents}
            selectedDocumentIds={selectedIds}
            onDocumentSelect={handleSelectionChange}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
          />
        </div>

        {/* Sidebar */}
        {sidebarOpen && (
          <div className={cn(
            'w-80 md:w-96 border-l border-dark-200 dark:border-dark-700 bg-white dark:bg-dark-800 flex flex-col transition-all duration-300'
          )}>
            <div className="p-4 border-b border-dark-200 dark:border-dark-700">
              <h2 className="text-lg font-semibold text-dark-900 dark:text-dark-100 flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Documents
                <span className="text-sm text-dark-500 dark:text-dark-400">({documents.length})</span>
              </h2>
            </div>
            
            <div className="flex-1 overflow-hidden">
              {documents.length === 0 ? (
                <div className="p-8 text-center">
                  <FileText className="h-12 w-12 text-dark-300 dark:text-dark-600 mx-auto mb-4" />
                  <p className="text-dark-500 dark:text-dark-400">No documents yet</p>
                  <p className="text-sm text-dark-400 dark:text-dark-500 mt-1">Upload documents to start chatting</p>
                </div>
              ) : (
                <DocumentList
                  documents={documents}
                  selectedIds={selectedIds}
                  onSelectionChange={handleSelectionChange}
                  onDelete={handleDelete}
                  onSelect={handleDocumentSelect}
                />
              )}
            </div>

            {/* Upload Button in Sidebar */}
            <div className="p-4 border-t border-dark-200 dark:border-dark-700">
              <Button 
                className="w-full" 
                onClick={() => setShowUploadModal(true)}
                disabled={isLoading}
              >
                <FileText className="h-4 w-4 mr-2" />
                Upload More
              </Button>
            </div>
          </div>
        )}

        {/* Upload Modal */}
        {showUploadModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <Card className="w-full max-w-md animate-fade-in">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold">Upload Documents</h2>
                  <Button variant="ghost" size="icon" onClick={() => setShowUploadModal(false)}>
                    <ChevronRight className="h-5 w-5 rotate-90" />
                  </Button>
                </div>
                <FileUploader
                  onUpload={handleUpload}
                  maxFiles={10}
                  maxSize={10 * 1024 * 1024}
                />
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}