/**
 * ScrollArea component for custom styled scrollbars
 */

'use client';

import { HTMLAttributes, forwardRef, useRef, useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> {}

const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(
  ({ className, children, ...props }, ref) => {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [showScrollbar, setShowScrollbar] = useState(false);

    useEffect(() => {
      const element = scrollRef.current;
      if (!element) return;

      const handleScroll = () => {
        setShowScrollbar(element.scrollHeight > element.clientHeight);
      };

      handleScroll();
      element.addEventListener('scroll', handleScroll);
      return () => element.removeEventListener('scroll', handleScroll);
    }, []);

    const combinedRef = (el: HTMLDivElement | null) => {
      scrollRef.current = el;
      if (ref) {
        if (typeof ref === 'function') ref(el);
        else ref.current = el;
      }
    };

    return (
      <div
        ref={combinedRef}
        className={cn('relative overflow-y-auto scroll-area', className)}
        style={{
          scrollbarWidth: 'thin',
          scrollbarColor: 'transparent transparent',
          ...props.style,
        }}
        onMouseEnter={() => setShowScrollbar(true)}
        onMouseLeave={() => setShowScrollbar(false)}
        {...props}
      >
        <div className="py-1">{children}</div>
        <style jsx>{`
          .scroll-area::-webkit-scrollbar {
            width: 6px;
          }
          .scroll-area::-webkit-scrollbar-track {
            background: transparent;
          }
          .scroll-area::-webkit-scrollbar-thumb {
            background-color: #cbd5e1;
            border-radius: 3px;
            opacity: 0;
            transition: opacity 0.2s;
          }
          .scroll-area:hover::-webkit-scrollbar-thumb,
          .scroll-area:focus-within::-webkit-scrollbar-thumb {
            opacity: 1;
          }
          .dark .scroll-area::-webkit-scrollbar-thumb {
            background-color: #475569;
          }
        `}</style>
      </div>
    );
  }
);

ScrollArea.displayName = 'ScrollArea';

export { ScrollArea };