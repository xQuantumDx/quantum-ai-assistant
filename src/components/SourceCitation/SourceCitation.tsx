/**
 * Source Citation component for displaying document sources
 */

'use client';

import { useState } from 'react';
import { FileText, ExternalLink, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ScrollArea } from '@/components/ui/ScrollArea';
import { SourceCitation } from '@/types';
import { formatRelativeTime } from '@/constants';

interface SourceCitationProps {
  sources: SourceCitation[];
  className?: string;
  compact?: boolean;
}

export function SourceCitation({ sources, className, compact = false }: SourceCitationProps) {
  if (!sources || sources.length === 0) return null;

  const [expandedSources, setExpandedSources] = useState<Set<string>>(new Set());

  const toggleSource = (chunkId: string) => {
    setExpandedSources(prev => {
      const next = new Set(prev);
      if (next.has(chunkId)) {
        next.delete(chunkId);
      } else {
        next.add(chunkId);
      }
      return next;
    });
  };

  const handleCopy = async (content: string) => {
    await navigator.clipboard.writeText(content);
  };

  if (compact) {
    return (
      <div className={cn('flex flex-wrap gap-2', className)}>
        {sources.map((source, index) => (
          <Badge
            key={source.chunkId}
            variant="secondary"
            size="sm"
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => toggleSource(source.chunkId)}
          >
            <FileText className="h-3 w-3 mr-1" />
            {source.documentName}
            {expandedSources.has(source.chunkId) && <ChevronUp className="h-3 w-3 ml-1" />}
            {!expandedSources.has(source.chunkId) && <ChevronDown className="h-3 w-3 ml-1" />}
          </Badge>
        ))}
      </div>
    );
  }

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-center justify-between">
        <h4 className="font-medium text-dark-900 dark:text-dark-100">
          Sources ({sources.length})
        </h4>
        <Badge variant="secondary" size="sm">
          {Math.round(sources.reduce((sum, s) => sum + s.relevanceScore, 0) / sources.length * 100)}% avg relevance
        </Badge>
      </div>

      <ScrollArea className="max-h-96">
        <div className="space-y-2">
          {sources.map((source, index) => (
            <SourceCard
              key={source.chunkId}
              source={source}
              index={index + 1}
              isExpanded={expandedSources.has(source.chunkId)}
              onToggle={() => toggleSource(source.chunkId)}
              onCopy={() => handleCopy(source.content)}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

// ============================================================================
// Source Card Component
// ============================================================================

interface SourceCardProps {
  source: SourceCitation;
  index: number;
  isExpanded: boolean;
  onToggle: () => void;
  onCopy: () => void;
}

function SourceCard({ source, index, isExpanded, onToggle, onCopy }: SourceCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await onCopy();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className={cn('overflow-hidden transition-all', isExpanded && 'shadow-md')}>
      {/* Header */}
      <div className="p-3" onClick={onToggle}>
        <div className="flex items-center gap-3">
          <span className={cn(
            'flex-shrink-0 w-7 h-7 rounded-full bg-primary-100 dark:bg-primary-900/30',
            'flex items-center justify-center text-sm font-bold text-primary-600 dark:text-primary-400'
          )}>
            {index}
          </span>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h5 className="font-medium text-dark-900 dark:text-dark-100 truncate">
                {source.documentName}
              </h5>
              <div className="flex items-center gap-1.5">
                <Badge variant="secondary" size="sm">
                  {Math.round(source.relevanceScore * 100)}% match
                </Badge>
                <ChevronDown 
                  className={cn('h-4 w-4 text-dark-400 transition-transform', isExpanded && 'rotate-180')} 
                />
              </div>
            </div>
            
            <p className="text-sm text-dark-600 dark:text-dark-400 line-clamp-1 mt-0.5">
              {source.content.slice(0, 150)}{source.content.length > 150 ? '...' : ''}
            </p>
          </div>
          
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={handleCopy} className="h-7 w-7">
              {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={onToggle} className="h-7 w-7">
              {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="border-t border-dark-200 dark:border-dark-700 p-3 animate-slide-down">
          <div className="space-y-3">
            {/* Metadata */}
            <div className="grid grid-cols-2 gap-2 text-xs text-dark-500 dark:text-dark-400">
              <div>
                <span className="font-medium">Document ID:</span>
                <span className="ml-1 font-mono text-dark-600 dark:text-dark-300">{source.documentId.slice(0, 8)}...</span>
              </div>
              <div>
                <span className="font-medium">Chunk Index:</span>
                <span className="ml-1 font-mono">{source.metadata.chunkIndex}</span>
              </div>
              <div>
                <span className="font-medium">Characters:</span>
                <span className="ml-1 font-mono">{source.metadata.startChar}-{source.metadata.endChar}</span>
              </div>
              {source.metadata.pageNumber && (
                <div>
                  <span className="font-medium">Page:</span>
                  <span className="ml-1 font-mono">{source.metadata.pageNumber}</span>
                </div>
              )}
              {source.metadata.sectionTitle && (
                <div className="col-span-2">
                  <span className="font-medium">Section:</span>
                  <span className="ml-1 text-dark-600 dark:text-dark-300">{source.metadata.sectionTitle}</span>
                </div>
              )}
            </div>

            {/* Full Content */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-medium text-sm text-dark-700 dark:text-dark-300">Full Content</span>
                <Button variant="ghost" size="sm" onClick={handleCopy}>
                  <Copy className="h-3 w-3 mr-1" />
                  Copy
                </Button>
              </div>
              <div className="p-3 bg-dark-100 dark:bg-dark-800 rounded-lg text-sm font-mono text-dark-600 dark:text-dark-400 whitespace-pre-wrap max-h-64 overflow-y-auto">
                {source.content}
              </div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}

// ============================================================================
// Source List (Alternative compact view)
// ============================================================================

interface SourceListProps {
  sources: SourceCitation[];
  className?: string;
}

export function SourceList({ sources, className }: SourceListProps) {
  if (!sources || sources.length === 0) return null;

  return (
    <div className={cn('space-y-1', className)}>
      {sources.map((source, index) => (
        <div
          key={source.chunkId}
          className="flex items-center gap-2 p-2 bg-dark-50 dark:bg-dark-800/50 rounded-lg hover:bg-dark-100 dark:hover:bg-dark-800 transition-colors"
        >
          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-xs font-bold text-primary-600 dark:text-primary-400">
            {index + 1}
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-dark-900 dark:text-dark-100 truncate">
              {source.documentName}
            </p>
            <p className="text-xs text-dark-500 dark:text-dark-400 truncate">
              {source.content.slice(0, 100)}{source.content.length > 100 ? '...' : ''}
            </p>
          </div>
          <Badge variant="secondary" size="sm">
            {Math.round(source.relevanceScore * 100)}%
          </Badge>
        </div>
      ))}
    </div>
  );
}