// 화면 안 서브 탭을 하나의 스타일로 통일하는 세그먼트 탭 컴포넌트
export interface SegmentTabItem<T extends string> {
  id: T;
  label: string;
}

interface SegmentTabsProps<T extends string> {
  items: Array<SegmentTabItem<T>>;
  active: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  variant?: 'pill' | 'underline';
  className?: string;
}

export function SegmentTabs<T extends string>({
  items,
  active,
  onChange,
  ariaLabel,
  variant = 'pill',
  className = '',
}: SegmentTabsProps<T>) {
  if (variant === 'underline') {
    return (
      <div
        role="tablist"
        aria-label={ariaLabel}
        className={`no-scrollbar flex flex-nowrap items-stretch gap-5 overflow-x-auto border-b border-border ${className}`}
      >
        {items.map((item) => {
          const selected = item.id === active;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onChange(item.id)}
              className={`min-h-11 shrink-0 border-b-2 px-1 text-sm font-bold transition ${
                selected ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`no-scrollbar flex flex-nowrap gap-2 overflow-x-auto ${className}`}
    >
      {items.map((item) => {
        const selected = item.id === active;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(item.id)}
            className={`min-h-11 shrink-0 rounded-badge px-4 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
              selected
                ? 'bg-brand text-white shadow-card'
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
