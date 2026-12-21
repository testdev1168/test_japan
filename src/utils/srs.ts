// SRS 복습 일정과 단어별 숙지 상태를 계산하는 순수 함수
import type { MasteryStage, ReviewRating, Word, WordProgress } from '../types/index.ts';
import { addDaysToKey, isDateKeyDue, todayKey } from './date.ts';

export function createWordProgress(wordId: string, today = todayKey()): WordProgress {
  return {
    wordId,
    stage: 'new',
    easeFactor: 2.5,
    intervalDays: 0,
    dueDate: today,
    repetitions: 0,
    lapses: 0,
    correctCount: 0,
    incorrectCount: 0,
    lastReviewedAt: null,
    lastResult: null,
  };
}

function stageFor(intervalDays: number, repetitions: number): MasteryStage {
  if (intervalDays >= 60 && repetitions >= 4) return 'mastered';
  if (intervalDays >= 21) return 'familiar';
  if (intervalDays >= 3) return 'review';
  return 'learning';
}

export function gradeReview(
  current: WordProgress,
  rating: ReviewRating,
  today = todayKey(),
  correct = rating !== 'again',
): WordProgress {
  let easeFactor = current.easeFactor;
  let intervalDays = 0;
  let repetitions = 0;
  let lapses = current.lapses;

  if (rating === 'again') {
    easeFactor = Math.max(1.3, current.easeFactor - 0.2);
    lapses += 1;
  } else if (rating === 'hard') {
    easeFactor = Math.max(1.3, current.easeFactor - 0.15);
    repetitions = current.repetitions + 1;
    intervalDays = current.repetitions === 0
      ? 1
      : Math.max(1, Math.round(current.intervalDays * 1.2));
  } else if (rating === 'good') {
    repetitions = current.repetitions + 1;
    intervalDays = current.repetitions === 0
      ? 1
      : current.repetitions === 1
        ? 3
        : Math.max(1, Math.round(current.intervalDays * current.easeFactor));
  } else {
    easeFactor = Math.min(3, current.easeFactor + 0.15);
    repetitions = current.repetitions + 1;
    intervalDays = current.repetitions === 0
      ? 2
      : current.repetitions === 1
        ? 4
        : Math.max(2, Math.round(current.intervalDays * current.easeFactor * 1.3));
  }

  return {
    ...current,
    stage: !correct || rating === 'again' ? 'learning' : stageFor(intervalDays, repetitions),
    easeFactor: Math.round(easeFactor * 100) / 100,
    intervalDays,
    dueDate: addDaysToKey(today, intervalDays),
    repetitions,
    lapses,
    correctCount: current.correctCount + (correct ? 1 : 0),
    incorrectCount: current.incorrectCount + (correct ? 0 : 1),
    lastReviewedAt: today,
    lastResult: correct ? 'correct' : 'incorrect',
  };
}

export function formatReviewInterval(intervalDays: number): string {
  if (intervalDays <= 0) return '오늘';
  return `${Math.max(1, Math.round(intervalDays))}일`;
}

export function getReviewIntervalLabel(
  progress: WordProgress | undefined,
  rating: ReviewRating,
  today = todayKey(),
): string {
  const current = progress ?? createWordProgress('preview', today);
  return formatReviewInterval(gradeReview(current, rating, today).intervalDays);
}

export function isWordDue(progress: WordProgress | undefined, today = todayKey()): boolean {
  return !!progress && progress.lastReviewedAt !== null && isDateKeyDue(progress.dueDate, today);
}

export function getDueWords(
  words: Word[],
  progressMap: Record<string, WordProgress>,
  today = todayKey(),
): Word[] {
  return words
    .filter((word) => isWordDue(progressMap[word.id], today))
    .sort((a, b) => {
      const aProgress = progressMap[a.id];
      const bProgress = progressMap[b.id];
      const dateOrder = aProgress.dueDate.localeCompare(bProgress.dueDate);
      if (dateOrder !== 0) return dateOrder;
      const mistakeOrder = bProgress.incorrectCount - aProgress.incorrectCount;
      if (mistakeOrder !== 0) return mistakeOrder;
      return bProgress.lapses - aProgress.lapses;
    });
}

export function getMasteryLabel(stage: MasteryStage): string {
  const labels: Record<MasteryStage, string> = {
    new: '신규',
    learning: '학습 중',
    review: '복습 중',
    familiar: '숙지',
    mastered: '완전 숙지',
  };
  return labels[stage];
}

export function getMasteredWordCount(progressMap: Record<string, WordProgress>): number {
  return Object.values(progressMap).filter(
    (progress) => progress.stage === 'familiar' || progress.stage === 'mastered',
  ).length;
}
