import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'accent' | 'brand' | 'outline' | 'ghost';
type Size = 'sm' | 'md';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
}

const variantClasses: Record<Variant, string> = {
  accent: 'bg-accent text-white hover:opacity-90 active:scale-[0.98] shadow-sm',
  brand: 'bg-brand text-white hover:opacity-90 active:scale-[0.98]',
  outline: 'border border-border bg-surface text-ink hover:border-accent hover:text-accent',
  ghost: 'text-muted hover:bg-brand/5 hover:text-brand active:scale-[0.98]',
};

const sizeClasses: Record<Size, string> = {
  sm: 'min-h-11 px-3 py-1.5 text-sm',
  md: 'min-h-11 px-4 py-2 text-sm',
};

export function Button({
  variant = 'accent',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`rounded-button font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
