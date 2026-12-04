import { MENU_ITEMS, type View } from './menu';

interface TopBarProps {
  current: View;
}

/** 모바일 상단 헤더 (lg 미만에서만 표시) */
export function TopBar({ current }: TopBarProps) {
  const title = MENU_ITEMS.find((m) => m.view === current)?.label ?? '대시보드';
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-surface/90 px-4 py-3 backdrop-blur lg:hidden">
      <p className="text-base font-bold text-brand">{title}</p>
    </header>
  );
}
