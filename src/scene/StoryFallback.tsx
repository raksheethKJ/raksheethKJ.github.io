import { ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/Button';
import { content } from '@/content';
import { useTheme } from '@/hooks/useTheme';
import { STORY_PALETTES } from '@/scene/storyPalette';

export interface StoryFallbackProps {
  onViewProjects: () => void;
  onContact: () => void;
}

export function StoryFallback({ onViewProjects, onContact }: StoryFallbackProps) {
  const { theme } = useTheme();
  const palette = STORY_PALETTES[theme];
  const project2 = content.projects[1];
  const project3 = content.projects[2];

  return (
    <div
      className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-14 sm:px-8"
      style={{ color: palette.text }}
    >
      <div className="space-y-2">
        <h3 className="text-3xl font-semibold tracking-tight md:text-4xl">
          {content.story.openingTitle}
        </h3>
        <p className="max-w-[54ch] text-base leading-relaxed opacity-80">
          {content.story.fallbackNote}
        </p>
      </div>

      {/* Panel 1: Chaos */}
      <article className="grid items-center gap-8 border-t border-border pt-10 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div
          className="flex items-center justify-center rounded-[var(--radius-sheet)] border border-border p-8"
          style={{ backgroundColor: palette.stage }}
        >
          <svg viewBox="0 0 280 140" className="h-auto w-full max-w-xs" aria-hidden="true">
            <rect x="26" y="24" width="76" height="20" rx="10" fill={palette.chaos} />
            <rect x="118" y="28" width="84" height="18" rx="5" fill={palette.blockBase} stroke={palette.chaos} strokeOpacity="0.6" transform="rotate(-8 160 37)" />
            <rect x="38" y="68" width="84" height="18" rx="5" fill={palette.blockAlt} transform="rotate(9 80 77)" />
            <rect x="148" y="64" width="84" height="18" rx="5" fill={palette.chaos} opacity="0.55" transform="rotate(-12 190 73)" />
            <rect x="82" y="102" width="84" height="18" rx="5" fill={palette.blockBase} transform="rotate(5 124 111)" />
          </svg>
        </div>
        <div className="space-y-2.5">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-5 w-1 rounded-full"
              style={{ backgroundColor: palette.chaos }}
            />
            <h4 className="text-2xl font-semibold tracking-tight">{content.story.chaosTitle}</h4>
          </div>
          <p className="max-w-[54ch] text-base leading-relaxed opacity-85">
            {content.story.chaosLine}
          </p>
        </div>
      </article>

      {/* Panel 2: Gate (Project 1) */}
      <article className="grid items-center gap-8 border-t border-border pt-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="space-y-2.5 md:order-1">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-5 w-1 rounded-full"
              style={{ backgroundColor: palette.gate }}
            />
            <h4 className="text-2xl font-semibold tracking-tight">{content.story.gateTitle}</h4>
          </div>
          <p className="max-w-[54ch] text-base leading-relaxed opacity-85">
            {content.story.gateLine}
          </p>
        </div>
        <div
          className="flex items-center justify-center rounded-[var(--radius-sheet)] border border-border p-8 md:order-2"
          style={{ backgroundColor: palette.stage }}
        >
          <svg viewBox="0 0 280 140" className="h-auto w-full max-w-xs" aria-hidden="true">
            <ellipse cx="114" cy="70" rx="18" ry="52" fill="none" stroke={palette.gate} strokeWidth="6" opacity="0.85" />
            <rect x="22" y="96" width="52" height="16" rx="4" fill={palette.chaos} opacity="0.65" transform="rotate(16 48 104)" />
            <rect x="148" y="26" width="52" height="18" rx="4" fill={palette.gate} />
            <rect x="208" y="26" width="52" height="18" rx="4" fill={palette.blockBase} stroke={palette.gate} strokeOpacity="0.45" />
            <rect x="148" y="52" width="52" height="18" rx="4" fill={palette.blockAlt} />
            <rect x="208" y="52" width="52" height="18" rx="4" fill={palette.blockBase} />
            <rect x="148" y="78" width="52" height="18" rx="4" fill={palette.blockBase} />
            <rect x="208" y="78" width="52" height="18" rx="4" fill={palette.blockAlt} />
          </svg>
        </div>
      </article>

      {/* Panel 3: Pharmacy (Project 2) */}
      <article className="grid items-center gap-8 border-t border-border pt-10 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div
          className="flex flex-col items-center justify-center gap-3 rounded-[var(--radius-sheet)] border border-border p-8"
          style={{ backgroundColor: palette.stage }}
        >
          <svg viewBox="0 0 280 140" className="h-auto w-full max-w-xs" aria-hidden="true">
            <rect x="24" y="64" width="232" height="7" rx="3.5" fill={palette.shelfRail} />
            <rect x="24" y="114" width="232" height="7" rx="3.5" fill={palette.shelfRail} />
            <rect x="34" y="34" width="46" height="36" rx="5" fill={palette.pharmacy} transform="translate(0 6)" />
            <rect x="90" y="28" width="46" height="36" rx="5" fill={palette.blockBase} />
            <rect x="146" y="28" width="46" height="36" rx="5" fill={palette.blockAlt} />
            <rect x="202" y="28" width="46" height="36" rx="5" fill={palette.blockBase} />
            <rect x="34" y="78" width="46" height="36" rx="5" fill={palette.blockAlt} />
            <rect x="90" y="78" width="46" height="36" rx="5" fill={palette.blockBase} />
            <rect x="146" y="78" width="46" height="36" rx="5" fill={palette.blockAlt} />
            <rect x="202" y="78" width="46" height="36" rx="5" fill={palette.blockBase} />
          </svg>
          <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-foreground">
            {content.story.fefoLabel}
          </span>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-5 w-1 rounded-full"
              style={{ backgroundColor: palette.pharmacy }}
            />
            <h4 className="text-2xl font-semibold tracking-tight">
              {content.story.pharmacyTitle}
            </h4>
          </div>
          <p className="max-w-[54ch] text-base leading-relaxed opacity-85">
            {content.story.pharmacyLine}
          </p>
          {project2.link ? (
            <div className="pt-1">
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

      {/* Panel 4: Insight (Project 3) */}
      <article className="grid items-center gap-8 border-t border-border pt-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="space-y-3 md:order-1">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-5 w-1 rounded-full"
              style={{ backgroundColor: palette.insight }}
            />
            <h4 className="text-2xl font-semibold tracking-tight">
              {content.story.insightTitle}
            </h4>
          </div>
          <p className="max-w-[54ch] text-base leading-relaxed opacity-85">
            {content.story.insightLine}
          </p>
          {project3.link ? (
            <div className="pt-1">
              <Button variant="quiet" asChild>
                <a href={project3.link} target="_blank" rel="noopener noreferrer">
                  {content.story.openRepository}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              </Button>
            </div>
          ) : null}
        </div>
        <div
          className="flex flex-col items-center justify-center gap-3 rounded-[var(--radius-sheet)] border border-border p-8 md:order-2"
          style={{ backgroundColor: palette.stage }}
        >
          <svg viewBox="0 0 280 140" className="h-auto w-full max-w-xs" aria-hidden="true">
            <rect x="24" y="114" width="232" height="4" rx="2" fill={palette.shelfRail} opacity="0.7" />
            <rect x="34" y="84" width="22" height="30" rx="4" fill={palette.blockAlt} />
            <rect x="64" y="72" width="22" height="42" rx="4" fill={palette.blockBase} />
            <rect x="94" y="78" width="22" height="36" rx="4" fill={palette.blockAlt} />
            <rect x="124" y="60" width="22" height="54" rx="4" fill={palette.blockBase} />
            <rect x="154" y="44" width="22" height="70" rx="4" fill={palette.blockAlt} />
            <rect x="184" y="52" width="22" height="62" rx="4" fill={palette.blockBase} />
            <rect x="214" y="28" width="22" height="86" rx="4" fill={palette.insight} />
          </svg>
          <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted-foreground">
            {content.story.illustrativeLabel}
          </span>
        </div>
      </article>

      {/* Panel 5: Delivery */}
      <article className="flex justify-center border-t border-border pt-12">
        <div
          className="w-full max-w-md rounded-[var(--radius-sheet)] border-2 bg-[#ffffff] p-8 text-center text-[#12141c] shadow-[var(--glass-shadow)]"
          style={{ borderColor: palette.deliveryEdge }}
        >
          <p className="font-[family-name:var(--font-heading)] text-2xl font-semibold tracking-tight">
            {content.profile.name}
          </p>
          <p className="mt-1.5 text-sm text-[#4a4f5e]">
            {content.story.deliverySubline}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onViewProjects}
              className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full bg-[#12141c] px-5 text-sm font-medium text-[#ffffff] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f4fe0]"
            >
              {content.story.viewProjects}
            </button>
            <button
              type="button"
              onClick={onContact}
              className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-[#12141c] bg-[#ffffff] px-5 text-sm font-medium text-[#12141c] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f4fe0]"
            >
              {content.story.contactMe}
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
