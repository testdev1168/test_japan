// 홈 화면 — 오늘의 목표, SRS 추천 학습, 퀵 메뉴, 추천 단어와 학습 현황을 렌더링한다
import { Grid3x3, StickyNote } from 'lucide-react';
import type { CurriculumLesson, CurriculumUnit, DailyActivity, DailyPlan, UserProgress } from '@/types';
import { ALL_WORDS } from '@/data';
import { PART_OF_SPEECH_LABELS } from '@/data/word-meta';
import { getDueWords } from '@/utils/srs';
import { shouldShowBeginnerKanaCard } from '@/utils/beginner';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { KoreanReadingToggle } from '@/components/ui/KoreanReadingToggle';
import { ConjugationHint } from '@/components/words/ConjugationHint';
import { BeginnerKanaCard } from './BeginnerKanaCard';
import { RoadmapList } from './RoadmapList';
import { StatsCards } from './StatsCards';
import { TodayPlan } from './TodayPlan';
import { TodayStudy } from './TodayStudy';
import { WeeklyActivityChart } from './WeeklyActivityChart';

interface DashboardViewProps {
  progress: UserProgress;
  todayActivity: DailyActivity;
  curriculum: CurriculumUnit[];
  dailyPlan: DailyPlan;
  onSelectLesson: (lesson: CurriculumLesson) => void;
  onStartDaily: () => void;
  onStartKana: () => void;
  onStartMistakes: () => void;
  onShowKoreanReadingChange: (show: boolean) => void;
}

export function DashboardView({
  progress,
  todayActivity,
  curriculum,
  dailyPlan,
  onSelectLesson,
  onStartDaily,
  onStartKana,
  onStartMistakes,
  onShowKoreanReadingChange,
}: DashboardViewProps) {
  const dueCount = getDueWords(ALL_WORDS, progress.wordProgress).length;
  const mistakeCount = ALL_WORDS.filter((word) => (progress.wordProgress[word.id]?.incorrectCount ?? 0) > 0).length;
  const showBeginnerCard = shouldShowBeginnerKanaCard(progress);
  const recommended = dailyPlan.words[0] ?? dailyPlan.reviewWords[0] ?? ALL_WORDS[0];
  const example = recommended.examples[0];
  const showKoreanReading = progress.settings.showKoreanReading;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <p className="text-sm text-muted">오늘도 복습할 시간이에요!</p>

      {showBeginnerCard && <BeginnerKanaCard onStart={onStartKana} />}

      <TodayPlan plan={dailyPlan} completedCount={todayActivity.reviews} onStart={onStartDaily} />

      <div className="grid grid-cols-2 gap-3">
        <Card className="p-0">
          <button
            type="button"
            onClick={onStartKana}
            className="flex min-h-24 w-full flex-col justify-between gap-2 p-4 text-left transition active:scale-[0.99]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-button bg-brand-soft text-brand">
              <Grid3x3 size={18} strokeWidth={1.7} aria-hidden />
            </span>
            <span>
              <span className="block text-sm font-bold text-ink">가나표 · 기초 규칙</span>
              <span className="mt-0.5 block text-xs text-muted">가나 쓰기와 발음 규칙</span>
            </span>
          </button>
        </Card>
        <Card className="p-0">
          <button
            type="button"
            onClick={onStartMistakes}
            className="flex min-h-24 w-full flex-col justify-between gap-2 p-4 text-left transition active:scale-[0.99]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-button bg-coral-soft text-coral">
              <StickyNote size={18} strokeWidth={1.7} aria-hidden />
            </span>
            <span>
              <span className="block text-sm font-bold text-ink">오답 노트 · {mistakeCount}개 대기</span>
              <span className="mt-0.5 block text-xs text-muted">틀린 단어만 다시 풀기</span>
            </span>
          </button>
        </Card>
      </div>

      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-ink">오늘의 추천 단어</h2>
          <KoreanReadingToggle checked={showKoreanReading} onChange={onShowKoreanReadingChange} />
        </div>
        <div className="mt-3">
          <p className="font-jp text-3xl font-extrabold tracking-tight text-brand">
            {recommended.japanese}
            {recommended.japanese !== recommended.kanaReading && (
              <span className="ml-2 text-lg font-semibold text-muted">({recommended.kanaReading})</span>
            )}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <p className="font-semibold text-ink">{recommended.meaning}</p>
            <Badge tone="muted">{PART_OF_SPEECH_LABELS[recommended.partOfSpeech]}</Badge>
          </div>
          <p className="mt-2 text-sm text-muted">
            {showKoreanReading && <>{recommended.reading} · </>}
            <span className="italic">{recommended.romaji}</span>
          </p>
          {example ? (
            <div className="mt-3 border-t border-border pt-3">
              <p className="font-jp text-sm font-semibold leading-6 text-ink">{example.japanese}</p>
              <p className="mt-1 text-xs leading-5 text-muted">{example.korean}</p>
              <ConjugationHint hint={example.conjugationHint} />
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted">아직 예문이 준비 중인 단어예요.</p>
          )}
        </div>
      </Card>

      <RoadmapList curriculum={curriculum} progress={progress} onSelectLesson={onSelectLesson} />

      <WeeklyActivityChart dailyActivity={progress.dailyActivity} />

      <details className="rounded-card border border-border bg-surface px-4 py-3 shadow-card">
        <summary className="cursor-pointer text-sm font-bold text-brand">오늘의 학습 기록 (복습 {dueCount}개 대기)</summary>
        <div className="mt-3"><TodayStudy activity={todayActivity} showTitle={false} /></div>
      </details>

      <StatsCards progress={progress} />
    </div>
  );
}
