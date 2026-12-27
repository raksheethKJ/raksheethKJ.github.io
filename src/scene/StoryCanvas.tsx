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
  particleCount: number;
  onWebglUnavailable: () => void;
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
  particleCount,
  onWebglUnavailable,
}: StoryCanvasProps) {
  const pointerRef = useRef({ x: 0, y: 0 });
  const cleanupRef = useRef<(() => void) | null>(null);
  const [contextLost, setContextLost] = useState(false);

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

  return (
    <div className="relative h-full w-full">
      <div
        className={
          contextLost
            ? 'pointer-events-none absolute inset-0 opacity-0'
            : 'absolute inset-0'
        }
        aria-hidden={contextLost || undefined}
      >
        <CanvasErrorBoundary onError={onWebglUnavailable} fallback={<StoryFallback />}>
          <Canvas
            dpr={[1, 1.5]}
            camera={{ fov: 38, near: 0.1, far: 45, position: [-0.6, 2.2, 8.6] }}
            frameloop={active && !contextLost ? 'always' : 'demand'}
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
            className="h-full w-full"
          >
            <StoryScene
              theme={theme}
              progressRef={progressRef}
              pointerRef={pointerRef}
              particleCount={particleCount}
            />
          </Canvas>
        </CanvasErrorBoundary>
      </div>

      {contextLost ? (
        <div className="absolute inset-0 overflow-y-auto bg-page">
          <StoryFallback />
        </div>
      ) : null}
    </div>
  );
}
