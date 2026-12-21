import { useCallback, useMemo, useRef, useState } from 'react';
import type {
  CurriculumLesson,
  DailyActivity,
  ReviewRating,
  UserProgress,
  UserSettings,
} from '@/types';
import { daysBetweenKeys, todayKey } from '@/utils/date';
import { createWordProgress, gradeReview } from '@/utils/srs';
import { completeLessonIfNeeded } from '@/utils/progress';
import {
  createDefaultProgress,
  emptyDailyActivity,
  loadProgress,
  resetProgress as clearProgress,
  saveProgress,
} from '@/utils/storage';

export function xpForNextLevel(level: number): number {
  return 100 * level;
}

export function getLevel(xp: number): number {
  let level = 1;
  let remaining = xp;
  while (remaining >= xpForNextLevel(level)) {
    remaining -= xpForNextLevel(level);
    level += 1;
  }
  return level;
}

function studyState(progress: UserProgress, today: string, xpDelta: number) {
  const streak = progress.lastStudyDate === today
    ? progress.streak
    : progress.lastStudyDate && daysBetweenKeys(progress.lastStudyDate, today) === 1
      ? progress.streak + 1
      : 1;
  return {
    xp: Math.max(0, progress.xp + xpDelta),
    streak,
    lastStudyDate: today,
  };
}

function updateActivity(
  progress: UserProgress,
  today: string,
  patch: Partial<DailyActivity>,
): Record<string, DailyActivity> {
  const current = progress.dailyActivity[today] ?? emptyDailyActivity();
  const next = { ...current };
  for (const key of Object.keys(patch) as Array<keyof DailyActivity>) {
    next[key] = Math.max(0, current[key] + (patch[key] ?? 0));
  }
  return { ...progress.dailyActivity, [today]: next };
}

export function useProgress() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const progressRef = useRef(progress);

  const update = useCallback((fn: (current: UserProgress) => UserProgress) => {
    const next = fn(progressRef.current);
    progressRef.current = next;
    saveProgress(next);
    setProgress(next);
    return next;
  }, []);

  const addXp = useCallback((amount: number) => {
    update((current) => {
      const today = todayKey();
      return { ...current, ...studyState(current, today, amount) };
    });
  }, [update]);

  const toggleMemorized = useCallback((wordId: string) => {
    update((current) => {
      const has = current.memorizedWordIds.includes(wordId);
      const today = todayKey();
      return {
        ...current,
        memorizedWordIds: has
          ? current.memorizedWordIds.filter((id) => id !== wordId)
          : [...current.memorizedWordIds, wordId],
        ...studyState(current, today, has ? -10 : 10),
      };
    });
  }, [update]);

  const toggleFavorite = useCallback((wordId: string) => {
    update((current) => ({
      ...current,
      favoriteWordIds: current.favoriteWordIds.includes(wordId)
        ? current.favoriteWordIds.filter((id) => id !== wordId)
        : [...current.favoriteWordIds, wordId],
    }));
  }, [update]);

  const completeQuest = useCallback((questId: string, rewardXp: number) => {
    update((current) => current.completedQuestIds.includes(questId)
      ? current
      : {
          ...current,
          completedQuestIds: [...current.completedQuestIds, questId],
          xp: current.xp + rewardXp,
        });
  }, [update]);

  const saveQuizScore = useCallback((correctCount: number) => {
    update((current) => {
      const today = todayKey();
      return {
        ...current,
        quizBestScore: Math.max(current.quizBestScore, correctCount),
        ...studyState(current, today, correctCount * 20),
      };
    });
  }, [update]);

  const reviewWord = useCallback((wordId: string, rating: ReviewRating, lesson?: CurriculumLesson) => {
    return update((current) => {
      const today = todayKey();
      const previous = current.wordProgress[wordId] ?? createWordProgress(wordId, today);
      const isNew = previous.lastReviewedAt === null;
      const next = gradeReview(previous, rating, today);
      const correct = rating !== 'again';
      const memorizedWordIds = new Set(current.memorizedWordIds);
      if (next.stage === 'familiar' || next.stage === 'mastered') memorizedWordIds.add(wordId);
      else memorizedWordIds.delete(wordId);
      const nextProgress: UserProgress = {
        ...current,
        wordProgress: { ...current.wordProgress, [wordId]: next },
        memorizedWordIds: [...memorizedWordIds],
        dailyActivity: updateActivity(current, today, {
          reviews: 1,
          newWords: isNew ? 1 : 0,
          quizCount: 1,
          quizCorrect: correct ? 1 : 0,
        }),
        ...studyState(current, today, correct ? 10 : -2),
      };
      return completeLessonIfNeeded(nextProgress, lesson);
    });
  }, [update]);

  const updateSettings = useCallback((settings: Partial<UserSettings>) => {
    update((current) => ({
      ...current,
      settings: { ...current.settings, ...settings },
    }));
  }, [update]);

  const completeLesson = useCallback((lessonId: string) => {
    update((current) => current.completedLessonIds.includes(lessonId)
      ? current
      : { ...current, completedLessonIds: [...current.completedLessonIds, lessonId] });
  }, [update]);

  const recordActivity = useCallback((patch: Partial<DailyActivity>) => {
    update((current) => ({
      ...current,
      dailyActivity: updateActivity(current, todayKey(), patch),
    }));
  }, [update]);

  const recordMemorized = useCallback((delta: number) => recordActivity({ memorized: delta }), [recordActivity]);

  const recordQuiz = useCallback((correct: boolean) => {
    recordActivity({ quizCount: 1, quizCorrect: correct ? 1 : 0 });
  }, [recordActivity]);

  const recordKanaPractice = useCallback((score: number) => {
    update((current) => {
      const today = todayKey();
      const normalizedScore = Math.max(0, Math.min(100, Math.round(score)));
      return {
        ...current,
        dailyActivity: updateActivity(current, today, {
          kanaPractice: 1,
          kanaScoreTotal: normalizedScore,
          kanaScoreCount: 1,
        }),
        ...studyState(current, today, Math.round(normalizedScore / 10)),
      };
    });
  }, [update]);

  const reset = useCallback(() => {
    const next = createDefaultProgress();
    clearProgress();
    progressRef.current = next;
    setProgress(next);
  }, []);

  const todayActivity = useMemo(() => {
    const today = todayKey();
    return progress.dailyActivity[today] ?? emptyDailyActivity();
  }, [progress.dailyActivity]);

  const level = useMemo(() => getLevel(progress.xp), [progress.xp]);
  const levelXp = useMemo(() => {
    let remaining = progress.xp;
    let currentLevel = 1;
    while (remaining >= xpForNextLevel(currentLevel)) {
      remaining -= xpForNextLevel(currentLevel);
      currentLevel += 1;
    }
    return { current: remaining, next: xpForNextLevel(currentLevel), level: currentLevel };
  }, [progress.xp]);

  return {
    progress,
    level,
    levelXp,
    addXp,
    toggleMemorized,
    toggleFavorite,
    completeQuest,
    saveQuizScore,
    reviewWord,
    updateSettings,
    completeLesson,
    reset,
    recordMemorized,
    recordQuiz,
    recordKanaPractice,
    todayActivity,
  };
}
