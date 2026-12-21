import { useEffect, useState } from 'react';
import type { Category, UserProgress, Word } from '@/types';
import { useWords, type StateFilter } from '@/hooks/useWords';
import { WordCard } from './WordCard';
import { WordListItem } from './WordListItem';
import { WordDetail } from './WordDetail';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { KoreanReadingToggle } from '@/components/ui/KoreanReadingToggle';
import { PronunciationCheatSheet } from '@/components/kana/PronunciationCheatSheet';

interface WordBookViewProps {
  progress: UserProgress;
  initialCategory: Category | null;
  onToggleMemorized: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onSpeak: (text: string, rate?: number) => void;
  onShowKoreanReadingChange: (show: boolean) => void;
}

const STATE_FILTERS: { value: StateFilter; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'unmemorized', label: '미암기' },
  { value: 'memorized', label: '암기완료' },
  { value: 'favorite', label: '즐겨찾기' },
  { value: 'due', label: '복습 필요' },
  { value: 'mistakes', label: '오답 단어' },
];

type ViewMode = 'card' | 'list';

export function WordBookView({
  progress,
  initialCategory,
  onToggleMemorized,
  onToggleFavorite,
  onSpeak,
  onShowKoreanReadingChange,
}: WordBookViewProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const [selectedWord, setSelectedWord] = useState<Word | null>(null);
  const {
    words,
    categories,
    category,
    setCategory,
    state,
    setState,
    query,
    setQuery,
    totalCount,
    filteredCount,
    page,
    totalPages,
    goToPage,
    pageSize,
  } = useWords(progress.memorizedWordIds, progress.favoriteWordIds, progress.wordProgress);

  useEffect(() => {
    if (initialCategory) setCategory(initialCategory);
  }, [initialCategory, setCategory]);

  // 페이지 변경 시 화면 상단으로 이동
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [page]);

  // 현재 페이지에 표시할 단어
  const currentPageWords = words.slice((page - 1) * pageSize, page * pageSize);

  const renderWord = (word: (typeof words)[number]) => {
    const common = {
      key: word.id,
      word,
      memorized: progress.memorizedWordIds.includes(word.id),
      favorite: progress.favoriteWordIds.includes(word.id),
      onToggleMemorized,
      onToggleFavorite,
      onSpeak,
      onSelect: setSelectedWord,
      showKoreanReading: progress.settings.showKoreanReading,
    };
    return viewMode === 'card' ? <WordCard {...common} /> : <WordListItem {...common} />;
  };

  return (
    <>
      <div className="space-y-6">
      {/* 최상단: 제목 */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-brand">단어장</h1>
          <p className="mt-1 text-sm text-muted">
            전체 {totalCount}개 중 {filteredCount}개 · {page}/{totalPages} 페이지
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <KoreanReadingToggle checked={progress.settings.showKoreanReading} onChange={onShowKoreanReadingChange} />
          <Button type="button" variant="outline" size="sm" onClick={() => setCheatSheetOpen(true)}>기초 규칙 요약</Button>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="검색: 일본어 / 가나 / 뜻 / 한글 읽기 / 로마자 / 예문"
          className="w-full rounded-button border border-border bg-surface px-4 py-2.5 text-sm outline-none focus:border-accent"
        />
        {/* 카테고리 필터 */}
        <div>
          <p className="mb-1.5 text-xs font-semibold text-muted">카테고리</p>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`rounded-badge px-3 py-1.5 text-xs font-semibold transition ${
                  category === c
                    ? 'bg-brand text-white'
                    : 'border border-border bg-surface text-muted hover:border-accent'
                }`}
              >
                {c === 'all' ? '전체' : c}
              </button>
            ))}
          </div>
        </div>
        {/* 학습 상태 필터 */}
        <div>
          <p className="mb-1.5 text-xs font-semibold text-muted">학습 상태</p>
          <div className="flex flex-wrap gap-2">
            {STATE_FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setState(f.value)}
                className={`rounded-badge px-3 py-1.5 text-xs font-semibold transition ${
                  state === f.value
                    ? 'bg-accent text-white'
                    : 'border border-border bg-surface text-muted hover:border-accent'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        {/* 보기 모드 + 페이지 넘김 */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-1.5 text-xs font-semibold text-muted">보기</p>
            <div className="flex rounded-button border border-border bg-surface p-0.5 w-fit">
              <button
                onClick={() => setViewMode('list')}
                aria-label="리스트형 보기"
                className={`rounded-badge px-3 py-1.5 text-xs font-semibold transition ${
                  viewMode === 'list' ? 'bg-brand text-white' : 'text-muted hover:text-accent'
                }`}
              >
                ☰ 리스트
              </button>
              <button
                onClick={() => setViewMode('card')}
                aria-label="카드형 보기"
                className={`rounded-badge px-3 py-1.5 text-xs font-semibold transition ${
                  viewMode === 'card' ? 'bg-brand text-white' : 'text-muted hover:text-accent'
                }`}
              >
                ▦ 카드
              </button>
            </div>
          </div>
          {/* 좌우 페이지 넘김 */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => goToPage(page - 1)}
              disabled={page <= 1}
              aria-label="이전 페이지"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-lg text-muted transition hover:border-accent hover:text-accent disabled:opacity-30"
            >
              ‹
            </button>
            <span className="min-w-14 text-center text-sm font-semibold text-brand">
              {page} / {totalPages}
            </span>
            <button
              onClick={() => goToPage(page + 1)}
              disabled={page >= totalPages}
              aria-label="다음 페이지"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-lg text-muted transition hover:border-accent hover:text-accent disabled:opacity-30"
            >
              ›
            </button>
          </div>
        </div>
      </div>

      {words.length === 0 ? (
        <Card className="p-8 text-center text-sm text-muted">조건에 맞는 단어가 없습니다.</Card>
      ) : viewMode === 'card' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {currentPageWords.map(renderWord)}
        </div>
      ) : (
        <div className="flex flex-col gap-2">{currentPageWords.map(renderWord)}</div>
      )}
      </div>
      {selectedWord && (
        <WordDetail
          word={selectedWord}
          progress={progress.wordProgress[selectedWord.id]}
          favorite={progress.favoriteWordIds.includes(selectedWord.id)}
          memorized={progress.memorizedWordIds.includes(selectedWord.id)}
          onClose={() => setSelectedWord(null)}
          onToggleFavorite={onToggleFavorite}
          onToggleMemorized={onToggleMemorized}
          showKoreanReading={progress.settings.showKoreanReading}
        />
      )}
      <PronunciationCheatSheet open={cheatSheetOpen} onClose={() => setCheatSheetOpen(false)} />
    </>
  );
}
