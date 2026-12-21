// 모의시험 안내와 최근 응시 기록을 렌더링하는 컴포넌트
import type { MockExam, MockExamResult } from '@/types/n5';
import { formatRemainingSeconds } from '@/utils/mock-exam';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

interface MockExamIntroProps {
  exam: MockExam;
  results: MockExamResult[];
  onStart: () => void;
}

export function MockExamIntro({ exam, results, onStart }: MockExamIntroProps) {
  return (
    <div className="space-y-4">
      <Card className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-bold text-brand">{exam.title}</h2>
          <Badge tone="accent">AI 생성 초안</Badge>
        </div>
        <p className="mt-2 text-sm leading-6 text-muted">{exam.description}</p>
        <div className="mt-4 flex flex-wrap gap-2 text-sm font-semibold text-ink">
          <Badge tone="muted">{exam.questions.length}문항</Badge>
          <Badge tone="muted">{formatRemainingSeconds(exam.timeLimitSeconds)} 제한</Badge>
          <Badge tone="muted">4개 영역</Badge>
        </div>
        <Button type="button" className="mt-5" onClick={onStart}>시험 시작</Button>
      </Card>

      {results.length > 0 && (
        <section>
          <h3 className="mb-3 text-lg font-bold text-brand">최근 응시 기록</h3>
          <div className="space-y-2">
            {results.slice(0, 5).map((result) => (
              <Card key={result.id} className="flex flex-wrap items-center justify-between gap-2 p-4">
                <div>
                  <p className="text-sm font-bold text-ink">{result.completedAt.slice(0, 10)}</p>
                  <p className="text-xs text-muted">오답 {result.wrongQuestionIds.length}개</p>
                </div>
                <p className="text-lg font-extrabold text-brand">{result.score}/{result.total}점</p>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
