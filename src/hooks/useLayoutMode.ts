import Flip from 'gsap/Flip';
import gsap from 'gsap';
import { useSyncExternalStore } from 'react';

gsap.registerPlugin(Flip);

export type LayoutMode = 'phone' | 'desktop-tablet';

export interface LayoutModeSnapshot {
  mode: LayoutMode;
  isPhone: boolean;
  isNarrowPhone: boolean;
  isLandscapePhone: boolean;
  isCoarsePointer: boolean;
  isWeakDevice: boolean;
  transitionId: number;
}

interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number;
}

export interface PendingModeTransition {
  flipState: Flip.FlipState;
  sectionId: string;
  sectionRatio: number;
}

const PHONE_WIDTH_QUERY = '(max-width: 599px)';
const NARROW_PHONE_QUERY = '(max-width: 359px)';
const LANDSCAPE_PHONE_QUERY = '(pointer: coarse) and (max-height: 499px)';
const COARSE_POINTER_QUERY = '(pointer: coarse)';

const TRACKED_SECTIONS = [
  'hero',
  'story',
  'about',
  'skills',
  'projects',
  'education',
  'courses',
  'contact',
] as const;

let currentSnapshot: LayoutModeSnapshot | null = null;
let pendingTransition: PendingModeTransition | null = null;
let transitionCounter = 0;
let listenersBound = false;
const subscribers = new Set<() => void>();

function detectWeakDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const cores = navigator.hardwareConcurrency;
  const mem = (navigator as NavigatorWithMemory).deviceMemory;
  const lowCores = typeof cores === 'number' && cores > 0 && cores <= 4;
  const lowMem = typeof mem === 'number' && mem > 0 && mem <= 4;
  return lowCores || lowMem;
}

function readSnapshot(): LayoutModeSnapshot {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return {
      mode: 'desktop-tablet',
      isPhone: false,
      isNarrowPhone: false,
      isLandscapePhone: false,
      isCoarsePointer: false,
      isWeakDevice: false,
      transitionId: transitionCounter,
    };
  }

  const widthPhone = window.matchMedia(PHONE_WIDTH_QUERY).matches;
  const isNarrowPhone = window.matchMedia(NARROW_PHONE_QUERY).matches;
  const isLandscapePhone = window.matchMedia(LANDSCAPE_PHONE_QUERY).matches;
  const isCoarsePointer = window.matchMedia(COARSE_POINTER_QUERY).matches;
  const isPhone = widthPhone || isLandscapePhone;

  return {
    mode: isPhone ? 'phone' : 'desktop-tablet',
    isPhone,
    isNarrowPhone,
    isLandscapePhone,
    isCoarsePointer,
    isWeakDevice: detectWeakDevice(),
    transitionId: transitionCounter,
  };
}

function syncRootAttributes(snap: LayoutModeSnapshot): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-layout', snap.isPhone ? 'phone' : 'desktop');
  root.setAttribute('data-pointer', snap.isCoarsePointer ? 'coarse' : 'fine');
  if (snap.isLandscapePhone) {
    root.setAttribute('data-landscape-phone', 'true');
  } else {
    root.removeAttribute('data-landscape-phone');
  }
}

function captureCurrentSection(): { sectionId: string; sectionRatio: number } {
  const vh = Math.max(1, window.innerHeight);
  const probeY = vh * 0.25;
  let bestId = 'hero';
  let bestRatio = 0;

  for (const id of TRACKED_SECTIONS) {
    const el = document.getElementById(id);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    // Handle pinned sections whose wrapper extends across scrollHeight
    if (rect.top <= probeY && rect.bottom >= probeY) {
      const span = Math.max(1, rect.height - vh * 0.5);
      bestId = id;
      bestRatio = Math.min(1, Math.max(0, (probeY - rect.top) / span));
      break;
    }
    if (rect.top <= vh * 0.65) {
      bestId = id;
      bestRatio = 0;
    }
  }

  return { sectionId: bestId, sectionRatio: bestRatio };
}

function ensureSnapshot(): LayoutModeSnapshot {
  if (!currentSnapshot) {
    currentSnapshot = readSnapshot();
    syncRootAttributes(currentSnapshot);
  }
  return currentSnapshot;
}

function handleQueryChange(): void {
  const prev = ensureSnapshot();
  const nextRaw = readSnapshot();

  const layoutCrossed = prev.mode !== nextRaw.mode;
  const anyChanged =
    layoutCrossed ||
    prev.isNarrowPhone !== nextRaw.isNarrowPhone ||
    prev.isLandscapePhone !== nextRaw.isLandscapePhone ||
    prev.isCoarsePointer !== nextRaw.isCoarsePointer;

  if (!anyChanged) return;

  if (layoutCrossed) {
    try {
      const { sectionId, sectionRatio } = captureCurrentSection();
      const flipState = Flip.getState('[data-flip-id]');
      pendingTransition = { flipState, sectionId, sectionRatio };
      transitionCounter += 1;
    } catch {
      pendingTransition = null;
    }
  }

  currentSnapshot = {
    ...nextRaw,
    transitionId: transitionCounter,
  };
  syncRootAttributes(currentSnapshot);

  for (const listener of subscribers) {
    listener();
  }
}

function bindListeners(): void {
  if (listenersBound || typeof window === 'undefined' || !window.matchMedia) return;
  listenersBound = true;
  const queries = [
    PHONE_WIDTH_QUERY,
    NARROW_PHONE_QUERY,
    LANDSCAPE_PHONE_QUERY,
    COARSE_POINTER_QUERY,
  ];
  for (const query of queries) {
    window.matchMedia(query).addEventListener('change', handleQueryChange);
  }
}

function subscribe(callback: () => void): () => void {
  bindListeners();
  subscribers.add(callback);
  return () => {
    subscribers.delete(callback);
  };
}

const SERVER_SNAPSHOT: LayoutModeSnapshot = {
  mode: 'desktop-tablet',
  isPhone: false,
  isNarrowPhone: false,
  isLandscapePhone: false,
  isCoarsePointer: false,
  isWeakDevice: false,
  transitionId: 0,
};

export function consumePendingModeTransition(): PendingModeTransition | null {
  const value = pendingTransition;
  pendingTransition = null;
  return value;
}

export function useLayoutMode(): LayoutModeSnapshot {
  return useSyncExternalStore(subscribe, ensureSnapshot, () => SERVER_SNAPSHOT);
}
