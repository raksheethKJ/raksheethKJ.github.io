import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';
import { Button } from '@/components/Button';
import { GlassSurface } from '@/components/GlassSurface';
import { content } from '@/content';
import { useTheme } from '@/hooks/useTheme';
import { StoryFallback } from '@/scene/StoryFallback';
import { getSceneIndex, type SceneIndex } from '@/scene/storyProgress';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const StoryCanvas = lazy(() => import('@/scene/StoryCanvas'));

export interface StorySectionProps {
  storyAnchorRef: RefObject<HTMLDivElement | null>;
  onSkipStory: () => void;
}

function detectWebGLSupport(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const probe = document.createElement('canvas');
    const gl =
      probe.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      probe.getContext('webgl', { failIfMajorPerformanceCaveat: false });
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function StorySection({ storyAnchorRef, onSkipStory }: StorySectionProps) {
  const { theme } = useTheme();
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const lastSceneRef = useRef<SceneIndex>(0);

  const [activeScene, setActiveScene] = useState<SceneIndex>(0);
  const [webglFailed, setWebglFailed] = useState(false);
  const [webglSupported] = useState<boolean>(detectWebGLSupport);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
      : false,
  );
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );
  const [inView, setInView] = useState(false);
  const [tabVisible, setTabVisible] = useState<boolean>(() =>
    typeof document !== 'undefined' ? !document.hidden : true,
  );

  const useStaticFallback = reducedMotion || !webglSupported || webglFailed;

  const handleWebglUnavailable = useCallback(() => {
    setWebglFailed(true);
  }, []);

  useEffect(() => {
    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const mobileQuery = window.matchMedia?.('(max-width: 767px)');

    const onMotionChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    const onMobileChange = (event: MediaQueryListEvent) => setIsMobile(event.matches);
    const onVisibilityChange = () => setTabVisible(!document.hidden);

    motionQuery?.addEventListener('change', onMotionChange);
    mobileQuery?.addEventListener('change', onMobileChange);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      motionQuery?.removeEventListener('change', onMotionChange);
      mobileQuery?.removeEventListener('change', onMobileChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || useStaticFallback) return;

    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? false);
      },
      { threshold: 0.01, rootMargin: '120px 0px' },
    );
    observer.observe(section);
    return () => {
      observer.disconnect();
    };
  }, [useStaticFallback]);

  useGSAP(
    () => {
      if (useStaticFallback) return;
      const pinEl = pinRef.current;
      if (!pinEl) return;

      const mm = gsap.matchMedia();

      const buildTrigger = (endDistance: string) => {
        ScrollTrigger.create({
          trigger: pinEl,
          start: 'top top',
          end: endDistance,
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            progressRef.current = self.progress;
            const next = getSceneIndex(self.progress);
            if (next !== lastSceneRef.current) {
              lastSceneRef.current = next;
              setActiveScene(next);
            }
          },
        });
      };

      mm.add('(min-width: 768px)', () => {
        buildTrigger('+=400%');
      });

      mm.add('(max-width: 767px)', () => {
        buildTrigger('+=300%');
      });

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef, dependencies: [useStaticFallback] },
  );

  const project1 = content.projects[0];
  const project2 = content.projects[1];
  const project3 = content.projects[2];

  const renderCaption = () => {
    if (activeScene === 0) {
      return (
        <GlassSurface radius="caption" className="max-w-md space-y-2 p-5">
          <h3 className="text-lg font-semibold tracking-tight text-foreground">
            {content.story.arrivalTitle}
          </h3>
          <p className="text-sm leading-relaxed text-foreground">
            {content.profile.summary}
          </p>
        </GlassSurface>
      );
    }

    if (activeScene === 1) {
      return (
        <GlassSurface radius="caption" className="max-w-md space-y-2 p-5">
          <h3 className="text-lg font-semibold tracking-tight text-foreground">
            {project1.title}
          </h3>
          <p className="text-xs text-muted-foreground">{project1.stack.join(' · ')}</p>
          <p className="text-sm leading-relaxed text-foreground">
            {project1.description}
          </p>
        </GlassSurface>
      );
    }

    if (activeScene === 2) {
      return (
        <GlassSurface radius="caption" className="max-w-md space-y-2.5 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-semibold tracking-tight text-foreground">
              {project2.title}
            </h3>
            <span className="rounded-full border border-border bg-surface-elevated px-2.5 py-0.5 text-xs font-medium text-foreground">
              {content.story.fefoLabel}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">{project2.stack.join(' · ')}</p>
          <p className="text-sm leading-relaxed text-foreground">
            {project2.description}
          </p>
          {project2.link ? (
            <a
              href={project2.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm font-medium text-accent underline underline-offset-4 transition-opacity hover:opacity-80"
            >
              {content.story.openRepository}
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </GlassSurface>
      );
    }

    if (activeScene === 3) {
      return (
        <GlassSurface radius="caption" className="max-w-md space-y-2.5 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-semibold tracking-tight text-foreground">
              {project3.title}
            </h3>
            <span className="rounded-full border border-border bg-surface-elevated px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
              {content.story.illustrativeLabel}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">{project3.stack.join(' · ')}</p>
          <p className="text-sm leading-relaxed text-foreground">
            {project3.description}
          </p>
          {project3.link ? (
            <a
              href={project3.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm font-medium text-accent underline underline-offset-4 transition-opacity hover:opacity-80"
            >
              {content.story.openRepository}
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </GlassSurface>
      );
    }

    return null;
  };

  return (
    <section
      id="story"
      ref={sectionRef}
      aria-label={content.story.sectionAriaLabel}
      className="relative z-0 w-full bg-page"
    >
      {/* Entry landing band for the Hero's warm data record scroll handoff */}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-12 sm:px-8">
        <div className="flex items-center gap-4">
          <div
            ref={storyAnchorRef}
            aria-hidden="true"
            className="flex h-9 w-[4.5rem] shrink-0 items-center justify-center rounded-full border border-dashed border-border bg-surface/60"
          />
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
            {content.hero.storyHeading}
          </h2>
        </div>

        {useStaticFallback ? (
          <Button variant="quiet" onClick={onSkipStory}>
            {content.story.skipStory}
          </Button>
        ) : null}
      </div>

      {useStaticFallback ? (
        <StoryFallback />
      ) : (
        <div
          ref={pinRef}
          className="relative h-[100svh] w-full overflow-hidden bg-page"
        >
          <Suspense
            fallback={
              <div className="flex h-full w-full items-center justify-center bg-page px-6 text-center text-sm text-muted-foreground">
                {content.story.arrivalTitle}
              </div>
            }
          >
            <StoryCanvas
              theme={theme}
              progressRef={progressRef}
              active={inView && tabVisible}
              particleCount={isMobile ? 150 : 320}
              onWebglUnavailable={handleWebglUnavailable}
            />
          </Suspense>

          {/* Always-visible Skip story control */}
          <div className="pointer-events-none absolute inset-x-0 top-4 z-20 flex justify-end px-4 md:top-24 md:px-8">
            <Button
              variant="quiet"
              className="pointer-events-auto"
              onClick={onSkipStory}
            >
              {content.story.skipStory}
            </Button>
          </div>

          {/* Real HTML captions over the canvas, one active at a time */}
          <div
            aria-live="polite"
            aria-atomic="true"
            className="pointer-events-none absolute inset-x-0 bottom-24 z-20 flex px-4 md:bottom-8 md:px-8"
          >
            {activeScene < 4 ? (
              <div className="pointer-events-auto w-full md:w-auto">
                {renderCaption()}
              </div>
            ) : null}
          </div>

          {/* Scene 5 identity card text aligned cleanly over the bevelled matte 3D card */}
          {activeScene === 4 ? (
            <div
              aria-live="polite"
              className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-6"
            >
              <div className="pointer-events-auto max-w-xs text-center">
                <p className="font-[family-name:var(--font-heading)] text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  {content.profile.name}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {content.story.deliverySubline}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}
