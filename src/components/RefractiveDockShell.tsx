import GlassSurface, { GlassLens } from '@/components/GlassSurface';
import type { DockItemData } from '@/components/Dock';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

export interface RefractiveDockShellProps {
  items: DockItemData[];
  activeIndex: number;
  onSelectIndex?: (index: number) => void;
  refraction: number;
  gapPx: number;
}

export function RefractiveDockShell({
  items,
  activeIndex,
  onSelectIndex,
  refraction,
  gapPx,
}: RefractiveDockShellProps) {
  const { theme } = useTheme();
  const safeIndex = Math.max(0, Math.min(items.length - 1, activeIndex));

  return (
    <GlassSurface
      width="auto"
      height={62}
      borderRadius={31}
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
      data-theme={theme}
      className="pointer-events-auto border border-[var(--glass-outer-border)] text-foreground"
    >
      <GlassLens
        control="tabs"
        value={safeIndex}
        onChange={onSelectIndex}
        tint="auto"
      />
      <div
        className="flex h-full items-center px-2.5"
        style={{ gap: `${gapPx}px` }}
      >
        {items.map((item, index) => {
          const isActive = index === safeIndex;
          const sharedClassName = cn(
            'group relative m-0 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-control)] border-0 bg-transparent p-0 text-foreground select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
          );

          const tooltipClasses = cn(
            'pointer-events-none absolute top-full left-1/2 mt-2.5 -translate-x-1/2 -translate-y-1 whitespace-nowrap rounded-[var(--radius-input)] border border-[var(--glass-outer-border)] bg-[var(--glass-fallback)] px-2.5 py-1 text-xs font-medium text-foreground opacity-0 shadow-sm transition-[opacity,transform] duration-150 motion-reduce:transition-none',
            'group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100',
          );

          const inner = (
            <>
              <span className="relative inline-flex size-full items-center justify-center">
                {item.icon}
              </span>
              {isActive ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-accent"
                />
              ) : null}
              <span role="tooltip" className={tooltipClasses}>
                {item.label}
              </span>
            </>
          );

          if (item.href) {
            return (
              <a
                key={item.id}
                href={item.href}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                onClick={item.onClick}
                className={sharedClassName}
              >
                {inner}
              </a>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
              onClick={item.onClick}
              className={sharedClassName}
            >
              {inner}
            </button>
          );
        })}
      </div>
    </GlassSurface>
  );
}

export default RefractiveDockShell;
