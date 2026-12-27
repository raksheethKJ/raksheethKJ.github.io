import { Compass, FolderGit2, Layers, Mail, User } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CursorRing } from '@/components/CursorRing';
import { Dock, type DockItemData } from '@/components/Dock';
import { KitView } from '@/components/KitView';
import { ThemeToggle } from '@/components/ThemeToggle';
import { content } from '@/content';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { HeroSection } from '@/sections/HeroSection';

type SectionId = 'hero' | 'story' | 'projects';

function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith('/')) {
    return pathname.slice(0, -1);
  }
  return pathname || '/';
}

function HomeScene({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { scrollToSection } = useSmoothScroll(true);
  const storyAnchorRef = useRef<HTMLDivElement>(null);
  const [activeSection, setActiveSection] = useState<SectionId>('hero');

  useEffect(() => {
    const ids: SectionId[] = ['hero', 'story', 'projects'];
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const top = visible[0]?.target.id as SectionId | undefined;
        if (top && ids.includes(top)) {
          setActiveSection(top);
        }
      },
      { threshold: [0.25, 0.5, 0.75] },
    );

    for (const section of sections) {
      observer.observe(section);
    }
    return () => {
      observer.disconnect();
    };
  }, []);

  const dockItems: DockItemData[] = [
    {
      id: 'hero',
      label: content.hero.navHero,
      icon: <Compass className="size-4" aria-hidden="true" />,
      active: activeSection === 'hero',
      onClick: () => scrollToSection('hero'),
    },
    {
      id: 'story',
      label: content.hero.navStory,
      icon: <User className="size-4" aria-hidden="true" />,
      active: activeSection === 'story',
      onClick: () => scrollToSection('story'),
    },
    {
      id: 'projects',
      label: content.hero.navProjects,
      icon: <FolderGit2 className="size-4" aria-hidden="true" />,
      active: activeSection === 'projects',
      onClick: () => scrollToSection('projects'),
    },
    {
      id: 'contact',
      label: content.hero.navEmail,
      icon: <Mail className="size-4" aria-hidden="true" />,
      href: `mailto:${content.profile.email}`,
    },
    {
      id: 'kit',
      label: content.kit.dockItems.kit,
      icon: <Layers className="size-4" aria-hidden="true" />,
      onClick: () => onNavigate('/kit'),
    },
  ];

  return (
    <div className="min-h-screen bg-page text-foreground">
      <CursorRing />
      <Dock
        items={dockItems}
        ariaLabel={content.hero.dockAriaLabel}
        trailing={<ThemeToggle />}
      />

      <main>
        <HeroSection
          onViewProjects={() => scrollToSection('projects')}
          storyAnchorRef={storyAnchorRef}
        />

        <section
          id="story"
          className="relative z-0 mx-auto flex min-h-[70svh] w-full max-w-6xl flex-col justify-center gap-10 px-6 py-24 sm:px-8"
        >
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <div
                ref={storyAnchorRef}
                aria-hidden="true"
                className="flex h-9 w-[4.5rem] shrink-0 items-center justify-center rounded-full border border-dashed border-border bg-surface/60"
              />
              <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
                {content.hero.storyHeading}
              </h2>
            </div>
          </div>

          <p className="max-w-[58ch] text-lg leading-relaxed text-foreground md:text-xl">
            {content.profile.summary}
          </p>
        </section>

        <section
          id="projects"
          className="mx-auto flex min-h-[65svh] w-full max-w-6xl flex-col justify-center gap-8 border-t border-border px-6 pt-24 pb-32 sm:px-8 md:pb-24"
        >
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
            {content.hero.projectsHeading}
          </h2>

          <ul className="divide-y divide-border border-y border-border">
            {content.projects.map((project) => (
              <li
                key={project.title}
                className="flex flex-col gap-2 py-6 md:flex-row md:items-baseline md:justify-between"
              >
                <span className="font-[family-name:var(--font-heading)] text-xl font-medium text-foreground">
                  {project.title}
                </span>
                <span className="text-sm text-muted-foreground">
                  {project.stack.join(' · ')}
                </span>
              </li>
            ))}
          </ul>

          <div>
            <a
              href="/kit"
              onClick={(event) => {
                event.preventDefault();
                onNavigate('/kit');
              }}
              className="inline-block text-sm font-medium text-accent underline underline-offset-4 transition-opacity hover:opacity-80"
            >
              {content.ui.openKitLink}
            </a>
          </div>
        </section>
      </main>
    </div>
  );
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

  return <HomeScene onNavigate={navigate} />;
}
