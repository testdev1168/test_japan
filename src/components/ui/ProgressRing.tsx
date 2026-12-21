import type { ReactNode } from 'react';

interface ProgressRingProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  color?: 'brand' | 'coral' | 'success';
  label?: string;
  children?: ReactNode;
  className?: string;
}

const COLOR_CLASSES = {
  brand: 'text-brand',
  coral: 'text-coral',
  success: 'text-success',
};

export function ProgressRing({
  value,
  size = 96,
  strokeWidth = 8,
  color = 'brand',
  label,
  children,
  className = '',
}: ProgressRingProps) {
  const normalized = Math.max(0, Math.min(100, Math.round(value)));
  const radius = Math.max(1, (size - strokeWidth) / 2);
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - normalized / 100);
  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={label ?? `진행률 ${normalized}%`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-border"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={`${COLOR_CLASSES[color]} transition-all duration-500`}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-center">
        {children ?? <span className="text-xs font-bold text-brand">{normalized}%</span>}
      </div>
    </div>
  );
}
