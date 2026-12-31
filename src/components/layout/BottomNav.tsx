// 모바일 하단 고정 탭 바 — 4개 탭, 단일 선형 아이콘, 활성 탭 강조
import { BookMarked, BookOpen, ClipboardCheck, House } from 'lucide-react';
import { MENU_ITEMS, type NavIconKey, type View } from './menu';

interface BottomNavProps {
  current: View;
  onNavigate: (view: View) => void;
}

const ICONS: Record<NavIconKey, typeof House> = {
  home: House,
  learn: BookOpen,
  practice: ClipboardCheck,
  words: BookMarked,
};

/** 모바일 하단 고정 탭 바 (lg 미만에서만 표시) */
export function BottomNav({ current, onNavigate }: BottomNavProps) {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-surface lg:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="grid" style={{ gridTemplateColumns: `repeat(${MENU_ITEMS.length}, minmax(0, 1fr))` }}>
        {MENU_ITEMS.map((item) => {
          const Icon = ICONS[item.icon];
          const active = current === item.view;
          return (
            <button
              key={item.view}
              type="button"
              onClick={() => onNavigate(item.view)}
              aria-current={active ? 'page' : undefined}
              className="flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-bold leading-tight"
            >
              <span
                className={`flex h-8 w-12 items-center justify-center rounded-badge transition ${
                  active ? 'bg-coral-soft text-coral' : 'text-muted'
                }`}
              >
                <Icon size={20} strokeWidth={active ? 1.6 : 1.7} fill={active ? 'currentColor' : 'none'} aria-hidden />
              </span>
              <span className={`text-center leading-tight ${active ? 'text-coral' : 'text-muted'}`}>
                {item.shortLabel ?? item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
