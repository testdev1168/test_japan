// 기초 발음 규칙을 모달로 요약하는 치트시트
import { useEffect } from 'react';
import { PRONUNCIATION_RULES } from '@/data/pronunciation-rules';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PronunciationRuleCard } from './PronunciationRuleCard';

interface PronunciationCheatSheetProps {
  open: boolean;
  onClose: () => void;
}

export function PronunciationCheatSheet({ open, onClose }: PronunciationCheatSheetProps) {
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-brand/20 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <Card
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-b-none bg-background p-5 sm:rounded-card sm:p-7"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pronunciation-cheat-sheet-title"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <Badge tone="accent">입문자 치트시트</Badge>
            <h2 id="pronunciation-cheat-sheet-title" className="mt-2 text-2xl font-extrabold text-brand">기초 발음 규칙 요약</h2>
            <p className="mt-2 text-sm leading-6 text-muted">다섯 가지 규칙만 먼저 익혀도 단어 읽기가 훨씬 수월해져요.</p>
          </div>
          <Button type="button" variant="ghost" size="sm" onClick={onClose} aria-label="기초 발음 규칙 닫기" autoFocus>×</Button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {PRONUNCIATION_RULES.map((rule) => <PronunciationRuleCard key={rule.id} rule={rule} />)}
        </div>
        <p className="mt-4 text-center text-xs leading-5 text-muted">소리 내어 두 번 읽고, 아래 확장 학습에서 같은 규칙을 찾아보세요.</p>
      </Card>
    </div>
  );
}
