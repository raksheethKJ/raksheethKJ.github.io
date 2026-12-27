import {
  Component,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import ParticleText from '@/components/ParticleText';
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
  const [fontLoaded, setFontLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  const isDark = theme === 'dark';
  const themeText = isDark ? '#ECEEF4' : '#12141C';
  const themeHighlight = isDark ? '#FF7A55' : '#C7361A';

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
        fontSize: 'clamp(3rem, 11vw, 8rem)',
        fontWeight: 800,
        lineHeight: 0.98,
      }}
    >
      {/* Real h1 always reserves exact wrapped height and stays visible until particles paint */}
      <h1
        className={`relative z-0 m-0 break-words text-left tracking-[-0.03em] text-foreground transition-opacity duration-200 ${
          hideHeadingVisually ? 'opacity-0' : 'opacity-100'
        }`}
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
              particleSize={2.2}
              density={4}
              color={themeText}
              highlightColor={themeHighlight}
              highlightMode="motion"
              shape="circle"
              intro="gather"
              scatter={190}
              gatherDuration={1600}
              stagger={420}
              clickBurst
              burstStrength={1}
              pointerRepel={42}
              repelRadius={120}
              idleDrift={0.8}
              trigger="mount"
              fontSize="clamp(3rem, 11vw, 8rem)"
              fontWeight={800}
              fontFamily="inherit"
              glow={isDark}
              align="left"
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
