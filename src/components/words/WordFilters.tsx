// 단어장의 검색어, 카테고리와 학습 상태 필터를 렌더링하는 컴포넌트
import type { Category } from '@/types';
import type { StateFilter } from '@/hooks/useWords';

const STATE_FILTERS: { value: StateFilter; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'unmemorized', label: '미암기' },
  { value: 'memorized', label: '암기완료' },
  { value: 'favorite', label: '즐겨찾기' },
  { value: 'due', label: '복습 필요' },
  { value: 'mistakes', label: '오답 단어' },
];

interface WordFiltersProps {
  query: string;
  category: Category | 'all';
  state: StateFilter;
  categories: Array<Category | 'all'>;
  onQueryChange: (query: string) => void;
  onCategoryChange: (category: Category | 'all') => void;
  onStateChange: (state: StateFilter) => void;
}

export function WordFilters({
  query,
  category,
  state,
  categories,
  onQueryChange,
  onCategoryChange,
  onStateChange,
}: WordFiltersProps) {
  return (
    <>
      <input
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder="검색: 일본어 / 가나 / 뜻 / 한글 읽기 / 로마자 / 예문"
        className="w-full rounded-button border border-border bg-surface px-4 py-2.5 text-sm outline-none focus:border-accent"
      />
      <div>
        <p className="mb-1.5 text-xs font-semibold text-muted">카테고리</p>
        <div className="flex flex-wrap gap-2">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => onCategoryChange(item)}
              className={`rounded-badge px-3 py-1.5 text-xs font-semibold transition ${category === item ? 'bg-brand text-white' : 'border border-border bg-surface text-muted hover:border-accent'}`}
            >
              {item === 'all' ? '전체' : item}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-1.5 text-xs font-semibold text-muted">학습 상태</p>
        <div className="flex flex-wrap gap-2">
          {STATE_FILTERS.map((filter) => (
            <button
              key={filter.value}
              onClick={() => onStateChange(filter.value)}
              className={`rounded-badge px-3 py-1.5 text-xs font-semibold transition ${state === filter.value ? 'bg-accent text-white' : 'border border-border bg-surface text-muted hover:border-accent'}`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
