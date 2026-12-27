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
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/Button';
import { FrostedGlass } from '@/components/FrostedGlass';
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
  const [rendered, setRendered] = useState(open);
  const rootRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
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

      // Closing: shrink back into the originating trigger.
      const finishClose = () => {
        setRendered(false);
        restoreFocus();
      };

      if (reduced) {
        finishClose();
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
    { scope: rootRef, dependencies: [open, rendered] },
  );

  if (!rendered || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div
      ref={rootRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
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
        className="relative z-10 max-h-[85dvh] w-full max-w-lg overflow-y-auto p-6 md:p-8"
        style={{ transformOrigin: 'center center' }}
      >
        <div ref={bodyRef} className="space-y-5">
          <div className="flex items-start justify-between gap-4">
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
