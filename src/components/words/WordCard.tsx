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
  onSpeak: (text: string) => void;
}

export function WordCard({
  word,
  memorized,
  favorite,
  onToggleMemorized,
  onToggleFavorite,
  onSpeak,
}: WordCardProps) {
  return (
    <Card className={`flex flex-col gap-3 p-4 ${memorized ? 'border-success/50 bg-success/5' : ''}`}>
      <div className="flex items-start justify-between">
        <span className="text-3xl">{word.emoji}</span>
        <div className="flex gap-1">
          <Badge tone={memorized ? 'success' : 'muted'}>{memorized ? '암기완료' : word.category}</Badge>
          <button
            onClick={() => onToggleFavorite(word.id)}
            aria-label="즐겨찾기"
            className="text-lg"
          >
            {favorite ? '⭐' : '☆'}
          </button>
        </div>
      </div>
      <div>
        <p className="font-jp text-xl font-bold">{word.japanese}</p>
        <p className="text-sm text-muted">
          {word.reading} · <span className="italic">{word.romaji}</span>
        </p>
        <p className="mt-1 font-semibold">{word.meaning}</p>
      </div>
      <div className="mt-auto flex items-center gap-2 pt-1">
        <Button size="sm" variant="outline" onClick={() => onSpeak(word.japanese)}>
          🔊 발음
        </Button>
        <button
          onClick={() => onToggleMemorized(word.id)}
          aria-label={memorized ? '암기 완료 — 해제하려면 누르세요' : '암기 표시하려면 누르세요'}
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition active:scale-95 ${
            memorized
              ? 'border-success bg-success text-white'
              : 'border-border bg-surface text-transparent hover:border-success'
          }`}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </button>
      </div>
    </Card>
  );
}
