// 단어장의 보기 전환·페이지 이동·기초 규칙 열기를 렌더링하는 컴포넌트
import { BookOpen, ChevronLeft, ChevronRight, LayoutGrid, List } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export type WordViewMode = 'card' | 'list';

interface WordViewControlsProps {
  viewMode: WordViewMode;
  page: number;
  totalPages: number;
  onViewModeChange: (mode: WordViewMode) => void;
  onPageChange: (page: number) => void;
  onOpenCheatSheet?: () => void;
}

export function WordViewControls({
  viewMode,
  page,
  totalPages,
  onViewModeChange,
  onPageChange,
  onOpenCheatSheet,
}: WordViewControlsProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <div className="flex rounded-button border border-border bg-surface p-0.5">
          <button
            type="button"
            onClick={() => onViewModeChange('list')}
            aria-label="리스트형 보기"
            aria-pressed={viewMode === 'list'}
            className={`flex min-h-10 items-center gap-1 rounded-badge px-3 text-xs font-bold transition ${
              viewMode === 'list' ? 'bg-brand text-white' : 'text-muted hover:text-ink'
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
            className={`flex min-h-10 items-center gap-1 rounded-badge px-3 text-xs font-bold transition ${
              viewMode === 'card' ? 'bg-brand text-white' : 'text-muted hover:text-ink'
            }`}
          >
            <LayoutGrid size={14} strokeWidth={1.8} aria-hidden />
            카드
          </button>
        </div>
        {onOpenCheatSheet && (
          <Button type="button" size="sm" variant="ghost" className="min-h-10" onClick={onOpenCheatSheet}>
            <BookOpen size={14} strokeWidth={1.8} aria-hidden className="mr-1" />
            기초 규칙
          </Button>
        )}
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="이전 페이지"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-muted transition hover:border-brand/40 hover:text-brand disabled:opacity-30"
        >
          <ChevronLeft size={18} strokeWidth={1.8} aria-hidden />
        </button>
        <span className="min-w-14 text-center text-sm font-semibold text-brand">{page} / {totalPages}</span>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="다음 페이지"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-muted transition hover:border-brand/40 hover:text-brand disabled:opacity-30"
        >
          <ChevronRight size={18} strokeWidth={1.8} aria-hidden />
        </button>
      </div>
    </div>
  );
}
