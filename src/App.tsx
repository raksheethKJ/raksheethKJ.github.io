import {
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  Compass,
  FolderGit2,
  Mail,
  User,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { Button } from '@/components/Button';
import { CursorRing } from '@/components/CursorRing';
import { Dock, type DockItemData } from '@/components/Dock';
import { ModeFlipController } from '@/components/ModeFlipController';
import { MotionToggle } from '@/components/MotionToggle';
import { NotFoundView } from '@/components/NotFoundView';
import { Sheet } from '@/components/Sheet';
import { SmartImage } from '@/components/SmartImage';
import { ThemeToggle } from '@/components/ThemeToggle';
import { content, type Project } from '@/content';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { AboutSection } from '@/sections/AboutSection';
import { ContactSection } from '@/sections/ContactSection';
import { CoursesSection } from '@/sections/CoursesSection';
import { EducationSection } from '@/sections/EducationSection';
import { HeroSection } from '@/sections/HeroSection';
import { ProjectsSection } from '@/sections/ProjectsSection';
import { SkillsSection } from '@/sections/SkillsSection';
import { StorySection } from '@/sections/StorySection';

type SectionId = 'hero' | 'story' | 'about' | 'projects' | 'contact';

const SECTION_IDS: SectionId[] = ['hero', 'story', 'about', 'projects', 'contact'];

function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith('/')) {
    return pathname.slice(0, -1);
  }
  return pathname || '/';
}

function HomeScene() {
  const { scrollToSection, scrollToPosition } = useSmoothScroll(true);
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
    const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const top = visible[0]?.target.id as SectionId | undefined;
        if (top && SECTION_IDS.includes(top)) {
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
      id: 'projects',
      label: content.sections.navProjects,
      icon: <FolderGit2 className="size-4" aria-hidden="true" />,
      active: activeSection === 'projects',
      onClick: () => scrollToSection('projects'),
    },
    {
      id: 'contact',
      label: content.sections.navContact,
      icon: <Mail className="size-4" aria-hidden="true" />,
      active: activeSection === 'contact',
      onClick: () => scrollToSection('contact'),
    },
  ];

  const displayedProject = activeProject ?? content.projects[0];

  return (
    <div className="min-h-[100svh] bg-page text-foreground">
      <ModeFlipController />
      <CursorRing />
      <Dock
        items={dockItems}
        ariaLabel={content.hero.dockAriaLabel}
        activeIndex={SECTION_IDS.indexOf(activeSection)}
        onSelectIndex={(index) => {
          const targetId = SECTION_IDS[index];
          if (targetId) scrollToSection(targetId);
        }}
        trailing={
          <>
            <MotionToggle />
            <ThemeToggle />
          </>
        }
      />

      <main>
        <HeroSection
          onViewProjects={() => scrollToSection('projects')}
          storyAnchorRef={storyAnchorRef}
        />

        <StorySection
          storyAnchorRef={storyAnchorRef}
          onSkipStory={() => scrollToSection('projects')}
          onContact={() => scrollToSection('contact')}
          onScrollToPosition={scrollToPosition}
        />

        <AboutSection />

        <SkillsSection onSelectProject={handleSelectProject} />

        <ProjectsSection onSelectProject={handleSelectProject} />

        <EducationSection />

        <CoursesSection />

        <ContactSection />
      </main>

      <footer className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 border-t border-border pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-10 pb-[calc(6.5rem+env(safe-area-inset-bottom))] sm:px-8 md:pb-14">
        <p className="font-[family-name:var(--font-heading)] text-base font-medium text-foreground">
          {content.profile.name}
        </p>

        <Button
          variant="icon"
          aria-label={content.ui.backToTopLabel}
          title={content.ui.backToTopLabel}
          spark
          onClick={() => scrollToSection('hero')}
        >
          <ArrowUp className="size-4" aria-hidden="true" />
        </Button>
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
                  rel="noopener noreferrer"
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

  if (path !== '/') {
    return <NotFoundView onBackHome={() => navigate('/')} />;
  }

  return <HomeScene />;
}
