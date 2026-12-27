import { useCallback, useEffect, useState } from 'react';
import { KitView } from '@/components/KitView';
import { SmartImage } from '@/components/SmartImage';
import { ThemeToggle } from '@/components/ThemeToggle';
import { content } from '@/content';

function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith('/')) {
    return pathname.slice(0, -1);
  }
  return pathname || '/';
}

export function App() {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname));

  useEffect(() => {
    const handlePopState = () => {
      setPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const navigate = useCallback((nextPath: string) => {
    const target = normalizePath(nextPath);
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    setPath(target);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  if (path === '/kit') {
    return <KitView onNavigate={navigate} />;
  }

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

        <ThemeToggle />
      </header>

      <section className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:items-start">
        <div className="space-y-4">
          <p className="max-w-prose text-base leading-relaxed text-foreground">
            {content.profile.summary}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href={`mailto:${content.profile.email}`}
              className="inline-block text-sm font-medium text-accent underline underline-offset-4 transition-opacity hover:opacity-80"
            >
              {content.profile.email}
            </a>
            <a
              href="/kit"
              onClick={(event) => {
                event.preventDefault();
                navigate('/kit');
              }}
              className="inline-block text-sm font-medium text-foreground underline underline-offset-4 transition-opacity hover:opacity-80"
            >
              {content.ui.openKitLink}
            </a>
          </div>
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
