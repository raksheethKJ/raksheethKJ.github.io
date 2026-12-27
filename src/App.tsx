import {
  ArrowUpRight,
  BookOpen,
  Compass,
  FolderGit2,
  Mail,
  Sparkles,
  User,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { Button } from '@/components/Button';
import { CursorRing } from '@/components/CursorRing';
import { Dock, type DockItemData } from '@/components/Dock';
import { KitView } from '@/components/KitView';
import { Sheet } from '@/components/Sheet';
import { SmartImage } from '@/components/SmartImage';
import { ThemeToggle } from '@/components/ThemeToggle';
import { content, type Project } from '@/content';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { AboutSection } from '@/sections/AboutSection';
import { HeroSection } from '@/sections/HeroSection';
import { ProjectsSection } from '@/sections/ProjectsSection';
import { SkillsSection } from '@/sections/SkillsSection';
import { StorySection } from '@/sections/StorySection';

type SectionId = 'hero' | 'story' | 'about' | 'skills' | 'projects';

function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith('/')) {
    return pathname.slice(0, -1);
  }
  return pathname || '/';
}

function HomeScene({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { scrollToSection } = useSmoothScroll(true);
  const storyAnchorRef = useRef<HTMLDivElement>(null);
  const sheetOriginRef = useRef<HTMLElement | null>(null);
  const [activeSection, setActiveSection] = useState<SectionId>('hero');
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  const handleSelectProject = useCallback(
    (project: Project, originRef: RefObject<HTMLElement | null>) => {
      sheetOriginRef.current = originRef.current;
      setActiveProject(project);
    },
    [],
  );

  useEffect(() => {
    const ids: SectionId[] = ['hero', 'story', 'about', 'skills', 'projects'];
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
      { threshold: [0.15, 0.4, 0.65] },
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
      icon: <BookOpen className="size-4" aria-hidden="true" />,
      active: activeSection === 'story',
      onClick: () => scrollToSection('story'),
    },
    {
      id: 'about',
      label: content.sections.navAbout,
      icon: <User className="size-4" aria-hidden="true" />,
      active: activeSection === 'about',
      onClick: () => scrollToSection('about'),
    },
    {
      id: 'skills',
      label: content.sections.navSkills,
      icon: <Sparkles className="size-4" aria-hidden="true" />,
      active: activeSection === 'skills',
      onClick: () => scrollToSection('skills'),
    },
    {
      id: 'projects',
      label: content.hero.navProjects,
      icon: <FolderGit2 className="size-4" aria-hidden="true" />,
      active: activeSection === 'projects',
      onClick: () => scrollToSection('projects'),
    },
  ];

  const displayedProject = activeProject ?? content.projects[0];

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

        <StorySection
          storyAnchorRef={storyAnchorRef}
          onSkipStory={() => scrollToSection('projects')}
        />

        <AboutSection />

        <SkillsSection onSelectProject={handleSelectProject} />

        <ProjectsSection onSelectProject={handleSelectProject} />
      </main>

      <footer className="mx-auto flex w-full max-w-6xl flex-col gap-6 border-t border-border px-6 pt-12 pb-32 sm:flex-row sm:items-center sm:justify-between sm:px-8 md:pb-14">
        <div className="space-y-1">
          <p className="font-[family-name:var(--font-heading)] text-lg font-medium text-foreground">
            {content.profile.name}
          </p>
          <a
            href={`mailto:${content.profile.email}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-accent underline underline-offset-4 transition-opacity hover:opacity-80"
          >
            <Mail className="size-3.5" aria-hidden="true" />
            {content.profile.email}
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-sm">
          {content.profile.links.map((link) => (
            <a
              key={link.platform}
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-foreground underline underline-offset-4 transition-opacity hover:opacity-80"
            >
              {link.label}
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          ))}
          <a
            href="/kit"
            onClick={(event) => {
              event.preventDefault();
              onNavigate('/kit');
            }}
            className="text-muted-foreground underline underline-offset-4 transition-opacity hover:opacity-80"
          >
            {content.ui.openKitLink}
          </a>
        </div>
      </footer>

      <Sheet
        open={activeProject !== null}
        onOpenChange={(open) => {
          if (!open) setActiveProject(null);
        }}
        originRef={sheetOriginRef}
        title={displayedProject.title}
        description={displayedProject.stack.join(' · ')}
        closeLabel={content.ui.closeLabel}
      >
        <div className="space-y-5">
          <SmartImage
            name={displayedProject.imageName}
            alt={displayedProject.imageAlt}
            width={1200}
            height={800}
            className="rounded-[var(--radius-input)]"
          />

          <p className="text-sm leading-relaxed text-foreground">
            {displayedProject.description}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            {displayedProject.link ? (
              <Button variant="primary" asChild>
                <a
                  href={displayedProject.link}
                  target="_blank"
                  rel="noreferrer"
                >
                  {content.sections.openRepository}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              </Button>
            ) : (
              <span className="text-sm text-muted-foreground">
                {content.sections.noLinkNote}
              </span>
            )}
            <Button variant="quiet" onClick={() => setActiveProject(null)}>
              {content.ui.closeLabel}
            </Button>
          </div>
        </div>
      </Sheet>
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
