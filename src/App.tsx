// 앱 화면과 학습 상태 훅을 연결하는 최상위 컴포넌트
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import type { CurriculumLesson, PracticeMode, QuizProgressActions, QuizProgressState, UserSettings } from '@/types';
import { ALL_WORDS } from '@/data';
import { buildDailyPlan, getCurriculum, getLessonById, getNextLesson } from '@/data/curriculum';
import { AppHeader } from '@/components/layout/AppHeader';
import { BottomNav } from '@/components/layout/BottomNav';
import { Sidebar } from '@/components/layout/Sidebar';
import { DashboardView } from '@/components/dashboard/DashboardView';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { Onboarding } from '@/components/onboarding/Onboarding';
import { PageLoader } from '@/components/ui/PageLoader';
import { ProgressBackup } from '@/components/onboarding/ProgressBackup';
import { ProgressProvider } from '@/context/ProgressContext';
import { SpeechErrorToast } from '@/components/ui/SpeechErrorToast';
import { useHashRoute } from '@/hooks/useHashRoute';
import { useLearningSession } from '@/hooks/useLearningSession';
import { useN5Progress } from '@/hooks/useN5Progress';
import { useProgress } from '@/hooks/useProgress';
import { useSpeechErrorNotice } from '@/hooks/useSpeechErrorNotice';
import { useStudyWords } from '@/hooks/useStudyWords';
import { getLessonStartMode } from '@/utils/daily-plan';
import { speakJapanese } from '@/utils/tts';

const LearnHubView = lazy(() => import('@/components/learn/LearnHubView').then((module) => ({ default: module.LearnHubView })));
const PracticeHubView = lazy(() => import('@/components/practice-hub/PracticeHubView').then((module) => ({ default: module.PracticeHubView })));
const WordBookView = lazy(() => import('@/components/words/WordBookView').then((module) => ({ default: module.WordBookView })));
const QuizView = lazy(() => import('@/components/quiz/QuizView').then((module) => ({ default: module.QuizView })));

export default function App() {
  const { view, learnTab, practiceTab, navigate, navigateLearn, navigatePractice } = useHashRoute();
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

  const handleStartMode = useCallback((mode: PracticeMode) => {
    startSession(mode);
    navigate('quiz');
  }, [startSession, navigate]);

  const handleStartKana = useCallback(() => navigateLearn('kana'), [navigateLearn]);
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

  const mistakeCount = useMemo(
    () => ALL_WORDS.filter((word) => (progress.wordProgress[word.id]?.incorrectCount ?? 0) > 0).length,
    [progress.wordProgress],
  );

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
      <div className="lg:pl-64">
        <AppHeader
          level={progress.settings.level}
          streak={progress.streak}
          onOpenSettings={() => setSettingsOpen(true)}
        />
        <main>
          <div className="mx-auto w-full max-w-[1200px] px-4 pb-[calc(6rem_+_env(safe-area-inset-bottom,0px))] pt-4 lg:pb-10">
            {view === 'dashboard' && (
              <DashboardView
                progress={progress}
                todayActivity={todayActivity}
                curriculum={curriculum}
                dailyPlan={dailyPlan}
                onSelectLesson={handleSelectLesson}
                onStartDaily={handleStartDaily}
                onStartKana={handleStartKana}
                onStartMistakes={() => handleStartMode('mistakes')}
                onShowKoreanReadingChange={handleShowKoreanReadingChange}
              />
            )}
            <Suspense fallback={<PageLoader />}>
              {view === 'learn' && (
                <ErrorBoundary title="학습 화면을 표시하지 못했어요" onHome={handleGoHome}>
                  <LearnHubView
                    activeTab={learnTab}
                    onTabChange={navigateLearn}
                    n5Progress={n5Progress}
                    n5Actions={n5Actions}
                    showKoreanReading={progress.settings.showKoreanReading}
                    onShowKoreanReadingChange={handleShowKoreanReadingChange}
                    onRecordKanaPractice={recordKanaPractice}
                  />
                </ErrorBoundary>
              )}
              {view === 'practice' && (
                <ErrorBoundary title="연습 화면을 표시하지 못했어요" onHome={handleGoHome}>
                  <PracticeHubView
                    activeTab={practiceTab}
                    onTabChange={navigatePractice}
                    progress={progress}
                    n5Progress={n5Progress}
                    n5Actions={n5Actions}
                    dailyPlan={dailyPlan}
                    activeLesson={activeLesson}
                    mistakeCount={mistakeCount}
                    onStartDaily={handleStartDaily}
                    onStartMode={handleStartMode}
                  />
                </ErrorBoundary>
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
            </Suspense>
          </div>
        </main>
      </div>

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
