// 학습 탭 — 가나·문법·읽기·듣기·한자를 세그먼트 탭으로 묶는 화면
import type { N5Progress, N5ProgressActions } from '@/types/n5';
import { LEARN_TABS, type LearnTab } from '@/components/layout/menu';
import { SegmentTabs } from '@/components/ui/SegmentTabs';
import { KanaView } from '@/components/kana/KanaView';
import { GrammarView } from '@/components/n5/GrammarView';
import { ReadingView } from '@/components/n5/ReadingView';
import { KanjiView } from '@/components/kanji/KanjiView';

interface LearnHubViewProps {
  activeTab: LearnTab;
  onTabChange: (tab: LearnTab) => void;
  n5Progress: N5Progress;
  n5Actions: N5ProgressActions;
  showKoreanReading: boolean;
  onShowKoreanReadingChange: (show: boolean) => void;
  onRecordKanaPractice: (score: number) => void;
}

export function LearnHubView({
  activeTab,
  onTabChange,
  n5Progress,
  n5Actions,
  showKoreanReading,
  onShowKoreanReadingChange,
  onRecordKanaPractice,
}: LearnHubViewProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <SegmentTabs items={LEARN_TABS} active={activeTab} onChange={onTabChange} ariaLabel="학습 영역" />
      {activeTab === 'kana' && <KanaView onRecordPractice={onRecordKanaPractice} />}
      {activeTab === 'grammar' && (
        <GrammarView
          progress={n5Progress}
          actions={n5Actions}
          showKoreanReading={showKoreanReading}
          onShowKoreanReadingChange={onShowKoreanReadingChange}
        />
      )}
      {activeTab === 'reading' && <ReadingView progress={n5Progress} actions={n5Actions} />}
      {activeTab === 'kanji' && <KanjiView onRecordPractice={onRecordKanaPractice} />}
    </div>
  );
}
