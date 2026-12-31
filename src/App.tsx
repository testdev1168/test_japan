// 앱 화면과 학습 상태 훅을 연결하는 최상위 컴포넌트
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import type { CurriculumLesson, QuizProgressActions, QuizProgressState, UserSettings } from '@/types';
import { ALL_WORDS } from '@/data';
import {
  buildDailyPlan,
  getCurriculum,
  getLessonById,
  getNextLesson,
} from '@/data/curriculum';
import { DashboardView } from '@/components/dashboard/DashboardView';
import { BottomNav } from '@/components/layout/BottomNav';
import { SpeechErrorToast } from '@/components/ui/SpeechErrorToast';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { ProgressProvider } from '@/context/ProgressContext';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { PageLoader } from '@/components/ui/PageLoader';
import { Onboarding } from '@/components/onboarding/Onboarding';
import { ProgressBackup } from '@/components/onboarding/ProgressBackup';
import { useHashRoute } from '@/hooks/useHashRoute';
import { useLearningSession } from '@/hooks/useLearningSession';
import { useN5Progress } from '@/hooks/useN5Progress';
import { useSpeechErrorNotice } from '@/hooks/useSpeechErrorNotice';
import { useProgress } from '@/hooks/useProgress';
import { useStudyWords } from '@/hooks/useStudyWords';
import { getLessonStartMode } from '@/utils/daily-plan';
import { speakJapanese } from '@/utils/tts';

const KanaView = lazy(() => import('@/components/kana/KanaView').then((module) => ({ default: module.KanaView })));
const N5HubView = lazy(() => import('@/components/n5/N5HubView').then((module) => ({ default: module.N5HubView })));
const WordBookView = lazy(() => import('@/components/words/WordBookView').then((module) => ({ default: module.WordBookView })));
const QuizView = lazy(() => import('@/components/quiz/QuizView').then((module) => ({ default: module.QuizView })));
const PracticeHubView = lazy(() => import('@/components/practice-hub/PracticeHubView').then((module) => ({ default: module.PracticeHubView })));

export default function App() {
  const { view, n5Tab, navigate, navigateN5 } = useHashRoute();
  const { studyWords, rerollStudyWords } = useStudyWords();
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const {
    progress,
    replaceProgress,
    todayActivity,
    toggleMemorized,
    toggleFavorite,
    saveQuizScore,
    reviewWord,
    updateSettings,
    recordKanaPractice,
  } = useProgress();
  const { progress: n5Progress, replaceProgress: replaceN5Progress, actions: n5Actions } = useN5Progress();
  const { open: speechErrorOpen, dismiss: dismissSpeechError } = useSpeechErrorNotice();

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

  const handleStartKana = useCallback(() => navigate('kana'), [navigate]);
  const handleGoHome = useCallback(() => navigate('dashboard'), [navigate]);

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

  const quizState = useMemo<QuizProgressState>(() => ({
    progress,
    dailyPlan,
    activeLesson,
    studyWords,
    session,
    notice,
  }), [progress, dailyPlan, activeLesson, studyWords, session, notice]);

  const quizActions = useMemo<QuizProgressActions>(() => ({
    onStartSession: startSession,
    onExitSession: exitSession,
    onRestartSession: restartSession,
    onReroll: rerollStudyWords,
    onReviewWord: reviewWord,
    onToggleFavorite: toggleFavorite,
    onRecordKanaPractice: recordKanaPractice,
    onSaveQuizScore: saveQuizScore,
    onShowKoreanReadingChange: handleShowKoreanReadingChange,
  }), [startSession, exitSession, restartSession, rerollStudyWords, reviewWord, toggleFavorite, recordKanaPractice, saveQuizScore, handleShowKoreanReadingChange]);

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
              onStartKana={handleStartKana}
              onOpenSettings={() => setSettingsOpen(true)}
              onShowKoreanReadingChange={handleShowKoreanReadingChange}
            />
          )}
          <Suspense fallback={<PageLoader />}>
            {view === 'n5' && (
              <N5HubView
                progress={n5Progress}
                actions={n5Actions}
                showKoreanReading={progress.settings.showKoreanReading}
                onShowKoreanReadingChange={handleShowKoreanReadingChange}
                activeTab={n5Tab}
                onTabChange={navigateN5}
              />
            )}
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
              <ErrorBoundary title="학습 세션을 표시하지 못했어요" onHome={handleGoHome}>
                <ProgressProvider state={quizState} actions={quizActions}>
                  <QuizView />
                </ProgressProvider>
              </ErrorBoundary>
            )}
            {view === 'kana' && (
              <ErrorBoundary title="가나 학습을 표시하지 못했어요" onHome={handleGoHome}>
                <KanaView onRecordPractice={recordKanaPractice} />
              </ErrorBoundary>
            )}
            {view === 'practice' && (
              <ErrorBoundary title="연습 화면을 표시하지 못했어요" onHome={handleGoHome}>
                <PracticeHubView onRecordKanaPractice={recordKanaPractice} />
              </ErrorBoundary>
            )}
          </Suspense>
        </div>
      </main>

      <BottomNav current={view} onNavigate={navigate} />
      <SpeechErrorToast open={speechErrorOpen} onDismiss={dismissSpeechError} />
      {settingsOpen && (
        <Onboarding
          mode="settings"
          settings={progress.settings}
          onSave={handleSettingsSave}
          onCancel={() => setSettingsOpen(false)}
          backupSection={(
            <ProgressBackup
              progress={progress}
              n5Progress={n5Progress}
              onRestoreProgress={replaceProgress}
              onRestoreN5Progress={replaceN5Progress}
            />
          )}
        />
      )}
    </div>
  );
}
