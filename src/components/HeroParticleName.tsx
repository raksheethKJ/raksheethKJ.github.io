import {
  Component,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import ParticleText from '@/components/ParticleText';
import { useLayoutMode } from '@/hooks/useLayoutMode';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { useTheme } from '@/hooks/useTheme';

export interface HeroParticleNameProps {
  text: string;
}

interface BoundaryState {
  failed: boolean;
}

class ParticleErrorBoundary extends Component<
  { onError: () => void; children: ReactNode },
  BoundaryState
> {
  state: BoundaryState = { failed: false };

  static getDerivedStateFromError(): BoundaryState {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

export function HeroParticleName({ text }: HeroParticleNameProps) {
  const { theme } = useTheme();
  const { reduced } = useMotionPreference();
  const { isPhone, isLandscapePhone, isWeakDevice } = useLayoutMode();
  const [fontLoaded, setFontLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  const isDark = theme === 'dark';
  const themeText = isDark ? '#ECEEF4' : '#12141C';
  const themeHighlight = isDark ? '#FF7A55' : '#C7361A';
  const fontSize = isPhone
    ? isLandscapePhone
      ? 'clamp(2rem, 6.2vw, 2.75rem)'
      : 'clamp(2.25rem, 11.2vw, 3.25rem)'
    : 'clamp(3rem, 11vw, 8rem)';
  const particleCap = isPhone ? (isWeakDevice ? 240 : 400) : undefined;

  useEffect(() => {
    let active = true;
    const loadHeadingFont = async () => {
      if (!('fonts' in document)) {
        if (active) setFontLoaded(true);
        return;
      }
      try {
        await document.fonts.load('800 64px "Bricolage Grotesque"');
        await document.fonts.ready;
      } catch {
        // Proceed with fallback font check if fonts API rejects.
      }
      if (active) setFontLoaded(true);
    };
    void loadHeadingFont();
    return () => {
      active = false;
    };
  }, []);

  const handleReady = useCallback((isReady: boolean) => {
    setReady(isReady);
    if (!isReady) {
      setFailed(true);
    }
  }, []);

  const handleError = useCallback(() => {
    setFailed(true);
    setReady(false);
  }, []);

  const showParticles = !reduced && fontLoaded && !failed;
  const hideHeadingVisually = showParticles && ready;

  return (
    <div
      className="relative w-full"
      style={{
        fontFamily: 'var(--font-heading)',
        fontSize,
        fontWeight: 800,
        lineHeight: 0.98,
      }}
    >
      {/* Real h1 always reserves exact wrapped height and stays visible until particles paint */}
      <h1
        className={`relative z-0 m-0 break-words tracking-[-0.03em] text-foreground transition-opacity duration-200 ${
          isPhone && !isLandscapePhone ? 'text-center' : 'text-left'
        } ${hideHeadingVisually ? 'opacity-0' : 'opacity-100'}`}
        style={{
          fontFamily: 'inherit',
          fontSize: 'inherit',
          fontWeight: 'inherit',
          lineHeight: 'inherit',
        }}
      >
        {text}
      </h1>

      {showParticles ? (
        <div
          className="absolute inset-0 z-10 overflow-visible"
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          <ParticleErrorBoundary onError={handleError}>
            <ParticleText
              text={text}
              particleSize={isPhone ? 2.4 : 2.2}
              density={isPhone ? 5 : 4}
              maxParticles={particleCap}
              color={themeText}
              highlightColor={themeHighlight}
              highlightMode="motion"
              shape="circle"
              intro="gather"
              scatter={isPhone ? 110 : 190}
              gatherDuration={isPhone ? 1200 : 1600}
              stagger={isPhone ? 260 : 420}
              clickBurst
              burstStrength={1}
              pointerRepel={isPhone ? 0 : 42}
              repelRadius={120}
              idleDrift={isPhone ? 0.45 : 0.8}
              trigger="mount"
              fontSize={fontSize}
              fontWeight={800}
              fontFamily="inherit"
              glow={isDark && !isPhone}
              align={isPhone && !isLandscapePhone ? 'center' : 'left'}
              hideSrLabel
              onReady={handleReady}
              className="h-full w-full"
            />
          </ParticleErrorBoundary>
        </div>
      ) : null}
    </div>
  );
}
