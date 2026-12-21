// 대시보드의 오늘 학습, 추천 단어와 학습 로드맵을 렌더링하는 컴포넌트
import type { CurriculumLesson, CurriculumUnit, DailyActivity, DailyPlan, UserProgress } from '@/types';
import { getDueWords } from '@/utils/srs';
import { ALL_WORDS } from '@/data';
import { PART_OF_SPEECH_LABELS } from '@/data/word-meta';
import { TodayStudy } from './TodayStudy';
import { RoadmapList } from './RoadmapList';
import { StatsCards } from './StatsCards';
import { TodayPlan } from './TodayPlan';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { KoreanReadingToggle } from '@/components/ui/KoreanReadingToggle';
import { ConjugationHint } from '@/components/words/ConjugationHint';
import { shouldShowBeginnerKanaCard } from '@/utils/beginner';
import { BeginnerKanaCard } from './BeginnerKanaCard';
import { WeeklyActivityChart } from './WeeklyActivityChart';

interface DashboardViewProps {
  progress: UserProgress;
  todayActivity: DailyActivity;
  curriculum: CurriculumUnit[];
  dailyPlan: DailyPlan;
  onSelectLesson: (lesson: CurriculumLesson) => void;
  onStartDaily: () => void;
  onStartKana: () => void;
  onOpenSettings: () => void;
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
  onOpenSettings,
  onShowKoreanReadingChange,
}: DashboardViewProps) {
  const dueCount = getDueWords(ALL_WORDS, progress.wordProgress).length;
  const showBeginnerCard = shouldShowBeginnerKanaCard(progress);
  const recommended = dailyPlan.words[0] ?? dailyPlan.reviewWords[0] ?? ALL_WORDS[0];
  const example = recommended.examples[0];
  const showKoreanReading = progress.settings.showKoreanReading;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-2xl" aria-hidden>🇯🇵</span>
            <h1 className="text-2xl font-extrabold tracking-tight text-brand">JLPT N5 단어장</h1>
            <Badge tone="accent">N5</Badge>
          </div>
          <p className="mt-2 text-sm text-muted">오늘도 복습할 시간이에요! <span aria-hidden>👋</span></p>
        </div>
        <Badge tone="coral" className="shrink-0 px-3 py-1.5 text-sm">{progress.streak}일 연속 🔥</Badge>
      </header>

      {showBeginnerCard && <BeginnerKanaCard onStart={onStartKana} />}

      <TodayPlan
        plan={dailyPlan}
        completedCount={todayActivity.reviews}
        dueCount={dueCount}
        onStart={onStartDaily}
        onOpenSettings={onOpenSettings}
      />

      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-sm font-bold text-ink"><span aria-hidden>✏️</span> 오늘의 추천 단어</h2>
          <KoreanReadingToggle checked={showKoreanReading} onChange={onShowKoreanReadingChange} />
        </div>
        <div className="mt-4">
          <p className="font-jp text-3xl font-extrabold tracking-tight text-brand">
            {recommended.japanese} <span className="text-lg font-semibold text-muted">({recommended.kanaReading})</span>
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <p className="font-semibold text-ink">{recommended.meaning}</p>
            <Badge tone="muted">{PART_OF_SPEECH_LABELS[recommended.partOfSpeech]}</Badge>
          </div>
          <p className="mt-2 text-sm text-muted">
            {showKoreanReading && <>{recommended.reading} · </>}<span className="italic">{recommended.romaji}</span>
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

      <WeeklyActivityChart dailyActivity={progress.dailyActivity} />

      <RoadmapList curriculum={curriculum} progress={progress} onSelectLesson={onSelectLesson} />

      <details className="rounded-card border border-border bg-surface px-4 py-3 shadow-card">
        <summary className="cursor-pointer text-sm font-bold text-brand">오늘의 학습 기록</summary>
        <div className="mt-3"><TodayStudy activity={todayActivity} showTitle={false} /></div>
      </details>

      <StatsCards progress={progress} />
    </div>
  );
}
