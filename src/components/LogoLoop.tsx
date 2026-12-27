import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface LogoItem {
  id: string;
  label: string;
  node?: ReactNode;
}

export interface LogoLoopProps {
  items: readonly LogoItem[];
  ariaLabel: string;
  speedPxPerSec?: number;
  className?: string;
}

/*
 * Adapted from @react-bits/LogoLoop-TS-TW:
 * - Removed window scroll listener and scrollBoost completely (zero extra scroll
 *   listeners per AGENTS.md).
 * - Uses transform: translate3d(...) only with zero per-frame React state.
 * - Pauses on hover, keyboard focus-within, offscreen (IntersectionObserver),
 *   and hidden tab (visibilitychange).
 * - Renders a static wrapped row under prefers-reduced-motion: reduce.
 */
export function LogoLoop({
  items,
  ariaLabel,
  speedPxPerSec = 36,
  className,
}: LogoLoopProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const primaryRef = useRef<HTMLUListElement>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
      : false,
  );

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mq.addEventListener('change', onChange);
    return () => {
      mq.removeEventListener('change', onChange);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const root = rootRef.current;
    const track = trackRef.current;
    const primary = primaryRef.current;
    if (!root || !track || !primary) return;

    let raf = 0;
    let last = 0;
    let offset = 0;
    let primaryWidth = primary.getBoundingClientRect().width;
    let hovered = false;
    let focused = false;
    let inView = true;

    const shouldRun = () => inView && !hovered && !focused && !document.hidden && primaryWidth > 0;

    const tick = (now: number) => {
      raf = 0;
      if (!shouldRun()) {
        last = 0;
        return;
      }
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;
      offset = (offset + speedPxPerSec * dt) % primaryWidth;
      track.style.transform = `translate3d(${-offset}px, 0, 0)`;
      raf = requestAnimationFrame(tick);
    };

    const sync = () => {
      if (shouldRun()) {
        if (!raf) {
          last = performance.now();
          raf = requestAnimationFrame(tick);
        }
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      primaryWidth = primary.getBoundingClientRect().width;
      if (primaryWidth > 0) {
        offset = offset % primaryWidth;
      }
      sync();
    });
    resizeObserver.observe(primary);

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? false;
        sync();
      },
      { threshold: 0.05 },
    );
    io.observe(root);

    const onEnter = () => {
      hovered = true;
      sync();
    };
    const onLeave = () => {
      hovered = false;
      sync();
    };
    const onFocusIn = () => {
      focused = true;
      sync();
    };
    const onFocusOut = (event: FocusEvent) => {
      if (!root.contains(event.relatedTarget as Node | null)) {
        focused = false;
        sync();
      }
    };
    const onVisibilityChange = () => {
      sync();
    };

    root.addEventListener('pointerenter', onEnter);
    root.addEventListener('pointerleave', onLeave);
    root.addEventListener('focusin', onFocusIn);
    root.addEventListener('focusout', onFocusOut);
    document.addEventListener('visibilitychange', onVisibilityChange);
    sync();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      io.disconnect();
      root.removeEventListener('pointerenter', onEnter);
      root.removeEventListener('pointerleave', onLeave);
      root.removeEventListener('focusin', onFocusIn);
      root.removeEventListener('focusout', onFocusOut);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [reducedMotion, speedPxPerSec, items.length]);

  if (reducedMotion) {
    return (
      <div
        role="region"
        aria-label={ariaLabel}
        className={cn('w-full border-y border-border py-5', className)}
      >
        <ul className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="text-sm font-medium whitespace-nowrap text-muted-foreground"
            >
              {item.node ?? item.label}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      role="region"
      aria-label={ariaLabel}
      className={cn('relative w-full overflow-hidden border-y border-border py-5', className)}
    >
      {/* Subtle edge fades matched to the active page surface */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 sm:w-20"
        style={{
          background: 'linear-gradient(90deg, var(--page) 0%, transparent 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 sm:w-20"
        style={{
          background: 'linear-gradient(270deg, var(--page) 0%, transparent 100%)',
        }}
      />

      <div ref={trackRef} className="flex w-max will-change-transform">
        <ul ref={primaryRef} className="flex shrink-0 items-center gap-8 pr-8">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center gap-8 text-sm font-medium whitespace-nowrap text-muted-foreground transition-opacity hover:text-foreground"
            >
              <span>{item.node ?? item.label}</span>
              <span aria-hidden="true" className="size-1 rounded-full bg-border" />
            </li>
          ))}
        </ul>

        <ul aria-hidden="true" className="flex shrink-0 items-center gap-8 pr-8">
          {items.map((item) => (
            <li
              key={`dup-${item.id}`}
              className="flex items-center gap-8 text-sm font-medium whitespace-nowrap text-muted-foreground"
            >
              <span>{item.node ?? item.label}</span>
              <span aria-hidden="true" className="size-1 rounded-full bg-border" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default LogoLoop;
