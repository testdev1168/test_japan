import { MENU_ITEMS, type View } from './menu';

interface SidebarProps {
  current: View;
  onNavigate: (view: View) => void;
}

/** 데스크톱 좌측 고정 사이드바 (lg 이상에서만 표시) */
export function Sidebar({ current, onNavigate }: SidebarProps) {
  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-border bg-surface lg:flex">
      <div className="border-b border-border px-6 py-5">
        <p className="text-lg font-bold text-brand">JP Vocab</p>
        <p className="text-xs text-muted">일본어 N5 단어 학습</p>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {MENU_ITEMS.map((item) => (
          <button
            key={item.view}
            onClick={() => onNavigate(item.view)}
            className={`flex w-full items-center gap-3 rounded-button px-4 py-3 text-sm font-semibold transition ${
              current === item.view
                ? 'bg-accent/10 text-accent'
                : 'text-muted hover:bg-black/5 hover:text-ink'
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
