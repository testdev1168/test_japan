import type { ReviewRating, WordProgress } from '@/types';
import { getReviewIntervalLabel } from '@/utils/srs';

interface SrsRatingBarProps {
  progress?: WordProgress;
  onRate: (rating: ReviewRating) => void;
  fixed?: boolean;
  className?: string;
}

const RATINGS: Array<{
  id: ReviewRating;
  label: string;
  key: string;
  className: string;
}> = [
  { id: 'again', label: '다시', key: '1', className: 'border-danger/25 bg-danger/10 text-danger hover:bg-danger/15' },
  { id: 'hard', label: '어려움', key: '2', className: 'border-warning/30 bg-warning/10 text-warning hover:bg-warning/15' },
  { id: 'good', label: '좋음', key: '3', className: 'border-success/25 bg-success/10 text-success hover:bg-success/15' },
  { id: 'easy', label: '쉬움', key: '4', className: 'border-lavender/30 bg-lavender/10 text-lavender hover:bg-lavender/15' },
];

export function SrsRatingBar({ progress, onRate, fixed = false, className = '' }: SrsRatingBarProps) {
  return (
    <div
      className={`${fixed ? 'fixed inset-x-0 bottom-16 z-30 border-t border-border bg-surface/95 px-3 py-3 backdrop-blur lg:bottom-0' : 'w-full'} ${className}`}
      style={fixed ? { paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))' } : undefined}
    >
      <div className="mx-auto grid max-w-3xl grid-cols-4 gap-2" role="group" aria-label="SRS 복습 평가">
        {RATINGS.map((rating) => {
          const interval = getReviewIntervalLabel(progress, rating.id);
          return (
            <button
              key={rating.id}
              type="button"
              onClick={() => onRate(rating.id)}
              className={`min-h-14 rounded-button border px-1 py-2 text-center transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${rating.className}`}
              aria-label={`${rating.label}, 다음 복습 ${interval}, 단축키 ${rating.key}`}
            >
              <span className="block text-sm font-bold">
                {rating.label}<span className="ml-1 hidden text-[10px] font-semibold opacity-60 sm:inline">{rating.key}</span>
              </span>
              <span className="mt-0.5 block text-[11px] font-semibold opacity-80">{interval}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
