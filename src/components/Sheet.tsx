import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { X } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/Button';
import { FrostedGlass } from '@/components/FrostedGlass';
import { useLayoutMode } from '@/hooks/useLayoutMode';
import { isMotionReduced } from '@/hooks/useMotionPreference';

gsap.registerPlugin(useGSAP);

export interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  originRef?: RefObject<HTMLElement | null>;
  title: string;
  description?: string;
  closeLabel: string;
  children: ReactNode;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function getOriginDelta(originRect: DOMRect | null, finalRect: DOMRect) {
  if (!originRect || originRect.width === 0 || originRect.height === 0 || finalRect.width === 0 || finalRect.height === 0) {
    return { x: 0, y: 18, scaleX: 0.94, scaleY: 0.94 };
  }
  const originCenterX = originRect.left + originRect.width / 2;
  const originCenterY = originRect.top + originRect.height / 2;
  const finalCenterX = finalRect.left + finalRect.width / 2;
  const finalCenterY = finalRect.top + finalRect.height / 2;

  return {
    x: originCenterX - finalCenterX,
    y: originCenterY - finalCenterY,
    scaleX: Math.max(0.08, originRect.width / finalRect.width),
    scaleY: Math.max(0.08, originRect.height / finalRect.height),
  };
}

export function Sheet({
  open,
  onOpenChange,
  originRef,
  title,
  description,
  closeLabel,
  children,
}: SheetProps) {
  const { isPhone } = useLayoutMode();
  const [rendered, setRendered] = useState(open);
  const rootRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const pushedHistoryRef = useRef(false);
  const closedByPopstateRef = useRef(false);
  const swipeRef = useRef({ active: false, pointerId: -1, startY: 0, startTime: 0, lastY: 0 });
  const titleId = useId();
  const descriptionId = useId();

  if (open && !rendered) {
    setRendered(true);
  }

  const restoreFocus = useCallback(() => {
    const target = originRef?.current ?? previousFocusRef.current;
    if (target && target.isConnected) {
      target.focus({ preventScroll: true });
    }
    previousFocusRef.current = null;
  }, [originRef]);

  useLayoutEffect(() => {
    if (open && !previousFocusRef.current) {
      previousFocusRef.current =
        originRef?.current ??
        (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    }
  }, [open, originRef]);

  useEffect(() => {
    if (!rendered) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [rendered]);

  useEffect(() => {
    if (!rendered) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onOpenChange(false);
        return;
      }

      if (event.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;

      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((el) => el.offsetParent !== null || el === document.activeElement);

      if (focusable.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || active === panel || !panel.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !panel.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [rendered, onOpenChange]);

  // Push a lightweight history entry so mobile Back button closes the sheet cleanly.
  useEffect(() => {
    if (!open) return;
    closedByPopstateRef.current = false;
    window.history.pushState({ sheetOpen: true }, '');
    pushedHistoryRef.current = true;

    const onPopState = () => {
      if (pushedHistoryRef.current) {
        pushedHistoryRef.current = false;
        closedByPopstateRef.current = true;
        onOpenChange(false);
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      if (pushedHistoryRef.current && !closedByPopstateRef.current) {
        pushedHistoryRef.current = false;
        if (window.history.state && (window.history.state as { sheetOpen?: boolean }).sheetOpen) {
          window.history.back();
        }
      }
    };
  }, [open, onOpenChange]);

  const handleSwipeStart = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!isPhone) return;
    if ((event.target as HTMLElement | null)?.closest('button, a')) return;
    const panel = panelRef.current;
    if (!panel || panel.scrollTop > 0) return;
    swipeRef.current = {
      active: true,
      pointerId: event.pointerId,
      startY: event.clientY,
      startTime: event.timeStamp,
      lastY: event.clientY,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleSwipeMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const sw = swipeRef.current;
    if (!sw.active || !panelRef.current) return;
    const dy = Math.max(0, event.clientY - sw.startY);
    sw.lastY = event.clientY;
    panelRef.current.style.transform = `translate3d(0, ${dy.toFixed(1)}px, 0)`;
  };

  const handleSwipeEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    const sw = swipeRef.current;
    if (!sw.active) return;
    sw.active = false;
    if (event.currentTarget.hasPointerCapture(sw.pointerId)) {
      event.currentTarget.releasePointerCapture(sw.pointerId);
    }
    const panel = panelRef.current;
    const dy = Math.max(0, sw.lastY - sw.startY);
    const dt = Math.max(16, event.timeStamp - sw.startTime);
    const velocity = dy / dt;
    if (dy > 80 || velocity > 0.6) {
      onOpenChange(false);
    } else if (panel) {
      if (isMotionReduced()) {
        panel.style.transform = '';
      } else {
        gsap.to(panel, { y: 0, duration: 0.2, ease: 'power2.out', clearProps: 'transform' });
      }
    }
  };

  useGSAP(
    () => {
      if (!rendered) return;
      const panel = panelRef.current;
      const scrim = scrimRef.current;
      const body = bodyRef.current;
      if (!panel || !scrim || !body) return;

      const reduced = isMotionReduced();
      const originEl = originRef?.current ?? previousFocusRef.current;
      const originRect = originEl?.getBoundingClientRect() ?? null;

      gsap.killTweensOf([panel, scrim, body]);

      if (open) {
        gsap.set(panel, { clearProps: 'transform' });
        const finalRect = panel.getBoundingClientRect();
        const focusInitial = () => {
          const first = panel.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
          (first ?? panel).focus({ preventScroll: true });
        };

        if (reduced) {
          gsap.set(scrim, { opacity: 1 });
          gsap.set(panel, { x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 1 });
          gsap.set(body, { opacity: 1 });
          focusInitial();
          return;
        }

        if (isPhone) {
          const tl = gsap.timeline({ onComplete: focusInitial });
          tl.fromTo(scrim, { opacity: 0 }, { opacity: 1, duration: 0.22, ease: 'power2.out' }, 0);
          tl.fromTo(
            panel,
            { y: Math.max(240, finalRect.height * 0.65), opacity: 0.85 },
            { y: 0, opacity: 1, duration: 0.34, ease: 'power3.out' },
            0,
          );
          tl.fromTo(body, { opacity: 0 }, { opacity: 1, duration: 0.18, ease: 'power2.out' }, 0.1);
          return;
        }

        const from = getOriginDelta(originRect, finalRect);
        const tl = gsap.timeline({ onComplete: focusInitial });
        tl.fromTo(scrim, { opacity: 0 }, { opacity: 1, duration: 0.24, ease: 'power2.out' }, 0);
        tl.fromTo(
          panel,
          { x: from.x, y: from.y, scaleX: from.scaleX, scaleY: from.scaleY, opacity: 0.35 },
          { x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 1, duration: 0.34, ease: 'power3.out' },
          0,
        );
        tl.fromTo(body, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'power2.out' }, 0.12);
        return;
      }

      // Closing: slide down on phone bottom sheet, shrink back into trigger on desktop.
      const finishClose = () => {
        setRendered(false);
        restoreFocus();
      };

      if (reduced) {
        finishClose();
        return;
      }

      if (isPhone) {
        const tl = gsap.timeline({ onComplete: finishClose });
        tl.to(panel, { y: panel.offsetHeight + 32, opacity: 0.7, duration: 0.24, ease: 'power2.in' }, 0);
        tl.to(scrim, { opacity: 0, duration: 0.2, ease: 'power2.in' }, 0.02);
        return;
      }

      gsap.set(panel, { clearProps: 'transform' });
      const currentFinal = panel.getBoundingClientRect();
      const target = getOriginDelta(originRect, currentFinal);

      const tl = gsap.timeline({ onComplete: finishClose });
      tl.to(body, { opacity: 0, duration: 0.1, ease: 'power2.in' }, 0);
      tl.to(
        panel,
        {
          x: target.x,
          y: target.y,
          scaleX: target.scaleX,
          scaleY: target.scaleY,
          opacity: 0,
          duration: 0.26,
          ease: 'power3.in',
        },
        0.02,
      );
      tl.to(scrim, { opacity: 0, duration: 0.22, ease: 'power2.in' }, 0.04);
    },
    { scope: rootRef, dependencies: [open, rendered, isPhone] },
  );

  if (!rendered || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div
      ref={rootRef}
      className={
        isPhone
          ? 'fixed inset-0 z-50 flex items-end justify-center p-0'
          : 'fixed inset-0 z-50 flex items-center justify-center p-4'
      }
    >
      <div
        ref={scrimRef}
        aria-hidden="true"
        onClick={() => onOpenChange(false)}
        className="absolute inset-0"
        style={{ backgroundColor: 'var(--glass-scrim)' }}
      />

      <FrostedGlass
        ref={panelRef}
        radius="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={
          isPhone
            ? 'relative z-10 max-h-[88dvh] w-full overflow-y-auto rounded-t-[var(--radius-sheet)] rounded-b-none border-b-0 px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]'
            : 'relative z-10 max-h-[85dvh] w-full max-w-lg overflow-y-auto p-6 md:p-8'
        }
        style={{ transformOrigin: isPhone ? 'bottom center' : 'center center' }}
      >
        <div ref={bodyRef} className="space-y-5">
          {isPhone ? (
            <div
              onPointerDown={handleSwipeStart}
              onPointerMove={handleSwipeMove}
              onPointerUp={handleSwipeEnd}
              onPointerCancel={handleSwipeEnd}
              className="flex cursor-grab touch-none justify-center pt-1 pb-2 active:cursor-grabbing"
              aria-hidden="true"
            >
              <span className="h-1.5 w-11 rounded-full bg-border" />
            </div>
          ) : null}

          <div
            onPointerDown={isPhone ? handleSwipeStart : undefined}
            onPointerMove={isPhone ? handleSwipeMove : undefined}
            onPointerUp={isPhone ? handleSwipeEnd : undefined}
            onPointerCancel={isPhone ? handleSwipeEnd : undefined}
            className={`flex items-start justify-between gap-4 ${isPhone ? 'touch-none' : ''}`}
          >
            <div className="space-y-1.5">
              <h2
                id={titleId}
                className="text-2xl font-semibold tracking-tight text-foreground"
              >
                {title}
              </h2>
              {description ? (
                <p id={descriptionId} className="text-sm leading-relaxed text-muted-foreground">
                  {description}
                </p>
              ) : null}
            </div>

            <Button
              variant="icon"
              aria-label={closeLabel}
              onClick={() => onOpenChange(false)}
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="text-sm leading-relaxed text-foreground">{children}</div>
        </div>
      </FrostedGlass>
    </div>,
    document.body,
  );
}
