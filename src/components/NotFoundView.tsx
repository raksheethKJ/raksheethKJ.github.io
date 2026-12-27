import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/Button';
import { ThemeToggle } from '@/components/ThemeToggle';
import { content } from '@/content';

export interface NotFoundViewProps {
  onBackHome: () => void;
}

export function NotFoundView({ onBackHome }: NotFoundViewProps) {
  return (
    <div className="flex min-h-[100svh] flex-col bg-page text-foreground">
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between px-6 py-6">
        <span className="font-[family-name:var(--font-heading)] text-base font-medium text-foreground">
          {content.profile.name}
        </span>
        <ThemeToggle />
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-start justify-center gap-6 px-6 pb-20">
        <div
          aria-hidden="true"
          className="flex h-7 w-16 items-center justify-between rounded-full border border-foreground/20 bg-accent-warm px-2.5"
        >
          <span className="size-2 rounded-full bg-page/90" />
          <span className="h-[3px] w-5 rounded-full bg-page/75" />
        </div>

        <p className="font-[family-name:var(--font-heading)] text-6xl font-semibold tracking-tight text-accent md:text-7xl">
          {content.notFound.code}
        </p>

        <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
          {content.notFound.title}
        </h1>

        <p className="max-w-[46ch] text-base leading-relaxed text-muted-foreground">
          {content.notFound.description}
        </p>

        <div className="pt-2">
          <Button variant="primary" spark onClick={onBackHome}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            {content.ui.backHomeLink}
          </Button>
        </div>
      </main>
    </div>
  );
}
