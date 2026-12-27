import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type FrostedGlassRadius = 'dock' | 'sheet' | 'caption';

export interface FrostedGlassProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  radius?: FrostedGlassRadius;
}

const RADIUS_CLASS: Record<FrostedGlassRadius, string> = {
  dock: 'rounded-[var(--radius-control)]',
  sheet: 'rounded-[var(--radius-sheet)]',
  caption: 'rounded-[var(--radius-input)]',
};

export const FrostedGlass = forwardRef<HTMLDivElement, FrostedGlassProps>(
  function FrostedGlass({ children, radius = 'caption', className, ...props }, ref) {
    return (
      <div
        ref={ref}
        className={cn('material-glass text-foreground', RADIUS_CLASS[radius], className)}
        {...props}
      >
        {children}
      </div>
    );
  },
);
