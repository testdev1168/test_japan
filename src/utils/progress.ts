// 학습 진행 상태를 불변으로 갱신하는 순수 도메인 함수
import type {
  CurriculumLesson,
  ReviewRating,
  UserProgress,
  UserSettings,
} from '../types/index.ts';
import { isLessonComplete } from '../data/curriculum.ts';
import { studyState, updateActivity } from './activity.ts';
import { todayKey } from './date.ts';
import { createWordProgress, gradeReview } from './srs.ts';

export function completeLessonIfNeeded(
  progress: UserProgress,
  lesson: CurriculumLesson | null | undefined,
): UserProgress {
  if (!lesson || progress.completedLessonIds.includes(lesson.id) || !isLessonComplete(lesson, progress)) {
    return progress;
  }
  return {
    ...progress,
    completedLessonIds: [...progress.completedLessonIds, lesson.id],
  };
}

export function toggleMemorizedWord(
  progress: UserProgress,
  wordId: string,
  today = todayKey(),
): UserProgress {
  const has = progress.memorizedWordIds.includes(wordId);
  return {
    ...progress,
    memorizedWordIds: has
      ? progress.memorizedWordIds.filter((id) => id !== wordId)
      : [...progress.memorizedWordIds, wordId],
    dailyActivity: updateActivity(progress, today, { memorized: has ? -1 : 1 }),
    ...studyState(progress, today, has ? -10 : 10),
  };
}

export function toggleFavoriteWord(progress: UserProgress, wordId: string): UserProgress {
  return {
    ...progress,
    favoriteWordIds: progress.favoriteWordIds.includes(wordId)
      ? progress.favoriteWordIds.filter((id) => id !== wordId)
      : [...progress.favoriteWordIds, wordId],
  };
}

export function saveQuizScoreProgress(
  progress: UserProgress,
  correctCount: number,
  today = todayKey(),
): UserProgress {
  return {
    ...progress,
    quizBestScore: Math.max(progress.quizBestScore, correctCount),
    ...studyState(progress, today, correctCount * 20),
  };
}

export function reviewWordProgress(
  progress: UserProgress,
  wordId: string,
  rating: ReviewRating,
  lesson?: CurriculumLesson,
  today = todayKey(),
  correct = rating !== 'again',
): UserProgress {
  const previous = progress.wordProgress[wordId] ?? createWordProgress(wordId, today);
  const isNew = previous.lastReviewedAt === null;
  const next = gradeReview(previous, rating, today, correct);
  const memorizedWordIds = new Set(progress.memorizedWordIds);
  if (next.stage === 'familiar' || next.stage === 'mastered') memorizedWordIds.add(wordId);
  else memorizedWordIds.delete(wordId);

  const nextProgress: UserProgress = {
    ...progress,
    wordProgress: { ...progress.wordProgress, [wordId]: next },
    memorizedWordIds: [...memorizedWordIds],
    dailyActivity: updateActivity(progress, today, {
      reviews: 1,
      newWords: isNew ? 1 : 0,
      quizCount: 1,
      quizCorrect: correct ? 1 : 0,
    }),
    ...studyState(progress, today, correct ? 10 : -2),
  };
  return completeLessonIfNeeded(nextProgress, lesson);
}

export function updateUserSettings(
  progress: UserProgress,
  settings: Partial<UserSettings>,
): UserProgress {
  return {
    ...progress,
    settings: { ...progress.settings, ...settings },
  };
}

export function recordKanaPracticeScore(
  progress: UserProgress,
  score: number,
  today = todayKey(),
): UserProgress {
  const normalizedScore = Math.max(0, Math.min(100, Math.round(score)));
  return {
    ...progress,
    dailyActivity: updateActivity(progress, today, {
      kanaPractice: 1,
      kanaScoreTotal: normalizedScore,
      kanaScoreCount: 1,
    }),
    ...studyState(progress, today, Math.round(normalizedScore / 10)),
  };
}
