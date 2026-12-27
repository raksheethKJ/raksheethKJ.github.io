import { useEffect, useState } from 'react';
import { useMotionPreference } from '@/hooks/useMotionPreference';

export type GlassQualityMode = 'refractive' | 'frosted';

export interface GlassQuality {
  mode: GlassQualityMode;
  refraction: number;
}

function detectWebGL2(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2', { failIfMajorPerformanceCaveat: false });
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function supportsBackdropFilter(): boolean {
  if (typeof CSS === 'undefined' || !CSS.supports) return false;
  return (
    CSS.supports('backdrop-filter', 'blur(1px)') ||
    CSS.supports('-webkit-backdrop-filter', 'blur(1px)')
  );
}

export function useGlassQuality(): GlassQuality {
  const { reduced } = useMotionPreference();
  const [webgl2Supported] = useState<boolean>(detectWebGL2);
  const [backdropSupported] = useState<boolean>(supportsBackdropFilter);
  const [isPhone, setIsPhone] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.innerWidth < 768 ||
        (window.matchMedia?.('(pointer: coarse)').matches ?? false)
      : true,
  );
  const [reducedTransparency, setReducedTransparency] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? (window.matchMedia?.('(prefers-reduced-transparency: reduce)').matches ?? false)
      : false,
  );
  // Step down: 0 = full refraction (1.0), 1 = lower refraction (0.35), 2 = frosted fallback.
  const [tier, setTier] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    const widthMq = window.matchMedia?.('(max-width: 767px)');
    const coarseMq = window.matchMedia?.('(pointer: coarse)');
    const transMq = window.matchMedia?.('(prefers-reduced-transparency: reduce)');

    const syncPhone = () => {
      setIsPhone(Boolean(widthMq?.matches) || Boolean(coarseMq?.matches));
    };
    const syncTrans = () => {
      setReducedTransparency(Boolean(transMq?.matches));
    };

    widthMq?.addEventListener('change', syncPhone);
    coarseMq?.addEventListener('change', syncPhone);
    transMq?.addEventListener('change', syncTrans);
    return () => {
      widthMq?.removeEventListener('change', syncPhone);
      coarseMq?.removeEventListener('change', syncPhone);
      transMq?.removeEventListener('change', syncTrans);
    };
  }, []);

  const eligible =
    !isPhone && !reduced && !reducedTransparency && webgl2Supported && backdropSupported && tier < 2;

  useEffect(() => {
    if (!eligible) return;

    let raf = 0;
    let last = performance.now();
    let slowDurationMs = 0;
    let active = true;

    const start = () => {
      if (!active || document.hidden || raf) return;
      slowDurationMs = 0;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const tick = (now: number) => {
      raf = 0;
      if (!active || document.hidden) return;

      const dt = now - last;
      last = now;

      // Ignore background spikes / debugger pauses (> 250ms).
      if (dt > 0 && dt < 250) {
        const thresholdMs = tier === 0 ? 1000 / 38 : 1000 / 30;
        if (dt > thresholdMs) {
          slowDurationMs += dt;
          if (slowDurationMs >= 1500) {
            slowDurationMs = 0;
            setTier((prev) => (prev === 0 ? 1 : 2));
            return;
          }
        } else {
          slowDurationMs = Math.max(0, slowDurationMs - dt * 0.5);
        }
      }

      raf = requestAnimationFrame(tick);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      } else {
        start();
      }
    };

    start();
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      active = false;
      if (raf) cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [eligible, tier]);

  if (!eligible) {
    return { mode: 'frosted', refraction: 0 };
  }

  return {
    mode: 'refractive',
    refraction: tier === 0 ? 1 : 0.35,
  };
}
