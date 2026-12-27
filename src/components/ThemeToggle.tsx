import { useId } from 'react';
import { cn } from '@/lib/utils';
import { content } from '@/content';
import { useTheme } from '@/hooks/useTheme';

export interface ThemeToggleProps {
  className?: string;
}

const RAY_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315] as const;

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const maskId = useId();
  const label = isDark
    ? content.ui.themeToggleToLight
    : content.ui.themeToggleToDark;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      className={cn(
        'material-neu relative inline-flex size-10 shrink-0 cursor-pointer items-center justify-center p-0 select-none [-webkit-tap-highlight-color:transparent] sm:size-11',
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        fill="none"
        aria-hidden="true"
        className="overflow-visible text-foreground"
      >
        <defs>
          <mask id={maskId}>
            <rect x="0" y="0" width="24" height="24" fill="#ffffff" />
            <circle
              cx="16"
              cy="9"
              r="5.5"
              fill="#000000"
              style={{
                transformOrigin: '16px 9px',
                transform: isDark
                  ? 'translate(-0.5px, 0px) scale(1)'
                  : 'translate(9px, -9px) scale(0.6)',
                opacity: isDark ? 1 : 0,
              }}
              className="transition-[transform,opacity] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            />
          </mask>
        </defs>

        {/* Sun rays: rotate and recede as sun sets */}
        <g
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          style={{
            transformOrigin: '12px 12px',
            transform: isDark
              ? 'translateY(6px) rotate(32deg) scale(0.42)'
              : 'translateY(0px) rotate(0deg) scale(1)',
            opacity: isDark ? 0 : 1,
          }}
          className="transition-[transform,opacity] duration-[340ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        >
          {RAY_ANGLES.map((angle) => (
            <line
              key={angle}
              x1="12"
              y1="2.5"
              x2="12"
              y2="4.6"
              transform={`rotate(${angle} 12 12)`}
            />
          ))}
        </g>

        {/* Sun body setting into the masked moon crescent */}
        <g
          style={{
            transformOrigin: '12px 12px',
            transform: isDark
              ? 'translateY(1px) scale(1.18)'
              : 'translateY(0px) scale(1)',
          }}
          className="transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        >
          <circle
            cx="12"
            cy="12"
            r="5.2"
            fill="currentColor"
            mask={`url(#${maskId})`}
          />
        </g>
      </svg>
    </button>
  );
}
