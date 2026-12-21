import { useEffect } from 'react';
import type { ReviewRating } from '@/types';
import { isEditableTarget, ratingForKeyboardKey } from '@/utils/keyboard';

interface PracticeKeyboardOptions {
  enabled: boolean;
  canRate: boolean;
  onSpace?: () => void;
  onRate: (rating: ReviewRating) => void;
}

export function usePracticeKeyboard({ enabled, canRate, onSpace, onRate }: PracticeKeyboardOptions) {
  useEffect(() => {
    if (!enabled) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as { tagName?: string; isContentEditable?: boolean; disabled?: boolean } | null;
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || isEditableTarget(target)) return;
      if (event.code === 'Space') {
        if (!onSpace) return;
        event.preventDefault();
        onSpace();
        return;
      }
      const rating = ratingForKeyboardKey(event.key);
      if (rating && canRate) {
        event.preventDefault();
        onRate(rating);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, canRate, onSpace, onRate]);
}
