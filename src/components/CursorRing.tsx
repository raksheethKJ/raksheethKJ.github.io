import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useRef } from 'react';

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
      const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');

      const isEnabled = () =>
        Boolean(pointerQuery?.matches) && !motionQuery?.matches && !document.hidden;

      gsap.set(ring, { xPercent: -50, yPercent: -50, x: -100, y: -100, scale: 1, opacity: 0 });

      const moveX = gsap.quickTo(ring, 'x', { duration: 0.24, ease: 'power3.out' });
      const moveY = gsap.quickTo(ring, 'y', { duration: 0.24, ease: 'power3.out' });
      const scaleTo = gsap.quickTo(ring, 'scale', { duration: 0.22, ease: 'power2.out' });
      const opacityTo = gsap.quickTo(ring, 'opacity', { duration: 0.2, ease: 'power2.out' });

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
          opacityTo(0.75);
        }
        const target = event.target instanceof Element ? event.target : null;
        const overInteractive = Boolean(target?.closest(INTERACTIVE_SELECTOR));
        if (overInteractive !== expanded) {
          expanded = overInteractive;
          scaleTo(overInteractive ? 1.65 : 1);
          opacityTo(overInteractive ? 0.95 : 0.72);
        }
      };

      const onLeave = () => hide();
      const onVisibilityChange = () => {
        if (document.hidden) hide();
      };
      const onMotionChange = (event: MediaQueryListEvent) => {
        if (event.matches) hide();
      };

      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
      window.addEventListener('blur', onLeave);
      document.addEventListener('visibilitychange', onVisibilityChange);
      motionQuery?.addEventListener('change', onMotionChange);

      return () => {
        window.removeEventListener('pointermove', onPointerMove);
        document.documentElement.removeEventListener('pointerleave', onLeave);
        window.removeEventListener('blur', onLeave);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        motionQuery?.removeEventListener('change', onMotionChange);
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
        className="pointer-events-none fixed top-0 left-0 size-8 rounded-full border-[1.5px] border-accent opacity-0"
      />
    </div>
  );
}
