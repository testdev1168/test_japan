import { MENU_ITEMS, type View } from './menu';
import { Badge } from '@/components/ui/Badge';

interface SidebarProps {
  current: View;
  onNavigate: (view: View) => void;
  onOpenSettings: () => void;
}

export function Sidebar({ current, onNavigate, onOpenSettings }: SidebarProps) {
  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-border bg-surface lg:flex">
      <div className="border-b border-border px-6 py-5">
        <div className="flex items-center gap-2">
          <p className="text-lg font-extrabold text-brand">JLPT N5 단어장</p>
          <Badge tone="accent">N5</Badge>
        </div>
        <p className="mt-1 text-xs text-muted">일본어 N5 단어 학습</p>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {MENU_ITEMS.map((item) => (
          <button
            key={item.view}
            type="button"
            aria-current={current === item.view ? 'page' : undefined}
            onClick={() => onNavigate(item.view)}
            className={`flex w-full items-center gap-3 rounded-button px-4 py-3 text-left text-sm font-semibold transition ${
              current === item.view ? 'bg-accent/10 text-accent' : 'text-muted hover:bg-brand/5 hover:text-ink'
            }`}
          >
            <span className="text-lg" aria-hidden>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>
      <div className="border-t border-border p-3">
        <button
          type="button"
          onClick={onOpenSettings}
          className="w-full rounded-button px-4 py-3 text-left text-sm font-semibold text-muted transition hover:bg-brand/5 hover:text-ink"
        >
          ⚙️ 학습 설정
        </button>
      </div>
    </aside>
  );
}
