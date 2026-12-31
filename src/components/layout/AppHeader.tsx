// 모든 화면에 공통으로 쓰는 상단 바 — 레벨 배지, 연속 학습일, 설정 버튼
import { ChevronDown, Flame, Settings } from 'lucide-react';
import type { LearningLevel } from '@/types';

interface AppHeaderProps {
  level: LearningLevel;
  streak: number;
  onOpenSettings: () => void;
}

const LEVEL_LABEL: Record<LearningLevel, string> = {
  beginner: '입문',
  elementary: '기초',
  n5: 'N5',
};

export function AppHeader({ level, streak, onOpenSettings }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/95 px-4 py-3 backdrop-blur">
      <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-button border border-border bg-surface shadow-card" aria-hidden>
            <span className="h-4 w-4 rounded-full bg-[#c8382f]" />
          </span>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={`학습 레벨 ${LEVEL_LABEL[level]}, 레벨 변경은 설정에서`}
            className="flex min-h-11 items-center gap-1 rounded-button border border-border bg-surface px-3 text-sm font-bold text-ink shadow-card"
          >
            {LEVEL_LABEL[level]}
            <ChevronDown size={16} strokeWidth={2} aria-hidden />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex min-h-9 items-center gap-1 rounded-badge bg-coral-soft px-3 text-xs font-bold text-coral-ink">
            <Flame size={14} strokeWidth={2} aria-hidden />
            {streak}일 연속
          </span>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="학습 설정 열기"
            className="flex h-11 w-11 items-center justify-center rounded-button text-muted transition hover:bg-brand/5 hover:text-ink"
          >
            <Settings size={20} strokeWidth={1.8} aria-hidden />
          </button>
        </div>
      </div>
    </header>
  );
}
