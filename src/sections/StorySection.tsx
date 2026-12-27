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
import { content } from '@/content';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { useTheme } from '@/hooks/useTheme';
import { StoryFallback } from '@/scene/StoryFallback';
import { STORY_PALETTES } from '@/scene/storyPalette';
import {
  RAIL_STOPS,
  SCENE_IDS,
  getSceneIndex,
  rangeProgress,
  type SceneIndex,
} from '@/scene/storyProgress';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const StoryCanvas = lazy(() => import('@/scene/StoryCanvas'));

export interface StorySectionProps {
  storyAnchorRef: RefObject<HTMLDivElement | null>;
  onSkipStory: () => void;
  onContact: () => void;
  onScrollToPosition: (y: number) => void;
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

export function StorySection({
  storyAnchorRef,
  onSkipStory,
  onContact,
  onScrollToPosition,
}: StorySectionProps) {
  const { theme } = useTheme();
  const { paused } = useMotionPreference();
  const palette = STORY_PALETTES[theme];

  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const topBarRef = useRef<HTMLDivElement>(null);
  const bottomBarRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const progressRef = useRef(0);
  const lastSceneRef = useRef<SceneIndex>(0);

  const [activeScene, setActiveScene] = useState<SceneIndex>(0);
  const [webglFailed, setWebglFailed] = useState(false);
  const [webglSupported] = useState<boolean>(detectWebGLSupport);
  const [systemReduced, setSystemReduced] = useState<boolean>(() =>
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

  const useStaticFallback = systemReduced || !webglSupported || webglFailed;

  const handleWebglUnavailable = useCallback(() => {
    setWebglFailed(true);
  }, []);

  useEffect(() => {
    const mobileQuery = window.matchMedia?.('(max-width: 767px)');
    const reducedQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');

    const onMobileChange = (event: MediaQueryListEvent) => setIsMobile(event.matches);
    const onReducedChange = (event: MediaQueryListEvent) => setSystemReduced(event.matches);
    const onVisibilityChange = () => setTabVisible(!document.hidden);

    mobileQuery?.addEventListener('change', onMobileChange);
    reducedQuery?.addEventListener('change', onReducedChange);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      mobileQuery?.removeEventListener('change', onMobileChange);
      reducedQuery?.removeEventListener('change', onReducedChange);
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
      if (useStaticFallback) {
        triggerRef.current = null;
        return;
      }
      const pinEl = pinRef.current;
      if (!pinEl) return;

      const updateLetterbox = (p: number) => {
        const barIn = rangeProgress(p, 0.0, 0.055);
        const barOut = 1 - rangeProgress(p, 0.935, 0.995);
        const scaleY = barIn * barOut;
        const transform = `scaleY(${scaleY.toFixed(4)})`;
        if (topBarRef.current) topBarRef.current.style.transform = transform;
        if (bottomBarRef.current) bottomBarRef.current.style.transform = transform;
      };

      const mm = gsap.matchMedia();

      const buildTrigger = (endDistance: string) => {
        const st = ScrollTrigger.create({
          trigger: pinEl,
          start: 'top top',
          end: endDistance,
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            progressRef.current = self.progress;
            updateLetterbox(self.progress);
            const next = getSceneIndex(self.progress);
            if (next !== lastSceneRef.current) {
              lastSceneRef.current = next;
              setActiveScene(next);
            }
          },
        });
        triggerRef.current = st;
        updateLetterbox(st.progress);
      };

      mm.add('(min-width: 768px)', () => {
        buildTrigger('+=560%');
      });

      mm.add('(max-width: 767px)', () => {
        buildTrigger('+=420%');
      });

      return () => {
        triggerRef.current = null;
        mm.revert();
      };
    },
    { scope: sectionRef, dependencies: [useStaticFallback] },
  );

  const handleJumpToProgress = useCallback(
    (progress: number) => {
      const st = triggerRef.current;
      if (!st) return;
      const y = st.start + (st.end - st.start) * progress;
      onScrollToPosition(y);
    },
    [onScrollToPosition],
  );

  const railLabelMap: Record<(typeof RAIL_STOPS)[number]['id'], string> = {
    chaos: content.story.railChaos,
    gate: content.story.railGate,
    pharmacy: content.story.railPharmacy,
    insight: content.story.railInsight,
    collapse: content.story.railCollapse,
  };

  const sceneHue = (() => {
    switch (activeScene) {
      case 1:
        return palette.chaos;
      case 2:
        return palette.gate;
      case 3:
        return palette.pharmacy;
      case 4:
        return palette.insight;
      case 5:
        return palette.deliveryEdge;
      case 6:
        return palette.deliveryEdge;
      default:
        return palette.chaos;
    }
  })();

  const project2 = content.projects[1];
  const project3 = content.projects[2];

  const captionData: {
    title: string;
    line: string;
    badge?: string;
    link?: string;
  } | null = (() => {
    if (activeScene === 0) {
      return {
        title: content.story.openingTitle,
        line: content.story.openingLine,
      };
    }
    if (activeScene === 1) {
      return {
        title: content.story.chaosTitle,
        line: content.story.chaosLine,
      };
    }
    if (activeScene === 2) {
      return {
        title: content.story.gateTitle,
        line: content.story.gateLine,
      };
    }
    if (activeScene === 3) {
      return {
        title: content.story.pharmacyTitle,
        line: content.story.pharmacyLine,
        badge: content.story.fefoLabel,
        link: project2.link,
      };
    }
    if (activeScene === 4) {
      return {
        title: content.story.insightTitle,
        line: content.story.insightLine,
        badge: content.story.illustrativeLabel,
        link: project3.link,
      };
    }
    if (activeScene === 5) {
      return {
        title: content.story.collapseTitle,
        line: content.story.collapseLine,
      };
    }
    return null;
  })();

  const barBg = palette.isDark ? '#020305' : '#12141c';
  const glassSurfaceStyle = palette.isDark
    ? 'border-[#f2f3f7]/20 bg-[#07080c]/78 text-[#f2f3f7]'
    : 'border-[#12141c]/15 bg-[#faf5ec]/88 text-[#12141c]';
  const chromeStyle = palette.isDark
    ? 'border-[#f2f3f7]/24 bg-[#07080c]/80 text-[#f2f3f7] hover:bg-[#141722]/90'
    : 'border-[#12141c]/20 bg-[#ffffff]/88 text-[#12141c] hover:bg-[#eef1f8]';

  return (
    <section
      id="story"
      ref={sectionRef}
      aria-label={content.story.sectionAriaLabel}
      className="relative z-0 w-full bg-page"
    >
      {/* Entry landing band for the Hero's warm data record scroll handoff */}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-10 sm:px-8">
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
        <StoryFallback onViewProjects={onSkipStory} onContact={onContact} />
      ) : (
        <div
          ref={pinRef}
          data-scene={SCENE_IDS[activeScene]}
          className="relative h-[100svh] w-full overflow-hidden"
          style={{ backgroundColor: palette.stage, color: palette.text }}
        >
          <Suspense
            fallback={
              <div className="flex h-full w-full items-center justify-center px-6 text-center text-sm opacity-75">
                {content.story.openingTitle}
              </div>
            }
          >
            <StoryCanvas
              theme={theme}
              progressRef={progressRef}
              active={inView && tabVisible}
              paused={paused}
              isMobile={isMobile}
              particleCount={isMobile ? 300 : 700}
              onWebglUnavailable={handleWebglUnavailable}
              onViewProjects={onSkipStory}
              onContact={onContact}
            />
          </Suspense>

          {/* Thin cinematic letterbox bars strictly behind all controls */}
          <div
            ref={topBarRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[2.4svh] min-h-[16px] origin-top md:h-[4.2svh] md:min-h-[28px]"
            style={{ backgroundColor: barBg, transform: 'scaleY(0)' }}
          />
          <div
            ref={bottomBarRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[2.4svh] min-h-[16px] origin-bottom md:h-[4.2svh] md:min-h-[28px]"
            style={{ backgroundColor: barBg, transform: 'scaleY(0)' }}
          />

          {/* Always-visible Skip story control */}
          <div className="pointer-events-none absolute inset-x-0 top-[max(0.75rem,calc(2.4svh+0.6rem))] z-30 flex justify-end px-4 md:top-[max(1rem,calc(4.2svh+0.75rem))] md:px-8">
            <button
              type="button"
              onClick={onSkipStory}
              className={`pointer-events-auto inline-flex h-10 cursor-pointer items-center justify-center rounded-full border px-4 text-sm font-medium backdrop-blur-md transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${chromeStyle}`}
            >
              {content.story.skipStory}
            </button>
          </div>

          {/* Captions: left third on desktop, compact bottom sheet on mobile */}
          <div
            aria-live="polite"
            aria-atomic="true"
            className="pointer-events-none absolute inset-x-3 bottom-[8.15rem] z-20 md:inset-x-auto md:top-1/2 md:bottom-auto md:left-10 md:w-[min(32vw,25rem)] md:-translate-y-1/2"
          >
            {captionData ? (
              <div
                className={
                  activeScene === 0
                    ? `pointer-events-auto rounded-2xl border px-4 py-3.5 backdrop-blur-md md:rounded-none md:border-0 md:bg-transparent md:px-0 md:py-0 md:backdrop-blur-none ${glassSurfaceStyle}`
                    : `pointer-events-auto rounded-2xl border px-4 py-3.5 backdrop-blur-md md:px-6 md:py-5 ${glassSurfaceStyle}`
                }
              >
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-7 w-[3px] shrink-0 rounded-full md:h-9"
                    style={{ backgroundColor: sceneHue }}
                  />
                  <div className="min-w-0 space-y-1.5 md:space-y-2">
                    <h3 className="font-[family-name:var(--font-heading)] text-xl leading-[1.08] font-semibold tracking-tight sm:text-2xl md:text-4xl">
                      {captionData.title}
                    </h3>
                    <p className="text-sm leading-snug opacity-88 md:text-base md:leading-relaxed">
                      {captionData.line}
                    </p>
                    {captionData.badge || captionData.link ? (
                      <div className="flex flex-wrap items-center gap-2.5 pt-1">
                        {captionData.badge ? (
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                              palette.isDark
                                ? 'border-[#f2f3f7]/25 bg-[#f2f3f7]/10 text-[#f2f3f7]'
                                : 'border-[#12141c]/20 bg-[#12141c]/6 text-[#12141c]'
                            }`}
                          >
                            {captionData.badge}
                          </span>
                        ) : null}
                        {captionData.link ? (
                          <a
                            href={captionData.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium underline underline-offset-4 transition-opacity hover:opacity-80 md:text-sm"
                          >
                            {content.story.openRepository}
                            <ArrowUpRight className="size-3.5" aria-hidden="true" />
                          </a>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {/* Scene 6 Delivery card overlay — high-contrast dark ink over the white glass card */}
          {activeScene === 6 ? (
            <div
              aria-live="polite"
              className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-6"
            >
              <div className="pointer-events-auto max-w-[19rem] text-center text-[#12141c] sm:max-w-xs">
                <p className="font-[family-name:var(--font-heading)] text-2xl font-semibold tracking-tight sm:text-3xl">
                  {content.profile.name}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4a4f5e] sm:text-sm">
                  {content.story.deliverySubline}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={onSkipStory}
                    className="inline-flex h-10 cursor-pointer items-center justify-center rounded-full bg-[#12141c] px-4 text-xs font-medium text-[#ffffff] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b3b7a] sm:h-11 sm:px-5 sm:text-sm"
                  >
                    {content.story.viewProjects}
                  </button>
                  <button
                    type="button"
                    onClick={onContact}
                    className="inline-flex h-10 cursor-pointer items-center justify-center rounded-full border border-[#12141c] bg-[#ffffff] px-4 text-xs font-medium text-[#12141c] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b3b7a] sm:h-11 sm:px-5 sm:text-sm"
                  >
                    {content.story.contactMe}
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          {/* Clickable progress rail naming the five middle scenes */}
          <nav
            aria-label={content.story.progressRailAriaLabel}
            className="pointer-events-none absolute inset-x-0 bottom-[5.15rem] z-20 flex justify-center px-2 md:bottom-[max(1rem,calc(4.2svh+0.75rem))] md:px-6"
          >
            <div
              className={`pointer-events-auto flex max-w-full items-center gap-0.5 rounded-full border p-1 backdrop-blur-md md:gap-1 ${glassSurfaceStyle}`}
            >
              {RAIL_STOPS.map((stop) => {
                const isCurrent = activeScene === stop.scene;
                return (
                  <button
                    key={stop.id}
                    type="button"
                    aria-current={isCurrent ? 'step' : undefined}
                    onClick={() => handleJumpToProgress(stop.progress)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2 py-1.5 text-[11px] font-medium whitespace-nowrap transition-opacity focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent sm:px-3 sm:text-xs ${
                      isCurrent
                        ? palette.isDark
                          ? 'bg-[#f2f3f7] text-[#07080c]'
                          : 'bg-[#12141c] text-[#faf5ec]'
                        : 'bg-transparent opacity-80 hover:opacity-100'
                    }`}
                  >
                    {isCurrent ? (
                      <span
                        aria-hidden="true"
                        className="size-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: sceneHue }}
                      />
                    ) : null}
                    {railLabelMap[stop.id]}
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      )}
    </section>
  );
}
