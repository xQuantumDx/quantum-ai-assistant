/**
 * Custom hook for chat state management
 */

'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { ChatMessage, ChatRequest, ChatResponse, SourceCitation } from '@/types';

export interface UseChatOptions {
  onError?: (error: Error) => void;
  onMessageComplete?: (message: ChatMessage) => void;
}

export interface UseChatReturn {
  messages: ChatMessage[];
  isLoading: boolean;
  error: Error | null;
  sendMessage: (request: Omit<ChatRequest, 'sessionId'>) => Promise<void>;
  clearMessages: () => void;
  deleteMessage: (messageId: string) => void;
  setMessages: (messages: ChatMessage[]) => void;
}

export function useChat(options: UseChatOptions = {}): UseChatReturn {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const sessionIdRef = useRef<string | null>(null);

  const sendMessage = useCallback(async (request: Omit<ChatRequest, 'sessionId'>) => {
    // Cancel any ongoing request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    abortControllerRef.current = new AbortController();
    setIsLoading(true);
    setError(null);

    // Add user message immediately
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: request.message,
      timestamp: new Date(),
    };
    
    setMessages(prev => [...prev, userMessage]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...request,
          sessionId: sessionIdRef.current,
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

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
                    options.onMessageComplete?.(assistantMessage);
                  }
                  if (data.sessionId) {
                    sessionIdRef.current = data.sessionId;
                  }
                } else if (data.type === 'error') {
                  throw new Error(data.error);
                }
              } catch (e) {
                // Ignore parse errors for incomplete chunks
              }
            }
          }
        }
      } else {
        // Non-streaming fallback
        const data: ChatResponse = await response.json();
        if (data.message) {
          setMessages(prev => [...prev, data.message]);
          options.onMessageComplete?.(data.message);
        }
        if (data.sessionId) {
          sessionIdRef.current = data.sessionId;
        }
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return; // Ignore aborted requests
      }
      
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      options.onError?.(error);
      
      // Add error message
      const errorMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: `Error: ${error.message}`,
        timestamp: new Date(),
        metadata: { isError: true },
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  }, [options]);

  const clearMessages = useCallback(() => {
    setMessages([]);
    sessionIdRef.current = null;
  }, []);

  const deleteMessage = useCallback((messageId: string) => {
    setMessages(prev => prev.filter(m => m.id !== messageId));
  }, []);

  const setMessagesDirect = useCallback((newMessages: ChatMessage[]) => {
    setMessages(newMessages);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearMessages,
    deleteMessage,
    setMessages: setMessagesDirect,
  };
}

/**
 * Hook for managing chat sessions
 */
export function useChatSessions() {
  const [sessions, setSessions] = useState<Array<{
    id: string;
    title: string;
    messageCount: number;
    updatedAt: Date;
  }>>([]);

  const createSession = useCallback((title?: string) => {
    const session = {
      id: crypto.randomUUID(),
      title: title || 'New Chat',
      messageCount: 0,
      updatedAt: new Date(),
    };
    setSessions(prev => [session, ...prev]);
    return session.id;
  }, []);

  const updateSession = useCallback((id: string, updates: Partial<typeof sessions[0]>) => {
    setSessions(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  }, []);

  const deleteSession = useCallback((id: string) => {
    setSessions(prev => prev.filter(s => s.id !== id));
  }, []);

  return {
    sessions,
    createSession,
    updateSession,
    deleteSession,
  };
}