import { useCallback, useEffect, useState } from 'react';

const MOTION_STORAGE_KEY = 'motion';
const PAUSED_ATTR = 'data-motion';

export function isMotionPausedByUser(): boolean {
  if (typeof document === 'undefined') return false;
  return document.documentElement.getAttribute(PAUSED_ATTR) === 'paused';
}

export function isMotionReduced(): boolean {
  if (typeof window === 'undefined') return false;
  const systemReduced =
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  return systemReduced || isMotionPausedByUser();
}

export function subscribeMotionChange(callback: () => void): () => void {
  if (typeof document === 'undefined') return () => {};
  const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: [PAUSED_ATTR],
  });
  mq?.addEventListener('change', callback);
  return () => {
    observer.disconnect();
    mq?.removeEventListener('change', callback);
  };
}

function saveMotionPaused(paused: boolean): void {
  try {
    window.localStorage.setItem(MOTION_STORAGE_KEY, paused ? 'paused' : 'active');
  } catch {
    // Storage may be unavailable.
  }
}

export function useMotionPreference() {
  const [paused, setPausedState] = useState<boolean>(isMotionPausedByUser);
  const [reduced, setReduced] = useState<boolean>(isMotionReduced);

  const togglePaused = useCallback(() => {
    const next = !isMotionPausedByUser();
    if (next) {
      document.documentElement.setAttribute(PAUSED_ATTR, 'paused');
    } else {
      document.documentElement.removeAttribute(PAUSED_ATTR);
    }
    saveMotionPaused(next);
    setPausedState(next);
    setReduced(isMotionReduced());
  }, []);

  useEffect(() => {
    return subscribeMotionChange(() => {
      setPausedState(isMotionPausedByUser());
      setReduced(isMotionReduced());
    });
  }, []);

  return { paused, reduced, togglePaused };
}
