// 학습 모드 설명과 선택 메뉴를 렌더링하는 컴포넌트
import type { PracticeMode } from '@/types';
import { Badge } from '@/components/ui/Badge';

export const PRACTICE_MODE_DETAILS: Array<{
  mode: PracticeMode;
  icon: string;
  title: string;
  description: string;
}> = [
  { mode: 'study', icon: '🃏', title: '단어 카드 · 쓰기', description: '단어 카드와 가나 쓰기, SRS 평가로 학습해요.' },
  { mode: 'multiple-choice', icon: '🔤', title: '단어 퀴즈', description: '일본어 단어를 보고 뜻을 골라요.' },
  { mode: 'reverse', icon: '↔️', title: '뜻 → 일본어', description: '한국어 뜻을 보고 일본어를 골라요.' },
  { mode: 'listening', icon: '🎧', title: '듣기', description: '발음을 듣고 뜻을 선택해요.' },
  { mode: 'typing', icon: '⌨️', title: '읽기 입력', description: '가나 또는 로마자를 직접 입력해요.' },
  { mode: 'cloze', icon: '📝', title: '예문 빈칸', description: 'AI 초안 예문의 빈칸을 채워요.' },
  { mode: 'mistakes', icon: '🔁', title: '오답노트', description: '틀린 이력이 있는 단어만 복습해요.' },
  { mode: 'weekly', icon: '📊', title: '주간 테스트', description: '여러 문제 유형을 섞어 20문제 풀어요.' },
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
      <h2 className="mb-3 text-lg font-bold">연습 모드</h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {PRACTICE_MODE_DETAILS.map((detail) => (
          <button
            key={detail.mode}
            type="button"
            onClick={() => onStart(detail.mode)}
            className="rounded-card border border-border bg-surface p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:border-accent hover:shadow-lift focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span className="flex items-center justify-between gap-2">
              <span className="text-2xl" aria-hidden>{detail.icon}</span>
              {detail.mode === 'mistakes' && <Badge tone={mistakeCount > 0 ? 'danger' : 'muted'}>{mistakeCount}단어</Badge>}
              {detail.mode === 'cloze' && <Badge tone="success">예문 {exampleCount}단어</Badge>}
            </span>
            <span className="mt-3 block font-bold text-ink">{detail.title}</span>
            <span className="mt-1 block text-sm leading-5 text-muted">{detail.description}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
