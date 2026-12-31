// 단어 카드 세션의 진행 상태, 북마크와 SRS 평가를 연결하는 컴포넌트
import { useEffect, useState } from 'react';
import type { ReviewRating, UserProgress, Word } from '@/types';
import { usePracticeKeyboard } from '@/hooks/usePracticeKeyboard';
import { stopJapanese } from '@/utils/tts';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { KoreanReadingToggle } from '@/components/ui/KoreanReadingToggle';
import { SrsRatingBar } from './SrsRatingBar';
import { WordStudyCard } from './WordStudyCard';
import { WordWritingPanel } from './WordWritingPanel';

interface WordStudySessionProps {
  words: Word[];
  progress: UserProgress;
  onRate: (wordId: string, rating: ReviewRating) => void;
  onToggleFavorite: (wordId: string) => void;
  onRecordKanaPractice: (score: number) => void;
  onExit: () => void;
  onShowKoreanReadingChange: (show: boolean) => void;
}

export function WordStudySession({
  words,
  progress,
  onRate,
  onToggleFavorite,
  onRecordKanaPractice,
  onExit,
  onShowKoreanReadingChange,
}: WordStudySessionProps) {
  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const current = words[index];

  useEffect(() => () => stopJapanese(), [current?.id]);

  function handleRate(rating: ReviewRating) {
    if (!current || finished) return;
    onRate(current.id, rating);
    if (index + 1 >= words.length) setFinished(true);
    else setIndex((currentIndex) => currentIndex + 1);
  }

  usePracticeKeyboard({
    enabled: !finished && !!current,
    canRate: !finished && !!current,
    onRate: handleRate,
  });

  if (!current) {
    return (
      <Card className="p-8 text-center">
        <p className="text-muted">학습할 단어가 없어요.</p>
        <Button type="button" className="mt-4" onClick={onExit}>학습 홈으로</Button>
      </Card>
    );
  }

  if (finished) {
    return (
      <Card className="mx-auto max-w-xl p-8 text-center">
        <p className="text-3xl font-extrabold text-brand" aria-hidden>完</p>
        <h2 className="mt-4 text-2xl font-extrabold text-brand">단어 카드 학습 완료!</h2>
        <p className="mt-2 text-sm text-muted">{words.length}단어의 발음·쓰기·SRS 평가를 마쳤어요.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button type="button" variant="outline" onClick={onExit}>학습 홈으로</Button>
          <Button type="button" onClick={() => { setIndex(0); setFinished(false); }}>다시 학습하기</Button>
        </div>
      </Card>
    );
  }

  const favorite = progress.favoriteWordIds.includes(current.id);
  const progressPercent = Math.round(((index + 1) / words.length) * 100);

  return (
    <div
      className="mx-auto max-w-3xl space-y-4"
      style={{ paddingBottom: 'calc(10rem + env(safe-area-inset-bottom, 0px))' }}
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <Button type="button" variant="ghost" size="sm" onClick={onExit} aria-label="뒤로가기">←</Button>
          <h1 className="text-sm font-extrabold text-brand">일본어 N5 단어 · 쓰기</h1>
          <div className="flex items-center gap-2">
            <span className="rounded-badge bg-brand/5 px-2.5 py-1 text-xs font-bold text-muted">{index + 1} / {words.length}</span>
            <button
              type="button"
              onClick={() => onToggleFavorite(current.id)}
              className={`flex h-9 w-9 items-center justify-center rounded-full text-xl transition hover:bg-brand/5 ${favorite ? 'text-coral-ink' : 'text-muted'}`}
              aria-label={favorite ? '북마크 해제' : '북마크 추가'}
              aria-pressed={favorite}
            >
              즐겨찾기
            </button>
          </div>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-badge bg-brand/10">
          <div className="h-full rounded-badge bg-brand transition-all" style={{ width: `${progressPercent}%` }} />
        </div>
        <div className="mt-3 flex justify-end">
          <KoreanReadingToggle checked={progress.settings.showKoreanReading} onChange={onShowKoreanReadingChange} />
        </div>
      </div>

      <WordStudyCard word={current} showKoreanReading={progress.settings.showKoreanReading} />
      <WordWritingPanel key={current.id} word={current} onRecordPractice={onRecordKanaPractice} />

      <p className="text-center text-[11px] text-muted">스피커 버튼으로 발음 듣기 · 1~4: SRS 평가 후 다음 단어</p>
      <SrsRatingBar progress={progress.wordProgress[current.id]} onRate={handleRate} fixed />
    </div>
  );
}
