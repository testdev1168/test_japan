// 학습 진행 상태의 React 상태와 브라우저 저장소를 연결하는 훅
import { useCallback, useMemo, useRef, useState } from 'react';
import type {
  CurriculumLesson,
  ReviewRating,
  UserProgress,
  UserSettings,
} from '@/types';
import { emptyDailyActivity } from '@/utils/activity';
import { todayKey } from '@/utils/date';
import {
  recordKanaPracticeScore,
  reviewWordProgress,
  saveQuizScoreProgress,
  toggleFavoriteWord,
  toggleMemorizedWord,
  updateUserSettings,
} from '@/utils/progress';
import { loadProgress, saveProgress } from '@/utils/storage';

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

  const toggleMemorized = useCallback((wordId: string) => {
    return update((current) => toggleMemorizedWord(current, wordId));
  }, [update]);

  const toggleFavorite = useCallback((wordId: string) => {
    return update((current) => toggleFavoriteWord(current, wordId));
  }, [update]);

  const saveQuizScore = useCallback((correctCount: number) => {
    return update((current) => saveQuizScoreProgress(current, correctCount));
  }, [update]);

  const reviewWord = useCallback((wordId: string, rating: ReviewRating, lesson?: CurriculumLesson, correct?: boolean) => {
    return update((current) => reviewWordProgress(current, wordId, rating, lesson, todayKey(), correct));
  }, [update]);

  const updateSettings = useCallback((settings: Partial<UserSettings>) => {
    return update((current) => updateUserSettings(current, settings));
  }, [update]);

  const recordKanaPractice = useCallback((score: number) => {
    return update((current) => recordKanaPracticeScore(current, score));
  }, [update]);

  const todayActivity = useMemo(() => {
    const today = todayKey();
    return progress.dailyActivity[today] ?? emptyDailyActivity();
  }, [progress.dailyActivity]);

  return {
    progress,
    todayActivity,
    toggleMemorized,
    toggleFavorite,
    saveQuizScore,
    reviewWord,
    updateSettings,
    recordKanaPractice,
  };
}
