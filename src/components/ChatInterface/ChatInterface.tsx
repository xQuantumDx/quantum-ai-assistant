/**
 * Main Chat Interface component
 */

'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Loader2, Paperclip, Mic, Settings, Trash2, FileText, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { ScrollArea } from '@/components/ui/ScrollArea';
import { Badge } from '@/components/ui/Badge';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/DropdownMenu';
import { MessageBubble } from '@/components/MessageBubble/MessageBubble';
import { SourceCitation } from '@/components/SourceCitation/SourceCitation';
import { FileUploader } from '@/components/FileUploader/FileUploader';
import { DocumentList } from '@/components/DocumentList/DocumentList';
import { ChatMessage, ChatRequest, DocumentMetadata } from '@/types';
import { DEFAULT_RAG_CONFIG, SYSTEM_PROMPTS } from '@/constants';

interface ChatInterfaceProps {
  documents: DocumentMetadata[];
  selectedDocumentIds: string[];
  onDocumentSelect: (ids: string[]) => void;
  onSendMessage: (request: ChatRequest) => Promise<void>;
  isLoading: boolean;
  className?: string;
}

export function ChatInterface({
  documents,
  selectedDocumentIds,
  onDocumentSelect,
  onSendMessage,
  isLoading,
  className,
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [showSidebar, setShowSidebar] = useState(true);
  const [sidebarTab, setSidebarTab] = useState<'documents' | 'sources'>('documents');
  const [temperature, setTemperature] = useState(DEFAULT_RAG_CONFIG.temperature);
  const [topK, setTopK] = useState(DEFAULT_RAG_CONFIG.topK);
  const [systemPrompt, setSystemPrompt] = useState(DEFAULT_SYSTEM_PROMPT);
  const [showSettings, setShowSettings] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading || selectedDocumentIds.length === 0) return;

    const userMessage = input;
    setInput('');

    // Add user message immediately
    const newUserMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: userMessage,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, newUserMessage]);

    try {
      await onSendMessage({
        message: userMessage,
        documentIds: selectedDocumentIds,
        temperature,
        topK,
      });
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as unknown as React.FormEvent);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  const retryLastMessage = () => {
    const lastUserMessage = [...messages].reverse().find(m => m.role === 'user');
    if (lastUserMessage) {
      handleSubmit({ preventDefault: () => {} } as React.FormEvent);
    }
  };

  return (
    <div className={cn('flex h-full flex-col', className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-dark-200 dark:border-dark-700 bg-white dark:bg-dark-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
            <Sparkles className="h-6 w-6 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-dark-900 dark:text-dark-100">Quantum RAG Assistant</h1>
            <p className="text-sm text-dark-500 dark:text-dark-400">
              {selectedDocumentIds.length} document{selectedDocumentIds.length !== 1 ? 's' : ''} selected
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowSidebar(!showSidebar)}
            className={cn(showSidebar && 'bg-primary-50 dark:bg-primary-900/20')}
          >
            <FileText className="h-5 w-5" />
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger variant="ghost" size="icon">
              <Settings className="h-5 w-5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Settings</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => setShowSettings(true)}>
                Model Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={clearChat} className="text-red-600">
                <Trash2 className="h-4 w-4 mr-2" />
                Clear Chat
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Chat Area */}
        <div className={cn('flex-1 flex flex-col min-w-0', !showSidebar && 'md:max-w-3xl mx-auto')}>
          {/* Messages */}
          <ScrollArea className="flex-1 p-4 space-y-6 overflow-y-auto">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-12">
                <div className="w-20 h-20 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mb-6">
                  <Sparkles className="h-10 w-10 text-primary-600 dark:text-primary-400" />
                </div>
                <h2 className="text-2xl font-bold text-dark-900 dark:text-dark-100 mb-2">
                  Start a conversation
                </h2>
                <p className="text-dark-500 dark:text-dark-400 max-w-md mb-6">
                  Upload documents and ask questions. I'll answer based only on the content of your documents.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-dark-500 dark:text-dark-400">
                  <Badge variant="secondary">PDF</Badge>
                  <Badge variant="secondary">DOCX</Badge>
                  <Badge variant="secondary">TXT</Badge>
                </div>
              </div>
            ) : (
              <>
                {messages.map(message => (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    isStreaming={isLoading && message.id === messages[messages.length - 1]?.id}
                  />
                ))}
                <div ref={messagesEndRef} />
              </>
            )}
          </ScrollArea>

          {/* Input Area */}
          <div className="border-t border-dark-200 dark:border-dark-700 p-4 bg-white dark:bg-dark-800">
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              {/* Settings Bar */}
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <div className="flex items-center gap-2 text-dark-500 dark:text-dark-400">
                  <span>Temp:</span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={temperature}
                    onChange={e => setTemperature(parseFloat(e.target.value))}
                    className="w-24 h-1 accent-primary-600"
                  />
                  <span className="w-8 text-right">{temperature.toFixed(1)}</span>
                </div>
                
                <div className="flex items-center gap-2 text-dark-500 dark:text-dark-400">
                  <span>Top-K:</span>
                  <select
                    value={topK}
                    onChange={e => setTopK(parseInt(e.target.value))}
                    className="px-2 py-1 border border-dark-300 dark:border-dark-600 rounded bg-white dark:bg-dark-800 text-dark-900 dark:text-dark-100 text-sm"
                  >
                    {[1, 2, 3, 4, 5, 6, 8, 10].map(k => (
                      <option key={k} value={k}>{k}</option>
                    ))}
                  </select>
                </div>

                <div className="flex-1" />
                
                {selectedDocumentIds.length === 0 && (
                  <Badge variant="warning" className="gap-1">
                    <FileText className="h-3 w-3" />
                    Select documents to chat
                  </Badge>
                )}
              </div>

              {/* Input */}
              <div className="flex items-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-dark-400 hover:text-primary-600"
                >
                  <Paperclip className="h-5 w-5" />
                </Button>
                
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={selectedDocumentIds.length === 0 
                    ? 'Select documents first...' 
                    : 'Ask a question about your documents...'}
                  disabled={isLoading || selectedDocumentIds.length === 0}
                  className={cn(
                    'flex-1 px-4 py-3 rounded-xl border bg-white dark:bg-dark-800',
                    'text-dark-900 dark:text-dark-100 placeholder:text-dark-400',
                    'resize-none min-h-[52px] max-h-48',
                    'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent',
                    'disabled:opacity-50',
                    'border-dark-300 dark:border-dark-600'
                  )}
                  rows={1}
                  style={{ height: 'auto' }}
                />
                
                <Button
                  type="submit"
                  disabled={!input.trim() || isLoading || selectedDocumentIds.length === 0}
                  size="lg"
                  className="h-12"
                >
                  {isLoading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Send className="h-5 w-5" />
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>

        {/* Sidebar */}
        {showSidebar && (
          <div className={cn(
            'w-80 md:w-96 border-l border-dark-200 dark:border-dark-700 bg-white dark:bg-dark-800 flex flex-col',
            'transition-all duration-300'
          )}>
            {/* Tab Navigation */}
            <div className="flex border-b border-dark-200 dark:border-dark-700">
              <button
                onClick={() => setSidebarTab('documents')}
                className={cn(
                  'flex-1 py-3 px-4 text-sm font-medium border-b-2 transition-colors',
                  sidebarTab === 'documents'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-dark-500 hover:text-dark-700 dark:hover:text-dark-300'
                )}
              >
                Documents
                <Badge variant="secondary" size="sm" className="ml-2">
                  {documents.length}
                </Badge>
              </button>
              <button
                onClick={() => setSidebarTab('sources')}
                className={cn(
                  'flex-1 py-3 px-4 text-sm font-medium border-b-2 transition-colors',
                  sidebarTab === 'sources'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-dark-500 hover:text-dark-700 dark:hover:text-dark-300'
                )}
              >
                Sources
              </button>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-hidden">
              {sidebarTab === 'documents' && (
                <DocumentList
                  documents={documents}
                  selectedIds={selectedDocumentIds}
                  onSelectionChange={onDocumentSelect}
                />
              )}
              
              {sidebarTab === 'sources' && (
                <div className="p-4">
                  <h3 className="font-medium text-dark-900 dark:text-dark-100 mb-4">
                    Recent Sources
                  </h3>
                  <div className="space-y-2">
                    {messages.flatMap(m => m.sources || []).slice(-10).reverse().map((source, index) => (
                      <div key={`${source.chunkId}-${index}`} className="p-3 bg-dark-50 dark:bg-dark-800/50 rounded-lg">
                        <p className="text-sm font-medium text-dark-900 dark:text-dark-100 truncate">
                          {source.documentName}
                        </p>
                        <p className="text-xs text-dark-500 dark:text-dark-400 truncate">
                          {source.content.slice(0, 80)}...
                        </p>
                        <Badge variant="secondary" size="sm" className="mt-1">
                          {Math.round(source.relevanceScore * 100)}%
                        </Badge>
                      </div>
                    ))}
                    {messages.flatMap(m => m.sources || []).length === 0 && (
                      <p className="text-center text-dark-500 dark:text-dark-400 py-8">
                        No sources yet. Start chatting to see sources here.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Settings Modal */}
        {showSettings && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <Card className="w-full max-w-md animate-fade-in">
              <div className="p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold">Settings</h2>
                  <Button variant="ghost" size="icon" onClick={() => setShowSettings(false)}>
                    <X className="h-5 w-5" />
                  </Button>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-2">
                      System Prompt
                    </label>
                    <textarea
                      value={systemPrompt}
                      onChange={e => setSystemPrompt(e.target.value)}
                      rows={6}
                      className="w-full px-4 py-2 rounded-lg border border-dark-300 dark:border-dark-600 bg-white dark:bg-dark-800 text-dark-900 dark:text-dark-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-2">
                      Temperature: {temperature.toFixed(1)}
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={temperature}
                      onChange={e => setTemperature(parseFloat(e.target.value))}
                      className="w-full h-2 accent-primary-600"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-2">
                      Top-K: {topK}
                    </label>
                    <select
                      value={topK}
                      onChange={e => setTopK(parseInt(e.target.value))}
                      className="w-full px-4 py-2 rounded-lg border border-dark-300 dark:border-dark-600 bg-white dark:bg-dark-800 text-dark-900 dark:text-dark-100"
                    >
                      {[1, 2, 3, 4, 5, 6, 8, 10].map(k => (
                        <option key={k} value={k}>{k}</option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <div className="flex justify-end gap-2 pt-4 border-t border-dark-200 dark:border-dark-700">
                  <Button variant="outline" onClick={() => setShowSettings(false)}>Cancel</Button>
                  <Button onClick={() => setShowSettings(false)}>Save</Button>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}