// 단어장 — 검색·필터 버튼·한글 발음 토글만 상단에 두고, 상세 필터는 바텀시트로 분리한다
import { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import type { Category, UserProgress, Word } from '@/types';
import type { StateFilter } from '@/hooks/useWords';
import { useWords } from '@/hooks/useWords';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { KoreanReadingToggle } from '@/components/ui/KoreanReadingToggle';
import { PronunciationCheatSheet } from '@/components/kana/PronunciationCheatSheet';
import { WordCard } from './WordCard';
import { WordDetail } from './WordDetail';
import { WordListItem } from './WordListItem';
import { WordViewControls, type WordViewMode } from './WordViewControls';

interface WordBookViewProps {
  progress: UserProgress;
  initialCategory: Category | null;
  onToggleMemorized: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onSpeak: (text: string, rate?: number) => void;
  onShowKoreanReadingChange: (show: boolean) => void;
}

const STATE_FILTERS: Array<{ value: StateFilter; label: string }> = [
  { value: 'all', label: '전체' },
  { value: 'unmemorized', label: '미암기' },
  { value: 'memorized', label: '암기완료' },
  { value: 'favorite', label: '즐겨찾기' },
  { value: 'due', label: '복습 필요' },
  { value: 'mistakes', label: '오답 단어' },
];

export function WordBookView({
  progress,
  initialCategory,
  onToggleMemorized,
  onToggleFavorite,
  onSpeak,
  onShowKoreanReadingChange,
}: WordBookViewProps) {
  const [viewMode, setViewMode] = useState<WordViewMode>('list');
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedWord, setSelectedWord] = useState<Word | null>(null);
  const memorizedIdSet = useMemo(() => new Set(progress.memorizedWordIds), [progress.memorizedWordIds]);
  const favoriteIdSet = useMemo(() => new Set(progress.favoriteWordIds), [progress.favoriteWordIds]);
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

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [page]);

  const currentPageWords = words.slice((page - 1) * pageSize, page * pageSize);
  const activeFilterCount = (category === 'all' ? 0 : 1) + (state === 'all' ? 0 : 1);

  const renderWord = (word: (typeof words)[number]) => {
    const common = {
      key: word.id,
      word,
      memorized: memorizedIdSet.has(word.id),
      favorite: favoriteIdSet.has(word.id),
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
      <div className="mx-auto max-w-3xl space-y-3">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search size={16} strokeWidth={1.8} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="일본어 · 가나 · 뜻 · 로마자 검색"
              aria-label="단어 검색"
              className="min-h-11 w-full rounded-button border border-border bg-surface pl-9 pr-3 text-sm text-ink outline-none focus:border-brand"
            />
          </div>
          <button
            type="button"
            onClick={() => setFilterOpen(true)}
            aria-label={`필터 열기${activeFilterCount > 0 ? `, ${activeFilterCount}개 적용됨` : ''}`}
            className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-button border border-border bg-surface text-muted transition hover:border-brand/40 hover:text-brand"
          >
            <SlidersHorizontal size={18} strokeWidth={1.8} aria-hidden />
            {activeFilterCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-badge bg-coral-ink px-1 text-[10px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <KoreanReadingToggle checked={progress.settings.showKoreanReading} onChange={onShowKoreanReadingChange} />
          <span className="text-xs text-muted">
            전체 {totalCount}개 중 {filteredCount}개 · {page}/{totalPages}
          </span>
        </div>

        <WordViewControls
          viewMode={viewMode}
          page={page}
          totalPages={totalPages}
          onViewModeChange={setViewMode}
          onPageChange={goToPage}
          onOpenCheatSheet={() => setCheatSheetOpen(true)}
        />

        {words.length === 0 ? (
          <Card className="p-8 text-center text-sm text-muted">조건에 맞는 단어가 없습니다.</Card>
        ) : viewMode === 'card' ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {currentPageWords.map(renderWord)}
          </div>
        ) : (
          <div className="flex flex-col gap-2">{currentPageWords.map(renderWord)}</div>
        )}
      </div>

      <BottomSheet
        open={filterOpen}
        title="필터"
        description={`카테고리와 학습 상태로 좁혀 보세요. 현재 ${filteredCount}개`}
        onClose={() => setFilterOpen(false)}
      >
        <div className="space-y-5">
          <section>
            <p className="mb-2 text-xs font-bold text-muted">카테고리</p>
            <div className="flex flex-wrap gap-2">
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={category === item}
                  onClick={() => setCategory(item)}
                  className={`min-h-11 rounded-badge px-3.5 text-xs font-bold transition ${
                    category === item ? 'bg-brand text-white' : 'border border-border bg-surface text-muted hover:border-brand/40'
                  }`}
                >
                  {item === 'all' ? '전체' : item}
                </button>
              ))}
            </div>
          </section>
          <section>
            <p className="mb-2 text-xs font-bold text-muted">학습 상태</p>
            <div className="flex flex-wrap gap-2">
              {STATE_FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  aria-pressed={state === filter.value}
                  onClick={() => setState(filter.value)}
                  className={`min-h-11 rounded-badge px-3.5 text-xs font-bold transition ${
                    state === filter.value ? 'bg-coral-ink text-white' : 'border border-border bg-surface text-muted hover:border-brand/40'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </section>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              className="min-h-11 flex-1"
              onClick={() => {
                setCategory('all');
                setState('all');
              }}
            >
              필터 초기화
            </Button>
            <Button type="button" className="min-h-11 flex-1" onClick={() => setFilterOpen(false)}>결과 보기</Button>
          </div>
        </div>
      </BottomSheet>

      {selectedWord && (
        <WordDetail
          word={selectedWord}
          progress={progress.wordProgress[selectedWord.id]}
          favorite={favoriteIdSet.has(selectedWord.id)}
          memorized={memorizedIdSet.has(selectedWord.id)}
          onClose={() => setSelectedWord(null)}
          onToggleFavorite={onToggleFavorite}
          onToggleMemorized={onToggleMemorized}
          onSelectWord={setSelectedWord}
          showKoreanReading={progress.settings.showKoreanReading}
        />
      )}
      <PronunciationCheatSheet open={cheatSheetOpen} onClose={() => setCheatSheetOpen(false)} />
    </>
  );
}
