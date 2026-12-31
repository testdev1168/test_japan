// 학습 모드 설명과 선택 메뉴를 렌더링하는 컴포넌트
import {
  ArrowLeftRight,
  ChartColumn,
  FileText,
  Headphones,
  ListChecks,
  NotebookPen,
  Repeat,
  Type,
} from 'lucide-react';
import type { PracticeMode } from '@/types';
import { Badge } from '@/components/ui/Badge';

export const PRACTICE_MODE_DETAILS: Array<{
  mode: PracticeMode;
  icon: typeof NotebookPen;
  title: string;
  description: string;
}> = [
  { mode: 'study', icon: NotebookPen, title: '단어 카드 · 쓰기', description: '단어 카드와 가나 쓰기, SRS 평가로 학습해요.' },
  { mode: 'multiple-choice', icon: ListChecks, title: '단어 퀴즈', description: '일본어 단어를 보고 뜻을 골라요.' },
  { mode: 'reverse', icon: ArrowLeftRight, title: '뜻 → 일본어', description: '한국어 뜻을 보고 일본어를 골라요.' },
  { mode: 'listening', icon: Headphones, title: '듣기', description: '발음을 듣고 뜻을 선택해요.' },
  { mode: 'typing', icon: Type, title: '읽기 입력', description: '가나 또는 로마자를 직접 입력해요.' },
  { mode: 'cloze', icon: FileText, title: '예문 빈칸', description: 'AI 초안 예문의 빈칸을 채워요.' },
  { mode: 'mistakes', icon: Repeat, title: '오답노트', description: '틀린 이력이 있는 단어만 복습해요.' },
  { mode: 'weekly', icon: ChartColumn, title: '주간 테스트', description: '여러 문제 유형을 섞어 20문제 풀어요.' },
];

interface PracticeModeMenuProps {
  mistakeCount: number;
  exampleCount: number;
  onStart: (mode: PracticeMode) => void;
}

export function getPracticeModeTitle(mode: PracticeMode): string {
  return PRACTICE_MODE_DETAILS.find((detail) => detail.mode === mode)?.title ?? '오늘의 학습';
}

export function PracticeModeMenu({ mistakeCount, exampleCount, onStart }: PracticeModeMenuProps) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-extrabold text-brand">연습 모드</h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {PRACTICE_MODE_DETAILS.map((detail) => {
          const Icon = detail.icon;
          return (
            <button
              key={detail.mode}
              type="button"
              onClick={() => onStart(detail.mode)}
              className="flex min-h-16 items-center gap-3 rounded-card border border-border bg-surface p-4 text-left shadow-card transition hover:border-brand/30 active:scale-[0.99]"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-button bg-brand-soft text-brand">
                <Icon size={20} strokeWidth={1.7} aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="font-bold text-ink">{detail.title}</span>
                  {detail.mode === 'mistakes' && <Badge tone={mistakeCount > 0 ? 'danger' : 'muted'}>{mistakeCount}단어</Badge>}
                  {detail.mode === 'cloze' && <Badge tone="success">예문 {exampleCount}단어</Badge>}
                </span>
                <span className="mt-0.5 block text-xs leading-5 text-muted">{detail.description}</span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
