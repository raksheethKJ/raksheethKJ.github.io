import { Pause, Play } from 'lucide-react';
import { content } from '@/content';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { cn } from '@/lib/utils';

export interface MotionToggleProps {
  className?: string;
}

export function MotionToggle({ className }: MotionToggleProps) {
  const { paused, togglePaused } = useMotionPreference();
  const label = paused
    ? content.ui.motionResumeLabel
    : content.ui.motionPauseLabel;

  return (
    <button
      type="button"
      onClick={togglePaused}
      aria-label={label}
      aria-pressed={paused}
      title={label}
      className={cn(
        'material-neu relative inline-flex size-10 shrink-0 cursor-pointer items-center justify-center p-0 select-none [-webkit-tap-highlight-color:transparent] sm:size-11',
        paused && 'border-highlight text-highlight',
        className,
      )}
    >
      {paused ? (
        <Play className="size-4" aria-hidden="true" />
      ) : (
        <Pause className="size-4" aria-hidden="true" />
      )}
    </button>
  );
}
