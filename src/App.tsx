import { SmartImage } from '@/components/SmartImage';
import { content } from '@/content';
import { useTheme } from '@/hooks/useTheme';

export function App() {
  const { theme, toggleTheme } = useTheme();
  const toggleLabel =
    theme === 'dark'
      ? content.ui.themeToggleToLight
      : content.ui.themeToggleToDark;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-10 px-6 py-12 md:px-10 md:py-16">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            {content.profile.name}
          </h1>
          <p className="text-base text-muted-foreground md:text-lg">
            {content.profile.headline}
          </p>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="cursor-pointer border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {toggleLabel}
        </button>
      </header>

      <section className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:items-start">
        <div className="space-y-4">
          <p className="max-w-prose text-base leading-relaxed text-foreground">
            {content.profile.summary}
          </p>
          <a
            href={`mailto:${content.profile.email}`}
            className="inline-block text-sm font-medium text-accent underline underline-offset-4 transition-opacity hover:opacity-80"
          >
            {content.profile.email}
          </a>
        </div>

        <SmartImage
          name={content.ui.setupPreviewImageName}
          alt={content.ui.setupPreviewImageAlt}
          width={1200}
          height={800}
          className="w-full"
        />
      </section>
    </main>
  );
}
