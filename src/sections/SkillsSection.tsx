import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import { Button } from '@/components/Button';
import { LogoLoop, type LogoItem } from '@/components/LogoLoop';
import { content, type Project, type SkillGroup } from '@/content';
import { useLayoutMode } from '@/hooks/useLayoutMode';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { cn } from '@/lib/utils';

gsap.registerPlugin(useGSAP);

export interface SkillsSectionProps {
  onSelectProject: (project: Project, originRef: RefObject<HTMLElement | null>) => void;
}

const SKILL_ALIASES: Readonly<Record<string, readonly string[]>> = {
  Excel: ['Microsoft Excel'],
};

function projectUsesSkill(project: Project, skill: string): boolean {
  const candidates = [skill, ...(SKILL_ALIASES[skill] ?? [])].map((s) => s.toLowerCase());
  if (project.stack.some((entry) => candidates.includes(entry.toLowerCase()))) {
    return true;
  }
  if (skill === 'SQL' && /\bSQL\b/i.test(project.description)) {
    return true;
  }
  return false;
}

interface ProjectMatch {
  project: Project;
  matchedSkills: string[];
}

function getProvenMatches(group: SkillGroup): ProjectMatch[] {
  const matches: ProjectMatch[] = [];
  for (const project of content.projects) {
    const matchedSkills = group.items.filter((skill) => projectUsesSkill(project, skill));
    if (matchedSkills.length > 0) {
      matches.push({ project, matchedSkills });
    }
  }
  return matches;
}

