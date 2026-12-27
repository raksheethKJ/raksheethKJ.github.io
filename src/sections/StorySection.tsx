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
import { useLayoutMode } from '@/hooks/useLayoutMode';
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
  const { isPhone, isNarrowPhone, isLandscapePhone, isWeakDevice } = useLayoutMode();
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
  const [inView, setInView] = useState(false);
  const [tabVisible, setTabVisible] = useState<boolean>(() =>
    typeof document !== 'undefined' ? !document.hidden : true,
  );

  const useStaticFallback = systemReduced || !webglSupported || webglFailed;

  const handleWebglUnavailable = useCallback(() => {
    setWebglFailed(true);
  }, []);

  useEffect(() => {
    const reducedQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onReducedChange = (event: MediaQueryListEvent) => setSystemReduced(event.matches);
    const onVisibilityChange = () => setTabVisible(!document.hidden);

    reducedQuery?.addEventListener('change', onReducedChange);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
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

      mm.add(
        {
          narrow: '(max-width: 599px)',
          landscapePhone: '(pointer: coarse) and (max-height: 499px)',
        },
        (ctx) => {
          const conditions = ctx.conditions ?? {};
          const phoneMode = Boolean(conditions.narrow) || Boolean(conditions.landscapePhone);
          buildTrigger(phoneMode ? '+=280%' : '+=560%');
        },
      );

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
  const glassSurfaceStyle = palette.isDark ? 'story-glass-dark' : 'story-glass-light';
  const chromeStyle = palette.isDark
    ? 'story-glass-dark hover:opacity-90'
    : 'story-glass-light hover:opacity-90';
  const storyParticles = isPhone ? (isWeakDevice ? 180 : 300) : 700;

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
              isPhone={isPhone}
              isLandscapePhone={isLandscapePhone}
              isWeakDevice={isWeakDevice}
              particleCount={storyParticles}
              onWebglUnavailable={handleWebglUnavailable}
              onViewProjects={onSkipStory}
              onContact={onContact}
            />
          </Suspense>

          {/* Thin cinematic letterbox bars strictly behind all controls */}
          <div
            ref={topBarRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[2.4svh] min-h-[14px] origin-top md:h-[4.2svh] md:min-h-[28px]"
            style={{ backgroundColor: barBg, transform: 'scaleY(0)' }}
          />
          <div
            ref={bottomBarRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[2.4svh] min-h-[14px] origin-bottom md:h-[4.2svh] md:min-h-[28px]"
            style={{ backgroundColor: barBg, transform: 'scaleY(0)' }}
          />

          {/* Always-visible Skip story control (>=44px tap target, never collides with top utility bar on 320px) */}
          <div
            className={`pointer-events-none absolute inset-x-0 z-30 flex pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] ${
              isPhone && isNarrowPhone
                ? 'top-[max(0.6rem,calc(2.4svh+0.4rem))] justify-start'
                : isPhone
                  ? 'top-[max(0.6rem,calc(2.4svh+0.4rem))] justify-end'
                  : 'top-[max(1rem,calc(4.2svh+0.75rem))] justify-end px-8'
            }`}
          >
            <button
              type="button"
              onClick={onSkipStory}
              className={`pointer-events-auto inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border px-4 text-sm font-medium transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${chromeStyle}`}
            >
              {content.story.skipStory}
            </button>
          </div>

          {/* Captions: left third on desktop & landscape phone, compact bottom sheet on portrait phone */}
          <div
            data-flip-id="story-caption"
            aria-live="polite"
            aria-atomic="true"
            className={
              isPhone && !isLandscapePhone
                ? 'pointer-events-none absolute inset-x-3 bottom-[calc(8.15rem+env(safe-area-inset-bottom))] z-20 max-h-[27svh] overflow-y-auto'
                : isLandscapePhone
                  ? 'pointer-events-none absolute top-1/2 left-[max(0.75rem,env(safe-area-inset-left))] z-20 w-[min(36vw,19rem)] -translate-y-1/2'
                  : 'pointer-events-none absolute top-1/2 left-10 z-20 w-[min(32vw,25rem)] -translate-y-1/2'
            }
          >
            {captionData ? (
              <div
                className={
                  activeScene === 0 && !isPhone
                    ? `pointer-events-auto rounded-none border-0 bg-transparent px-0 py-0`
                    : `pointer-events-auto rounded-2xl border px-4 py-3 ${
                        isPhone ? '' : 'px-6 py-5'
                      } ${glassSurfaceStyle}`
                }
              >
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className={`mt-1 w-[3px] shrink-0 rounded-full ${
                      isPhone ? 'h-6' : 'mt-1.5 h-9'
                    }`}
                    style={{ backgroundColor: sceneHue }}
                  />
                  <div className="min-w-0 space-y-1 md:space-y-2">
                    <h3
                      className={`font-[family-name:var(--font-heading)] leading-[1.08] font-semibold tracking-tight ${
                        isPhone ? 'text-lg sm:text-xl' : 'text-3xl lg:text-4xl'
                      }`}
                    >
                      {captionData.title}
                    </h3>
                    <p
                      className={`leading-snug opacity-90 ${
                        isPhone ? 'text-sm' : 'text-base leading-relaxed'
                      }`}
                    >
                      {captionData.line}
                    </p>
                    {captionData.badge || captionData.link ? (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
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
                            className="inline-flex min-h-11 items-center gap-1 text-xs font-medium underline underline-offset-4 transition-opacity hover:opacity-80 md:text-sm"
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

          {/* Scene 6 Delivery card overlay — >=44px action buttons */}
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
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={onSkipStory}
                    className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-[#12141c] px-5 text-sm font-medium text-[#ffffff] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b3b7a]"
                  >
                    {content.story.viewProjects}
                  </button>
                  <button
                    type="button"
                    onClick={onContact}
                    className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-[#12141c] bg-[#ffffff] px-5 text-sm font-medium text-[#12141c] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b3b7a]"
                  >
                    {content.story.contactMe}
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          {/* Clickable progress rail naming the five middle scenes (>=44px tap height, horizontal scroll on 320px) */}
          <nav
            aria-label={content.story.progressRailAriaLabel}
            className={`pointer-events-none absolute inset-x-0 z-20 flex justify-center px-2 ${
              isPhone
                ? isLandscapePhone
                  ? 'bottom-[calc(4.05rem+env(safe-area-inset-bottom))]'
                  : 'bottom-[calc(4.65rem+env(safe-area-inset-bottom))]'
                : 'bottom-[max(1rem,calc(4.2svh+0.75rem))] px-6'
            }`}
          >
            <div
              className={`pointer-events-auto flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full border p-0.5 touch-pan-x ${glassSurfaceStyle}`}
            >
              {RAIL_STOPS.map((stop) => {
                const isCurrent = activeScene === stop.scene;
                return (
                  <button
                    key={stop.id}
                    type="button"
                    aria-current={isCurrent ? 'step' : undefined}
                    onClick={() => handleJumpToProgress(stop.progress)}
                    className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium whitespace-nowrap transition-opacity focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent ${
                      isCurrent
                        ? palette.isDark
                          ? 'bg-[#f2f3f7] text-[#07080c]'
                          : 'bg-[#12141c] text-[#faf5ec]'
                        : 'bg-transparent opacity-85 hover:opacity-100'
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
