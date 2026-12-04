import { useCallback, useMemo, useState } from 'react';
import type { DailyActivity, UserProgress } from '@/types';
import { DEFAULT_PROGRESS, loadProgress, saveProgress } from '@/utils/storage';

/** 레벨: 레벨 n -> n+1 에 100*n XP 필요 */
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

function todayString(): string {
  return new Date().toISOString().slice(0, 10);
}

function daysBetween(from: string, to: string): number {
  return Math.round((new Date(to).getTime() - new Date(from).getTime()) / 86400000);
}

/** 사용자 진도 상태 훅 (localStorage 영속화) */
export function useProgress() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());

  const update = useCallback((fn: (p: UserProgress) => UserProgress) => {
    setProgress((prev) => {
      const next = fn(prev);
      saveProgress(next);
      return next;
    });
  }, []);

  /** 오늘 첫 활동 시 스트릭 갱신 + XP 추가 */
  const addXp = useCallback(
    (amount: number) =>
      update((p) => {
        const today = todayString();
        const streak =
          p.lastStudyDate === today
            ? p.streak
            : p.lastStudyDate && daysBetween(p.lastStudyDate, today) === 1
              ? p.streak + 1
              : 1;
        return { ...p, xp: p.xp + amount, streak, lastStudyDate: today };
      }),
    [update],
  );

  const toggleMemorized = useCallback(
    (wordId: string) =>
      update((p) => {
        const has = p.memorizedWordIds.includes(wordId);
        const today = todayString();
        const streak =
          p.lastStudyDate === today
            ? p.streak
            : p.lastStudyDate && daysBetween(p.lastStudyDate, today) === 1
              ? p.streak + 1
              : 1;
        return {
          ...p,
          memorizedWordIds: has
            ? p.memorizedWordIds.filter((id) => id !== wordId)
            : [...p.memorizedWordIds, wordId],
          xp: Math.max(0, p.xp + (has ? -10 : 10)),
          streak,
          lastStudyDate: today,
        };
      }),
    [update],
  );

  const toggleFavorite = useCallback(
    (wordId: string) =>
      update((p) => ({
        ...p,
        favoriteWordIds: p.favoriteWordIds.includes(wordId)
          ? p.favoriteWordIds.filter((id) => id !== wordId)
          : [...p.favoriteWordIds, wordId],
      })),
    [update],
  );

  const completeQuest = useCallback(
    (questId: string, rewardXp: number) =>
      update((p) =>
        p.completedQuestIds.includes(questId)
          ? p
          : { ...p, completedQuestIds: [...p.completedQuestIds, questId], xp: p.xp + rewardXp },
      ),
    [update],
  );

  const saveQuizScore = useCallback(
    (correctCount: number) =>
      update((p) => ({
        ...p,
        quizBestScore: Math.max(p.quizBestScore, correctCount),
        xp: p.xp + correctCount * 20,
        streak: p.lastStudyDate === todayString() ? p.streak : p.streak,
        lastStudyDate: todayString(),
      })),
    [update],
  );

  const reset = useCallback(() => {
    saveProgress({ ...DEFAULT_PROGRESS });
    setProgress({ ...DEFAULT_PROGRESS });
  }, []);

  /** 오늘 활동 기록 — 해당 날짜의 DailyActivity를 갱신 (음수 방지) */
  const recordActivity = useCallback(
    (patch: Partial<DailyActivity>) =>
      update((p) => {
        const today = todayString();
        const current = p.dailyActivity[today] ?? { memorized: 0, quizCount: 0, quizCorrect: 0, kanaPractice: 0 };
        return {
          ...p,
          dailyActivity: {
            ...p.dailyActivity,
            [today]: {
              memorized: Math.max(0, current.memorized + (patch.memorized ?? 0)),
              quizCount: Math.max(0, current.quizCount + (patch.quizCount ?? 0)),
              quizCorrect: Math.max(0, current.quizCorrect + (patch.quizCorrect ?? 0)),
              kanaPractice: Math.max(0, current.kanaPractice + (patch.kanaPractice ?? 0)),
            },
          },
        };
      }),
    [update],
  );

  /** 오늘 암기 기록 (+1 또는 -1, 0 미만 방지) */
  const recordMemorized = useCallback(
    (delta: number) => recordActivity({ memorized: delta }),
    [recordActivity],
  );

  /** 오늘 퀴즈 문제 기록 */
  const recordQuiz = useCallback(
    (correct: boolean) => recordActivity({ quizCount: 1, quizCorrect: correct ? 1 : 0 }),
    [recordActivity],
  );

  /** 오늘 가나 연습 기록 */
  const recordKanaPractice = useCallback(
    () => recordActivity({ kanaPractice: 1 }),
    [recordActivity],
  );

  /** 오늘 활동 요약 반환 */
  const todayActivity = useMemo(() => {
    const today = todayString();
    return progress.dailyActivity[today] ?? { memorized: 0, quizCount: 0, quizCorrect: 0, kanaPractice: 0 };
  }, [progress.dailyActivity]);

  const level = useMemo(() => getLevel(progress.xp), [progress.xp]);
  const levelXp = useMemo(() => {
    let remaining = progress.xp;
    let lv = 1;
    while (remaining >= xpForNextLevel(lv)) {
      remaining -= xpForNextLevel(lv);
      lv += 1;
    }
    return { current: remaining, next: xpForNextLevel(lv), level: lv };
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
    reset,
    recordMemorized,
    recordQuiz,
    recordKanaPractice,
    todayActivity,
  };
}
