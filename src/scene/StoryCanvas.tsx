import { Canvas } from '@react-three/fiber';
import {
  Component,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import type { Theme } from '@/hooks/useTheme';
import { StoryFallback } from '@/scene/StoryFallback';
import { StoryScene } from '@/scene/StoryScene';

export interface StoryCanvasProps {
  theme: Theme;
  progressRef: RefObject<number>;
  active: boolean;
  paused: boolean;
  isPhone: boolean;
  isLandscapePhone: boolean;
  isWeakDevice: boolean;
  particleCount: number;
  onWebglUnavailable: () => void;
  onViewProjects: () => void;
  onContact: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<
  { onError: () => void; fallback: ReactNode; children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export default function StoryCanvas({
  theme,
  progressRef,
  active,
  paused,
  isPhone,
  isLandscapePhone,
  isWeakDevice,
  particleCount,
  onWebglUnavailable,
  onViewProjects,
  onContact,
}: StoryCanvasProps) {
  const pointerRef = useRef({ x: 0, y: 0 });
  const cleanupRef = useRef<(() => void) | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [useReflector, setUseReflector] = useState(true);
  const reflectorActive = !isPhone && !isWeakDevice && useReflector;

  useEffect(() => {
    if (isPhone || isWeakDevice || !active || paused || !useReflector) return;

    // Step down off the extra reflection pass if sustained FPS drops under 34fps.
    let raf = 0;
    let last = performance.now();
    let slowMs = 0;
    let alive = true;

    const tick = (now: number) => {
      raf = 0;
      if (!alive || document.hidden) return;
      const dt = now - last;
      last = now;
      if (dt > 0 && dt < 250) {
        if (dt > 1000 / 34) {
          slowMs += dt;
          if (slowMs >= 1500) {
            setUseReflector(false);
            return;
          }
        } else {
          slowMs = Math.max(0, slowMs - dt * 0.5);
        }
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      alive = false;
      if (raf) cancelAnimationFrame(raf);
    };
  }, [active, isPhone, isWeakDevice, paused, useReflector]);

  useEffect(() => {
    const pointerQuery = window.matchMedia?.('(hover: hover) and (pointer: fine)');
    if (!pointerQuery?.matches) return;

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || document.hidden) return;
      const nx = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (event.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointerRef.current.x = Math.max(-1, Math.min(1, nx));
      pointerRef.current.y = Math.max(-1, Math.min(1, ny));
    };

    const onLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, []);

  const fallback = (
    <StoryFallback onViewProjects={onViewProjects} onContact={onContact} />
  );

  return (
    <div className="relative h-full w-full touch-pan-y">
      <div
        className={
          contextLost
            ? 'pointer-events-none absolute inset-0 touch-pan-y opacity-0'
            : 'absolute inset-0 touch-pan-y'
        }
        aria-hidden={contextLost || undefined}
      >
        <CanvasErrorBoundary onError={onWebglUnavailable} fallback={fallback}>
          <Canvas
            dpr={[1, 1.5]}
            resize={{ debounce: 150 }}
            camera={{ fov: 36, near: 0.1, far: 50, position: [0, 0.35, 3.6] }}
            frameloop={active && !contextLost ? 'always' : 'demand'}
            style={{ touchAction: 'pan-y' }}
            gl={{
              antialias: true,
              alpha: false,
              powerPreference: 'high-performance',
            }}
            onCreated={({ gl }) => {
              const canvas = gl.domElement;
              const handleLost = (event: Event) => {
                event.preventDefault();
                setContextLost(true);
              };
              const handleRestored = () => {
                setContextLost(false);
              };
              canvas.addEventListener('webglcontextlost', handleLost);
              canvas.addEventListener('webglcontextrestored', handleRestored);
              cleanupRef.current = () => {
                canvas.removeEventListener('webglcontextlost', handleLost);
                canvas.removeEventListener('webglcontextrestored', handleRestored);
              };
            }}
            className="h-full w-full touch-pan-y"
          >
            <StoryScene
              theme={theme}
              progressRef={progressRef}
              pointerRef={pointerRef}
              particleCount={particleCount}
              paused={paused}
              isPhone={isPhone}
              isLandscapePhone={isLandscapePhone}
              useReflector={reflectorActive}
            />
          </Canvas>
        </CanvasErrorBoundary>
      </div>

      {contextLost ? (
        <div className="absolute inset-0 overflow-y-auto bg-page">{fallback}</div>
      ) : null}
    </div>
  );
}
