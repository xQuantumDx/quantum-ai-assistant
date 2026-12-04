/**
 * Document List component for managing uploaded documents
 */

'use client';

import { useState } from 'react';
import { Trash2, FileText, Search, Filter, ChevronDown, MoreVertical, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/DropdownMenu';
import { ScrollArea } from '@/components/ui/ScrollArea';
import { Input } from '@/components/ui/Input';
import { DocumentMetadata, DocumentStatus } from '@/types';
import { DOCUMENT_STATUS_LABELS, DOCUMENT_STATUS_COLORS, FILE_TYPE_ICONS, FILE_TYPE_LABELS, formatFileSize, formatRelativeTime } from '@/constants';

interface DocumentListProps {
  documents: DocumentMetadata[];
  isLoading?: boolean;
  onDelete?: (id: string) => Promise<void>;
  onSelect?: (document: DocumentMetadata) => void;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  className?: string;
}

export function DocumentList({
  documents,
  isLoading = false,
  onDelete,
  onSelect,
  selectedIds = [],
  onSelectionChange,
  className,
}: DocumentListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'size' | 'type'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Filter and sort documents
  const filteredDocuments = documents
    .filter(doc => {
      const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           doc.originalName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      let aVal: string | number | Date;
      let bVal: string | number | Date;
      
      switch (sortBy) {
        case 'name':
          aVal = a.name.toLowerCase();
          bVal = b.name.toLowerCase();
          break;
        case 'date':
          aVal = new Date(a.uploadedAt).getTime();
          bVal = new Date(b.uploadedAt).getTime();
          break;
        case 'size':
          aVal = a.size;
          bVal = b.size;
          break;
        case 'type':
          aVal = a.type;
          bVal = b.type;
          break;
      }
      
      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

  const handleSelectionChange = (id: string, checked: boolean) => {
    if (checked) {
      onSelectionChange?.([...selectedIds, id]);
    } else {
      onSelectionChange?.(selectedIds.filter(s => s !== id));
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      onSelectionChange?.(filteredDocuments.map(d => d.id));
    } else {
      onSelectionChange?.([]);
    }
  };

  const getStatusVariant = (status: DocumentStatus): 'default' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' => {
    switch (status) {
      case 'processed': return 'success';
      case 'processing': return 'warning';
      case 'failed': return 'danger';
      case 'uploading': return 'info';
      case 'uploaded': return 'info';
      default: return 'default';
    }
  };

  if (isLoading) {
    return (
      <Card className={className}>
        <div className="p-8 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary-600 mx-auto mb-4" />
          <p className="text-dark-500 dark:text-dark-400">Loading documents...</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className={cn('flex flex-col h-full', className)}>
      {/* Header */}
      <div className="p-4 border-b border-dark-200 dark:border-dark-700">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-1">
            {selectedIds.length > 0 && (
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filteredDocuments.length > 0 && filteredDocuments.every(d => selectedIds.includes(d.id))}
                  onChange={e => handleSelectAll(e.target.checked)}
                  className="rounded border-dark-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm font-medium text-dark-700 dark:text-dark-300">
                  {selectedIds.length} selected
                </span>
              </label>
            )}
            
            <div className="flex items-center gap-2">
              <Input
                placeholder="Search documents..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-64"
                icon={<Search className="h-4 w-4" />}
              />
              
              <DropdownMenu>
                <DropdownMenuTrigger variant="outline" size="sm" className="gap-1">
                  <Filter className="h-4 w-4" />
                  <span>Status</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Filter by status</DropdownMenuLabel>
                  <DropdownMenuItem onClick={() => setStatusFilter('all')}>
                    All ({documents.length})
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  {['processed', 'processing', 'failed', 'uploading', 'uploaded'].map(status => (
                    <DropdownMenuItem
                      key={status}
                      onClick={() => setStatusFilter(status)}
                    >
                      {DOCUMENT_STATUS_LABELS[status]} ({documents.filter(d => d.status === status).length})
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              
              <DropdownMenu>
                <DropdownMenuTrigger variant="outline" size="sm" className="gap-1">
                  <ChevronDown className="h-4 w-4" />
                  <span>Sort: {sortBy}</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Sort by</DropdownMenuLabel>
                  {['name', 'date', 'size', 'type'].map(key => (
                    <DropdownMenuItem
                      key={key}
                      onClick={() => {
                        if (sortBy === key) {
                          setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
                        } else {
                          setSortBy(key);
                          setSortOrder('desc');
                        }
                      }}
                    >
                      {key.charAt(0).toUpperCase() + key.slice(1)}
                      {sortBy === key && (sortOrder === 'asc' ? ' ↑' : ' ↓')}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>

      {/* Document List */}
      <ScrollArea className="flex-1">
        {filteredDocuments.length === 0 ? (
          <div className="p-8 text-center">
            <FileText className="h-12 w-12 text-dark-300 dark:text-dark-600 mx-auto mb-4" />
            <p className="text-dark-500 dark:text-dark-400">
              {searchQuery || statusFilter !== 'all' 
                ? 'No documents match your filters' 
                : 'No documents uploaded yet'}
            </p>
            {searchQuery && (
              <Button variant="ghost" size="sm" onClick={() => setSearchQuery('')} className="mt-2">
                Clear search
              </Button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-dark-200 dark:divide-dark-700">
            {filteredDocuments.map(doc => (
              <div
                key={doc.id}
                className={cn(
                  'p-4 hover:bg-dark-50 dark:hover:bg-dark-800/50 transition-colors',
                  selectedIds.includes(doc.id) && 'bg-primary-50 dark:bg-primary-900/20'
                )}
                onClick={() => onSelect?.(doc)}
              >
                <div className="flex items-start gap-4">
                  {selectedIds.length > 0 && (
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(doc.id)}
                      onChange={e => handleSelectionChange(doc.id, e.target.checked)}
                      onClick={e => e.stopPropagation()}
                      className="mt-1 rounded border-dark-300 text-primary-600 focus:ring-primary-500"
                    />
                  )}
                  
                  <div className={cn('flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center', selectedIds.includes(doc.id) ? 'bg-primary-100 dark:bg-primary-900/30' : 'bg-dark-100 dark:bg-dark-800')}>
                    <span className="text-2xl">{FILE_TYPE_ICONS[doc.type] || '📄'}</span>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-medium text-dark-900 dark:text-dark-100 truncate">
                        {doc.name}
                      </h4>
                      <Badge 
                        variant={getStatusVariant(doc.status)} 
                        size="sm"
                        className={DOCUMENT_STATUS_COLORS[doc.status]}
                      >
                        {DOCUMENT_STATUS_LABELS[doc.status]}
                      </Badge>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-dark-500 dark:text-dark-400">
                      <span className="flex items-center gap-1">
                        <Badge variant="secondary" size="sm">
                          {FILE_TYPE_LABELS[doc.type]}
                        </Badge>
                      </span>
                      <span>{formatFileSize(doc.size)}</span>
                      <span>{doc.chunkCount} chunks</span>
                      <span>{formatRelativeTime(doc.uploadedAt)}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <DropdownMenu>
                      <DropdownMenuTrigger variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>{doc.name}</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => onSelect?.(doc)}>
                          View details
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {onDelete && (
                          <DropdownMenuItem 
                            onClick={() => onDelete?.(doc.id)}
                            className="text-red-600 focus:text-red-600"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Footer */}
      {filteredDocuments.length > 0 && (
        <div className="p-4 border-t border-dark-200 dark:border-dark-700">
          <p className="text-sm text-dark-500 dark:text-dark-400">
            Showing {filteredDocuments.length} of {documents.length} documents
          </p>
        </div>
      )}
    </Card>
  );
}