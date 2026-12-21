// dailyActivity의 최근 7일을 날짜순 학습량과 주간 합계로 집계하는 순수 함수
import type { DailyActivity, WeeklyActivitySummary } from '../types/index.ts';
import { emptyDailyActivity } from './activity.ts';
import { addDaysToKey } from './date.ts';

export function getWeeklyActivity(
  dailyActivity: Record<string, DailyActivity>,
  today: string,
): WeeklyActivitySummary {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = addDaysToKey(today, index - 6);
    const activity = dailyActivity[date] ?? emptyDailyActivity();
    const reviews = Math.max(0, activity.reviews);
    const kanaPractice = Math.max(0, activity.kanaPractice);
    const memorized = Math.max(0, activity.memorized);
    return { date, reviews, kanaPractice, memorized, total: reviews + kanaPractice + memorized };
  });
  const totals = days.reduce((sum, day) => ({
    total: sum.total + day.total,
    reviews: sum.reviews + day.reviews,
    kanaPractice: sum.kanaPractice + day.kanaPractice,
    memorized: sum.memorized + day.memorized,
  }), { total: 0, reviews: 0, kanaPractice: 0, memorized: 0 });
  return {
    days,
    ...totals,
    activeDays: days.filter((day) => day.total > 0).length,
  };
}
