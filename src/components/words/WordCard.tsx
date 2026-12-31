import { Star } from 'lucide-react';
import type { Word } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

interface WordCardProps {
  word: Word;
  memorized: boolean;
  favorite: boolean;
  onToggleMemorized: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onSpeak: (text: string, rate?: number) => void;
  onSelect: (word: Word) => void;
  showKoreanReading: boolean;
}

export function WordCard({
  word,
  memorized,
  favorite,
  onToggleMemorized,
  onToggleFavorite,
  onSpeak,
  onSelect,
  showKoreanReading,
}: WordCardProps) {
  return (
    <Card className="flex flex-col gap-3 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-card bg-background text-xl" aria-hidden>
            {word.emoji}
          </span>
          <Badge tone="sand">{word.category}</Badge>
          {memorized && <Badge tone="success">숙지</Badge>}
          <button
            type="button"
            onClick={() => onToggleFavorite(word.id)}
            aria-label={favorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}
            className={`flex h-9 w-9 items-center justify-center rounded-button transition hover:bg-brand/5 ${favorite ? 'text-coral' : 'text-muted'}`}
          >
            <Star size={18} strokeWidth={1.8} fill={favorite ? 'currentColor' : 'none'} aria-hidden />
          </button>
        </div>
      </div>
      <button type="button" onClick={() => onSelect(word)} className="text-left">
        <span className="font-jp block text-xl font-bold">{word.japanese}</span>
        {word.japanese !== word.kanaReading && (
          <span className="font-jp mt-0.5 block text-sm text-ink">{word.kanaReading}</span>
        )}
        <span className="mt-1 block text-xs text-muted">{showKoreanReading && <>{word.reading} · </>}<span className="italic">{word.romaji}</span></span>
        <span className="mt-1 block font-semibold">{word.meaning}</span>
      </button>
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
        <Button type="button" size="sm" variant="outline" onClick={() => onSpeak(word.kanaReading || word.japanese)}>발음</Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => onSelect(word)}>자세히</Button>
        <button
          type="button"
          onClick={() => onToggleMemorized(word.id)}
          aria-label={memorized ? '숙지 완료 — 해제하려면 누르세요' : '숙지 표시하려면 누르세요'}
          className={`ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition active:scale-95 ${memorized ? 'border-success bg-success text-white' : 'border-border bg-surface text-transparent hover:border-success'}`}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
        </button>
      </div>
    </Card>
  );
}
