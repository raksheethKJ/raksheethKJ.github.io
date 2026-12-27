import { ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/Button';
import { content } from '@/content';

export function StoryFallback() {
  const project1 = content.projects[0];
  const project2 = content.projects[1];
  const project3 = content.projects[2];

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-14 px-6 py-16 sm:px-8">
      <p className="text-sm text-muted-foreground">{content.story.fallbackNote}</p>

      {/* Scene 1: Arrival */}
      <article className="grid items-center gap-8 border-t border-border pt-10 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="flex items-center justify-center rounded-[var(--radius-sheet)] border border-border bg-surface p-8">
          <svg viewBox="0 0 280 140" className="h-auto w-full max-w-xs" aria-hidden="true">
            <rect x="24" y="22" width="76" height="22" rx="11" fill="var(--accent-warm)" />
            <rect x="118" y="28" width="84" height="20" rx="6" fill="var(--surface-elevated)" stroke="var(--border)" transform="rotate(-7 160 38)" />
            <rect x="38" y="66" width="84" height="20" rx="6" fill="var(--surface-elevated)" stroke="var(--border)" transform="rotate(8 80 76)" />
            <rect x="148" y="64" width="84" height="20" rx="6" fill="var(--text-muted)" opacity="0.45" transform="rotate(-11 190 74)" />
            <rect x="78" y="102" width="84" height="20" rx="6" fill="var(--surface-elevated)" stroke="var(--border)" transform="rotate(4 120 112)" />
          </svg>
        </div>
        <div className="space-y-3">
          <h3 className="text-2xl font-semibold tracking-tight text-foreground">
            {content.story.arrivalTitle}
          </h3>
          <p className="max-w-[54ch] text-base leading-relaxed text-muted-foreground">
            {content.profile.summary}
          </p>
        </div>
      </article>

      {/* Scene 2: Cleaning (Project 1) */}
      <article className="grid items-center gap-8 border-t border-border pt-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="space-y-3 md:order-1">
          <h3 className="text-2xl font-semibold tracking-tight text-foreground">
            {project1.title}
          </h3>
          <p className="text-sm text-muted-foreground">{project1.stack.join(' · ')}</p>
          <p className="max-w-[54ch] text-base leading-relaxed text-foreground">
            {project1.description}
          </p>
        </div>
        <div className="flex items-center justify-center rounded-[var(--radius-sheet)] border border-border bg-surface p-8 md:order-2">
          <svg viewBox="0 0 280 140" className="h-auto w-full max-w-xs" aria-hidden="true">
            <rect x="108" y="14" width="12" height="112" rx="4" fill="var(--accent)" opacity="0.32" stroke="var(--accent)" />
            <rect x="20" y="96" width="56" height="18" rx="5" fill="var(--text-muted)" opacity="0.45" transform="rotate(14 48 105)" />
            <rect x="148" y="24" width="52" height="18" rx="5" fill="var(--accent-warm)" />
            <rect x="208" y="24" width="52" height="18" rx="5" fill="var(--surface-elevated)" stroke="var(--border)" />
            <rect x="148" y="50" width="52" height="18" rx="5" fill="var(--surface-elevated)" stroke="var(--border)" />
            <rect x="208" y="50" width="52" height="18" rx="5" fill="var(--surface-elevated)" stroke="var(--border)" />
            <rect x="148" y="76" width="52" height="18" rx="5" fill="var(--surface-elevated)" stroke="var(--border)" />
            <rect x="208" y="76" width="52" height="18" rx="5" fill="var(--surface-elevated)" stroke="var(--border)" />
          </svg>
        </div>
      </article>

      {/* Scene 3: Pharmacy (Project 2) */}
      <article className="grid items-center gap-8 border-t border-border pt-10 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="flex flex-col items-center justify-center gap-3 rounded-[var(--radius-sheet)] border border-border bg-surface p-8">
          <svg viewBox="0 0 280 140" className="h-auto w-full max-w-xs" aria-hidden="true">
            <rect x="24" y="64" width="232" height="7" rx="3.5" fill="var(--border)" />
            <rect x="24" y="114" width="232" height="7" rx="3.5" fill="var(--border)" />
            <rect x="34" y="34" width="46" height="36" rx="5" fill="var(--accent-warm)" transform="translate(0 6)" />
            <rect x="90" y="28" width="46" height="36" rx="5" fill="var(--surface-elevated)" stroke="var(--border)" />
            <rect x="146" y="28" width="46" height="36" rx="5" fill="var(--surface-elevated)" stroke="var(--border)" />
            <rect x="202" y="28" width="46" height="36" rx="5" fill="var(--surface-elevated)" stroke="var(--border)" />
            <rect x="34" y="78" width="46" height="36" rx="5" fill="var(--surface-elevated)" stroke="var(--border)" />
            <rect x="90" y="78" width="46" height="36" rx="5" fill="var(--surface-elevated)" stroke="var(--border)" />
            <rect x="146" y="78" width="46" height="36" rx="5" fill="var(--surface-elevated)" stroke="var(--border)" />
            <rect x="202" y="78" width="46" height="36" rx="5" fill="var(--surface-elevated)" stroke="var(--border)" />
          </svg>
          <span className="rounded-full border border-border bg-surface-elevated px-3 py-1 text-xs font-medium text-foreground">
            {content.story.fefoLabel}
          </span>
        </div>
        <div className="space-y-3">
          <h3 className="text-2xl font-semibold tracking-tight text-foreground">
            {project2.title}
          </h3>
          <p className="text-sm text-muted-foreground">{project2.stack.join(' · ')}</p>
          <p className="max-w-[54ch] text-base leading-relaxed text-foreground">
            {project2.description}
          </p>
          {project2.link ? (
            <div className="pt-2">
              <Button variant="quiet" asChild>
                <a href={project2.link} target="_blank" rel="noopener noreferrer">
                  {content.story.openRepository}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              </Button>
            </div>
          ) : null}
        </div>
      </article>

      {/* Scene 4: Insight (Project 3 — illustrative, no figures) */}
      <article className="grid items-center gap-8 border-t border-border pt-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="space-y-3 md:order-1">
          <h3 className="text-2xl font-semibold tracking-tight text-foreground">
            {project3.title}
          </h3>
          <p className="text-sm text-muted-foreground">{project3.stack.join(' · ')}</p>
          <p className="max-w-[54ch] text-base leading-relaxed text-foreground">
            {project3.description}
          </p>
          {project3.link ? (
            <div className="pt-2">
              <Button variant="quiet" asChild>
                <a href={project3.link} target="_blank" rel="noopener noreferrer">
                  {content.story.openRepository}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              </Button>
            </div>
          ) : null}
        </div>
        <div className="flex flex-col items-center justify-center gap-3 rounded-[var(--radius-sheet)] border border-border bg-surface p-8 md:order-2">
          <svg viewBox="0 0 280 140" className="h-auto w-full max-w-xs" aria-hidden="true">
            <rect x="24" y="116" width="232" height="5" rx="2.5" fill="var(--border)" />
            <rect x="34" y="84" width="22" height="32" rx="4" fill="var(--accent-warm)" />
            <rect x="64" y="72" width="22" height="44" rx="4" fill="var(--surface-elevated)" stroke="var(--border)" />
            <rect x="94" y="78" width="22" height="38" rx="4" fill="var(--surface-elevated)" stroke="var(--border)" />
            <rect x="124" y="60" width="22" height="56" rx="4" fill="var(--surface-elevated)" stroke="var(--border)" />
            <rect x="154" y="44" width="22" height="72" rx="4" fill="var(--surface-elevated)" stroke="var(--border)" />
            <rect x="184" y="52" width="22" height="64" rx="4" fill="var(--surface-elevated)" stroke="var(--border)" />
            <rect x="214" y="28" width="22" height="88" rx="4" fill="var(--accent)" />
          </svg>
          <span className="rounded-full border border-border bg-surface-elevated px-3 py-1 text-xs font-medium text-muted-foreground">
            {content.story.illustrativeLabel}
          </span>
        </div>
      </article>

      {/* Scene 5: Delivery card */}
      <article className="flex justify-center border-t border-border pt-12">
        <div className="w-full max-w-sm rounded-[var(--radius-sheet)] border border-border bg-surface-elevated p-8 shadow-[var(--glass-shadow)]">
          <div className="mb-6 h-3 w-12 rounded-full bg-accent-warm" aria-hidden="true" />
          <p className="font-[family-name:var(--font-heading)] text-2xl font-semibold tracking-tight text-foreground">
            {content.profile.name}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {content.story.deliverySubline}
          </p>
        </div>
      </article>
    </div>
  );
}
