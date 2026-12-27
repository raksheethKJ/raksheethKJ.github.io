import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface ArchedTiltFrameProps {
  children: ReactNode;
  maxTiltDeg?: number;
  className?: string;
}

export function ArchedTiltFrame({
  children,
  maxTiltDeg = 6,
  className,
}: ArchedTiltFrameProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const frame = frameRef.current;
    if (!outer || !frame) return;

    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const pointerQuery = window.matchMedia?.('(hover: hover) and (pointer: fine)');

    const target = { rx: 0, ry: 0, scale: 1 };
    const current = { rx: 0, ry: 0, scale: 1 };
    let raf = 0;

    const apply = () => {
      frame.style.transform = `perspective(900px) rotateX(${current.rx.toFixed(2)}deg) rotateY(${current.ry.toFixed(2)}deg) scale(${current.scale.toFixed(4)})`;
    };

    const resetImmediate = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      target.rx = 0;
      target.ry = 0;
      target.scale = 1;
      current.rx = 0;
      current.ry = 0;
      current.scale = 1;
      apply();
    };

    const tick = () => {
      raf = 0;
      if (document.hidden || motionQuery?.matches) {
        resetImmediate();
        return;
      }
      const ease = 0.14;
      current.rx += (target.rx - current.rx) * ease;
      current.ry += (target.ry - current.ry) * ease;
      current.scale += (target.scale - current.scale) * ease;

      const settled =
        Math.abs(target.rx - current.rx) < 0.03 &&
        Math.abs(target.ry - current.ry) < 0.03 &&
        Math.abs(target.scale - current.scale) < 0.0008;

      if (settled) {
        current.rx = target.rx;
        current.ry = target.ry;
        current.scale = target.scale;
        apply();
        return;
      }

      apply();
      raf = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!raf && !document.hidden && !motionQuery?.matches && pointerQuery?.matches) {
        raf = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (
        event.pointerType === 'touch' ||
        document.hidden ||
        motionQuery?.matches ||
        !pointerQuery?.matches
      ) {
        return;
      }
      const rect = outer.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
      target.rx = -ny * maxTiltDeg;
      target.ry = nx * maxTiltDeg;
      target.scale = 1.015;
      wake();
    };

    const onPointerLeave = () => {
      target.rx = 0;
      target.ry = 0;
      target.scale = 1;
      wake();
    };

    const onVisibilityChange = () => {
      if (document.hidden) resetImmediate();
    };

    const onMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) resetImmediate();
    };

    outer.addEventListener('pointermove', onPointerMove, { passive: true });
    outer.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibilityChange);
    motionQuery?.addEventListener('change', onMotionChange);

    return () => {
      cancelAnimationFrame(raf);
      outer.removeEventListener('pointermove', onPointerMove);
      outer.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionQuery?.removeEventListener('change', onMotionChange);
    };
  }, [maxTiltDeg]);

  return (
    <div ref={outerRef} className={cn('relative', className)}>
      <div
        ref={frameRef}
        className="overflow-hidden rounded-t-full rounded-b-[var(--radius-sheet)] border border-border bg-surface shadow-[var(--glass-shadow)]"
        style={{ transformOrigin: 'center center' }}
      >
        {children}
      </div>
    </div>
  );
}
