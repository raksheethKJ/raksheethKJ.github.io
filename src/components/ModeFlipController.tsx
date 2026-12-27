import Flip from 'gsap/Flip';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, useRef } from 'react';
import {
  consumePendingModeTransition,
  useLayoutMode,
} from '@/hooks/useLayoutMode';
import { isMotionReduced } from '@/hooks/useMotionPreference';

gsap.registerPlugin(Flip, ScrollTrigger);

export function ModeFlipController() {
  const { transitionId } = useLayoutMode();
  const activeFlipRef = useRef<gsap.core.Timeline | null>(null);
  const refreshTimerRef = useRef<number | null>(null);
  const handledIdRef = useRef(transitionId);

  useLayoutEffect(() => {
    if (transitionId === handledIdRef.current) return;
    handledIdRef.current = transitionId;

    const pending = consumePendingModeTransition();
    if (!pending) return;

    // Interrupt any in-flight mode Flip cleanly so rapid resizes land correctly.
    activeFlipRef.current?.kill();
    activeFlipRef.current = null;

    const { flipState, sectionId, sectionRatio } = pending;

    if (!isMotionReduced()) {
      activeFlipRef.current = Flip.from(flipState, {
        duration: 0.48,
        stagger: 0.03,
        ease: 'power2.inOut',
        simple: true,
        prune: true,
        clearProps: 'transform',
      });
    }

    if (refreshTimerRef.current !== null) {
      window.clearTimeout(refreshTimerRef.current);
    }

    // Debounce ScrollTrigger rebuild and restore same section + relative progress.
    refreshTimerRef.current = window.setTimeout(() => {
      refreshTimerRef.current = null;
      ScrollTrigger.refresh();
      const target = document.getElementById(sectionId);
      if (!target) return;
      const top = target.getBoundingClientRect().top + window.scrollY;
      const vh = Math.max(1, window.innerHeight);
      const span = Math.max(0, target.offsetHeight - vh * 0.5);
      const nextY = Math.max(0, Math.round(top + span * sectionRatio));
      window.scrollTo({ top: nextY, behavior: 'auto' });
    }, 150);

    return () => {
      if (refreshTimerRef.current !== null) {
        window.clearTimeout(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }
    };
  }, [transitionId]);

  return null;
}
