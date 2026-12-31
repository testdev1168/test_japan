// 필터 칩을 한 줄 가로 스크롤로 유지하는 공통 컴포넌트
import type { ReactNode } from 'react';

export interface ChipItem<T extends string> {
  id: T;
  label: ReactNode;
}

interface ChipRowProps<T extends string> {
  items: Array<ChipItem<T>>;
  active: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  tone?: 'brand' | 'accent';
}

export function ChipRow<T extends string>({ items, active, onChange, ariaLabel, tone = 'accent' }: ChipRowProps<T>) {
  return (
    <div role="group" aria-label={ariaLabel} className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto">
      {items.map((item) => {
        const selected = item.id === active;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(item.id)}
            className={`min-h-11 shrink-0 rounded-badge px-3.5 text-xs font-bold transition ${
              selected
                ? tone === 'brand'
                  ? 'bg-brand text-white'
                  : 'bg-coral-ink text-white'
                : 'border border-border bg-surface text-muted hover:border-brand/40 hover:text-ink'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
