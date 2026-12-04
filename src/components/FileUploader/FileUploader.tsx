/**
 * File Uploader component with drag & drop
 */

'use client';

import { useState, useCallback, useRef, DragEvent, ChangeEvent } from 'react';
import { Upload, X, FileText, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { SUPPORTED_FILE_TYPES, MAX_FILE_SIZE, FILE_TYPE_ICONS, FILE_TYPE_LABELS } from '@/constants';

interface FileUploaderProps {
  onUpload?: (files: File[]) => Promise<void>;
  accept?: string[];
  maxFiles?: number;
  maxSize?: number;
  disabled?: boolean;
  className?: string;
}

interface UploadFile {
  id: string;
  file: File;
  status: 'pending' | 'uploading' | 'processing' | 'complete' | 'error';
  progress: number;
  error?: string;
}

export function FileUploader({
  onUpload,
  accept = Object.keys(SUPPORTED_FILE_TYPES),
  maxFiles = 10,
  maxSize = MAX_FILE_SIZE,
  disabled = false,
  className,
}: FileUploaderProps) {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = useCallback((file: File): string | null => {
    if (!accept.includes(file.type)) {
      return `File type "${file.type}" is not supported. Supported types: ${accept.join(', ')}`;
    }
    if (file.size > maxSize) {
      return `File size exceeds ${Math.round(maxSize / 1024 / 1024)}MB limit`;
    }
    return null;
  }, [accept, maxSize]);

  const addFiles = useCallback((newFiles: FileList | File[]) => {
    const fileArray = Array.from(newFiles);
    const validFiles: UploadFile[] = [];

    for (const file of fileArray) {
      const error = validateFile(file);
      if (error) {
        validFiles.push({
          id: crypto.randomUUID(),
          file,
          status: 'error',
          progress: 0,
          error,
        });
        continue;
      }

      if (files.length + validFiles.length >= maxFiles) {
        validFiles.push({
          id: crypto.randomUUID(),
          file,
          status: 'error',
          progress: 0,
          error: `Maximum ${maxFiles} files allowed`,
        });
        break;
      }

      validFiles.push({
        id: crypto.randomUUID(),
        file,
        status: 'pending',
        progress: 0,
      });
    }

    setFiles(prev => [...prev, ...validFiles]);
  }, [files.length, maxFiles, validateFile]);

  const removeFile = useCallback((id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  }, []);

  const clearFiles = useCallback(() => {
    setFiles([]);
  }, []);

  const handleDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    
    if (e.dataTransfer.files.length > 0) {
      addFiles(e.dataTransfer.files);
    }
  }, [addFiles]);

  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  }, []);

  const handleFileSelect = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      addFiles(e.target.files);
      e.target.value = '';
    }
  }, [addFiles]);

  const handleUpload = useCallback(async () => {
    const pendingFiles = files.filter(f => f.status === 'pending' || f.status === 'error');
    if (pendingFiles.length === 0) return;

    // Update status to uploading
    setFiles(prev => prev.map(f => 
      pendingFiles.some(p => p.id === f.id) 
        ? { ...f, status: 'uploading' as const, progress: 0 }
        : f
    ));

    try {
      if (onUpload) {
        await onUpload(pendingFiles.map(f => f.file));
      }
      
      // Mark as complete
      setFiles(prev => prev.map(f => 
        pendingFiles.some(p => p.id === f.id) 
          ? { ...f, status: 'complete' as const, progress: 100 }
          : f
      ));
    } catch (error) {
      setFiles(prev => prev.map(f => 
        pendingFiles.some(p => p.id === f.id) 
          ? { ...f, status: 'error' as const, error: error instanceof Error ? error.message : 'Upload failed' }
          : f
      ));
    }
  }, [files, onUpload]);

  const hasErrors = files.some(f => f.status === 'error');
  const hasPending = files.some(f => f.status === 'pending' || f.status === 'uploading');
  const allComplete = files.length > 0 && files.every(f => f.status === 'complete');

  return (
    <Card className={cn('overflow-hidden', className)}>
      <div
        ref={fileInputRef}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          'relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200',
          'cursor-pointer',
          isDragActive 
            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' 
            : 'border-dark-300 dark:border-dark-600 hover:border-primary-400',
          disabled && 'opacity-50 cursor-not-allowed',
          files.length > 0 && 'p-4'
        )}
        role="button"
        tabIndex={0}
        onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={accept.join(',')}
          onChange={handleFileSelect}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={disabled}
          aria-label="Upload files"
        />

        {files.length === 0 && (
          <div className="space-y-4">
            <div className={cn('inline-flex items-center justify-center w-16 h-16 rounded-full mx-auto', isDragActive ? 'bg-primary-100 dark:bg-primary-900/30' : 'bg-dark-100 dark:bg-dark-800')}>
              <Upload className="h-8 w-8 text-dark-400 dark:text-dark-500" />
            </div>
            <div>
              <p className="text-lg font-medium text-dark-900 dark:text-dark-100">
                {isDragActive ? 'Drop files here' : 'Drag & drop files here'}
              </p>
              <p className="text-sm text-dark-500 dark:text-dark-400 mt-1">
                or click to browse
              </p>
            </div>
            <div className="text-xs text-dark-400 dark:text-dark-500 space-y-1">
              <p>Supported: PDF, DOCX, TXT</p>
              <p>Max size: {Math.round(maxSize / 1024 / 1024)}MB per file</p>
              <p>Max files: {maxFiles}</p>
            </div>
          </div>
        )}

        {files.length > 0 && (
          <div className="w-full max-w-md mx-auto space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-dark-900 dark:text-dark-100">
                {files.length} file{files.length !== 1 ? 's' : ''} selected
              </span>
              <Button variant="ghost" size="sm" onClick={clearFiles}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {files.length > 0 && (
        <div className="border-t border-dark-200 dark:border-dark-700 p-4 max-h-96 overflow-y-auto">
          <div className="space-y-3">
            {files.map(file => (
              <div
                key={file.id}
                className={cn(
                  'flex items-center gap-3 p-3 rounded-lg',
                  'bg-dark-50 dark:bg-dark-800/50',
                  file.status === 'error' && 'border-l-4 border-red-500',
                  file.status === 'complete' && 'border-l-4 border-green-500',
                  file.status === 'uploading' && 'border-l-4 border-primary-500',
                  file.status === 'processing' && 'border-l-4 border-yellow-500',
                )}
              >
                <div className={cn('flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center', file.status === 'error' ? 'bg-red-100 dark:bg-red-900/30' : 'bg-white dark:bg-dark-800')}>
                  {file.status === 'uploading' || file.status === 'processing' ? (
                    <Loader2 className="h-5 w-5 animate-spin text-primary-600" />
                  ) : file.status === 'complete' ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : file.status === 'error' ? (
                    <AlertCircle className="h-5 w-5 text-red-600" />
                  ) : (
                    <span className="text-2xl">{FILE_TYPE_ICONS[file.file.type.split('/')[1]] || '📄'}</span>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-dark-900 dark:text-dark-100 truncate">
                    {file.file.name}
                  </p>
                  <div className="flex items-center gap-2 mt-1 text-xs text-dark-500 dark:text-dark-400">
                    <Badge variant="secondary" size="sm">
                      {FILE_TYPE_LABELS[file.file.type.split('/')[1]] || file.file.type}
                    </Badge>
                    <span>{Math.round(file.file.size / 1024)} KB</span>
                  </div>
                  
                  {file.status === 'uploading' || file.status === 'processing' ? (
                    <div className="mt-2 h-1.5 bg-dark-200 dark:bg-dark-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary-600 transition-all duration-300"
                        style={{ width: `${file.progress}%` }}
                      />
                    </div>
                  ) : file.status === 'error' && file.error ? (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">{file.error}</p>
                  ) : null}
                </div>
                
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeFile(file.id)}
                  disabled={file.status === 'uploading' || file.status === 'processing'}
                  className="text-dark-400 hover:text-red-600"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {(hasPending || hasErrors) && (
        <div className="border-t border-dark-200 dark:border-dark-700 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {hasPending && (
                <span className="flex items-center gap-1.5 text-sm text-primary-600 dark:text-primary-400">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Uploading...
                </span>
              )}
              {hasErrors && (
                <span className="flex items-center gap-1.5 text-sm text-red-600 dark:text-red-400">
                  <AlertCircle className="h-4 w-4" />
                  Some files have errors
                </span>
              )}
            </div>
            
            {hasPending && !hasErrors && (
              <Button onClick={handleUpload} disabled={disabled}>
                Upload All
              </Button>
            )}
            
            {allComplete && !hasErrors && (
              <span className="flex items-center gap-1.5 text-sm text-green-600 dark:text-green-400">
                <CheckCircle className="h-4 w-4" />
                All files uploaded successfully
              </span>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}