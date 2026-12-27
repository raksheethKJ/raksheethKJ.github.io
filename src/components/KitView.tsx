import {
  ArrowLeft,
  ArrowUpRight,
  FolderGit2,
  Home,
  Layers,
  Mail,
  Plus,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/Button';
import { Dock, type DockItemData } from '@/components/Dock';
import { FilterSwitch, type FilterSwitchOption } from '@/components/FilterSwitch';
import { GlassSurface } from '@/components/GlassSurface';
import { Sheet } from '@/components/Sheet';
import { SmartImage } from '@/components/SmartImage';
import { ThemeToggle } from '@/components/ThemeToggle';
import { content } from '@/content';

export interface KitViewProps {
  onNavigate: (path: string) => void;
}

type FilterKey = 'programming' | 'databases' | 'web' | 'unavailable';

export function KitView({ onNavigate }: KitViewProps) {
  const [filter, setFilter] = useState<FilterKey>('programming');
  const [query, setQuery] = useState('');
  const [activeSheet, setActiveSheet] = useState<'first' | 'second' | null>(null);
  const firstTriggerRef = useRef<HTMLButtonElement>(null);
  const secondTriggerRef = useRef<HTMLButtonElement>(null);

  const filterOptions: FilterSwitchOption<FilterKey>[] = [
    { value: 'programming', label: content.skills[0].category },
    { value: 'databases', label: content.skills[2].category },
    { value: 'web', label: content.skills[3].category },
    { value: 'unavailable', label: content.kit.filterDisabledLabel, disabled: true },
  ];

  const activeSkills =
    filter === 'programming'
      ? content.skills[0].items
      : filter === 'databases'
        ? content.skills[2].items
        : content.skills[3].items;

  const filteredSkills = query.trim()
    ? activeSkills.filter((item) =>
        item.toLowerCase().includes(query.trim().toLowerCase()),
      )
    : activeSkills;

  const firstProject = content.projects[content.kit.sheetFirstProjectIndex];
  const secondProject = content.projects[content.kit.sheetSecondProjectIndex];
  const selectedProject = activeSheet === 'second' ? secondProject : firstProject;
  const activeOriginRef = activeSheet === 'second' ? secondTriggerRef : firstTriggerRef;

  const dockItems: DockItemData[] = [
    {
      id: 'home',
      label: content.kit.dockItems.overview,
      icon: <Home className="size-4" aria-hidden="true" />,
      onClick: () => onNavigate('/'),
    },
    {
      id: 'kit',
      label: content.kit.dockItems.kit,
      icon: <Layers className="size-4" aria-hidden="true" />,
      active: true,
      onClick: () => {
        window.scrollTo({ top: 0, behavior: 'auto' });
      },
    },
    {
      id: 'projects',
      label: content.kit.dockItems.projects,
      icon: <FolderGit2 className="size-4" aria-hidden="true" />,
      onClick: () => {
        document.getElementById('kit-sheet')?.scrollIntoView({ behavior: 'auto' });
      },
    },
    {
      id: 'contact',
      label: content.kit.dockItems.contact,
      icon: <Mail className="size-4" aria-hidden="true" />,
      href: `mailto:${content.profile.email}`,
    },
  ];

  return (
    <div className="min-h-screen bg-page text-foreground">
      <Dock
        items={dockItems}
        ariaLabel={content.kit.dockAriaLabel}
        trailing={<ThemeToggle />}
      />

      <main className="mx-auto flex w-full max-w-5xl flex-col gap-16 px-5 pt-10 pb-32 sm:px-8 md:pt-28 md:pb-20">
        <header className="flex flex-col gap-5 border-b border-border pb-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-3">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-accent underline underline-offset-4 transition-opacity hover:opacity-80"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              {content.ui.backHomeLink}
            </button>
            <h1 className="text-4xl font-semibold tracking-tight text-foreground md:text-5xl">
              {content.kit.title}
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground">
              {content.kit.lead}
            </p>
            <p className="text-sm text-muted-foreground">{content.kit.radiiNote}</p>
          </div>
        </header>

        {/* Glass material demonstration over large theme shapes */}
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            {content.kit.materialsHeading}
          </h2>
          <div className="relative overflow-hidden rounded-[var(--radius-sheet)] border border-border bg-surface p-6 sm:p-10 md:p-12">
            {/* Large geometric theme shapes behind the floating glass surface */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 -left-10 size-52 rounded-full bg-accent opacity-80"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 -bottom-12 h-48 w-72 rounded-[var(--radius-sheet)] bg-accent-warm opacity-90"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/3 h-24 w-48 -translate-y-1/2 rounded-full bg-foreground/15"
            />

            <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <GlassSurface radius="sheet" className="max-w-md space-y-2.5 p-6">
                <h3 className="text-lg font-semibold text-foreground">
                  {content.kit.glassTitle}
                </h3>
                <p className="text-sm leading-relaxed text-foreground">
                  {content.kit.glassBody}
                </p>
              </GlassSurface>

              <GlassSurface radius="caption" className="self-start px-4 py-2 text-xs font-medium text-foreground md:self-end">
                {content.kit.glassCaption}
              </GlassSurface>
            </div>
          </div>
          <p className="max-w-prose text-sm text-muted-foreground">
            {content.kit.warmShapeNote}
          </p>
        </section>

        {/* Neumorphic controls: buttons, theme toggle, filter switch */}
        <section className="space-y-10">
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              {content.kit.neuHeading}
            </h2>
            <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
              {content.kit.neuNote}
            </p>
          </div>

          <div className="space-y-8 border-t border-border pt-8">
            <h3 className="text-lg font-semibold text-foreground">
              {content.kit.buttonsHeading}
            </h3>

            <div className="grid gap-8 md:grid-cols-2">
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  {content.kit.stateLabels.defaultState}
                </p>
                <div className="flex flex-wrap items-center gap-4">
                  <Button variant="primary">{content.kit.primaryButtonLabel}</Button>
                  <Button variant="quiet">{content.kit.quietButtonLabel}</Button>
                  <Button variant="icon" aria-label={content.kit.iconButtonLabel}>
                    <Plus className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  {content.kit.stateLabels.pressedState}
                </p>
                <div className="flex flex-wrap items-center gap-4">
                  <Button variant="primary" pressed>
                    {content.kit.primaryButtonLabel}
                  </Button>
                  <Button variant="quiet" pressed>
                    {content.kit.quietButtonLabel}
                  </Button>
                  <Button variant="icon" pressed aria-label={content.kit.iconButtonLabel}>
                    <Plus className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  {content.kit.stateLabels.disabledState}
                </p>
                <div className="flex flex-wrap items-center gap-4">
                  <Button variant="primary" disabled>
                    {content.kit.primaryButtonLabel}
                  </Button>
                  <Button variant="quiet" disabled>
                    {content.kit.quietButtonLabel}
                  </Button>
                  <Button variant="icon" disabled aria-label={content.kit.iconButtonLabel}>
                    <Plus className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  {content.kit.stateLabels.interactiveState}
                </p>
                <div className="flex flex-wrap items-center gap-4">
                  <Button variant="primary" magnet spark>
                    {content.kit.magnetSparkLabel}
                  </Button>
                  <Button variant="quiet" magnet spark>
                    {content.kit.quietButtonLabel}
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-10 border-t border-border pt-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-foreground">
                {content.kit.themeHeading}
              </h3>
              <p className="text-sm text-muted-foreground">{content.kit.themeNote}</p>
              <div className="pt-1">
                <ThemeToggle />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground">
                {content.kit.filterHeading}
              </h3>
              <FilterSwitch
                options={filterOptions}
                value={filter}
                onChange={setFilter}
                ariaLabel={content.kit.filterAriaLabel}
              />
              <p className="text-sm text-foreground">
                {filteredSkills.join(' · ')}
              </p>
            </div>
          </div>

          <div className="grid gap-6 border-t border-border pt-8 md:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="kit-skill-input" className="block text-sm font-medium text-foreground">
                {content.kit.inputLabel}
              </label>
              <input
                id="kit-skill-input"
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={content.kit.inputPlaceholder}
                className="kit-input min-h-11 w-full px-4 text-sm"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="kit-disabled-input" className="block text-sm font-medium text-muted-foreground">
                {content.kit.inputDisabledLabel}
              </label>
              <input
                id="kit-disabled-input"
                type="text"
                disabled
                value={content.kit.inputDisabledValue}
                readOnly
                className="kit-input min-h-11 w-full px-4 text-sm"
              />
            </div>
          </div>
        </section>

        {/* Sheet triggers at distinct positions to verify origin expand/collapse */}
        <section id="kit-sheet" className="space-y-5 border-t border-border pt-10">
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              {content.kit.sheetHeading}
            </h2>
            <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
              {content.kit.sheetNote}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <Button
              ref={firstTriggerRef}
              variant="quiet"
              spark
              onClick={() => setActiveSheet('first')}
            >
              {content.kit.sheetTriggerFirst}
            </Button>

            <Button
              ref={secondTriggerRef}
              variant="primary"
              spark
              onClick={() => setActiveSheet('second')}
            >
              {content.kit.sheetTriggerSecond}
            </Button>
          </div>
        </section>

        {/* SmartImage missing-file placeholder check */}
        <section className="space-y-4 border-t border-border pt-10">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            {content.kit.imageHeading}
          </h2>
          <div className="max-w-md">
            <SmartImage
              name={content.ui.setupPreviewImageName}
              alt={content.ui.setupPreviewImageAlt}
              width={1200}
              height={800}
            />
          </div>
        </section>
      </main>

      <Sheet
        open={activeSheet !== null}
        onOpenChange={(open) => {
          if (!open) setActiveSheet(null);
        }}
        originRef={activeOriginRef}
        title={selectedProject.title}
        description={selectedProject.stack.join(' · ')}
        closeLabel={content.ui.closeLabel}
      >
        <div className="space-y-5">
          <p className="text-sm leading-relaxed text-foreground">
            {selectedProject.description}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            {selectedProject.link ? (
              <Button variant="primary" asChild>
                <a
                  href={selectedProject.link}
                  target="_blank"
                  rel="noreferrer"
                >
                  {content.kit.sheetLinkLabel}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              </Button>
            ) : (
              <p className="text-sm text-muted-foreground">
                {content.kit.sheetNoLinkNote}
              </p>
            )}
            <Button variant="quiet" onClick={() => setActiveSheet(null)}>
              {content.ui.closeLabel}
            </Button>
          </div>
        </div>
      </Sheet>
    </div>
  );
}
