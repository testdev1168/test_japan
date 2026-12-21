// 완전 입문자를 첫 가나 학습으로 안내하는 대시보드 카드
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

interface BeginnerKanaCardProps {
  onStart: () => void;
}

export function BeginnerKanaCard({ onStart }: BeginnerKanaCardProps) {
  return (
    <Card className="border-accent/30 bg-accent/5 p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <Badge tone="accent">처음 시작해요</Badge>
          <h2 className="mt-3 text-lg font-extrabold text-brand">먼저 히라가나·가타카나 익히기</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            단어보다 글자부터 익히면 읽기와 발음이 쉬워져요. 기본 46자와 쓰기부터 차근차근 시작해 보세요.
          </p>
        </div>
        <Button type="button" onClick={onStart} className="min-h-11 w-full shrink-0 sm:w-auto">가나 학습 시작</Button>
      </div>
    </Card>
  );
}
