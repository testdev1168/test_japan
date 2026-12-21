// 일일 학습 활동과 연속 학습일을 계산하는 순수 함수
import type { DailyActivity, UserProgress } from '../types/index.ts';
import { daysBetweenKeys } from './date.ts';

export function emptyDailyActivity(): DailyActivity {
  return {
    memorized: 0,
    quizCount: 0,
    quizCorrect: 0,
    kanaPractice: 0,
    reviews: 0,
    newWords: 0,
    kanaScoreTotal: 0,
    kanaScoreCount: 0,
  };
}

export function studyState(progress: UserProgress, today: string, xpDelta: number) {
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

export function updateActivity(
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
