/**
 * Dropdown Menu component
 */

'use client';

import { 
  createContext, 
  useContext, 
  useState, 
  useRef, 
  useEffect, 
  ReactNode, 
  forwardRef,
  HTMLAttributes 
} from 'react';
import { cn } from '@/lib/utils';
import { X, ChevronRight } from 'lucide-react';

const DropdownMenuContext = createContext<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  triggerRef: React.RefObject<HTMLButtonElement>;
  contentRef: React.RefObject<HTMLDivElement>;
} | null>(null);

function useDropdownMenu() {
  const context = useContext(DropdownMenuContext);
  if (!context) {
    throw new Error('DropdownMenu components must be used within DropdownMenu');
  }
  return context;
}

// ============================================================================
// DropdownMenu Root
// ============================================================================

interface DropdownMenuProps {
  children: ReactNode;
}

export function DropdownMenu({ children }: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        contentRef.current && 
        !contentRef.current.contains(event.target as Node) &&
        triggerRef.current && 
        !triggerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <DropdownMenuContext.Provider value={{ open, onOpenChange: setOpen, triggerRef, contentRef }}>
      {children}
    </DropdownMenuContext.Provider>
  );
}

// ============================================================================
// DropdownMenu Trigger
// ============================================================================

interface DropdownMenuTriggerProps extends HTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

export const DropdownMenuTrigger = forwardRef<HTMLButtonElement, DropdownMenuTriggerProps>(
  ({ className, children, ...props }, ref) => {
    const { open, onOpenChange, triggerRef } = useDropdownMenu();

    return (
      <button
        ref={(el) => {
          triggerRef.current = el;
          if (ref) {
            if (typeof ref === 'function') ref(el);
            else ref.current = el;
          }
        }}
        type="button"
        onClick={() => onOpenChange(!open)}
        aria-haspopup="true"
        aria-expanded={open}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium',
          'bg-white dark:bg-dark-800 border border-dark-300 dark:border-dark-600',
          'text-dark-900 dark:text-dark-100 hover:bg-dark-100 dark:hover:bg-dark-700',
          'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent',
          'transition-colors duration-200',
          className
        )}
        {...props}
      >
        {children}
        <ChevronRight className={cn('h-4 w-4 transition-transform', open && 'rotate-90')} />
      </button>
    );
  }
);

DropdownMenuTrigger.displayName = 'DropdownMenuTrigger';

// ============================================================================
// DropdownMenu Content
// ============================================================================

interface DropdownMenuContentProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  align?: 'start' | 'end';
  sideOffset?: number;
}

export const DropdownMenuContent = forwardRef<HTMLDivElement, DropdownMenuContentProps>(
  ({ className, children, align = 'start', sideOffset = 4, ...props }, ref) => {
    const { open, contentRef } = useDropdownMenu();

    if (!open) return null;

    return (
      <div
        ref={(el) => {
          contentRef.current = el;
          if (ref) {
            if (typeof ref === 'function') ref(el);
            else ref.current = el;
          }
        }}
        className={cn(
          'fixed z-50 min-w-[180px] max-h-96 overflow-y-auto',
          'rounded-lg border border-dark-200 dark:border-dark-700',
          'bg-white dark:bg-dark-800 shadow-lg',
          'py-1.5 animate-fade-in',
          align === 'end' ? 'right-0' : 'left-0',
          className
        )}
        style={{ marginTop: sideOffset }}
        {...props}
      >
        <div className="py-0.5">{children}</div>
      </div>
    );
  }
);

DropdownMenuContent.displayName = 'DropdownMenuContent';

// ============================================================================
// DropdownMenu Item
// ============================================================================

interface DropdownMenuItemProps extends HTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  inset?: boolean;
  disabled?: boolean;
}

export const DropdownMenuItem = forwardRef<HTMLButtonElement, DropdownMenuItemProps>(
  ({ className, children, inset, disabled, onClick, onSelect, ...props }, ref) => {
    const { onOpenChange } = useDropdownMenu();

    return (
      <button
        ref={ref}
        type="button"
        disabled={disabled}
        onClick={(e) => {
          onClick?.(e);
          if (!disabled) {
            onSelect?.();
            onOpenChange(false);
          }
        }}
        className={cn(
          'relative flex w-full cursor-pointer items-center rounded-sm px-3 py-2 text-sm',
          'outline-none focus:bg-dark-100 dark:focus:bg-dark-700',
          'text-dark-900 dark:text-dark-100',
          'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
          inset && 'pl-8',
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

DropdownMenuItem.displayName = 'DropdownMenuItem';

// ============================================================================
// DropdownMenu Separator
// ============================================================================

interface DropdownMenuSeparatorProps extends HTMLAttributes<HTMLHRElement> {}

export const DropdownMenuSeparator = forwardRef<HTMLHRElement, DropdownMenuSeparatorProps>(
  ({ className, ...props }, ref) => (
    <hr
      ref={ref}
      className={cn('h-px my-1 bg-dark-200 dark:bg-dark-700 border-0', className)}
      {...props}
    />
  )
);

DropdownMenuSeparator.displayName = 'DropdownMenuSeparator';

// ============================================================================
// DropdownMenu Label
// ============================================================================

interface DropdownMenuLabelProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  inset?: boolean;
}

export const DropdownMenuLabel = forwardRef<HTMLDivElement, DropdownMenuLabelProps>(
  ({ className, children, inset, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'px-3 py-1.5 text-sm font-semibold text-dark-900 dark:text-dark-100',
        inset && 'pl-8',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
);

DropdownMenuLabel.displayName = 'DropdownMenuLabel';