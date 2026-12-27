import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { content } from '@/content';
import { useLayoutMode } from '@/hooks/useLayoutMode';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { cn } from '@/lib/utils';

const FAN_REST = [
  'lg:translate-x-14 lg:translate-y-6 lg:-rotate-10',
  'lg:translate-x-5 lg:-translate-y-2 lg:-rotate-3',
  'lg:-translate-x-5 lg:-translate-y-2 lg:rotate-3',
  'lg:-translate-x-14 lg:translate-y-6 lg:rotate-10',
] as const;

const FAN_OPEN = [
  'lg:translate-x-0 lg:translate-y-0 lg:rotate-0',
  'lg:translate-x-0 lg:translate-y-0 lg:rotate-0',
  'lg:translate-x-0 lg:translate-y-0 lg:rotate-0',
  'lg:translate-x-0 lg:translate-y-0 lg:rotate-0',
] as const;

export function CoursesSection() {
  const { reduced: reducedMotion } = useMotionPreference();
  const { isPhone, isCoarsePointer } = useLayoutMode();
  const [fanned, setFanned] = useState(false);

  const allowFan = !reducedMotion && !isPhone && !isCoarsePointer;
  const showOpen = !allowFan || fanned;

  return (
    <section
      id="courses"
      className="relative mx-auto w-full max-w-6xl overflow-x-clip border-t border-border pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] py-20 sm:px-8 md:py-32"
    >
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 sm:mb-12">
        <div className="space-y-2">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
            {content.sections.coursesHeading}
          </h2>
          {allowFan ? (
            <p className="text-sm text-muted-foreground">
              {content.sections.coursesHint}
            </p>
          ) : null}
        </div>
      </div>

      {/* Certificate deck: vertical list on phone; tap/focus-safe on touch tablets; fanned on fine-pointer desktop */}
      <div
        onPointerEnter={(event) => {
          if (allowFan && event.pointerType !== 'touch') {
            setFanned(true);
          }
        }}
        onPointerLeave={(event) => {
          if (allowFan && event.pointerType !== 'touch') {
            setFanned(false);
          }
        }}
        onClick={() => {
          if (allowFan) {
            setFanned((current) => !current);
          }
        }}
        onFocus={() => {
          if (allowFan) {
            setFanned(true);
          }
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setFanned(false);
          }
        }}
        className={cn(
          isPhone ? 'grid grid-cols-1 gap-4' : 'grid gap-5 sm:grid-cols-2 lg:grid-cols-4',
          allowFan && 'cursor-pointer',
        )}
      >
        {content.courses.map((course, index) => (
          <article
            key={course.title}
            data-flip-id={`course-card-${index}`}
            style={{ zIndex: showOpen ? 10 : index + 1 }}
            role={allowFan && !course.certificateUrl ? 'button' : undefined}
            tabIndex={allowFan && !course.certificateUrl ? 0 : undefined}
            aria-expanded={allowFan && !course.certificateUrl ? showOpen : undefined}
            onKeyDown={(event) => {
              if (allowFan && (event.key === 'Enter' || event.key === ' ')) {
                event.preventDefault();
                setFanned((current) => !current);
              }
            }}
            className={cn(
              'relative flex flex-col justify-between rounded-[var(--radius-sheet)] border border-border bg-surface-elevated p-5 shadow-[var(--glass-shadow)] transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:min-h-48 sm:p-6',
              allowFan &&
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
