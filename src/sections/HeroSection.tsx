import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, Download } from 'lucide-react';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { ArchedTiltFrame } from '@/components/ArchedTiltFrame';
import { Button } from '@/components/Button';
import { ClickSpark } from '@/components/ClickSpark';
import { SmartImage } from '@/components/SmartImage';
import { SplitText } from '@/components/SplitText';
import { content } from '@/content';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export interface HeroSectionProps {
  onViewProjects: () => void;
  storyAnchorRef: RefObject<HTMLDivElement | null>;
}

function resolveImageSrc(name: string): string {
  const cleanName = name.replace(/^\/+/, '').replace(/^images\//, '');
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  return `${base}images/${cleanName}`;
}

export function HeroSection({ onViewProjects, storyAnchorRef }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const bannerParallaxRef = useRef<HTMLDivElement>(null);
  const bannerImgRef = useRef<HTMLImageElement>(null);
  const recordDropRef = useRef<HTMLDivElement>(null);
  const recordDriftRef = useRef<HTMLDivElement>(null);

  const bannerSrc = resolveImageSrc(content.hero.bannerImageName);
  const [bannerMissing, setBannerMissing] = useState(false);

  useEffect(() => {
    const img = bannerImgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setBannerMissing(true);
    }
  }, [bannerSrc]);

  useGSAP(
    () => {
      const hero = heroRef.current;
      const copy = copyRef.current;
      const portrait = portraitRef.current;
      const recordDrop = recordDropRef.current;
      const recordDrift = recordDriftRef.current;
      if (!hero || !copy || !portrait || !recordDrop || !recordDrift) return;

      const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
      if (motionQuery?.matches) {
        return;
      }

      // Gentle curved closed drift loop for the warm data record (transform only).
      const driftTl = gsap.timeline({ repeat: -1, defaults: { ease: 'sine.inOut' } });
      driftTl
        .to(recordDrift, { x: 18, y: -12, rotation: -6, duration: 2.6 })
        .to(recordDrift, { x: 30, y: 4, rotation: 4, duration: 2.4 })
        .to(recordDrift, { x: 10, y: 12, rotation: 8, duration: 2.5 })
        .to(recordDrift, { x: 0, y: 0, rotation: 0, duration: 2.6 });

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

      // Scroll recession of hero copy & portrait (record stays full opacity above).
      gsap.to([copy, portrait], {
        y: 52,
        scale: 0.96,
        opacity: 0.35,
        ease: 'none',
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      });

      // Depth parallax for banner.webp when present.
      if (bannerParallaxRef.current) {
        gsap.to(bannerParallaxRef.current, {
          yPercent: 14,
          ease: 'none',
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6,
          },
        });
      }

      // Scroll-scrubbed drop of the warm data record into the #story anchor slot.
      const measureDelta = () => {
        const anchor = storyAnchorRef.current;
        if (!anchor) {
          return { x: 0, y: Math.round(hero.offsetHeight * 0.62) };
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
        rotation: 12,
        ease: 'power1.inOut',
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom 28%',
          scrub: 0.65,
          invalidateOnRefresh: true,
        },
      });

      return () => {
        observer.disconnect();
        document.removeEventListener('visibilitychange', syncDriftState);
        driftTl.kill();
      };
    },
    { scope: heroRef, dependencies: [bannerMissing] },
  );

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative z-10 flex min-h-[100svh] w-full flex-col justify-center overflow-x-clip border-b border-border bg-page"
    >
      {/* Optional banner.webp depth parallax layer — hidden cleanly when file is missing */}
      {!bannerMissing ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div
            ref={bannerParallaxRef}
            className="absolute -inset-y-12 inset-x-0 scale-[1.06]"
          >
            <img
              ref={bannerImgRef}
              src={bannerSrc}
              alt=""
              loading="eager"
              decoding="async"
              onError={() => setBannerMissing(true)}
              className="h-full w-full object-cover opacity-[0.22] dark:opacity-[0.28]"
            />
          </div>
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, color-mix(in srgb, var(--page) 78%, transparent) 0%, color-mix(in srgb, var(--page) 92%, transparent) 100%)',
            }}
          />
        </div>
      ) : (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="mx-auto h-full max-w-6xl border-x border-border/40" />
        </div>
      )}

      <ClickSpark
        sparkColor="var(--accent)"
        sparkSize={9}
        sparkRadius={22}
        sparkCount={7}
        sparkWidth={1.6}
        duration={380}
        className="flex min-h-[100svh] w-full items-center"
      >
        <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-12 px-6 pt-16 pb-28 sm:px-8 md:pt-28 md:pb-20 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,0.78fr)] lg:gap-16">
          <div className="relative space-y-6">
            {/* Warm data record stays outside receding copy so it remains full opacity as it drops into #story */}
            <div className="relative h-8 w-full">
              <div
                ref={recordDropRef}
                aria-hidden="true"
                className="pointer-events-none relative z-30 inline-block will-change-transform"
              >
                <div
                  ref={recordDriftRef}
                  className="flex h-7 w-16 items-center justify-between rounded-full border border-foreground/20 bg-accent-warm px-2.5 shadow-[0_12px_28px_-10px_rgba(242,163,27,0.55)]"
                >
                  <span className="size-2 rounded-full bg-page/90" />
                  <span className="h-[3px] w-5 rounded-full bg-page/75" />
                </div>
              </div>
            </div>

            <div ref={copyRef} className="space-y-6">
              <SplitText
                tag="h1"
                text={content.profile.name}
                className="text-[clamp(2.8rem,6.6vw,5.4rem)] leading-[0.98] font-semibold tracking-[-0.03em] text-foreground"
              />

              <p className="max-w-[34ch] text-lg leading-relaxed text-muted-foreground md:text-xl">
                {content.profile.headline}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Button variant="primary" magnet spark onClick={onViewProjects}>
                  {content.hero.viewProjects}
                  <ArrowDownRight className="size-4" aria-hidden="true" />
                </Button>

                {content.profile.resumeUrl ? (
                  <Button variant="quiet" magnet spark asChild>
                    <a
                      href={content.profile.resumeUrl}
                      download={content.profile.resumeFileName}
                    >
                      <Download className="size-4" aria-hidden="true" />
                      {content.hero.downloadResume}
                    </a>
                  </Button>
                ) : null}
              </div>
            </div>
          </div>

          <div
            ref={portraitRef}
            className="mx-auto w-full max-w-[17rem] sm:max-w-[19.5rem] lg:mx-0 lg:max-w-[22rem] lg:justify-self-end"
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
        </div>
      </ClickSpark>
    </section>
  );
}
