// 연습 탭 — SRS·퀴즈, 드릴, 회화, 모의시험을 세그먼트 탭으로 묶는 화면
import { useMemo, useState } from 'react';
import {
  BookOpenCheck,
  ChevronRight,
  ClipboardList,
  ListChecks,
  NotebookPen,
  Repeat,
  SquarePen,
  StickyNote,
} from 'lucide-react';
import type { CurriculumLesson, DailyPlan, PracticeMode, UserProgress } from '@/types';
import type { N5Progress, N5ProgressActions } from '@/types/n5';
import { getN5ReviewQuestions } from '@/utils/n5-review';
import { PRACTICE_TABS, type PracticeTab } from '@/components/layout/menu';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SegmentTabs } from '@/components/ui/SegmentTabs';
import { DrillView } from '@/components/drills/DrillView';
import { ConversationView } from '@/components/conversations/ConversationView';
import { MockExamView } from '@/components/n5/MockExamView';
import { N5WrongReviewView } from '@/components/n5/N5WrongReviewView';

interface PracticeHubViewProps {
  activeTab: PracticeTab;
  onTabChange: (tab: PracticeTab) => void;
  progress: UserProgress;
  n5Progress: N5Progress;
  n5Actions: N5ProgressActions;
  dailyPlan: DailyPlan;
  activeLesson: CurriculumLesson | null;
  mistakeCount: number;
  onStartDaily: () => void;
  onStartMode: (mode: PracticeMode) => void;
}

const PRIMARY_MODES: Array<{ mode: PracticeMode; title: string; description: string; icon: typeof NotebookPen; tone: string }> = [
  { mode: 'study', title: '단어 카드 · 쓰기', description: '단어 카드와 가나 쓰기, SRS 평가로 학습해요.', icon: NotebookPen, tone: 'bg-brand-soft text-brand' },
  { mode: 'multiple-choice', title: '단어 퀴즈', description: '뜻·읽기 4지선다로 빠르게 점검해요.', icon: ListChecks, tone: 'bg-[#e4efe7] text-success' },
];

const MORE_MODES: Array<{ mode: PracticeMode; title: string }> = [
  { mode: 'reverse', title: '뜻 → 일본어' },
  { mode: 'listening', title: '듣기' },
  { mode: 'typing', title: '읽기 입력' },
  { mode: 'cloze', title: '예문 빈칸' },
  { mode: 'mistakes', title: '오답노트' },
  { mode: 'weekly', title: '주간 테스트' },
];

export function PracticeHubView({
  activeTab,
  onTabChange,
  n5Progress,
  n5Actions,
  dailyPlan,
  activeLesson,
  mistakeCount,
  onStartDaily,
  onStartMode,
}: PracticeHubViewProps) {
  const [reviewOpen, setReviewOpen] = useState(false);
  const reviewQuestions = useMemo(() => getN5ReviewQuestions(n5Progress), [n5Progress]);
  const lesson = activeLesson ?? dailyPlan.lesson;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <SegmentTabs items={PRACTICE_TABS} active={activeTab} onChange={onTabChange} ariaLabel="연습 영역" />

      {activeTab === 'srs' && (
        <div className="space-y-6">
          <Card className="border-coral/30 p-5">
            <Badge tone="coral">SRS 복습</Badge>
            <h2 className="mt-2 text-xl font-extrabold text-brand">오늘의 추천 학습</h2>
            <p className="mt-1 text-sm text-muted">
              {lesson?.title ?? '자유 복습'} · 새 단어 {dailyPlan.newWords.length}개 · 복습 {dailyPlan.reviewWords.length}개
            </p>
            <Button
              type="button"
              className="mt-4 min-h-11 w-full bg-coral-ink text-white hover:opacity-90"
              onClick={onStartDaily}
              disabled={dailyPlan.words.length === 0}
            >
              학습 시작하기 →
            </Button>
          </Card>

          <section>
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-extrabold text-brand">연습 모드</h3>
              <span className="flex min-h-9 items-center gap-1 rounded-badge border border-border bg-surface px-3 text-xs font-bold text-muted">
                <StickyNote size={14} strokeWidth={1.8} aria-hidden />
                오답 노트 {mistakeCount}
              </span>
            </div>

            <div className="mt-3 space-y-2">
              {PRIMARY_MODES.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.mode}
                    type="button"
                    onClick={() => onStartMode(item.mode)}
                    className="flex min-h-16 w-full items-center gap-3 rounded-card border border-border bg-surface p-4 text-left shadow-card transition hover:border-brand/30 active:scale-[0.99]"
                  >
                    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-button ${item.tone}`}>
                      <Icon size={20} strokeWidth={1.7} aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold text-ink">{item.title}</span>
                      <span className="mt-0.5 block text-xs leading-5 text-muted">{item.description}</span>
                    </span>
                    <ChevronRight size={18} strokeWidth={1.8} className="shrink-0 text-muted" aria-hidden />
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setReviewOpen((value) => !value)}
                className="flex min-h-16 w-full items-center gap-3 rounded-card border border-border bg-surface p-4 text-left shadow-card transition hover:border-brand/30 active:scale-[0.99]"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-button bg-coral-soft text-coral">
                  <BookOpenCheck size={20} strokeWidth={1.7} aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold text-ink">통합 오답 복습</span>
                  <span className="mt-0.5 block text-xs leading-5 text-muted">
                    틀린 단어와 문법 문제를 한곳에서 다시 풀어요. ({reviewQuestions.length}문항)
                  </span>
                </span>
                <ChevronRight size={18} strokeWidth={1.8} className="shrink-0 text-muted" aria-hidden />
              </button>

              {reviewOpen && (
                <Card className="p-4">
                  <N5WrongReviewView questions={reviewQuestions} onRecordGrammarAnswer={n5Actions.recordGrammarAnswer} />
                </Card>
              )}
            </div>

            <h4 className="mt-5 flex items-center gap-2 text-sm font-bold text-muted">
              <ClipboardList size={16} strokeWidth={1.8} aria-hidden />
              그 밖의 연습
            </h4>
            <div className="mt-2 flex flex-wrap gap-2">
              {MORE_MODES.map((item) => (
                <Button key={item.mode} type="button" size="sm" variant="outline" className="min-h-11" onClick={() => onStartMode(item.mode)}>
                  <Repeat size={14} strokeWidth={1.8} aria-hidden className="mr-1" />
                  {item.title}
                </Button>
              ))}
            </div>
          </section>
        </div>
      )}

      {activeTab === 'drills' && <DrillView />}
      {activeTab === 'conversation' && <ConversationView />}
      {activeTab === 'mock' && (
        <div className="space-y-4">
          <header className="flex items-center gap-2">
            <SquarePen size={18} strokeWidth={1.8} className="text-brand" aria-hidden />
            <h2 className="text-xl font-extrabold text-brand">모의시험</h2>
          </header>
          <MockExamView progress={n5Progress} onSaveResult={n5Actions.saveMockExamResult} />
        </div>
      )}
    </div>
  );
}
