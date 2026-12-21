// 앱 화면과 학습 상태 훅을 연결하는 최상위 컴포넌트
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CurriculumLesson, UserSettings } from '@/types';
import { ALL_WORDS } from '@/data';
import {
  buildDailyPlan,
  getCurriculum,
  getLessonById,
  getNextLesson,
} from '@/data/curriculum';
import { DashboardView } from '@/components/dashboard/DashboardView';
import { BottomNav } from '@/components/layout/BottomNav';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { KanaView } from '@/components/kana/KanaView';
import { N5HubView } from '@/components/n5/N5HubView';
import { QuizView } from '@/components/quiz/QuizView';
import { WordBookView } from '@/components/words/WordBookView';
import { Onboarding } from '@/components/onboarding/Onboarding';
import { useHashRoute } from '@/hooks/useHashRoute';
import { useLearningSession } from '@/hooks/useLearningSession';
import { useN5Progress } from '@/hooks/useN5Progress';
import { useProgress } from '@/hooks/useProgress';
import { useStudyWords } from '@/hooks/useStudyWords';
import { getLessonStartMode } from '@/utils/daily-plan';
import { speakJapanese } from '@/utils/tts';

export default function App() {
  const { view, navigate } = useHashRoute();
  const { studyWords, rerollStudyWords } = useStudyWords();
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const {
    progress,
    todayActivity,
    toggleMemorized,
    toggleFavorite,
    saveQuizScore,
    reviewWord,
    updateSettings,
    recordKanaPractice,
  } = useProgress();
  const { progress: n5Progress, actions: n5Actions } = useN5Progress();

  const curriculum = useMemo(() => getCurriculum(progress.settings.goal), [progress.settings.goal]);
  const nextLesson = getNextLesson(curriculum, progress);
  const activeLesson = getLessonById(curriculum, activeLessonId) ?? nextLesson;
  const dailyPlan = useMemo(
    () => buildDailyPlan(ALL_WORDS, progress, curriculum, activeLesson),
    [progress, curriculum, activeLesson],
  );
  const { session, notice, startSession, exitSession, restartSession } = useLearningSession({
    progress,
    dailyPlan,
    lesson: activeLesson,
  });

  useEffect(() => {
    if (view !== 'quiz') exitSession();
  }, [view, exitSession]);

  const handleStartDaily = useCallback(() => {
    startSession('daily');
    navigate('quiz');
  }, [startSession, navigate]);

  const handleSelectLesson = useCallback((lesson: CurriculumLesson) => {
    const selectedPlan = buildDailyPlan(ALL_WORDS, progress, curriculum, lesson);
    setActiveLessonId(lesson.id);
    startSession(getLessonStartMode(lesson, progress), { lesson, dailyPlan: selectedPlan });
    navigate('quiz');
  }, [progress, curriculum, startSession, navigate]);

  const handleSettingsSave = useCallback((settings: UserSettings) => {
    updateSettings(settings);
    setSettingsOpen(false);
    setActiveLessonId(null);
  }, [updateSettings]);

  const handleShowKoreanReadingChange = useCallback((showKoreanReading: boolean) => {
    updateSettings({ showKoreanReading });
  }, [updateSettings]);

  if (!progress.settings.onboarded) {
    return <Onboarding settings={progress.settings} onSave={handleSettingsSave} />;
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar current={view} onNavigate={navigate} onOpenSettings={() => setSettingsOpen(true)} />
      <TopBar current={view} onOpenSettings={() => setSettingsOpen(true)} />

      <main className="lg:pl-64">
        <div className="mx-auto w-full max-w-[1200px] px-4 pb-[calc(6rem_+_env(safe-area-inset-bottom,0px))] pt-6 lg:pb-10 lg:pt-8">
          {view === 'dashboard' && (
            <DashboardView
              progress={progress}
              todayActivity={todayActivity}
              curriculum={curriculum}
              dailyPlan={dailyPlan}
              onSelectLesson={handleSelectLesson}
              onStartDaily={handleStartDaily}
              onOpenSettings={() => setSettingsOpen(true)}
              onShowKoreanReadingChange={handleShowKoreanReadingChange}
            />
          )}
          {view === 'n5' && <N5HubView progress={n5Progress} actions={n5Actions} />}
          {view === 'words' && (
            <WordBookView
              progress={progress}
              initialCategory={null}
              onToggleMemorized={toggleMemorized}
              onToggleFavorite={toggleFavorite}
              onSpeak={speakJapanese}
              onShowKoreanReadingChange={handleShowKoreanReadingChange}
            />
          )}
          {view === 'quiz' && (
            <QuizView
              progress={progress}
              dailyPlan={dailyPlan}
              activeLesson={activeLesson}
              studyWords={studyWords}
              session={session}
              notice={notice}
              onStartSession={startSession}
              onExitSession={exitSession}
              onRestartSession={restartSession}
              onReroll={rerollStudyWords}
              onReviewWord={reviewWord}
              onToggleFavorite={toggleFavorite}
              onRecordKanaPractice={recordKanaPractice}
              onSaveQuizScore={saveQuizScore}
              onShowKoreanReadingChange={handleShowKoreanReadingChange}
            />
          )}
          {view === 'kana' && <KanaView onRecordPractice={recordKanaPractice} />}
        </div>
      </main>

      <BottomNav current={view} onNavigate={navigate} />
      {settingsOpen && (
        <Onboarding
          mode="settings"
          settings={progress.settings}
          onSave={handleSettingsSave}
          onCancel={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}
