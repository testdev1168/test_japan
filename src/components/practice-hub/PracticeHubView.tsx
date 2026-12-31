// 연습 허브 — 드릴·회화·한자를 한 화면에서 탭으로 전환하는 컴포넌트
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { DrillView } from '@/components/drills/DrillView';
import { ConversationView } from '@/components/conversations/ConversationView';
import { KanjiView } from '@/components/kanji/KanjiView';

type PracticeTab = 'drills' | 'conversations' | 'kanji';

const TABS: Array<{ id: PracticeTab; label: string; description: string }> = [
  { id: 'drills', label: '드릴', description: '숫자·조수사·지시어·활용·가나·받아쓰기' },
  { id: 'conversations', label: '회화', description: '짧은 대화를 듣고 뜻과 내용을 확인' },
  { id: 'kanji', label: '한자', description: '기초 한자의 음·훈과 쓰기 연습' },
];

interface PracticeHubViewProps {
  onRecordKanaPractice: (score: number) => void;
}

export function PracticeHubView({ onRecordKanaPractice }: PracticeHubViewProps) {
  const [tab, setTab] = useState<PracticeTab>('drills');

  return (
    <div className="space-y-6">
      <div className="mx-auto max-w-4xl space-y-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="연습 영역">
          {TABS.map((item) => (
            <Button
              key={item.id}
              type="button"
              size="sm"
              variant={tab === item.id ? 'accent' : 'outline'}
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </Button>
          ))}
        </div>
        <p className="text-xs text-muted">{TABS.find((item) => item.id === tab)?.description}</p>
      </div>
      {tab === 'drills' && <DrillView />}
      {tab === 'conversations' && <ConversationView />}
      {tab === 'kanji' && <KanjiView onRecordPractice={onRecordKanaPractice} />}
    </div>
  );
}
