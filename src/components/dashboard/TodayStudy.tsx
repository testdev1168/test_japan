// 당일 학습 활동 지표를 카드 목록으로 렌더링하는 컴포넌트
import { BookOpen, Pencil, Repeat, Sprout, Target } from 'lucide-react';
import type { DailyActivity } from '@/types';
import { Card } from '@/components/ui/Card';

interface TodayStudyProps {
  activity: DailyActivity;
  showTitle?: boolean;
}

export function TodayStudy({ activity, showTitle = true }: TodayStudyProps) {
  const kanaAverage = activity.kanaScoreCount > 0
    ? Math.round(activity.kanaScoreTotal / activity.kanaScoreCount)
    : null;
  const items = [
    { Icon: Repeat, label: '오늘 복습한 단어', value: `${activity.reviews}개` },
    { Icon: Sprout, label: '오늘 만난 새 단어', value: `${activity.newWords}개` },
    { Icon: BookOpen, label: '오늘 암기한 단어', value: `${activity.memorized}개` },
    { Icon: Target, label: '오늘 푼 퀴즈', value: `${activity.quizCount}문제 (${activity.quizCorrect}개 정답)` },
    { Icon: Pencil, label: '오늘 가나 연습', value: `${activity.kanaPractice}회${kanaAverage !== null ? ` · 평균 ${kanaAverage}점` : ''}` },
  ];

  return (
    <section>
      {showTitle && <h2 className="mb-3 text-lg font-bold">오늘의 학습 기록</h2>}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <Card key={item.label} className="p-4 shadow-none">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-button bg-brand-soft text-brand">
                <item.Icon size={18} strokeWidth={1.7} aria-hidden />
              </span>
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
