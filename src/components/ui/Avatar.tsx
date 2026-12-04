/**
 * Avatar component
 */

'use client';

import { HTMLAttributes, forwardRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { getInitials, getAvatarColor } from '@/lib/utils';

interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  name?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  fallback?: React.ReactNode;
}

const sizeClasses = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-16 w-16 text-lg',
};

const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  ({ className, src, alt, name, size = 'md', fallback, ...props }, ref) => {
    const [imageError, setImageError] = useState(false);

    const showFallback = !src || imageError;

    if (showFallback && name) {
      const initials = getInitials(name);
      const color = getAvatarColor(name);
      
      return (
        <div
          ref={ref}
          className={cn(
            'inline-flex items-center justify-center rounded-full font-medium',
            'bg-dark-100 text-dark-700 dark:bg-dark-700 dark:text-dark-300',
            'overflow-hidden',
            sizeClasses[size],
            className
          )}
          {...props}
        >
          {fallback || <span className={cn(color, 'w-full h-full flex items-center justify-center')}>{initials}</span>}
        </div>
      );
    }

    if (showFallback) {
      return (
        <div
          ref={ref}
          className={cn(
            'inline-flex items-center justify-center rounded-full',
            'bg-dark-100 dark:bg-dark-700 overflow-hidden',
            sizeClasses[size],
            className
          )}
          {...props}
        >
          {fallback || (
            <svg className="w-full h-full text-dark-400 dark:text-dark-500" fill="currentColor" viewBox="0 0 24 24">
              <path d="M24 20.993V24H0v-2.996A14.977 14.977 0 0112.004 15c4.904 0 9.26 2.354 11.996 5.993zM16.002 8.999a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          )}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center rounded-full overflow-hidden',
          sizeClasses[size],
          className
        )}
        {...props}
      >
        <img
          src={src}
          alt={alt || name || 'Avatar'}
          onError={() => setImageError(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }
);

Avatar.displayName = 'Avatar';

export { Avatar };