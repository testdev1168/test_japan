import { MENU_ITEMS, type View } from './menu';

interface BottomNavProps {
  current: View;
  onNavigate: (view: View) => void;
}

/** 모바일 하단 고정 탭 바 (lg 미만에서만 표시) */
export function BottomNav({ current, onNavigate }: BottomNavProps) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-surface lg:hidden">
      <div className="grid grid-cols-4">
        {MENU_ITEMS.map((item) => (
          <button
            key={item.view}
            onClick={() => onNavigate(item.view)}
            className={`flex flex-col items-center gap-0.5 px-1 py-2 text-[11px] font-semibold leading-tight ${
              current === item.view ? 'text-accent' : 'text-muted'
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
