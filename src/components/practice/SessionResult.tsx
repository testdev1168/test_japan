// 문제 풀이 세션의 정답률과 완료 행동을 렌더링하는 컴포넌트
import type { PracticeResult } from '@/types';
import { Button } from '@/components/ui/Button';
import { Sprout, ThumbsUp, Trophy } from 'lucide-react';
import { Card } from '@/components/ui/Card';

interface SessionResultProps {
  results: PracticeResult[];
  onExit: () => void;
  onRestart: () => void;
}

export function SessionResult({ results, onExit, onRestart }: SessionResultProps) {
  const correctCount = results.filter((result) => result.correct).length;
  const accuracy = results.length > 0 ? Math.round((correctCount / results.length) * 100) : 0;

  return (
    <Card className="mx-auto max-w-xl p-6 text-center sm:p-8">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-badge bg-brand-soft text-brand" aria-hidden>
        {accuracy >= 80 ? <Trophy size={26} strokeWidth={1.7} /> : accuracy >= 50 ? <ThumbsUp size={26} strokeWidth={1.7} /> : <Sprout size={26} strokeWidth={1.7} />}
      </span>
      <h2 className="mt-4 text-2xl font-bold text-brand">학습 완료!</h2>
      <p className="mt-2 text-sm text-muted">답안마다 다음 복습일이 새로 계산됐어요.</p>
      <div className="mt-6 grid grid-cols-3 gap-3">
        <div className="rounded-button bg-accent/10 p-4">
          <p className="text-2xl font-bold text-accent">{accuracy}%</p>
          <p className="text-xs text-muted">정답률</p>
        </div>
        <div className="rounded-button bg-success/10 p-4">
          <p className="text-2xl font-bold text-success">{correctCount}</p>
          <p className="text-xs text-muted">정답</p>
        </div>
        <div className="rounded-button bg-danger/10 p-4">
          <p className="text-2xl font-bold text-danger">{results.length - correctCount}</p>
          <p className="text-xs text-muted">다시 보기</p>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button type="button" variant="outline" onClick={onExit}>학습 홈으로</Button>
        <Button type="button" onClick={onRestart}>같은 모드 다시 하기</Button>
      </div>
    </Card>
  );
}
