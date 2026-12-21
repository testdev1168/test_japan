// 모의시험 점수·섹션 분석·오답 해설을 렌더링하는 컴포넌트
import type { MockExamResult, MockQuestion, N5Section } from '@/types/n5';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { N5QuestionCard } from './N5QuestionCard';

const SECTION_LABELS: Record<N5Section, string> = {
  vocabulary: '어휘', grammar: '문법', reading: '읽기', listening: '듣기',
};

interface MockExamResultViewProps {
  result: MockExamResult;
  questions: MockQuestion[];
  answers: Record<string, string>;
  onRetryWrong: () => void;
  onExit: () => void;
}

export function MockExamResultView({ result, questions, answers, onRetryWrong, onExit }: MockExamResultViewProps) {
  const wrongQuestions = questions.filter((question) => result.wrongQuestionIds.includes(question.id));

  return (
    <div className="space-y-5">
      <Card className="p-5 text-center sm:p-6">
        <p className="text-sm font-semibold text-muted">최종 점수</p>
        <p className="mt-2 text-4xl font-extrabold text-brand">{result.score}/{result.total}점</p>
        <p className="mt-2 text-sm text-muted">오답 {result.wrongQuestionIds.length}개 · 미응답도 오답으로 계산했습니다.</p>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(Object.entries(result.sectionScores) as Array<[N5Section, { correct: number; total: number }]>).map(([section, score]) => (
            <div key={section} className="rounded-button bg-background p-3">
              <p className="text-xs text-muted">{SECTION_LABELS[section]}</p>
              <p className="mt-1 font-bold text-brand">{score.correct}/{score.total}</p>
            </div>
          ))}
        </div>
      </Card>

      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-bold text-brand">오답 분석</h3>
          {wrongQuestions.length > 0 && <Badge tone="danger">{wrongQuestions.length}개 복습 필요</Badge>}
        </div>
        {wrongQuestions.length === 0 ? (
          <Card className="p-5 text-center text-sm text-muted">모든 문제를 맞혔습니다.</Card>
        ) : wrongQuestions.map((question) => (
          <Card key={question.id} className="mb-3 p-4">
            {question.passageJapanese && <p className="font-jp mb-3 whitespace-pre-wrap break-words rounded-card bg-background p-3 text-sm leading-7 text-muted">{question.passageJapanese}</p>}
            <p className="mb-2 text-xs font-semibold text-muted">내 답안: {answers[question.id] ?? '미응답'}</p>
            <N5QuestionCard question={question} selected={answers[question.id]} onSelect={() => {}} disabled showResult />
          </Card>
        ))}
      </section>
      <div className="flex flex-wrap gap-2">
        {wrongQuestions.length > 0 && <Button type="button" onClick={onRetryWrong}>오답 다시 풀기</Button>}
        <Button type="button" variant="outline" onClick={onExit}>시험 안내로 돌아가기</Button>
      </div>
    </div>
  );
}
