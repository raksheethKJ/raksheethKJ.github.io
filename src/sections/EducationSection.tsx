import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRef } from 'react';
import { content } from '@/content';
import { useMotionPreference } from '@/hooks/useMotionPreference';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function EducationSection() {
  const { reduced } = useMotionPreference();
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (reduced) return;

      const timeline = timelineRef.current;
      const line = progressLineRef.current;
      if (!timeline || !line) return;

      // Transform-only scroll draw (hidden start set strictly in JS).
      gsap.fromTo(
        line,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: timeline,
            start: 'top 82%',
            end: 'bottom 68%',
            scrub: 0.45,
          },
        },
      );

      const stops = timeline.querySelectorAll<HTMLElement>('[data-timeline-stop]');
      gsap.fromTo(
        stops,
        { scale: 0.65, opacity: 0.35 },
        {
          scale: 1,
          opacity: 1,
          ease: 'power2.out',
          stagger: 0.4,
          scrollTrigger: {
            trigger: timeline,
            start: 'top 80%',
            end: 'bottom 66%',
            scrub: 0.45,
          },
        },
      );
    },
    { scope: sectionRef, dependencies: [reduced] },
  );

  return (
    <section
      id="education"
      ref={sectionRef}
      className="relative mx-auto w-full max-w-6xl border-t border-border pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] py-20 sm:px-8 md:py-32"
    >
      <div className="max-w-3xl space-y-10 sm:space-y-12">
        <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
          {content.sections.educationHeading}
        </h2>

        <div ref={timelineRef} className="relative pl-10 sm:pl-16">
          {/* Static track */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-2.5 w-1 rounded-full bg-border sm:left-4"
          />
          {/* Scroll-drawn thicker accent line (defaults to full height if JS fails) */}
          <div
            ref={progressLineRef}
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-2.5 w-1 origin-top rounded-full bg-accent will-change-transform sm:left-4"
          />

          <ol className="flex flex-col gap-12 sm:gap-14">
            {content.education.map((item, idx) => (
              <li key={item.qualification} className="relative">
                <span
                  data-timeline-stop
                  aria-hidden="true"
                  className="absolute top-1.5 -left-[2.35rem] flex size-5 items-center justify-center rounded-full border-[3px] border-accent bg-surface sm:-left-[3.45rem]"
                >
                  <span
                    className={
                      idx === 0
                        ? 'size-2 rounded-full bg-highlight'
                        : 'size-2 rounded-full bg-accent'
                    }
                  />
                </span>

                <div className="space-y-2 border-b border-border pb-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <h3 className="text-xl font-semibold tracking-tight text-foreground md:text-2xl">
                      {item.qualification}
                    </h3>
                    <span className="rounded-full border border-border bg-surface px-3 py-1 text-sm font-medium tabular-nums text-accent">
                      {item.score}
                    </span>
                  </div>
                  <p className="text-base text-muted-foreground">
                    {item.institution}
                    {item.status ? ` · ${item.status}` : ''}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
