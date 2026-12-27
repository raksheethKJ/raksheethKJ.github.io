import { ArrowUpRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { content } from '@/content';
import { cn } from '@/lib/utils';

const FAN_REST = [
  'lg:translate-x-10 lg:translate-y-4 lg:-rotate-6',
  'lg:translate-x-3 lg:-translate-y-1 lg:-rotate-2',
  'lg:-translate-x-3 lg:-translate-y-1 lg:rotate-2',
  'lg:-translate-x-10 lg:translate-y-4 lg:rotate-6',
] as const;

const FAN_OPEN = [
  'lg:translate-x-0 lg:translate-y-0 lg:rotate-0',
  'lg:translate-x-0 lg:translate-y-0 lg:rotate-0',
  'lg:translate-x-0 lg:translate-y-0 lg:rotate-0',
  'lg:translate-x-0 lg:translate-y-0 lg:rotate-0',
] as const;

export function CoursesSection() {
  const [fanned, setFanned] = useState(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
      : false,
  );

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mq.addEventListener('change', onChange);
    return () => {
      mq.removeEventListener('change', onChange);
    };
  }, []);

  const showOpen = reducedMotion || fanned;

  return (
    <section
      id="courses"
      className="relative mx-auto w-full max-w-6xl overflow-x-clip border-t border-border px-6 py-24 sm:px-8 md:py-32"
    >
      <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
            {content.sections.coursesHeading}
          </h2>
          {!reducedMotion ? (
            <p className="text-sm text-muted-foreground">
              {content.sections.coursesHint}
            </p>
          ) : null}
        </div>
      </div>

      {/* Certificate deck: gently fanned at rest, opens cleanly on hover/tap/focus */}
      <div
        onPointerEnter={(event) => {
          if (event.pointerType !== 'touch' && !reducedMotion) {
            setFanned(true);
          }
        }}
        onPointerLeave={(event) => {
          if (event.pointerType !== 'touch' && !reducedMotion) {
            setFanned(false);
          }
        }}
        onClick={() => {
          if (!reducedMotion) {
            setFanned((current) => !current);
          }
        }}
        onFocus={() => {
          if (!reducedMotion) {
            setFanned(true);
          }
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setFanned(false);
          }
        }}
        className={cn(
          'grid gap-5 sm:grid-cols-2 lg:grid-cols-4',
          !reducedMotion && 'cursor-pointer',
        )}
      >
        {content.courses.map((course, index) => (
          <article
            key={course.title}
            style={{ zIndex: showOpen ? 10 : index + 1 }}
            role={!reducedMotion && !course.certificateUrl ? 'button' : undefined}
            tabIndex={!reducedMotion && !course.certificateUrl ? 0 : undefined}
            aria-expanded={!reducedMotion && !course.certificateUrl ? showOpen : undefined}
            onKeyDown={(event) => {
              if (!reducedMotion && (event.key === 'Enter' || event.key === ' ')) {
                event.preventDefault();
                setFanned((current) => !current);
              }
            }}
            className={cn(
              'relative flex min-h-48 flex-col justify-between rounded-[var(--radius-sheet)] border border-border bg-surface-elevated p-6 shadow-[var(--glass-shadow)] transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
              !reducedMotion &&
                (showOpen
                  ? FAN_OPEN[index % FAN_OPEN.length]
                  : FAN_REST[index % FAN_REST.length]),
            )}
          >
            {/* Inner certificate hairline frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-[calc(var(--radius-sheet)-8px)] border border-border/70"
            />

            <div className="relative flex items-center justify-between gap-2">
              <span
                aria-hidden="true"
                className={cn(
                  'h-2.5 w-10 rounded-full',
                  index === 0 ? 'bg-accent-warm' : 'bg-accent/70',
                )}
              />
              <span
                aria-hidden="true"
                className="size-2.5 rounded-full border border-border bg-page"
              />
            </div>

            <div className="relative mt-6 space-y-4">
              <h3 className="text-lg leading-snug font-semibold tracking-tight text-foreground">
                {course.title}
              </h3>

              {course.certificateUrl ? (
                <a
                  href={course.certificateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(event) => event.stopPropagation()}
                  className="inline-flex items-center gap-1 text-sm font-medium text-accent underline underline-offset-4 transition-opacity hover:opacity-80"
                >
                  {content.sections.viewCertificate}
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
