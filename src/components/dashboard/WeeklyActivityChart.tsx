// 최근 7일 학습량을 날짜별 막대와 주간 합계로 보여주는 대시보드 카드
import type { DailyActivity } from '@/types';
import { todayKey } from '@/utils/date';
import { getWeeklyActivity } from '@/utils/weekly-activity';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

function weekdayLabel(date: string): string {
  const [year, month, day] = date.split('-').map(Number);
  return WEEKDAYS[new Date(year, month - 1, day).getDay()];
}

interface WeeklyActivityChartProps {
  dailyActivity: Record<string, DailyActivity>;
  today?: string;
}

export function WeeklyActivityChart({ dailyActivity, today = todayKey() }: WeeklyActivityChartProps) {
  const summary = getWeeklyActivity(dailyActivity, today);
  const maxTotal = Math.max(1, ...summary.days.map((day) => day.total));

  return (
    <Card className="p-5" aria-labelledby="weekly-activity-title">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="weekly-activity-title" className="text-base font-bold text-brand">최근 7일 학습 추이</h2>
          <p className="mt-1 text-sm text-muted">총 {summary.total}회 · {summary.activeDays}일 기록했어요.</p>
        </div>
        <Badge tone="accent">{summary.activeDays}/7일</Badge>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-button bg-background p-2">
          <p className="text-xs text-muted">복습</p>
          <p className="mt-1 text-sm font-bold text-ink">{summary.reviews}회</p>
        </div>
        <div className="rounded-button bg-background p-2">
          <p className="text-xs text-muted">가나 쓰기</p>
          <p className="mt-1 text-sm font-bold text-ink">{summary.kanaPractice}회</p>
        </div>
        <div className="rounded-button bg-background p-2">
          <p className="text-xs text-muted">숙지 표시</p>
          <p className="mt-1 text-sm font-bold text-ink">{summary.memorized}회</p>
        </div>
      </div>

      <div className="mt-5 flex items-end gap-1.5" aria-label="날짜별 학습 횟수">
        {summary.days.map((day) => {
          const isToday = day.date === today;
          const height = day.total === 0 ? 4 : Math.max(12, Math.round((day.total / maxTotal) * 100));
          return (
            <div
              key={day.date}
              className="flex min-w-0 flex-1 flex-col items-center gap-1"
              role="img"
              aria-label={`${day.date} 학습 ${day.total}회: 복습 ${day.reviews}회, 가나 쓰기 ${day.kanaPractice}회, 숙지 ${day.memorized}회`}
            >
              <span className="h-4 text-xs font-semibold text-muted" aria-hidden>{day.total || ''}</span>
              <div className="flex h-16 w-full items-end justify-center" aria-hidden>
                <div
                  className={`w-full max-w-8 rounded-button ${day.total > 0 ? 'bg-accent' : 'bg-border'}`}
                  style={{ height: day.total === 0 ? '4px' : `${height}%` }}
                />
              </div>
              <span className={`text-xs ${isToday ? 'font-bold text-accent' : 'text-muted'}`} aria-hidden>
                {isToday ? '오늘' : weekdayLabel(day.date)}
              </span>
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-xs leading-5 text-muted">
        복습·가나 쓰기·숙지 표시를 합한 기록이에요. 같은 날 숙지 표시를 취소하면 횟수도 함께 줄어듭니다.
      </p>
    </Card>
  );
}
