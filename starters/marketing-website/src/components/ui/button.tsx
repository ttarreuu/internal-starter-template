/** Renders a link when `href` is set (Next <Link> for internal paths), otherwise a <button>. */
import Link from 'next/link';
import { cn } from '@/lib/utils';

/** `inverse` / `inverse-ghost`: for use on a bg-primary surface (e.g. Cta section). */
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'inverse' | 'inverse-ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 hover:shadow-md',
  secondary: 'border border-border bg-background hover:bg-accent hover:text-accent-foreground',
  ghost: 'hover:bg-accent hover:text-accent-foreground',
  inverse: 'bg-background text-foreground shadow-sm hover:bg-background/90',
  'inverse-ghost': 'text-primary-foreground hover:bg-primary-foreground/10',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-7 text-base',
};

interface StyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

export function buttonClasses({ variant = 'primary', size = 'md', className }: StyleProps = {}) {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-all active:translate-y-px',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50',
    variants[variant],
    sizes[size],
    className,
  );
}

export type ButtonProps = StyleProps &
  (
    | ({ href: string } & Omit<React.ComponentProps<'a'>, 'href' | 'className'>)
    | ({ href?: undefined } & Omit<React.ComponentProps<'button'>, 'className'>)
  );

export function Button({ variant, size, className, ...props }: ButtonProps) {
  const classes = buttonClasses({ variant, size, className });
  if (props.href !== undefined) {
    const { href, ...rest } = props;
    return href.startsWith('/') ? (
      <Link href={href} className={classes} {...rest} />
    ) : (
      <a href={href} className={classes} {...rest} />
    );
  }
  const { type = 'button', ...rest } = props;
  return <button type={type} className={classes} {...rest} />;
}
