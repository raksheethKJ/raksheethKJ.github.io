import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Slot } from 'radix-ui';
import { cn } from '@/lib/utils';
import { ClickSpark } from '@/components/ClickSpark';
import { Magnet } from '@/components/Magnet';

type BaseButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  children: ReactNode;
  pressed?: boolean;
  magnet?: boolean;
  spark?: boolean;
  asChild?: boolean;
  wrap?: boolean;
};

export type ButtonProps =
  | (BaseButtonProps & {
      variant?: 'primary' | 'quiet';
    })
  | (BaseButtonProps & {
      variant: 'icon';
      'aria-label': string;
    });

const VARIANT_CLASSES = {
  primary:
    'material-neu-primary min-h-11 px-5 py-2.5 text-sm font-medium tracking-[0.005em]',
  quiet:
    'material-neu min-h-11 px-5 py-2.5 text-sm font-medium tracking-[0.005em]',
  icon: 'material-neu size-11 p-0',
} as const;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'quiet',
    pressed = false,
    magnet = false,
    spark = false,
    asChild = false,
    wrap = false,
    disabled = false,
    type = 'button',
    className,
    children,
    ...props
  },
  ref,
) {
  const classes = cn(
    'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 select-none [-webkit-tap-highlight-color:transparent]',
    wrap ? 'whitespace-normal text-left' : 'whitespace-nowrap',
    VARIANT_CLASSES[variant],
    className,
  );

  const control = asChild ? (
    <Slot.Root
      ref={ref}
      data-pressed={pressed ? 'true' : undefined}
      aria-disabled={disabled || undefined}
      className={classes}
      {...props}
    >
      {children}
    </Slot.Root>
  ) : (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      data-pressed={pressed ? 'true' : undefined}
      className={classes}
      {...props}
    >
      {children}
    </button>
  );

  const sparked = spark ? (
    <ClickSpark
      disabled={disabled}
      sparkColor={variant === 'primary' ? 'var(--accent)' : 'var(--accent)'}
      sparkSize={9}
      sparkRadius={22}
      sparkCount={7}
      sparkWidth={1.6}
      duration={380}
    >
      {control}
    </ClickSpark>
  ) : (
    control
  );

  if (magnet) {
    return (
      <Magnet disabled={disabled} padding={64} magnetStrength={3.5} maxOffset={6}>
        {sparked}
      </Magnet>
    );
  }

  return sparked;
});
