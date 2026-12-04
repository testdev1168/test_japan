import type { Word } from '@/types';
import { Badge } from '@/components/ui/Badge';

interface WordListItemProps {
  word: Word;
  memorized: boolean;
  favorite: boolean;
  onToggleMemorized: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onSpeak: (text: string) => void;
}

/** 리스트형 단어 행 — 한 줄에 핵심 정보 컴팩트하게 표시, 암기는 체크 아이콘 토글 */
export function WordListItem({
  word,
  memorized,
  favorite,
  onToggleMemorized,
  onToggleFavorite,
  onSpeak,
}: WordListItemProps) {
  return (
    <div
      className={`flex items-center gap-2 rounded-card border border-border bg-surface px-3 py-2 transition ${
        memorized ? 'border-success/50 bg-success/5' : ''
      }`}
    >
      <span className="text-xl shrink-0">{word.emoji}</span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-1.5">
          <p className="font-jp text-base font-bold truncate">{word.japanese}</p>
          <p className="text-[10px] text-muted truncate">
            {word.reading} · <span className="italic">{word.romaji}</span>
          </p>
        </div>
        <p className="text-xs font-semibold truncate">{word.meaning}</p>
      </div>
      <Badge tone={memorized ? 'success' : 'muted'} className="hidden sm:inline-flex shrink-0">
        {memorized ? '암기완료' : word.category}
      </Badge>
      <button
        onClick={() => onToggleFavorite(word.id)}
        aria-label="즐겨찾기"
        className="text-sm shrink-0"
      >
        {favorite ? '⭐' : '☆'}
      </button>
      <button
        onClick={() => onSpeak(word.japanese)}
        aria-label={`${word.japanese} 발음 듣기`}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-button border border-border bg-surface text-sm transition hover:border-accent hover:text-accent active:scale-95"
      >
        🔊
      </button>
      <button
        onClick={() => onToggleMemorized(word.id)}
        aria-label={memorized ? '암기 완료 — 해제하려면 누르세요' : '암기 표시하려면 누르세요'}
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition active:scale-95 ${
          memorized
            ? 'border-success bg-success text-white'
            : 'border-border bg-surface text-transparent hover:border-success'
        }`}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </button>
    </div>
  );
}
