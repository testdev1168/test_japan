// 학습 홈과 활성화된 학습 세션을 연결하는 화면 컴포넌트
import { useState } from 'react';
import type {
  CurriculumLesson,
  DailyPlan,
  PracticeMode,
  PracticeResult,
  ReviewRating,
  UserProgress,
  Word,
} from '@/types';
import { ALL_WORDS } from '@/data';
import type { LearningSession } from '@/utils/practice-session';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PracticeSession } from '@/components/practice/PracticeSession';
import { WordStudySession } from '@/components/practice/WordStudySession';
import { PracticeModeMenu, getPracticeModeTitle } from './PracticeModeMenu';
import { QuizStudy } from './QuizStudy';

interface QuizViewProps {
  progress: UserProgress;
  dailyPlan: DailyPlan;
  activeLesson: CurriculumLesson | null;
  studyWords: Word[];
  session: LearningSession | null;
  notice: string;
  onStartSession: (mode: PracticeMode) => void;
  onExitSession: () => void;
  onRestartSession: () => void;
  onReroll: () => void;
  onReviewWord: (wordId: string, rating: ReviewRating, lesson?: CurriculumLesson, correct?: boolean) => void;
  onToggleFavorite: (wordId: string) => void;
  onRecordKanaPractice: (score: number) => void;
  onSaveQuizScore: (correctCount: number) => void;
  onShowKoreanReadingChange: (show: boolean) => void;
}

export function QuizView({
  progress,
  dailyPlan,
  activeLesson,
  studyWords,
  session,
  notice,
  onStartSession,
  onExitSession,
  onRestartSession,
  onReroll,
  onReviewWord,
  onToggleFavorite,
  onRecordKanaPractice,
  onSaveQuizScore,
  onShowKoreanReadingChange,
}: QuizViewProps) {
  const [showStudy, setShowStudy] = useState(false);
  const lesson = activeLesson ?? dailyPlan.lesson;
  const mistakeCount = ALL_WORDS.filter((word) => (progress.wordProgress[word.id]?.incorrectCount ?? 0) > 0).length;
  const exampleCount = ALL_WORDS.filter((word) => word.examples.length > 0).length;

  const completeSession = (results: PracticeResult[]) => {
    if (!session) return;
    onSaveQuizScore(results.filter((result) => result.correct).length);
  };

  if (session?.mode === 'study') {
    return (
      <WordStudySession
        key={session.key}
        words={session.words ?? []}
        progress={progress}
        onRate={(wordId, rating) => onReviewWord(wordId, rating, session.lesson)}
        onToggleFavorite={onToggleFavorite}
        onRecordKanaPractice={onRecordKanaPractice}
        onExit={onExitSession}
        onShowKoreanReadingChange={onShowKoreanReadingChange}
      />
    );
  }

  if (session) {
    return (
      <PracticeSession
        key={session.key}
        title={getPracticeModeTitle(session.mode)}
        questions={session.questions}
        progress={progress}
        onAnswer={(wordId, correct, rating) => onReviewWord(wordId, rating, session.lesson, correct)}
        onExit={onExitSession}
        onRestart={onRestartSession}
        onComplete={completeSession}
        onShowKoreanReadingChange={onShowKoreanReadingChange}
      />
    );
  }

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-2xl font-bold text-brand">학습 센터</h1>
        <p className="text-sm text-muted">복습 알고리즘에 따라 오늘의 문제를 구성하고, 원하는 방식으로 연습해 보세요.</p>
      </div>

      {notice && <Card className="border-accent/30 bg-accent/5 p-4 text-sm text-ink" role="status">{notice}</Card>}

      <Card className="border-accent/20 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-brand">오늘의 추천 학습</h2>
              <Badge tone="accent">SRS 복습</Badge>
            </div>
            <p className="mt-2 text-sm text-muted">{lesson?.title ?? '자유 복습'} · 새 단어 {dailyPlan.newWords.length}개 · 복습 {dailyPlan.reviewWords.length}개</p>
          </div>
          <Button type="button" onClick={() => onStartSession('daily')} disabled={dailyPlan.words.length === 0}>학습 시작</Button>
        </div>
        <p className="mt-4 text-xs leading-5 text-muted">정답은 복습 간격을 늘리고, 오답은 간격을 줄여 오늘 다시 출제해요.</p>
      </Card>

      <PracticeModeMenu
        mistakeCount={mistakeCount}
        exampleCount={exampleCount}
        onStart={onStartSession}
      />

      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">랜덤 단어 미리 보기</h2>
            <p className="text-sm text-muted">퀴즈 전에 단어와 발음을 자유롭게 살펴보세요.</p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => setShowStudy((current) => !current)}>
            {showStudy ? '닫기' : '단어 30개 보기'}
          </Button>
        </div>
        {showStudy && <div className="mt-4"><QuizStudy
          words={studyWords}
          onReroll={onReroll}
          showKoreanReading={progress.settings.showKoreanReading}
          onShowKoreanReadingChange={onShowKoreanReadingChange}
        /></div>}
      </section>
    </div>
  );
}
