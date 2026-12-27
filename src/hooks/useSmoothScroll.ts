import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useCallback, useEffect, useRef } from 'react';
import { isMotionReduced, subscribeMotionChange } from '@/hooks/useMotionPreference';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export interface SmoothScrollApi {
  scrollToSection: (id: string) => void;
  scrollToPosition: (y: number) => void;
}

function waitForImages(): Promise<void> {
  const images = Array.from(document.images).filter((img) => !img.complete);
  if (images.length === 0) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    let remaining = images.length;
    const done = () => {
      remaining -= 1;
      if (remaining <= 0) {
        resolve();
      }
    };
    for (const img of images) {
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    }
  });
}

export function useSmoothScroll(enabled = true): SmoothScrollApi {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (!enabled) {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      return;
    }

    let lenis: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;
    let cancelled = false;

    const teardownLenis = () => {
      if (tick) {
        gsap.ticker.remove(tick);
        tick = null;
      }
      if (lenis) {
        lenis.off('scroll', ScrollTrigger.update);
        lenis.destroy();
        lenis = null;
      }
      lenisRef.current = null;
    };

    const setupLenis = () => {
      teardownLenis();
      if (isMotionReduced()) {
        return;
      }
      const instance = new Lenis({
        autoRaf: false,
        smoothWheel: true,
        syncTouch: false,
        anchors: false,
      });
      instance.on('scroll', ScrollTrigger.update);
      const onTick = (time: number) => {
        if (!document.hidden) {
          instance.raf(time * 1000);
        }
      };
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);
      lenis = instance;
      tick = onTick;
      lenisRef.current = instance;
    };

    setupLenis();

    const unsubscribeMotion = subscribeMotionChange(() => {
      setupLenis();
      ScrollTrigger.refresh();
    });

    let orientTimer = 0;
    const onOrientationChange = () => {
      if (orientTimer) window.clearTimeout(orientTimer);
      orientTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 160);
    };
    window.addEventListener('orientationchange', onOrientationChange);

    const fontsPromise = document.fonts ? document.fonts.ready : Promise.resolve();
    void Promise.all([fontsPromise, waitForImages()]).then(() => {
      if (cancelled) return;
      ScrollTrigger.refresh();

      const rawHash = window.location.hash.replace(/^#/, '');
      if (!rawHash) return;
      const target = document.getElementById(rawHash);
      if (!target) return;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { immediate: true });
      } else {
        target.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
    });

    return () => {
      cancelled = true;
      if (orientTimer) window.clearTimeout(orientTimer);
      window.removeEventListener('orientationchange', onOrientationChange);
      unsubscribeMotion();
      teardownLenis();
    };
  }, [enabled]);

  const scrollToSection = useCallback((id: string) => {
    const cleanId = id.replace(/^#/, '');
    const target = document.getElementById(cleanId);
    if (!target) return;

    const nextHash = `#${cleanId}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }

    if (!isMotionReduced() && lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: 0, duration: 0.9 });
    } else {
      target.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  }, []);

  const scrollToPosition = useCallback((y: number) => {
    const targetY = Math.max(0, Math.round(y));
    if (!isMotionReduced() && lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: 0.9 });
    } else {
      window.scrollTo({ top: targetY, behavior: 'auto' });
    }
  }, []);

  return { scrollToSection, scrollToPosition };
}
