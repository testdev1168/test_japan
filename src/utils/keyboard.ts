import type { ReviewRating } from '../types/index.ts';

const RATING_KEYS: Record<string, ReviewRating> = {
  '1': 'again',
  '2': 'hard',
  '3': 'good',
  '4': 'easy',
};

export function ratingForKeyboardKey(key: string): ReviewRating | null {
  return RATING_KEYS[key] ?? null;
}

export function isEditableTarget(target: { tagName?: string; isContentEditable?: boolean; disabled?: boolean } | null): boolean {
  if (target?.isContentEditable) return true;
  if (target?.disabled) return false;
  const tagName = target?.tagName?.toLowerCase();
  return tagName === 'input' || tagName === 'textarea' || tagName === 'select';
}
