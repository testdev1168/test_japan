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
    <div className={`flex items-center gap-2 rounded-card border border-border bg-surface px-3 py-2 transition ${memorized ? 'border-success/50 bg-success/5' : ''}`}>
      <span className="shrink-0 text-xl" aria-hidden>{word.emoji}</span>
      <button type="button" onClick={() => onSelect(word)} className="min-w-0 flex-1 text-left">
        <span className="flex items-baseline gap-1.5">
          <span className="font-jp truncate text-base font-bold">{word.japanese}</span>
          <span className="font-jp truncate text-xs text-ink">{word.kanaReading}</span>
        </span>
        <span className="block truncate text-xs font-semibold">{word.meaning}</span>
        <span className="block truncate text-[10px] text-muted">{showKoreanReading && <>{word.reading} · </>}<span className="italic">{word.romaji}</span></span>
      </button>
      <Badge tone={memorized ? 'success' : 'muted'} className="hidden shrink-0 sm:inline-flex">{memorized ? '숙지' : word.category}</Badge>
      <button type="button" onClick={() => onToggleFavorite(word.id)} aria-label="즐겨찾기" className="shrink-0 text-sm">{favorite ? '⭐' : '☆'}</button>
      <button type="button" onClick={() => onSelect(word)} aria-label={`${word.japanese} 상세 보기`} className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-button border border-border bg-surface text-sm transition hover:border-accent hover:text-accent sm:flex">ℹ️</button>
      <button type="button" onClick={() => onSpeak(word.kanaReading || word.japanese)} aria-label={`${word.japanese} 발음 듣기`} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-button border border-border bg-surface text-sm transition hover:border-accent hover:text-accent active:scale-95">🔊</button>
      <button
        type="button"
        onClick={() => onToggleMemorized(word.id)}
        aria-label={memorized ? '숙지 완료 — 해제하려면 누르세요' : '숙지 표시하려면 누르세요'}
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition active:scale-95 ${memorized ? 'border-success bg-success text-white' : 'border-border bg-surface text-transparent hover:border-success'}`}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
      </button>
    </div>
  );
}
