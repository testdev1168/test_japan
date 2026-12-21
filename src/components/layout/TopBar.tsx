import { MENU_ITEMS, type View } from './menu';

interface TopBarProps {
  current: View;
  onOpenSettings: () => void;
}

export function TopBar({ current, onOpenSettings }: TopBarProps) {
  const title = MENU_ITEMS.find((item) => item.view === current)?.label ?? '대시보드';
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-surface/90 px-4 py-3 backdrop-blur lg:hidden">
      <p className="text-base font-bold text-brand">{title}</p>
      <button
        type="button"
        onClick={onOpenSettings}
        className="flex h-9 w-9 items-center justify-center rounded-button text-lg transition hover:bg-black/5"
        aria-label="학습 설정 열기"
      >
        ⚙️
      </button>
    </header>
  );
}
