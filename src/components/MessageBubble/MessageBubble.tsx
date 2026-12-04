/**
 * Message Bubble component for chat messages
 */

'use client';

import { useState } from 'react';
import { Copy, Check, ExternalLink, ChevronDown, ChevronUp, Loader2, AlertCircle, FileText, MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ScrollArea } from '@/components/ui/ScrollArea';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/DropdownMenu';
import { ChatMessage, SourceCitation } from '@/types';
import { formatRelativeTime, formatDate } from '@/constants';

interface MessageBubbleProps {
  message: ChatMessage;
  isStreaming?: boolean;
  onCopy?: (content: string) => void;
  onRetry?: () => void;
  className?: string;
}

export function MessageBubble({
  message,
  isStreaming = false,
  onCopy,
  onRetry,
  className,
}: MessageBubbleProps) {
  const [showSources, setShowSources] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (message.content) {
      navigator.clipboard.writeText(message.content);
      onCopy?.(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const isAssistant = message.role === 'assistant';
  const isError = message.metadata?.isError === true;

  return (
    <div
      className={cn(
        'flex gap-3 animate-fade-in',
        isAssistant ? 'flex-row' : 'flex-row-reverse',
        className
      )}
    >
      {/* Avatar */}
      <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center flex-col">
        {isAssistant ? (
          <div className="w-full h-full rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
            <MessageSquare className="h-5 w-5 text-primary-600 dark:text-primary-400" />
          </div>
        ) : (
          <div className="w-full h-full rounded-full bg-dark-100 dark:bg-dark-700 flex items-center justify-center">
            <span className="text-xs font-medium text-dark-600 dark:text-dark-400">You</span>
          </div>
        )}
      </div>

      {/* Message Content */}
      <div className={cn('flex-1 min-w-0', isAssistant ? 'max-w-[85%]' : 'max-w-[85%] ml-auto')}>
        {/* Header */}
        <div className="flex items-center justify-between gap-2 mb-1">
          <div className="flex items-center gap-2">
            <span className={cn(
              'text-sm font-medium',
              isAssistant ? 'text-dark-900 dark:text-dark-100' : 'text-primary-600 dark:text-primary-400'
            )}>
              {isAssistant ? 'Assistant' : 'You'}
            </span>
            
            {message.metadata?.model && (
              <Badge variant="secondary" size="sm" className="text-xs">
                {message.metadata.model}
              </Badge>
            )}
            
            {message.metadata?.tokensUsed && (
              <Badge variant="secondary" size="sm" className="text-xs">
                {message.metadata.tokensUsed} tokens
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-1">
            <span className="text-xs text-dark-400 dark:text-dark-500">
              {formatRelativeTime(message.timestamp)}
            </span>
            
            {!isError && message.content && (
              <DropdownMenu>
                <DropdownMenuTrigger variant="ghost" size="icon" className="h-6 w-6 p-0">
                  <ChevronDown className="h-3 w-3" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                  <DropdownMenuItem onClick={handleCopy}>
                    <Copy className="h-3 w-3 mr-2" />
                    {copied ? 'Copied!' : 'Copy'}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  {isError && onRetry && (
                    <DropdownMenuItem onClick={onRetry}>
                      Retry
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        {/* Message Text */}
        <div
          className={cn(
            'prose prose-sm dark:prose-invert max-w-none',
            'p-4 rounded-xl',
            isAssistant 
              ? 'bg-dark-100 dark:bg-dark-800' 
              : 'bg-primary-600 text-white',
            isError && 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
          )}
        >
          <p className="whitespace-pre-wrap break-words m-0">{message.content}</p>
          
          {isStreaming && (
            <span className="inline-block w-2 h-2 bg-current animate-pulse ml-1" />
          )}
        </div>

        {/* Error State */}
        {isError && onRetry && (
          <div className="mt-3 flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
            <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0" />
            <span className="text-sm text-red-700 dark:text-red-300 flex-1">
              Failed to generate response
            </span>
            <Button variant="outline" size="sm" onClick={onRetry}>
              Retry
            </Button>
          </div>
        )}

        {/* Sources */}
        {message.sources && message.sources.length > 0 && (
          <div className="mt-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowSources(!showSources)}
              className="gap-1.5 text-dark-600 dark:text-dark-400 hover:text-primary-600 dark:hover:text-primary-400"
            >
              <FileText className="h-4 w-4" />
              Sources ({message.sources.length})
              {showSources ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>

            {showSources && (
              <div className="mt-2 animate-slide-down">
                <ScrollArea className="max-h-64">
                  <div className="space-y-2">
                    {message.sources.map((source, index) => (
                      <SourceCitationCard
                        key={source.chunkId}
                        source={source}
                        index={index + 1}
                      />
                    ))}
                  </div>
                </ScrollArea>
              </div>
            )}
          </div>
        )}

        {/* Metadata Footer */}
        {(message.metadata?.processingTime || message.metadata?.temperature !== undefined) && (
          <div className="mt-2 flex items-center gap-4 text-xs text-dark-400 dark:text-dark-500">
            {message.metadata.processingTime && (
              <span>⚡ {message.metadata.processingTime}ms</span>
            )}
            {message.metadata.temperature !== undefined && (
              <span>🌡️ {message.metadata.temperature}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// Source Citation Card
// ============================================================================

interface SourceCitationCardProps {
  source: SourceCitation;
  index: number;
}

function SourceCitationCard({ source, index }: SourceCitationCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card className="p-3 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-3">
        <span className={cn(
          'flex-shrink-0 w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-900/30',
          'flex items-center justify-center text-xs font-bold text-primary-600 dark:text-primary-400'
        )}>
          {index}
        </span>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="font-medium text-sm text-dark-900 dark:text-dark-100 truncate">
              {source.documentName}
            </span>
            <Badge variant="secondary" size="sm">
              {Math.round(source.relevanceScore * 100)}% match
            </Badge>
          </div>
          
          <p className="text-sm text-dark-600 dark:text-dark-400 line-clamp-2">
            {source.content}
          </p>
          
          {source.metadata.sectionTitle && (
            <p className="mt-1 text-xs text-dark-500 dark:text-dark-500">
              Section: {source.metadata.sectionTitle}
            </p>
          )}
          
          {source.metadata.pageNumber && (
            <p className="mt-1 text-xs text-dark-500 dark:text-dark-500">
              Page: {source.metadata.pageNumber}
            </p>
          )}

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpanded(!expanded)}
            className="mt-2 gap-1 text-dark-500 hover:text-primary-600"
          >
            {expanded ? 'Show less' : 'Show more'}
            {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </Button>
        </div>
      </div>

      {expanded && (
        <div className="mt-3 pt-3 border-t border-dark-200 dark:border-dark-700 animate-slide-down">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-dark-500 dark:text-dark-400">Chunk Index:</span>
              <span className="ml-1 font-mono">{source.metadata.chunkIndex}</span>
            </div>
            <div>
              <span className="text-dark-500 dark:text-dark-400">Chars:</span>
              <span className="ml-1 font-mono">{source.metadata.startChar}-{source.metadata.endChar}</span>
            </div>
          </div>
          
          <div className="mt-2 p-2 bg-dark-100 dark:bg-dark-800 rounded text-xs font-mono text-dark-600 dark:text-dark-400">
            {source.content}
          </div>
        </div>
      )}
    </Card>
  );
}