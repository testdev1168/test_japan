import { useEffect, useRef } from 'react';
import type { Word, WordExample, WordProgress } from '@/types';
import { getWordById } from '@/data';
import { PART_OF_SPEECH_LABELS } from '@/data/word-meta';
import { getMasteryLabel } from '@/utils/srs';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { WordAudioButtons } from './WordAudioButtons';
import { ConjugationHint } from './ConjugationHint';

function getExampleReviewLabel(example: WordExample): string {
  return example.reviewStatus === 'ai_reviewed' ? 'AI 번역·역번역 검토 완료' : 'AI 생성 초안 · 자동 검사';
}

interface WordDetailProps {
  word: Word;
  progress?: WordProgress;
  favorite: boolean;
  memorized: boolean;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  onToggleMemorized: (id: string) => void;
  onSelectWord: (word: Word) => void;
  showKoreanReading: boolean;
}

export function WordDetail({
  word,
  progress,
  favorite,
  memorized,
  onClose,
  onToggleFavorite,
  onToggleMemorized,
  onSelectWord,
  showKoreanReading,
}: WordDetailProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    const dialog = overlayRef.current?.querySelector<HTMLElement>('[role="dialog"]');
    dialog?.scrollTo({ top: 0 });
    dialog?.focus({ preventScroll: true });
  }, [word.id]);

  const relatedWords = word.relatedWordIds
    .map((id) => getWordById(id))
    .filter((related): related is Word => !!related);

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-end justify-center bg-brand/20 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <Card className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-b-none p-5 sm:rounded-card sm:p-7" role="dialog" aria-modal="true" aria-label={`${word.japanese} 상세 정보`} tabIndex={-1}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="text-4xl" aria-hidden>{word.emoji}</span>
            <div>
              <h2 className="font-jp text-3xl font-bold text-brand">{word.japanese}</h2>
              <p className="font-jp mt-1 text-lg text-ink">{word.kanaReading}</p>
              <p className="mt-1 text-sm text-muted">{showKoreanReading && <>{word.reading} · </>}<span className="italic">{word.romaji}</span></p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/5 text-lg" aria-label="상세 정보 닫기">×</button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Badge tone="accent">{PART_OF_SPEECH_LABELS[word.partOfSpeech]}</Badge>
          <Badge tone="muted">{word.category}</Badge>
          <Badge tone={word.contentStatus === 'enriched' ? 'accent' : 'muted'}>
            {word.contentStatus === 'enriched' ? 'AI 예문 초안' : '기본 콘텐츠'}
          </Badge>
        </div>
        <p className="mt-4 text-xl font-bold text-ink">{word.meaning}</p>
        {word.pitchAccent && <p className="mt-2 text-sm text-muted">성조: <span className="font-jp">{word.pitchAccent}</span></p>}

        <div className="mt-5 rounded-card bg-background p-4">
          <WordAudioButtons word={word} />
        </div>

        <section className="mt-6">
          <h3 className="font-bold text-brand">예문</h3>
          {word.examples.length > 0 ? (
            <div className="mt-3 space-y-3">
              {word.examples.map((example) => (
                <div key={example.japanese} className="rounded-card border border-border p-4">
                  <Badge tone={example.reviewStatus === 'ai_reviewed' ? 'accent' : 'muted'} className="mb-2">
                    {getExampleReviewLabel(example)}
                  </Badge>
                  <p className="font-jp text-lg font-semibold leading-8 text-ink">{example.japanese}</p>
                  <p className="mt-1 text-sm text-muted">{example.korean}</p>
                  <ConjugationHint hint={example.conjugationHint} />
                </div>
              ))}
              {word.examples.some((example) => example.reviewStatus === 'ai_draft') && (
                <p className="text-xs leading-5 text-muted">신규 AI 생성 초안은 자동 규칙 검사만 완료한 콘텐츠입니다.</p>
              )}
              {word.examples.some((example) => example.reviewStatus === 'ai_reviewed') && (
                <p className="text-xs leading-5 text-muted">기존 예문은 AI 직접 번역·역번역과 규칙 검사를 마쳤습니다.</p>
              )}
            </div>
          ) : (
            <p className="mt-2 rounded-card bg-background p-4 text-sm leading-6 text-muted">아직 AI 예문 초안이 없는 단어예요. 읽기와 예문은 사전·번역기·규칙 검사로 검토 중입니다.</p>
          )}
        </section>

        <section className="mt-6">
          <h3 className="font-bold text-brand">나의 복습 정보</h3>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-button bg-background p-3">
              <p className="text-xs text-muted">단계</p>
              <p className="mt-1 text-sm font-bold">{getMasteryLabel(progress?.stage ?? 'new')}</p>
            </div>
            <div className="rounded-button bg-background p-3">
              <p className="text-xs text-muted">정답 / 오답</p>
              <p className="mt-1 text-sm font-bold">{progress?.correctCount ?? 0} / {progress?.incorrectCount ?? 0}</p>
            </div>
            <div className="rounded-button bg-background p-3">
              <p className="text-xs text-muted">복습 간격</p>
              <p className="mt-1 text-sm font-bold">{progress?.intervalDays ?? 0}일</p>
            </div>
            <div className="rounded-button bg-background p-3">
              <p className="text-xs text-muted">다음 복습</p>
              <p className="mt-1 text-sm font-bold">{progress?.lastReviewedAt ? progress.dueDate : '학습 전'}</p>
            </div>
          </div>
        </section>

        {relatedWords.length > 0 && (
          <section className="mt-6">
            <h3 className="font-bold text-brand">함께 배우면 좋은 단어</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {relatedWords.map((related) => (
                <button
                  key={related.id}
                  type="button"
                  onClick={() => onSelectWord(related)}
                  aria-label={`${related.japanese} ${related.meaning} 상세 보기`}
                  className="rounded-badge bg-accent/10 px-3 py-1.5 text-sm font-semibold text-accent transition hover:bg-accent/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span className="font-jp">{related.japanese}</span> {related.meaning}
                </button>
              ))}
            </div>
          </section>
        )}

        <div className="mt-7 flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => onToggleFavorite(word.id)}>{favorite ? '⭐ 즐겨찾기 해제' : '☆ 즐겨찾기'}</Button>
          <Button type="button" variant={memorized ? 'brand' : 'accent'} onClick={() => onToggleMemorized(word.id)}>
            {memorized ? '✓ 숙지 표시 해제' : '숙지했다면 표시'}
          </Button>
        </div>
      </Card>
    </div>
  );
}
