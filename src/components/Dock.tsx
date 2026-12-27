import {
  Suspense,
  lazy,
  useEffect,
  useRef,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { FrostedGlass } from '@/components/FrostedGlass';
import { GlassErrorBoundary } from '@/components/GlassErrorBoundary';
import { useGlassQuality } from '@/hooks/useGlassQuality';
import { useLayoutMode } from '@/hooks/useLayoutMode';
import { isMotionReduced, subscribeMotionChange } from '@/hooks/useMotionPreference';
import { cn } from '@/lib/utils';

const LazyRefractiveDockShell = lazy(
  () => import('@/components/RefractiveDockShell'),
);

export interface DockItemData {
  id: string;
  label: string;
  icon: ReactNode;
  href?: string;
  active?: boolean;
  onClick?: () => void;
}

export interface DockSpring {
  mass?: number;
  stiffness?: number;
  damping?: number;
}

export interface DockProps {
  items: DockItemData[];
  ariaLabel: string;
  activeIndex?: number;
  onSelectIndex?: (index: number) => void;
  trailing?: ReactNode;
  baseItemSize?: number;
  magnification?: number;
  distance?: number;
  spring?: DockSpring;
  className?: string;
}

interface MotionState {
  scale: number;
  velocity: number;
  lift: number;
  rise: number;
  launch: number;
  gravity: number;
  hopping: boolean;
  drawn: string;
}

const DEFAULT_SPRING: Required<DockSpring> = {
  mass: 0.7,
  stiffness: 240,
  damping: 20,
};

const HOP_SCALE = 0.22;
const HOP_TIME = 0.34;
const GAP_PX = 4;

/*
 * Adapted from @react-bits/Dock-TS-TW:
 * - Uses transform + opacity only (no per-frame width/height layout mutations).
 * - Uses .material-glass (static blur with -webkit- prefix and solid fallback).
 * - Uses CSS theme variables instead of hardcoded palettes.
 * - Pauses loops on visibilitychange and stays static on prefers-reduced-motion.
 * - Hover magnification activates on pointer-fine input only so touch taps stay crisp.
 */
export function Dock({
  items,
  ariaLabel,
  activeIndex,
  onSelectIndex,
  trailing,
  baseItemSize = 44,
  magnification = 56,
  distance = 132,
  spring,
  className,
}: DockProps) {
  const { mode, refraction } = useGlassQuality();
  const { isPhone, isNarrowPhone, isLandscapePhone, isCoarsePointer } = useLayoutMode();
  const useRefractive = mode === 'refractive' && !isPhone && !isCoarsePointer;
  const splitUtilitiesToTop = isPhone && isNarrowPhone;
  const resolvedActiveIndex =
    activeIndex !== undefined
      ? activeIndex
      : Math.max(0, items.findIndex((item) => item.active));
  const navRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLElement | null>>([]);
  const tileRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const wakeRef = useRef<(() => void) | null>(null);
  const hopRef = useRef<((index: number) => void) | null>(null);

  const settingsRef = useRef({
    count: items.length,
    base: baseItemSize,
    peakScale: Math.max(1, magnification / Math.max(1, baseItemSize)),
    distance: Math.max(1, distance),
    mass: Math.max(0.05, spring?.mass ?? DEFAULT_SPRING.mass),
    stiffness: Math.max(1, spring?.stiffness ?? DEFAULT_SPRING.stiffness),
    damping: Math.max(0, spring?.damping ?? DEFAULT_SPRING.damping),
  });

  useEffect(() => {
    settingsRef.current = {
      count: items.length,
      base: baseItemSize,
      peakScale: Math.max(1, magnification / Math.max(1, baseItemSize)),
      distance: Math.max(1, distance),
      mass: Math.max(0.05, spring?.mass ?? DEFAULT_SPRING.mass),
      stiffness: Math.max(1, spring?.stiffness ?? DEFAULT_SPRING.stiffness),
      damping: Math.max(0, spring?.damping ?? DEFAULT_SPRING.damping),
    };
    wakeRef.current?.();
  });

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    const pointerQuery = window.matchMedia?.('(hover: hover) and (pointer: fine)');
    const states = new Map<number, MotionState>();
    const pointer = { x: 0, y: 0, inside: false };
    let focusedIndex = -1;
    let raf = 0;
    let last = 0;
    let alive = true;

    const getState = (index: number): MotionState => {
      let state = states.get(index);
      if (!state) {
        state = {
          scale: 1,
          velocity: 0,
          lift: 0,
          rise: 0,
          launch: 0,
          gravity: 0,
          hopping: false,
          drawn: '',
        };
        states.set(index, state);
      }
      return state;
    };

    const isMobileBottom = () =>
      document.documentElement.getAttribute('data-layout') === 'phone';

    const applyRest = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      last = 0;
      for (let i = 0; i < settingsRef.current.count; i += 1) {
        const state = getState(i);
        state.scale = 1;
        state.velocity = 0;
        state.lift = 0;
        state.rise = 0;
        state.hopping = false;
        state.drawn = '1.00 0.00';
        const tile = tileRefs.current[i];
        if (tile) {
          tile.style.transform = 'translate3d(0px, 0px, 0) scale(1)';
        }
      }
    };

    const tick = (now: number) => {
      raf = 0;
      if (!alive || document.hidden || isMotionReduced()) {
        applyRest();
        return;
      }

      const s = settingsRef.current;
      const dt = Math.min(1 / 30, Math.max(0.001, (now - last) / 1000));
      last = now;

      const railRect = rail.getBoundingClientRect();
      const railCenter = railRect.left + railRect.width / 2;
      const totalWidth = s.count * s.base + Math.max(0, s.count - 1) * GAP_PX;
      const start = -totalWidth / 2;

      let focusX: number | null = null;
      if (pointer.inside && pointerQuery?.matches) {
        focusX = pointer.x - railCenter;
      } else if (focusedIndex >= 0 && focusedIndex < s.count) {
        focusX = start + focusedIndex * (s.base + GAP_PX) + s.base / 2;
      }

      const steps = Math.max(1, Math.ceil(dt * 180));
      const h = dt / steps;
      const k = s.stiffness / s.mass;
      const c = s.damping / s.mass;
      const liftDir = isMobileBottom() ? -1 : 1;
      let moving = false;

      for (let i = 0; i < s.count; i += 1) {
        const tile = tileRefs.current[i];
        if (!tile) continue;
        const state = getState(i);
        const itemCenter = start + i * (s.base + GAP_PX) + s.base / 2;
        const reach = focusX === null ? 1 : Math.abs(focusX - itemCenter) / s.distance;
        const factor = reach < 1 ? Math.cos((reach * Math.PI) / 2) ** 2 : 0;
        const targetScale = 1 + (s.peakScale - 1) * factor;

        for (let step = 0; step < steps; step += 1) {
          state.velocity = (state.velocity + h * k * (targetScale - state.scale)) / (1 + h * c + h * h * k);
          state.scale += state.velocity * h;
          if (!state.hopping) continue;
          state.rise -= state.gravity * h;
          state.lift += state.rise * h;
          if (state.lift > 0) continue;
          state.lift = 0;
          state.rise *= -0.32;
          if (state.rise < state.launch * 0.2) {
            state.rise = 0;
            state.hopping = false;
          }
        }

        if (Math.abs(state.velocity) < 0.002 && Math.abs(targetScale - state.scale) < 0.002) {
          state.scale = targetScale;
          state.velocity = 0;
        } else {
          moving = true;
        }
        if (state.hopping) moving = true;

        const scaleVal = Math.max(0.85, state.scale);
        const yOffset = (liftDir * state.lift) + liftDir * ((scaleVal - 1) * s.base * 0.22);
        const drawn = `${scaleVal.toFixed(3)} ${yOffset.toFixed(2)}`;
        if (drawn === state.drawn) continue;
        state.drawn = drawn;
        tile.style.transform = `translate3d(0px, ${yOffset.toFixed(2)}px, 0) scale(${scaleVal.toFixed(3)})`;
      }

      if (moving) raf = requestAnimationFrame(tick);
      else last = 0;
    };

    const wake = () => {
      if (raf || !alive || document.hidden || isMotionReduced()) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    wakeRef.current = wake;
    hopRef.current = (index: number) => {
      if (isMotionReduced() || document.hidden) return;
      const state = getState(index);
      if (state.hopping) return;
      const height = settingsRef.current.base * HOP_SCALE;
      state.gravity = (8 * height) / (HOP_TIME * HOP_TIME);
      state.launch = (state.gravity * HOP_TIME) / 2;
      state.rise = state.launch;
      state.hopping = true;
      wake();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || !pointerQuery?.matches || document.hidden) return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.inside = true;
      wake();
    };

    const onPointerLeave = () => {
      pointer.inside = false;
      wake();
    };

    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      const index = itemRefs.current.findIndex((node) => node && target && node.contains(target));
      if (index >= 0 && pointerQuery?.matches) {
        focusedIndex = index;
        wake();
      }
    };

    const onFocusOut = (event: FocusEvent) => {
      if (!rail.contains(event.relatedTarget as Node | null)) {
        focusedIndex = -1;
        wake();
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        pointer.inside = false;
        applyRest();
      }
    };

    const unsubscribeMotion = subscribeMotionChange(() => {
      if (isMotionReduced()) applyRest();
    });

    rail.addEventListener('pointermove', onPointerMove);
    rail.addEventListener('pointerleave', onPointerLeave);
    rail.addEventListener('focusin', onFocusIn);
    rail.addEventListener('focusout', onFocusOut);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      wakeRef.current = null;
      hopRef.current = null;
      rail.removeEventListener('pointermove', onPointerMove);
      rail.removeEventListener('pointerleave', onPointerLeave);
      rail.removeEventListener('focusin', onFocusIn);
      rail.removeEventListener('focusout', onFocusOut);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      unsubscribeMotion();
    };
  }, [useRefractive]);

  const handlePress = (index: number, event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === 'touch') return;
    hopRef.current?.(index);
  };

  const renderRailItems = (gapPx: number) => (
    <div
      ref={railRef}
      className="flex items-center"
      style={{ gap: `${gapPx}px` }}
    >
      {items.map((item, index) => {
        const tileClasses = cn(
          'relative inline-flex size-full items-center justify-center rounded-[var(--radius-control)] border text-foreground transition-[opacity] duration-150',
          item.active
            ? 'border-[var(--neu-accent-border)] bg-accent text-accent-foreground'
            : 'border-border/80 bg-[var(--surface-elevated)]/85 text-foreground group-hover:opacity-95',
        );

        const showHoverTooltip = !isPhone && !isCoarsePointer;
        const tooltipClasses = cn(
          'pointer-events-none absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[var(--radius-input)] border border-[var(--glass-outer-border)] bg-[var(--glass-fallback)] px-2.5 py-1 text-xs font-medium text-foreground opacity-0 shadow-sm transition-[opacity,transform] duration-150 motion-reduce:transition-none',
          isPhone
            ? 'bottom-full mb-2.5 translate-y-1'
            : 'top-full mt-2.5 -translate-y-1',
          showHoverTooltip
            ? 'group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100'
            : 'group-focus-visible:translate-y-0 group-focus-visible:opacity-100',
        );

        const sharedClassName =
          'group relative m-0 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-control)] border-0 bg-transparent p-0 select-none [-webkit-tap-highlight-color:transparent]';

        const inner = (
          <>
            <span
              ref={(el) => {
                tileRefs.current[index] = el;
              }}
              className={tileClasses}
            >
              {item.icon}
            </span>
            {item.active ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-accent"
              />
            ) : null}
            <span role="tooltip" className={tooltipClasses}>
              {item.label}
            </span>
          </>
        );

        if (item.href) {
          return (
            <a
              key={item.id}
              ref={(el) => {
                itemRefs.current[index] = el;
              }}
              href={item.href}
              aria-label={item.label}
              aria-current={item.active ? 'page' : undefined}
              onPointerDown={(event) => handlePress(index, event)}
              onClick={item.onClick}
              className={sharedClassName}
            >
              {inner}
            </a>
          );
        }

        return (
          <button
            key={item.id}
            ref={(el) => {
              itemRefs.current[index] = el;
            }}
            type="button"
            aria-label={item.label}
            aria-current={item.active ? 'page' : undefined}
            onPointerDown={(event) => handlePress(index, event)}
            onClick={item.onClick}
            className={sharedClassName}
          >
            {inner}
          </button>
        );
      })}
    </div>
  );

  // Unified single bottom glass dock on phone (>=360px); split utility bar only on narrow (<360px).
  if (isPhone) {
    const unifiedGap = splitUtilitiesToTop ? 6 : 2;
    return (
      <>
        {trailing && splitUtilitiesToTop ? (
          <div
            data-flip-id="dock-utility"
            className="pointer-events-none fixed top-[max(0.6rem,env(safe-area-inset-top))] right-[max(0.6rem,env(safe-area-inset-right))] z-40"
          >
            <FrostedGlass
              radius="dock"
              className="pointer-events-auto flex h-[54px] items-center gap-1 rounded-[27px] px-1.5"
            >
              {trailing}
            </FrostedGlass>
          </div>
        ) : null}

        <nav
          ref={navRef}
          aria-label={ariaLabel}
          className={cn(
            'pointer-events-none fixed inset-x-0 bottom-[max(0.6rem,env(safe-area-inset-bottom))] z-40 flex justify-center pl-[max(0.5rem,env(safe-area-inset-left))] pr-[max(0.5rem,env(safe-area-inset-right))] text-foreground',
            className,
          )}
        >
          <div data-flip-id="dock-shell" className="pointer-events-auto max-w-full">
            <FrostedGlass
              radius="dock"
              className={cn(
                'flex max-w-full items-center rounded-[31px] px-2',
                isLandscapePhone ? 'h-[54px]' : 'h-[60px]',
                splitUtilitiesToTop ? 'gap-0' : 'gap-1',
              )}
            >
              {renderRailItems(unifiedGap)}
              {trailing && !splitUtilitiesToTop ? (
                <>
                  <span aria-hidden="true" className="mx-0.5 h-6 w-px shrink-0 bg-border" />
                  <div className="flex shrink-0 items-center gap-0.5">{trailing}</div>
                </>
              ) : null}
            </FrostedGlass>
          </div>
        </nav>
      </>
    );
  }

  const frostedNav = (
    <FrostedGlass
      radius="dock"
      className="pointer-events-auto flex h-[62px] max-w-full items-center rounded-[31px] px-2.5"
    >
      {renderRailItems(GAP_PX)}
    </FrostedGlass>
  );

  return (
    <nav
      ref={navRef}
      aria-label={ariaLabel}
      className={cn(
        'pointer-events-none fixed inset-x-0 top-[max(1rem,env(safe-area-inset-top))] z-40 flex items-center justify-center gap-2 px-3 text-foreground',
        className,
      )}
    >
      <div data-flip-id="dock-shell" className="pointer-events-auto flex items-center gap-2">
        {useRefractive ? (
          <GlassErrorBoundary fallback={frostedNav}>
            <Suspense fallback={frostedNav}>
              <LazyRefractiveDockShell
                items={items}
                activeIndex={resolvedActiveIndex}
                onSelectIndex={onSelectIndex}
                refraction={refraction}
                gapPx={GAP_PX}
              />
            </Suspense>
          </GlassErrorBoundary>
        ) : (
          frostedNav
        )}

        {trailing ? (
          <FrostedGlass
            radius="dock"
            className="pointer-events-auto flex h-[62px] shrink-0 items-center gap-1.5 rounded-[31px] px-2.5"
          >
            {trailing}
          </FrostedGlass>
        ) : null}
      </div>
    </nav>
  );
}

export default Dock;
