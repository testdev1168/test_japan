import type { ReactNode } from 'react';

type Tone = 'accent' | 'success' | 'danger' | 'muted' | 'coral' | 'warning' | 'lavender' | 'sand';

interface BadgeProps {
  tone?: Tone;
  children: ReactNode;
  className?: string;
}

const toneClasses: Record<Tone, string> = {
  accent: 'bg-accent/10 text-accent',
  success: 'bg-success/10 text-success',
  danger: 'bg-danger/10 text-danger',
  muted: 'bg-brand/5 text-muted',
  coral: 'bg-coral/10 text-coral-ink',
  warning: 'bg-warning/10 text-warning',
  lavender: 'bg-lavender/10 text-lavender',
  sand: 'border border-border bg-background text-muted',
};

export function Badge({ tone = 'muted', children, className = '' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center rounded-badge px-2 py-0.5 text-xs font-bold ${toneClasses[tone]} ${className}`}>
      {children}
    </span>
  );
}
