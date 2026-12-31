import { Star, Volume2 } from 'lucide-react';
import type { Word } from '@/types';
import { Badge } from '@/components/ui/Badge';

interface WordListItemProps {
  word: Word;
  memorized: boolean;
  favorite: boolean;
  onToggleMemorized: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onSpeak: (text: string, rate?: number) => void;
  onSelect: (word: Word) => void;
  showKoreanReading: boolean;
}

export function WordListItem({
  word,
  memorized,
  favorite,
  onToggleMemorized,
  onToggleFavorite,
  onSpeak,
  onSelect,
  showKoreanReading,
}: WordListItemProps) {
  return (
    <div className="flex items-center gap-2.5 rounded-card border border-border bg-surface px-3 py-3">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-card bg-background text-xl" aria-hidden>
        {word.emoji}
      </span>
      <button type="button" onClick={() => onSelect(word)} className="min-w-0 flex-1 text-left">
        <span className="flex items-baseline gap-1.5">
          <span className="font-jp truncate text-base font-bold text-ink sm:text-lg">{word.japanese}</span>
          {word.japanese !== word.kanaReading && (
            <span className="font-jp truncate text-[13px] text-muted">{word.kanaReading}</span>
          )}
        </span>
        <span className="block truncate text-sm font-semibold text-ink/70">{word.meaning}</span>
        <span className="block truncate text-[11px] text-muted">{showKoreanReading && <>{word.reading} · </>}<span className="italic">{word.romaji}</span></span>
      </button>
      <Badge tone="sand" className="shrink-0 px-2 text-[11px]">{word.category}</Badge>
      <button
        type="button"
        onClick={() => onToggleFavorite(word.id)}
        aria-label={favorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-button transition hover:bg-brand/5 ${favorite ? 'text-coral' : 'text-muted'}`}
      >
        <Star size={17} strokeWidth={1.6} fill={favorite ? 'currentColor' : 'none'} aria-hidden />
      </button>
      <button
        type="button"
        onClick={() => onSpeak(word.kanaReading || word.japanese)}
        aria-label={`${word.japanese} 발음 듣기`}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-button text-muted transition hover:bg-brand/5 hover:text-brand active:scale-95"
      >
        <Volume2 size={17} strokeWidth={1.6} aria-hidden />
      </button>
      <button
        type="button"
        onClick={() => onToggleMemorized(word.id)}
        aria-label={memorized ? `${word.japanese} 숙지 완료 — 해제하려면 누르세요` : `${word.japanese} 숙지 표시하려면 누르세요`}
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition active:scale-95 ${memorized ? 'border-success bg-success text-white' : 'border-border bg-surface text-transparent hover:border-success'}`}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
      </button>
    </div>
  );
}
