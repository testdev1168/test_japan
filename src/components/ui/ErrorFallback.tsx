// 오류 경계에서 표시하는 복구 안내 화면
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

interface ErrorFallbackProps {
  title?: string;
  description?: string;
  onHome: () => void;
  onReload: () => void;
}

export function ErrorFallback({
  title = '화면을 표시하지 못했어요',
  description = '일시적인 오류입니다. 홈으로 이동하거나 페이지를 새로고침해 주세요.',
  onHome,
  onReload,
}: ErrorFallbackProps) {
  return (
    <Card role="alert" className="mx-auto my-10 max-w-lg p-6 text-center">
      <Badge tone="danger">일시적인 오류</Badge>
      <h2 className="mt-3 text-xl font-extrabold text-brand">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Button type="button" onClick={onHome}>홈으로 이동</Button>
        <Button type="button" variant="outline" onClick={onReload}>새로고침</Button>
      </div>
    </Card>
  );
}
