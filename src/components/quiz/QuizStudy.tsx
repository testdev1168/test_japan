import { useState } from 'react';
import type { Word } from '@/types';
import { speakJapanese } from '@/utils/tts';
import { Button } from '@/components/ui/Button';
import { KoreanReadingToggle } from '@/components/ui/KoreanReadingToggle';

interface QuizStudyProps {
  words: Word[]; // 전체 단어장에서 랜덤 추출된 학습용 단어
  onReroll: () => void; // 다른 단어セット 뽑기
  showKoreanReading: boolean;
  onShowKoreanReadingChange: (show: boolean) => void;
}

type ViewMode = 'list' | 'card';

/** 퀴즈 1단계 — 랜덤 단어를 소리와 함께 훑어보며 외우기 (리스트/카드 보기 전환) */
export function QuizStudy({ words, onReroll, showKoreanReading, onShowKoreanReadingChange }: QuizStudyProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('list');

  const speakButton = (w: Word, className = '') => (
    <button
      onClick={() => speakJapanese(w.kanaReading || w.japanese)}
      aria-label={`${w.japanese} 발음 듣기`}
      className={`flex min-h-11 min-w-11 items-center justify-center rounded-button border border-border bg-background text-lg transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-95 ${className}`}
    >
      🔊
    </button>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-ink">
            1단계 · 단어 외우기 — <span className="font-bold text-accent">{words.length}개</span>
          </p>
          <div className="flex rounded-button border border-border bg-surface p-0.5">
            <button
              onClick={() => setViewMode('list')}
              aria-label="리스트형 보기"
              aria-pressed={viewMode === 'list'}
              className={`rounded-badge px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-accent ${
                viewMode === 'list' ? 'bg-brand text-white' : 'text-muted hover:text-accent'
              }`}
            >
              ☰ 리스트
            </button>
            <button
              onClick={() => setViewMode('card')}
              aria-label="카드형 보기"
              aria-pressed={viewMode === 'card'}
              className={`rounded-badge px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-accent ${
                viewMode === 'card' ? 'bg-brand text-white' : 'text-muted hover:text-accent'
              }`}
            >
              ▦ 카드
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <KoreanReadingToggle checked={showKoreanReading} onChange={onShowKoreanReadingChange} />
          <Button variant="outline" size="sm" onClick={onReroll}>
            랜덤 단어 뽑기
          </Button>
        </div>
      </div>

      {viewMode === 'list' ? (
        <ul className="flex flex-col gap-2">
          {words.map((w, i) => (
            <li
              key={w.id}
              className="flex items-center gap-3 rounded-card border border-border bg-surface px-4 py-3 shadow-card"
            >
              <span className="w-6 text-center text-xs font-bold text-muted">{i + 1}</span>
              <span className="text-xl" aria-hidden>
                {w.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-jp truncate text-lg font-bold text-ink">
                  {w.japanese} <span className="text-sm font-semibold text-muted">({w.kanaReading}{showKoreanReading ? ` · ${w.reading}` : ''})</span>
                </p>
                <p className="truncate text-sm text-muted">
                  {w.meaning} · <span className="italic text-accent">{w.romaji}</span>
                </p>
              </div>
              {speakButton(w)}
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {words.map((w, i) => (
            <div
              key={w.id}
              className="flex flex-col rounded-card border border-border bg-surface p-4 shadow-card"
            >
              <div className="flex items-center justify-between">
                <span className="text-2xl" aria-hidden>
                  {w.emoji}
                </span>
                <span className="text-xs font-bold text-muted">{i + 1}</span>
              </div>
              <p className="font-jp mt-2 text-2xl font-bold text-ink">{w.japanese}</p>
              <p className="text-sm font-semibold text-muted">({w.kanaReading}{showKoreanReading ? ` · ${w.reading}` : ''})</p>
              <p className="mt-1 flex-1 text-sm text-ink">{w.meaning}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-sm font-bold italic text-accent">{w.romaji}</span>
                {speakButton(w)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
