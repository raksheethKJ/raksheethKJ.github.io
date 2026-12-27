import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type GlassRadius = 'dock' | 'sheet' | 'caption';

export interface GlassSurfaceProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  radius?: GlassRadius;
}

const RADIUS_CLASS: Record<GlassRadius, string> = {
  dock: 'rounded-[var(--radius-control)]',
  sheet: 'rounded-[var(--radius-sheet)]',
  caption: 'rounded-[var(--radius-input)]',
};

export const GlassSurface = forwardRef<HTMLDivElement, GlassSurfaceProps>(
  function GlassSurface({ children, radius = 'caption', className, ...props }, ref) {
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
