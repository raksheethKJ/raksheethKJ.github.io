import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, Download } from 'lucide-react';
import {
  Suspense,
  lazy,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from 'react';
import { ArchedTiltFrame } from '@/components/ArchedTiltFrame';
import { Button } from '@/components/Button';
import { ClickSpark } from '@/components/ClickSpark';
import { GlassErrorBoundary } from '@/components/GlassErrorBoundary';
import { HeroParticleName } from '@/components/HeroParticleName';
import { SmartImage } from '@/components/SmartImage';
import { content } from '@/content';
import { useGlassQuality } from '@/hooks/useGlassQuality';
import { useLayoutMode } from '@/hooks/useLayoutMode';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { resolveImageCandidates, resolvePublicUrl } from '@/lib/assetUrl';

const LazyRefractiveHeroActions = lazy(
  () => import('@/components/RefractiveHeroActions'),
);

gsap.registerPlugin(useGSAP, ScrollTrigger);

export interface HeroSectionProps {
  onViewProjects: () => void;
  storyAnchorRef: RefObject<HTMLDivElement | null>;
}

export function HeroSection({ onViewProjects, storyAnchorRef }: HeroSectionProps) {
  const { reduced } = useMotionPreference();
  const { isPhone, isNarrowPhone, isLandscapePhone } = useLayoutMode();
  const { mode: glassMode, refraction } = useGlassQuality();
  const resumeHref = content.profile.resumeUrl
    ? resolvePublicUrl(content.profile.resumeUrl)
    : undefined;
  const fallbackActions = (
    <div
      className={
        isPhone && !isLandscapePhone
          ? 'flex w-full flex-col gap-3'
          : 'flex flex-wrap items-center gap-4'
      }
    >
      <Button
        variant="primary"
        magnet={!isPhone}
        spark
        className={isPhone && !isLandscapePhone ? 'h-12 w-full px-6' : 'h-12 px-6'}
        onClick={onViewProjects}
      >
        {content.hero.viewProjects}
        <ArrowDownRight className="size-4" aria-hidden="true" />
      </Button>
      {resumeHref ? (
        <Button
          variant="quiet"
          magnet={!isPhone}
          spark
          asChild
          className={isPhone && !isLandscapePhone ? 'h-12 w-full px-6' : 'h-12 px-6'}
        >
          <a href={resumeHref} download={content.profile.resumeFileName}>
            <Download className="size-4" aria-hidden="true" />
            {content.hero.downloadResume}
          </a>
        </Button>
      ) : null}
    </div>
  );
  const heroRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const bannerParallaxRef = useRef<HTMLDivElement>(null);
  const bannerImgRef = useRef<HTMLImageElement>(null);
  const recordDropRef = useRef<HTMLDivElement>(null);
  const recordDriftRef = useRef<HTMLDivElement>(null);

  const { baseName: bannerBase, candidates: bannerCandidates } = useMemo(
    () => resolveImageCandidates(content.hero.bannerImageName),
    [],
  );
  const [bannerAttempt, setBannerAttempt] = useState(0);
  const bannerSrc = bannerCandidates[bannerAttempt];
  const bannerMissing = bannerAttempt >= bannerCandidates.length;

  useEffect(() => {
    const img = bannerImgRef.current;
    if (!bannerMissing && img && img.complete && img.naturalWidth === 0) {
      setBannerAttempt((prev) => (prev >= bannerCandidates.length ? prev : prev + 1));
    }
  }, [bannerCandidates.length, bannerMissing, bannerSrc]);

  useGSAP(
    () => {
      const hero = heroRef.current;
      const copy = copyRef.current;
      const portrait = portraitRef.current;
      const recordDrop = recordDropRef.current;
      const recordDrift = recordDriftRef.current;
      if (!hero || !copy || !portrait || !recordDrop || !recordDrift) return;

      if (reduced) {
        gsap.set([copy, portrait, recordDrop, recordDrift], { clearProps: 'transform,opacity' });
        if (bannerParallaxRef.current) {
          gsap.set(bannerParallaxRef.current, { clearProps: 'transform' });
        }
        return;
      }

      // Larger, clearly visible curved path for the decorative yellow data record (transform only).
      const driftTl = gsap.timeline({ repeat: -1, defaults: { ease: 'sine.inOut' } });
      driftTl
        .to(recordDrift, { x: 64, y: -30, rotation: -12, duration: 2.1 })
        .to(recordDrift, { x: 96, y: 12, rotation: 8, duration: 1.9 })
        .to(recordDrift, { x: 28, y: 28, rotation: 14, duration: 2.0 })
        .to(recordDrift, { x: 0, y: 0, rotation: 0, duration: 2.0 });

      let inView = true;
      const syncDriftState = () => {
        if (document.hidden || !inView) {
          driftTl.pause();
        } else {
          driftTl.play();
        }
      };

      const observer = new IntersectionObserver(
        (entries) => {
          inView = entries[0]?.isIntersecting ?? false;
          syncDriftState();
        },
        { threshold: 0.05 },
      );
      observer.observe(hero);
      document.addEventListener('visibilitychange', syncDriftState);

      // Visible scroll recession of hero copy & portrait (record stays full opacity above).
      gsap.to([copy, portrait], {
        y: 78,
        scale: 0.94,
        opacity: 0.25,
        ease: 'none',
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.55,
        },
      });

      // Stronger depth parallax for banner when present (flat, no grey haze wash).
      if (bannerParallaxRef.current) {
        gsap.to(bannerParallaxRef.current, {
          yPercent: 22,
          ease: 'none',
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.55,
          },
        });
      }

      // Scroll-scrubbed drop of the warm data record into the #story anchor slot.
      const measureDelta = () => {
        const anchor = storyAnchorRef.current;
        if (!anchor) {
          return { x: 0, y: Math.round(hero.offsetHeight * 0.65) };
        }
        const saved = recordDrop.style.transform;
        recordDrop.style.transform = 'none';
        const fromRect = recordDrop.getBoundingClientRect();
        recordDrop.style.transform = saved;
        const toRect = anchor.getBoundingClientRect();
        return {
          x: Math.round(toRect.left + toRect.width / 2 - (fromRect.left + fromRect.width / 2)),
          y: Math.round(toRect.top + toRect.height / 2 - (fromRect.top + fromRect.height / 2)),
        };
      };

      gsap.to(recordDrop, {
        x: () => measureDelta().x,
        y: () => measureDelta().y,
        rotation: 16,
        ease: 'power1.inOut',
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom 28%',
          scrub: 0.55,
          invalidateOnRefresh: true,
        },
      });

      return () => {
        observer.disconnect();
        document.removeEventListener('visibilitychange', syncDriftState);
        driftTl.kill();
      };
    },
    { scope: heroRef, dependencies: [bannerMissing, reduced, isPhone] },
  );

  return (
    <section
      id="hero"
      ref={heroRef}
      data-banner-base={bannerBase}
      className="relative z-10 flex min-h-[100svh] w-full flex-col justify-center overflow-x-clip border-b border-border bg-page"
    >
      {/* Optional banner depth parallax layer — flat calm surface with no grey haze wash */}
      {!bannerMissing ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div
            ref={bannerParallaxRef}
            className="absolute -inset-y-16 inset-x-0 scale-[1.08] dark:hidden"
          >
            <img
              ref={bannerImgRef}
              src={bannerSrc}
              alt=""
              loading="eager"
              decoding="async"
              onError={() =>
                setBannerAttempt((prev) =>
                  prev >= bannerCandidates.length ? prev : prev + 1,
                )
              }
              className="h-full w-full object-cover object-right mix-blend-multiply opacity-80"
            />
          </div>
          <div className="mx-auto hidden h-full max-w-6xl border-x border-border/70 dark:block" />
        </div>
      ) : (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="mx-auto h-full max-w-6xl border-x border-border/70" />
        </div>
      )}

      <ClickSpark
        sparkColor="var(--accent)"
        sparkSize={12}
        sparkRadius={28}
        sparkCount={8}
        sparkWidth={2.2}
        duration={420}
        className="flex min-h-[100svh] w-full items-center"
      >
        <div
          className={
            isPhone
              ? isLandscapePhone
                ? 'relative z-10 mx-auto grid w-full max-w-4xl grid-cols-[auto_minmax(0,1fr)] items-center gap-6 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-4 pb-20'
                : `relative z-10 mx-auto flex w-full max-w-md flex-col items-center gap-4 px-4 text-center pb-24 ${
                    isNarrowPhone
                      ? 'pt-[max(4.5rem,calc(env(safe-area-inset-top)+4rem))]'
                      : 'pt-[max(1.25rem,env(safe-area-inset-top))]'
                  }`
              : 'relative z-10 mx-auto grid w-full max-w-6xl items-center gap-12 px-6 pt-28 pb-20 sm:px-8 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,0.78fr)] lg:gap-16'
          }
        >
          <div
            data-flip-id="hero-photo"
            ref={portraitRef}
            className={
              isPhone
                ? isLandscapePhone
                  ? 'w-[7.75rem] shrink-0'
                  : 'mx-auto w-[min(42vw,10rem)]'
                : 'order-2 mx-auto w-full max-w-[19.5rem] lg:mx-0 lg:max-w-[22rem] lg:justify-self-end'
            }
          >
            <ArchedTiltFrame>
              <SmartImage
                name={content.hero.profileImageName}
                alt={content.hero.profileImageAlt}
                width={640}
                height={800}
                loading="eager"
                className="border-0"
              />
            </ArchedTiltFrame>
          </div>

          <div
            data-flip-id="hero-copy"
            className={
              isPhone
                ? isLandscapePhone
                  ? 'relative min-w-0 space-y-2.5 text-left'
                  : 'relative flex w-full min-w-0 flex-col items-center space-y-3'
                : 'relative order-1 space-y-6'
            }
          >
            {/* Decorative yellow data record (shapes/particles only — never text) */}
            <div
              className={
                isPhone
                  ? 'pointer-events-none hidden'
                  : 'relative h-10 w-full'
              }
            >
              <div
                ref={recordDropRef}
                aria-hidden="true"
                className="pointer-events-none relative z-30 inline-block will-change-transform"
              >
                <div
                  ref={recordDriftRef}
                  className="flex h-9 w-20 items-center justify-between rounded-full border-2 border-foreground bg-accent-warm px-3 shadow-[var(--record-shadow)]"
                >
                  <span className="size-2.5 rounded-full bg-page" />
                  <span className="h-[4px] w-6 rounded-full bg-page" />
                </div>
              </div>
            </div>

            <div
              ref={copyRef}
              className={
                isPhone && !isLandscapePhone
                  ? 'flex w-full flex-col items-center space-y-3'
                  : isLandscapePhone
                    ? 'space-y-2'
                    : 'space-y-6'
              }
            >
              <HeroParticleName text={content.profile.name} />

              <p
                className={
                  isPhone
                    ? isLandscapePhone
                      ? 'max-w-[36ch] text-sm leading-snug text-muted-foreground'
                      : 'max-w-[28ch] text-base leading-snug text-muted-foreground'
                    : 'max-w-[34ch] text-lg leading-relaxed text-muted-foreground md:text-xl'
                }
              >
                {content.profile.headline}
              </p>

              <div
                className={
                  isPhone && !isLandscapePhone
                    ? 'w-full pt-1 text-foreground'
                    : 'flex flex-wrap items-center gap-4 pt-2 text-foreground'
                }
              >
                {glassMode === 'refractive' ? (
                  <GlassErrorBoundary fallback={fallbackActions}>
                    <Suspense fallback={fallbackActions}>
                      <LazyRefractiveHeroActions
                        viewProjectsLabel={content.hero.viewProjects}
                        onViewProjects={onViewProjects}
                        downloadResumeLabel={content.hero.downloadResume}
                        resumeHref={resumeHref}
                        resumeFileName={content.profile.resumeFileName}
                        refraction={refraction}
                      />
                    </Suspense>
                  </GlassErrorBoundary>
                ) : (
                  fallbackActions
                )}
              </div>
            </div>
          </div>
        </div>
      </ClickSpark>
    </section>
  );
}
