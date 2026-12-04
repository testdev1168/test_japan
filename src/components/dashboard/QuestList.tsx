import type { DailyActivity } from '@/types';
import { Card } from '@/components/ui/Card';

interface TodayStudyProps {
  activity: DailyActivity;
}

/** 오늘의 학습 현황 — 오늘 암기/퀴즈/가나 연습 활동을 실시간 표시 */
export function TodayStudy({ activity }: TodayStudyProps) {
  const items = [
    { icon: '📖', label: '오늘 암기한 단어', value: `${activity.memorized}개` },
    { icon: '🎯', label: '오늘 푼 퀴즈', value: `${activity.quizCount}문제 (${activity.quizCorrect}개 정답)` },
    { icon: '✏️', label: '오늘 가나 연습', value: `${activity.kanaPractice}회` },
  ];

  return (
    <section>
      <h2 className="mb-3 text-lg font-bold">오늘의 학습</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {items.map((item) => (
          <Card key={item.label} className="p-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{item.icon}</span>
              <div>
                <p className="text-sm text-muted">{item.label}</p>
                <p className="text-lg font-bold text-ink">{item.value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
