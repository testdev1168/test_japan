// N5 문법·읽기·모의시험·통합 오답 복습을 연결하는 학습 허브 화면
import { useMemo, useState } from 'react';
import type { N5Progress, N5ProgressActions, N5Tab } from '@/types/n5';
import { getN5ReviewQuestions } from '@/utils/n5-review';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { GrammarView } from './GrammarView';
import { ReadingView } from './ReadingView';
import { MockExamView } from './MockExamView';
import { N5WrongReviewView } from './N5WrongReviewView';

interface N5HubViewProps {
  progress: N5Progress;
  actions: N5ProgressActions;
  showKoreanReading: boolean;
  onShowKoreanReadingChange: (show: boolean) => void;
  activeTab?: N5Tab;
  onTabChange?: (tab: N5Tab) => void;
}

const TABS: Array<{ id: N5Tab; label: string }> = [
  { id: 'grammar', label: '문법·문형' },
  { id: 'reading', label: '읽기·듣기' },
  { id: 'mock', label: '모의시험' },
  { id: 'review', label: '통합 오답' },
];

export function N5HubView({
  progress,
  actions,
  showKoreanReading,
  onShowKoreanReadingChange,
  activeTab,
  onTabChange,
}: N5HubViewProps) {
  const [localTab, setLocalTab] = useState<N5Tab>('grammar');
  const tab = activeTab ?? localTab;
  const reviewQuestions = useMemo(() => getN5ReviewQuestions(progress), [progress]);
  const selectTab = (nextTab: N5Tab) => {
    if (activeTab === undefined) setLocalTab(nextTab);
    onTabChange?.(nextTab);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand">N5 종합 학습</h1>
          <p className="mt-1 text-sm text-muted">문법과 지문을 학습하고 모의시험·통합 오답 복습으로 이해도를 확인해 보세요.</p>
        </div>
        <Badge tone="accent">AI 생성 초안 · 자동 검수</Badge>
      </header>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="N5 학습 영역">
        {TABS.map((item) => (
          <Button
            key={item.id}
            type="button"
            variant={tab === item.id ? 'accent' : 'outline'}
            onClick={() => selectTab(item.id)}
            role="tab"
            aria-selected={tab === item.id}
          >
            {item.label}
            {item.id === 'review' && <span className="ml-1 text-xs">({reviewQuestions.length})</span>}
          </Button>
        ))}
      </div>
      {tab === 'grammar' && (
        <GrammarView
          progress={progress}
          actions={actions}
          showKoreanReading={showKoreanReading}
          onShowKoreanReadingChange={onShowKoreanReadingChange}
        />
      )}
      {tab === 'reading' && <ReadingView progress={progress} actions={actions} />}
      {tab === 'mock' && <MockExamView progress={progress} onSaveResult={actions.saveMockExamResult} />}
      {tab === 'review' && (
        <N5WrongReviewView questions={reviewQuestions} onRecordGrammarAnswer={actions.recordGrammarAnswer} />
      )}
    </div>
  );
}
