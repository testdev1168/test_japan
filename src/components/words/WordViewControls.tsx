// 단어장의 카드·리스트 보기 전환과 페이지 이동을 렌더링하는 컴포넌트

export type WordViewMode = 'card' | 'list';

interface WordViewControlsProps {
  viewMode: WordViewMode;
  page: number;
  totalPages: number;
  onViewModeChange: (mode: WordViewMode) => void;
  onPageChange: (page: number) => void;
}

export function WordViewControls({
  viewMode,
  page,
  totalPages,
  onViewModeChange,
  onPageChange,
}: WordViewControlsProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="mb-1.5 text-xs font-semibold text-muted">보기</p>
        <div className="flex w-fit rounded-button border border-border bg-surface p-0.5">
          <button
            onClick={() => onViewModeChange('list')}
            aria-label="리스트형 보기"
            className={`rounded-badge px-3 py-1.5 text-xs font-semibold transition ${viewMode === 'list' ? 'bg-brand text-white' : 'text-muted hover:border-accent hover:text-accent'}`}
          >
            ☰ 리스트
          </button>
          <button
            onClick={() => onViewModeChange('card')}
            aria-label="카드형 보기"
            className={`rounded-badge px-3 py-1.5 text-xs font-semibold transition ${viewMode === 'card' ? 'bg-brand text-white' : 'text-muted hover:border-accent hover:text-accent'}`}
          >
            ▦ 카드
          </button>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="이전 페이지"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-lg text-muted transition hover:border-accent hover:text-accent disabled:opacity-30"
        >
          ‹
        </button>
        <span className="min-w-14 text-center text-sm font-semibold text-brand">{page} / {totalPages}</span>
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="다음 페이지"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-lg text-muted transition hover:border-accent hover:text-accent disabled:opacity-30"
        >
          ›
        </button>
      </div>
    </div>
  );
}
