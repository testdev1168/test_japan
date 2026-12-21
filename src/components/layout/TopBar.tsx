import { MENU_ITEMS, type View } from './menu';
import { Badge } from '@/components/ui/Badge';

interface TopBarProps {
  current: View;
  onOpenSettings: () => void;
}

export function TopBar({ current, onOpenSettings }: TopBarProps) {
  const title = MENU_ITEMS.find((item) => item.view === current)?.label ?? '대시보드';
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-background/90 px-4 py-3 backdrop-blur lg:hidden" data-view={current}>
      <div className="flex items-center gap-2">
        <span aria-hidden>🇯🇵</span>
        <p className="text-base font-extrabold text-brand">JLPT N5 단어장</p>
        <Badge tone="accent">N5</Badge>
        <span className="sr-only">{title}</span>
      </div>
      <button
        type="button"
        onClick={onOpenSettings}
        className="flex h-9 w-9 items-center justify-center rounded-button text-lg transition hover:bg-brand/5"
        aria-label="학습 설정 열기"
      >
        ⚙️
      </button>
    </header>
  );
}
