// 단어장의 보기 전환과 페이지 이동을 렌더링하는 컴포넌트
import { ChevronLeft, ChevronRight, LayoutGrid, List } from 'lucide-react';

export type WordViewMode = 'card' | 'list';

interface WordViewControlsProps {
  viewMode: WordViewMode;
  page: number;
  totalPages: number;
  onViewModeChange: (mode: WordViewMode) => void;
  onPageChange: (page: number) => void;
}

export function WordViewControls({ viewMode, page, totalPages, onViewModeChange, onPageChange }: WordViewControlsProps) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div role="group" aria-label="보기 방식" className="flex rounded-badge bg-border/60 p-1">
        <button
          type="button"
          onClick={() => onViewModeChange('list')}
          aria-label="리스트형 보기"
          aria-pressed={viewMode === 'list'}
          className={`flex min-h-9 items-center gap-1 rounded-badge px-3.5 text-sm font-bold transition ${
            viewMode === 'list' ? 'bg-brand text-white shadow-card' : 'text-muted hover:text-ink'
          }`}
        >
          <List size={14} strokeWidth={1.8} aria-hidden />
          리스트
        </button>
        <button
          type="button"
          onClick={() => onViewModeChange('card')}
          aria-label="카드형 보기"
          aria-pressed={viewMode === 'card'}
          className={`flex min-h-9 items-center gap-1 rounded-badge px-3.5 text-sm font-bold transition ${
            viewMode === 'card' ? 'bg-brand text-white shadow-card' : 'text-muted hover:text-ink'
          }`}
        >
          <LayoutGrid size={14} strokeWidth={1.8} aria-hidden />
          카드
        </button>
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="이전 페이지"
          className="flex h-11 w-9 items-center justify-center text-muted transition hover:text-brand disabled:opacity-30"
        >
          <ChevronLeft size={20} strokeWidth={1.6} aria-hidden />
        </button>
        <span className="min-w-12 text-center text-sm font-semibold text-ink">{page} / {totalPages}</span>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="다음 페이지"
          className="flex h-11 w-9 items-center justify-center text-muted transition hover:text-brand disabled:opacity-30"
        >
          <ChevronRight size={20} strokeWidth={1.6} aria-hidden />
        </button>
      </div>
    </div>
  );
}
