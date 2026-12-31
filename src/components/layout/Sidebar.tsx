// 데스크톱 사이드바 — 하단 탭과 같은 4개 항목을 선형 아이콘으로 표시
import { BookMarked, BookOpen, ClipboardCheck, House, Settings } from 'lucide-react';
import { MENU_ITEMS, type NavIconKey, type View } from './menu';

interface SidebarProps {
  current: View;
  onNavigate: (view: View) => void;
  onOpenSettings: () => void;
}

const ICONS: Record<NavIconKey, typeof House> = {
  home: House,
  learn: BookOpen,
  practice: ClipboardCheck,
  words: BookMarked,
};

export function Sidebar({ current, onNavigate, onOpenSettings }: SidebarProps) {
  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-border bg-surface lg:flex">
      <div className="border-b border-border px-6 py-5">
        <p className="text-lg font-extrabold text-brand">日本語 学習</p>
        <p className="mt-1 text-xs text-muted">N5 단어·문법·연습</p>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {MENU_ITEMS.map((item) => {
          const Icon = ICONS[item.icon];
          const active = current === item.view;
          return (
            <button
              key={item.view}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => onNavigate(item.view)}
              className={`flex min-h-11 w-full items-center gap-3 rounded-button px-4 py-2.5 text-left text-sm font-semibold transition ${
                active ? 'bg-coral-soft text-coral' : 'text-muted hover:bg-brand/5 hover:text-ink'
              }`}
            >
              <Icon size={20} strokeWidth={active ? 1.6 : 1.7} fill={active ? 'currentColor' : 'none'} aria-hidden />
              {item.label}
            </button>
          );
        })}
      </nav>
      <div className="border-t border-border p-3">
        <button
          type="button"
          onClick={onOpenSettings}
          className="flex min-h-11 w-full items-center gap-3 rounded-button px-4 py-2.5 text-left text-sm font-semibold text-muted transition hover:bg-brand/5 hover:text-ink"
        >
          <Settings size={20} strokeWidth={1.7} aria-hidden />
          설정
        </button>
      </div>
    </aside>
  );
}
