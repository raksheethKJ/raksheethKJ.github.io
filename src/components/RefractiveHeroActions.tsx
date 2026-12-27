import { ArrowDownRight, Download } from 'lucide-react';
import GlassSurface, { GlassGroup } from '@/components/GlassSurface';
import { useTheme } from '@/hooks/useTheme';

export interface RefractiveHeroActionsProps {
  viewProjectsLabel: string;
  onViewProjects: () => void;
  downloadResumeLabel: string;
  resumeHref?: string;
  resumeFileName?: string;
  refraction: number;
}

export function RefractiveHeroActions({
  viewProjectsLabel,
  onViewProjects,
  downloadResumeLabel,
  resumeHref,
  resumeFileName,
  refraction,
}: RefractiveHeroActionsProps) {
  const { theme } = useTheme();

  return (
    <GlassGroup
      merge={3}
      frost={10}
      refraction={refraction}
      depth={20}
      dispersion={0}
      shine={1}
      shadow={0.5}
      data-theme={theme}
      className="inline-flex flex-wrap items-center gap-4 text-foreground"
    >
      <GlassSurface
        width="auto"
        height={48}
        borderRadius={999}
        tint="auto"
        tintOpacity={0.7}
        frost={10}
        refraction={refraction}
        depth={20}
        dispersion={0}
        shine={1}
        shadow={0.5}
        intro={false}
        adaptive={false}
        className="pointer-events-auto text-foreground"
      >
        <button
          type="button"
          onClick={onViewProjects}
          className="inline-flex h-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border border-accent bg-transparent px-6 text-sm font-medium tracking-[0.005em] text-foreground select-none focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-accent"
        >
          {viewProjectsLabel}
          <ArrowDownRight className="size-4 text-foreground" aria-hidden="true" />
        </button>
      </GlassSurface>

      {resumeHref ? (
        <GlassSurface
          width="auto"
          height={48}
          borderRadius={999}
          tint="auto"
          tintOpacity={0.7}
          frost={10}
          refraction={refraction}
          depth={20}
          dispersion={0}
          shine={1}
          shadow={0.5}
          intro={false}
          adaptive={false}
          className="pointer-events-auto text-foreground"
        >
          <a
            href={resumeHref}
            download={resumeFileName}
            className="inline-flex h-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[var(--neu-border)] bg-transparent px-6 text-sm font-medium tracking-[0.005em] text-foreground select-none focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-accent"
          >
            <Download className="size-4" aria-hidden="true" />
            {downloadResumeLabel}
          </a>
        </GlassSurface>
      ) : null}
    </GlassGroup>
  );
}

export default RefractiveHeroActions;
