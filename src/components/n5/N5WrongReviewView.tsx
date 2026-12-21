// 문법과 최신 모의시험 오답을 한 세션으로 연결하는 통합 복습 화면
import type { N5ReviewQuestion } from '@/types/n5';
import { useN5WrongReview } from '@/hooks/useN5WrongReview';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { N5ReviewRunner } from './N5ReviewRunner';

interface N5WrongReviewViewProps {
  questions: N5ReviewQuestion[];
  onRecordGrammarAnswer: (questionId: string, correct: boolean) => boolean;
}

export function N5WrongReviewView({ questions, onRecordGrammarAnswer }: N5WrongReviewViewProps) {
  const review = useN5WrongReview({ questions, onRecordGrammarAnswer });
  const grammarCount = questions.filter((item) => item.source === 'grammar').length;
  const mockCount = questions.length - grammarCount;

  if (review.phase === 'running' && review.current) {
    return (
      <>
        {review.saveFailed && (
          <p role="alert" className="rounded-button bg-danger/10 p-3 text-sm leading-6 text-danger">
            일부 문법 오답 상태는 저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.
          </p>
        )}
        <N5ReviewRunner
          item={review.current}
          index={review.index}
          total={review.total}
          selected={review.selected}
          onSelect={review.selectAnswer}
          onNext={review.next}
        />
      </>
    );
  }

  if (review.phase === 'result') {
    return (
      <Card className="p-6 text-center" role="status">
        <Badge tone="accent">복습 결과</Badge>
        <h2 className="mt-3 text-xl font-bold text-brand">총 {review.total}문제 중 {review.correctCount}문제 정답</h2>
        <p className="mt-3 text-sm leading-6 text-muted">
          {review.saveFailed
            ? '일부 문법 오답 저장에 실패했어요. 저장에 성공한 정답만 오답 목록에서 제외됐습니다. 모의시험 기록은 바꾸지 않았습니다.'
            : '문법 문제는 정답이면 오답 목록에서 제외했어요. 모의시험의 과거 점수와 오답 기록은 바꾸지 않으므로 언제든 다시 풀 수 있어요.'}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Button type="button" onClick={review.start} disabled={questions.length === 0}>오답 다시 풀기</Button>
          <Button type="button" variant="outline" onClick={review.exit}>처음으로</Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <Badge tone="accent">문법 + 최신 모의시험</Badge>
      <h2 className="mt-3 text-xl font-bold text-brand">통합 오답 복습</h2>
      <p className="mt-2 text-sm leading-6 text-muted">
        문법 오답과 가장 최근 모의시험의 오답을 순서대로 다시 풀고 바로 해설을 확인해요.
      </p>
      {questions.length === 0 ? (
        <p className="mt-5 rounded-card bg-background p-5 text-center text-sm text-muted">아직 복습할 오답이 없어요. 학습과 모의시험을 완료하면 여기에 모여요.</p>
      ) : (
        <>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-card bg-background p-4 text-center">
              <p className="text-xs text-muted">문법 오답</p>
              <p className="mt-1 text-2xl font-bold text-brand">{grammarCount}문제</p>
            </div>
            <div className="rounded-card bg-background p-4 text-center">
              <p className="text-xs text-muted">최신 모의시험 오답</p>
              <p className="mt-1 text-2xl font-bold text-brand">{mockCount}문제</p>
            </div>
          </div>
          <p className="mt-3 text-xs leading-5 text-muted">이전 모의시험의 오답은 최신 결과로 대체되므로 합치지 않아요. 삭제된 문제 ID는 자동으로 걸러냅니다.</p>
          <Button type="button" className="mt-5 min-h-11 w-full" onClick={review.start}>오답 {questions.length}문제 풀기</Button>
        </>
      )}
    </Card>
  );
}
