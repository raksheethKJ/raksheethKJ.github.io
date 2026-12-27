import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { useRef, type RefObject } from 'react';
import { Button } from '@/components/Button';
import { SmartImage } from '@/components/SmartImage';
import { content, type Project } from '@/content';
import { useLayoutMode } from '@/hooks/useLayoutMode';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { cn } from '@/lib/utils';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export interface ProjectsSectionProps {
  onSelectProject: (project: Project, originRef: RefObject<HTMLElement | null>) => void;
}

const STICKY_OFFSETS = [
  'md:top-24',
  'md:top-28',
  'md:top-32',
] as const;

const PANEL_SURFACES = [
  'bg-surface-elevated',
  'bg-surface',
  'bg-surface-elevated',
] as const;

export function ProjectsSection({ onSelectProject }: ProjectsSectionProps) {
  const { reduced } = useMotionPreference();
  const { isPhone } = useLayoutMode();
  const sectionRef = useRef<HTMLElement>(null);
  const panelRefs = useRef<Array<HTMLElement | null>>([]);
  const triggerRef0 = useRef<HTMLButtonElement>(null);
  const triggerRef1 = useRef<HTMLButtonElement>(null);
  const triggerRef2 = useRef<HTMLButtonElement>(null);
  const triggerRefs = [triggerRef0, triggerRef1, triggerRef2] as const;

  useGSAP(
    () => {
      if (reduced || isPhone) return;

      const panels = panelRefs.current.filter((el): el is HTMLElement => el !== null);
      for (let i = 0; i < panels.length - 1; i += 1) {
        const covered = panels[i];
        const nextPanel = panels[i + 1];
        // Transform + opacity only; driven by our existing ScrollTrigger + Lenis instance.
        gsap.to(covered, {
          scale: 0.91,
          y: -28,
          opacity: 0.65,
          ease: 'none',
          scrollTrigger: {
            trigger: nextPanel,
            start: 'top 90%',
            end: 'top 25%',
            scrub: 0.45,
          },
        });
      }
    },
    { scope: sectionRef, dependencies: [reduced, isPhone] },
  );

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative mx-auto w-full max-w-6xl border-t border-border pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-20 pb-24 sm:px-8 md:pt-32 md:pb-28"
    >
      <div className="mb-14 max-w-2xl space-y-3">
        <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
          {content.sections.projectsHeading}
        </h2>
        <p className="text-base leading-relaxed text-muted-foreground">
          {content.sections.projectsLead}
        </p>
      </div>

      <div className="flex flex-col gap-10 md:gap-16">
        {content.projects.map((project, index) => {
          const triggerRef = triggerRefs[index] ?? triggerRef0;
          const isEven = index % 2 === 1;
          return (
            <article
              key={project.title}
              data-flip-id={`project-card-${index}`}
              ref={(el) => {
                panelRefs.current[index] = el;
              }}
              style={{ zIndex: index + 1 }}
              className={cn(
                'relative overflow-hidden rounded-[var(--radius-sheet)] border border-border p-5 shadow-[var(--glass-shadow)] will-change-transform sm:p-8 md:p-10',
                !isPhone && 'md:sticky',
                !isPhone && STICKY_OFFSETS[index % STICKY_OFFSETS.length],
                PANEL_SURFACES[index % PANEL_SURFACES.length],
              )}
            >
              <div
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute inset-x-0 top-0 h-1',
                  index === 1 ? 'bg-highlight' : index === 2 ? 'bg-accent-warm' : 'bg-accent',
                )}
              />
              <div
                className={cn(
                  'grid items-center gap-8 md:gap-10',
                  isEven
                    ? 'lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]'
                    : 'lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]',
                )}
              >
                <div className={cn('space-y-5', isEven && 'lg:order-2')}>
                  <div className="flex flex-wrap items-center gap-2">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-border bg-page px-3 py-1 text-xs font-medium text-foreground"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <h3 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                    {project.title}
                  </h3>

                  <p className="max-w-[54ch] text-base leading-relaxed text-muted-foreground">
                    {project.description}
                  </p>

                  <div
                    className={cn(
                      isPhone ? 'flex flex-col gap-3 pt-2' : 'flex flex-wrap items-center gap-4 pt-2',
                    )}
                  >
                    <Button
                      ref={triggerRef}
                      variant="primary"
                      spark
                      wrap={isPhone}
                      className={isPhone ? 'h-12 w-full' : undefined}
                      onClick={() => onSelectProject(project, triggerRef)}
                    >
                      {content.sections.viewDetails}
                    </Button>

                    {project.link ? (
                      <Button
                        variant="quiet"
                        asChild
                        wrap={isPhone}
                        className={isPhone ? 'h-12 w-full' : undefined}
                      >
                        <a href={project.link} target="_blank" rel="noopener noreferrer">
                          {content.sections.openRepository}
                          <ArrowUpRight className="size-4" aria-hidden="true" />
                        </a>
                      </Button>
                    ) : null}
                  </div>
                </div>

                <div className={cn(isEven && 'lg:order-1')}>
                  <SmartImage
                    name={project.imageName}
                    alt={project.imageAlt}
                    width={1200}
                    height={800}
                    className="rounded-[var(--radius-input)]"
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
