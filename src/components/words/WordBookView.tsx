// 단어장 화면의 필터 상태와 단어 목록·상세 모달을 연결하는 컴포넌트
import { useEffect, useMemo, useState } from 'react';
import type { Category, UserProgress, Word } from '@/types';
import { useWords } from '@/hooks/useWords';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { KoreanReadingToggle } from '@/components/ui/KoreanReadingToggle';
import { PronunciationCheatSheet } from '@/components/kana/PronunciationCheatSheet';
import { WordCard } from './WordCard';
import { WordDetail } from './WordDetail';
import { WordFilters } from './WordFilters';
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
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-brand">단어장</h1>
            <p className="mt-1 text-sm text-muted">전체 {totalCount}개 중 {filteredCount}개 · {page}/{totalPages} 페이지</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <KoreanReadingToggle checked={progress.settings.showKoreanReading} onChange={onShowKoreanReadingChange} />
            <Button type="button" variant="outline" size="sm" onClick={() => setCheatSheetOpen(true)}>기초 규칙 요약</Button>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <WordFilters
            query={query}
            category={category}
            state={state}
            categories={categories}
            onQueryChange={setQuery}
            onCategoryChange={setCategory}
            onStateChange={setState}
          />
          <WordViewControls
            viewMode={viewMode}
            page={page}
            totalPages={totalPages}
            onViewModeChange={setViewMode}
            onPageChange={goToPage}
          />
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