export function SkillsSection({ onSelectProject }: SkillsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const orbitRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const readoutRef = useRef<HTMLDivElement>(null);
  const projectBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const { reduced: reducedMotion } = useMotionPreference();
  const { isPhone, isCoarsePointer } = useLayoutMode();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const useOrbit = !isPhone && !isCoarsePointer && !reducedMotion;

  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    lastX: 0,
    angle: 0,
    velocity: 0,
    pointerId: -1,
  });

  const groups = content.skills;
  const selectedGroup = groups[selectedIndex] ?? groups[0];
  const matchedProjects = useMemo(() => getProvenMatches(selectedGroup), [selectedGroup]);

  const marqueeItems = useMemo<LogoItem[]>(() => {
    const flat: LogoItem[] = [];
    for (const group of groups) {
      for (const item of group.items) {
        flat.push({ id: `${group.category}-${item}`, label: item });
      }
    }
    return flat;
  }, [groups]);

  // Orbit board loop (fine-pointer desktop + non-reduced-motion only, pure transform, zero per-frame React state).
  useEffect(() => {
    if (!useOrbit) return;
    const orbit = orbitRef.current;
    if (!orbit) return;

    let raf = 0;
    let last = 0;
    let hovered = false;
    let focused = false;
    let inView = true;

    const positionNodes = () => {
      const rect = orbit.getBoundingClientRect();
      const rx = Math.max(190, Math.min(350, rect.width * 0.42));
      const ry = 98;
      const count = groups.length;
      for (let i = 0; i < count; i += 1) {
        const node = nodeRefs.current[i];
        if (!node) continue;
        const theta = dragRef.current.angle + (i / count) * Math.PI * 2;
        const x = Math.cos(theta) * rx;
        const y = Math.sin(theta) * ry;
        const depth = (Math.sin(theta) + 1) / 2; // 0 back -> 1 front
        const scale = 0.88 + depth * 0.16;
        node.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        node.style.opacity = `${(0.7 + depth * 0.3).toFixed(3)}`;
        node.style.zIndex = `${Math.round(depth * 20)}`;
      }
    };

    const tick = (now: number) => {
      raf = 0;
      if (document.hidden || !inView) {
        last = 0;
        return;
      }
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;

      if (!dragRef.current.active) {
        if (Math.abs(dragRef.current.velocity) > 0.01) {
          dragRef.current.angle += dragRef.current.velocity * dt;
          dragRef.current.velocity *= Math.exp(-4.5 * dt);
        } else if (!hovered && !focused) {
          dragRef.current.angle += dt * 0.26;
        }
      }

      positionNodes();
      if (inView && !document.hidden) {
        raf = requestAnimationFrame(tick);
      }
    };

    const sync = () => {
      if (inView && !document.hidden) {
        if (!raf) {
          last = performance.now();
          raf = requestAnimationFrame(tick);
        }
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      }
    };

    const ro = new ResizeObserver(positionNodes);
    ro.observe(orbit);

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? false;
        sync();
      },
      { threshold: 0.05 },
    );
    io.observe(orbit);

    const onEnter = () => {
      hovered = true;
    };
    const onLeave = () => {
      hovered = false;
    };
    const onFocusIn = () => {
      focused = true;
    };
    const onFocusOut = (event: FocusEvent) => {
      if (!orbit.contains(event.relatedTarget as Node | null)) {
        focused = false;
      }
    };
    const onVisibility = () => sync();

    orbit.addEventListener('pointerenter', onEnter);
    orbit.addEventListener('pointerleave', onLeave);
    orbit.addEventListener('focusin', onFocusIn);
    orbit.addEventListener('focusout', onFocusOut);
    document.addEventListener('visibilitychange', onVisibility);
    positionNodes();
    sync();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      orbit.removeEventListener('pointerenter', onEnter);
      orbit.removeEventListener('pointerleave', onLeave);
      orbit.removeEventListener('focusin', onFocusIn);
      orbit.removeEventListener('focusout', onFocusOut);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [useOrbit, groups.length]);

  // Lift items smoothly when switching category (transform + opacity only).
  useGSAP(
    () => {
      if (reducedMotion) return;
      const readout = readoutRef.current;
      if (!readout) return;
      const pills = readout.querySelectorAll<HTMLElement>('[data-skill-item]');
      if (pills.length === 0) return;

      gsap.fromTo(
        pills,
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.34,
          stagger: 0.04,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        },
      );
    },
    { scope: readoutRef, dependencies: [selectedIndex, reducedMotion] },
  );

  const handleOrbitPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!useOrbit) return;
    if ((event.target as HTMLElement).closest('button')) {
      dragRef.current.moved = false;
      return;
    }
    dragRef.current.active = true;
    dragRef.current.moved = false;
    dragRef.current.startX = event.clientX;
    dragRef.current.lastX = event.clientX;
    dragRef.current.velocity = 0;
    dragRef.current.pointerId = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleOrbitPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = event.clientX - dragRef.current.lastX;
    if (Math.abs(event.clientX - dragRef.current.startX) > 6) {
      dragRef.current.moved = true;
    }
    dragRef.current.angle += dx * 0.0065;
    dragRef.current.velocity = dx * 0.2;
    dragRef.current.lastX = event.clientX;
  };

  const handleOrbitPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    if (event.currentTarget.hasPointerCapture(dragRef.current.pointerId)) {
      event.currentTarget.releasePointerCapture(dragRef.current.pointerId);
    }
  };

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative mx-auto flex w-full max-w-6xl flex-col gap-10 border-t border-border pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] py-20 sm:px-8 sm:gap-12 md:py-32"
    >
      <div className="max-w-2xl space-y-3">
        <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
          {content.sections.skillsHeading}
        </h2>
        <p className="text-base leading-relaxed text-muted-foreground">
          {content.sections.skillsLead}
        </p>
        {useOrbit ? (
          <p className="text-xs text-muted-foreground">
            {content.sections.skillsOrbitHint}
          </p>
        ) : null}
      </div>

      {/* Phone: accessible vertical accordion (zero drag trapping vertical scroll) */}
      {isPhone ? (
        <div data-flip-id="skills-layout" className="flex flex-col gap-3">
          {groups.map((group, index) => {
            const expanded = index === selectedIndex;
            const groupMatches = getProvenMatches(group);
            return (
              <div
                key={group.category}
                className="overflow-hidden rounded-[var(--radius-sheet)] border border-border bg-surface"
              >
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setSelectedIndex(index)}
                  className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 px-5 py-3 text-left text-base font-semibold text-foreground focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
                >
                  <span>{group.category}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={cn(
                      'size-5 shrink-0 text-muted-foreground transition-transform duration-200',
                      expanded && 'rotate-180',
                    )}
                  />
                </button>
                {expanded ? (
                  <div className="space-y-4 border-t border-border px-5 pt-4 pb-5">
                    <ul className="flex flex-wrap gap-2">
                      {group.items.map((item) => (
                        <li
                          key={item}
                          className="rounded-[var(--radius-control)] border border-border bg-surface-elevated px-3.5 py-1.5 text-sm font-medium text-foreground"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                    {groupMatches.length > 0 ? (
                      <div className="space-y-2.5 border-t border-border pt-4">
                        <p className="text-xs font-medium text-muted-foreground">
                          {content.sections.usedInLabel}
                        </p>
                        <div className="flex flex-col gap-2.5">
                          {groupMatches.map((match, idx) => (
                            <Button
                              key={match.project.title}
                              ref={(el) => {
                                projectBtnRefs.current[idx] = el;
                              }}
                              variant="quiet"
                              wrap
                              className="h-auto w-full justify-between px-4 py-3"
                              onClick={() =>
                                onSelectProject(match.project, {
                                  get current() {
                                    return projectBtnRefs.current[idx] ?? null;
                                  },
                                })
                              }
                            >
                              <span className="min-w-0">
                                <span className="font-medium">{match.project.title}</span>{' '}
                                <span className="text-xs text-muted-foreground">
                                  ({match.matchedSkills.join(', ')})
                                </span>
                              </span>
                              <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                            </Button>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : (
        <div data-flip-id="skills-layout" className="flex flex-col gap-10">
          {/* Category selector: draggable orbit on fine-pointer desktop, tap pills on touch tablets */}
          {useOrbit ? (
            <div
              ref={orbitRef}
              onPointerDown={handleOrbitPointerDown}
              onPointerMove={handleOrbitPointerMove}
              onPointerUp={handleOrbitPointerUp}
              onPointerCancel={handleOrbitPointerUp}
              className="relative mx-auto flex h-72 w-full max-w-4xl cursor-grab touch-pan-y items-center justify-center select-none active:cursor-grabbing"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 760 220"
                className="pointer-events-none absolute inset-0 h-full w-full"
                preserveAspectRatio="xMidYMid meet"
              >
                <ellipse
                  cx="380"
                  cy="110"
                  rx="320"
                  ry="96"
                  fill="none"
                  stroke="var(--accent)"
                  strokeOpacity="0.45"
                  strokeWidth="2"
                  strokeDasharray="6 7"
                />
              </svg>

              <div
                aria-hidden="true"
                className="pointer-events-none rounded-full border border-border bg-surface px-5 py-2.5 text-sm font-medium text-muted-foreground"
              >
                {selectedGroup.category}
              </div>

              {groups.map((group, index) => {
                const active = index === selectedIndex;
                return (
                  <button
                    key={group.category}
                    ref={(el) => {
                      nodeRefs.current[index] = el;
                    }}
                    type="button"
                    aria-pressed={active}
                    data-pressed={active ? 'true' : undefined}
                    onClick={() => {
                      if (!dragRef.current.moved) {
                        setSelectedIndex(index);
                      }
                    }}
                    className={cn(
                      'absolute top-1/2 left-1/2 min-h-11 cursor-pointer px-4 py-2 text-sm font-medium whitespace-nowrap select-none',
                      active ? 'material-neu-primary' : 'material-neu',
                    )}
                  >
                    {group.category}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              {groups.map((group, index) => {
                const active = index === selectedIndex;
                return (
                  <button
                    key={group.category}
                    type="button"
                    aria-pressed={active}
                    data-pressed={active ? 'true' : undefined}
                    onClick={() => setSelectedIndex(index)}
                    className={cn(
                      'min-h-11 cursor-pointer px-4 py-2 text-sm font-medium whitespace-nowrap select-none',
                      active ? 'material-neu-primary' : 'material-neu',
                    )}
                  >
                    {group.category}
                  </button>
                );
              })}
            </div>
          )}

          {/* Lifted skill items readout tray (zero percentages, proven project links only) */}
          <div
            ref={readoutRef}
            aria-live="polite"
            className="space-y-6 rounded-[var(--radius-sheet)] border border-border bg-surface p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-2xl font-semibold tracking-tight text-foreground">
                {selectedGroup.category}
              </h3>
            </div>

            <ul className="flex flex-wrap gap-3">
              {selectedGroup.items.map((item) => (
                <li
                  key={item}
                  data-skill-item
                  className="rounded-[var(--radius-control)] border border-border bg-surface-elevated px-4 py-2 text-sm font-medium text-foreground"
                >
                  {item}
                </li>
              ))}
            </ul>

            {matchedProjects.length > 0 ? (
              <div className="space-y-3 border-t border-border pt-5">
                <p className="text-xs font-medium text-muted-foreground">
                  {content.sections.usedInLabel}
                </p>
                <div className="flex flex-wrap gap-3">
                  {matchedProjects.map((match, idx) => (
                    <Button
                      key={match.project.title}
                      ref={(el) => {
                        projectBtnRefs.current[idx] = el;
                      }}
                      variant="quiet"
                      wrap
                      className="h-auto py-2.5"
                      onClick={() =>
                        onSelectProject(match.project, {
                          get current() {
                            return projectBtnRefs.current[idx] ?? null;
                          },
                        })
                      }
                    >
                      <span>{match.project.title}</span>
                      <span className="text-xs text-muted-foreground">
                        ({match.matchedSkills.join(', ')})
                      </span>
                      <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
                    </Button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Slow tool marquee pausing on hover/focus (zero scroll listeners) */}
      <LogoLoop
        items={marqueeItems}
        ariaLabel={content.sections.marqueeAriaLabel}
        speedPxPerSec={46}
      />
    </section>
  );
}
