import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useRef } from 'react';
import { isMotionReduced, subscribeMotionChange } from '@/hooks/useMotionPreference';

gsap.registerPlugin(useGSAP);

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], [role="radio"], summary';

export function CursorRing() {
  const scopeRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const ring = ringRef.current;
      if (!ring) return;

      const pointerQuery = window.matchMedia?.('(hover: hover) and (pointer: fine)');
      const isEnabled = () =>
        Boolean(pointerQuery?.matches) && !isMotionReduced() && !document.hidden;

      gsap.set(ring, { xPercent: -50, yPercent: -50, x: -100, y: -100, scale: 1, opacity: 0 });

      const moveX = gsap.quickTo(ring, 'x', { duration: 0.2, ease: 'power3.out' });
      const moveY = gsap.quickTo(ring, 'y', { duration: 0.2, ease: 'power3.out' });
      const scaleTo = gsap.quickTo(ring, 'scale', { duration: 0.2, ease: 'power2.out' });
      const opacityTo = gsap.quickTo(ring, 'opacity', { duration: 0.18, ease: 'power2.out' });

      let visible = false;
      let expanded = false;

      const hide = () => {
        visible = false;
        expanded = false;
        opacityTo(0);
        scaleTo(1);
      };

      const onPointerMove = (event: PointerEvent) => {
        if (event.pointerType === 'touch' || !isEnabled()) {
          if (visible) hide();
          return;
        }
        moveX(event.clientX);
        moveY(event.clientY);
        if (!visible) {
          visible = true;
          opacityTo(0.9);
        }
        const target = event.target instanceof Element ? event.target : null;
        const overInteractive = Boolean(target?.closest(INTERACTIVE_SELECTOR));
        if (overInteractive !== expanded) {
          expanded = overInteractive;
          scaleTo(overInteractive ? 1.85 : 1);
          opacityTo(overInteractive ? 1 : 0.85);
        }
      };

      const onLeave = () => hide();
      const onVisibilityChange = () => {
        if (document.hidden) hide();
      };
      const unsubscribeMotion = subscribeMotionChange(() => {
        if (isMotionReduced()) hide();
      });

      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
      window.addEventListener('blur', onLeave);
      document.addEventListener('visibilitychange', onVisibilityChange);

      return () => {
        window.removeEventListener('pointermove', onPointerMove);
        document.documentElement.removeEventListener('pointerleave', onLeave);
        window.removeEventListener('blur', onLeave);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        unsubscribeMotion();
      };
    },
    { scope: scopeRef },
  );

  return (
    <div
      ref={scopeRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 hidden overflow-hidden md:block"
    >
      <div
        ref={ringRef}
        className="pointer-events-none fixed top-0 left-0 size-8 rounded-full border-2 border-accent opacity-0"
      />
    </div>
  );
}
