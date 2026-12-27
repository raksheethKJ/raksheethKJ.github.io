import { useRef, type KeyboardEvent } from 'react';
import { cn } from '@/lib/utils';

export interface FilterSwitchOption<T extends string> {
  value: T;
  label: string;
  disabled?: boolean;
}

export interface FilterSwitchProps<T extends string> {
  options: readonly FilterSwitchOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}

export function FilterSwitch<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className,
}: FilterSwitchProps<T>) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? -1
          : 0;
    if (step === 0) return;

    event.preventDefault();
    const total = options.length;
    for (let offset = 1; offset <= total; offset += 1) {
      const nextIndex = (index + step * offset + total) % total;
      const option = options[nextIndex];
      if (!option.disabled) {
        onChange(option.value);
        buttonRefs.current[nextIndex]?.focus();
        break;
      }
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn(
        'material-neu-track inline-flex flex-wrap items-center gap-1.5 p-1.5',
        className,
      )}
    >
      {options.map((option, index) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={option.disabled}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              'min-h-10 cursor-pointer rounded-[var(--radius-control)] px-4 text-sm font-medium whitespace-nowrap select-none [-webkit-tap-highlight-color:transparent] transition-[transform,opacity] duration-150 motion-reduce:transition-none',
              selected
                ? 'border border-[var(--neu-accent-border)] bg-accent text-accent-foreground shadow-[var(--neu-primary-shadow-pressed)]'
                : 'material-neu',
              option.disabled && 'cursor-not-allowed opacity-50 shadow-none',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
