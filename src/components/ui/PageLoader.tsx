// 지연 로딩 화면에서 표시하는 공통 로딩 안내
import { Card } from '@/components/ui/Card';

export function PageLoader() {
  return (
    <Card role="status" className="flex min-h-64 items-center justify-center gap-3 p-6 text-sm font-semibold text-muted">
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-accent/30 border-t-accent" aria-hidden />
      <span>화면을 불러오고 있어요…</span>
    </Card>
  );
}
