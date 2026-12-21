import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CurriculumLesson, PracticeMode, UserSettings, Word } from '@/types';
import { ALL_WORDS, QUIZ_STUDY_SIZE, getWordById, randomWords } from '@/data';
import {
  buildDailyPlan,
  getCurriculum,
  getLessonById,
  getNextLesson,
} from '@/data/curriculum';
import { loadQuizStudyIds, saveQuizStudyIds } from '@/utils/storage';
import { DashboardView } from '@/components/dashboard/DashboardView';
import { BottomNav } from '@/components/layout/BottomNav';
import { isView, type View } from '@/components/layout/menu';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { KanaView } from '@/components/kana/KanaView';
import { QuizView } from '@/components/quiz/QuizView';
import { WordBookView } from '@/components/words/WordBookView';
import { Onboarding } from '@/components/onboarding/Onboarding';
import { useProgress } from '@/hooks/useProgress';
import { speakJapanese } from '@/utils/tts';

const viewFromHash = (): View => {
  const hash = window.location.hash.replace(/^#\/?/, '');
  return isView(hash) ? hash : 'dashboard';
};

export default function App() {
  const [view, setView] = useState<View>(viewFromHash);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [learningRequest, setLearningRequest] = useState<{ key: number; mode: PracticeMode }>({ key: 0, mode: 'daily' });
  const [handledLearningRequest, setHandledLearningRequest] = useState(0);
  const {
    progress,
    todayActivity,
    toggleMemorized,
    toggleFavorite,
    saveQuizScore,
    reviewWord,
    updateSettings,
    completeLesson,
    recordMemorized,
    recordKanaPractice,
  } = useProgress();

  useEffect(() => {
    const onHashChange = () => setView(viewFromHash());
    window.addEventListener('hashchange', onHashChange);
    if (!window.location.hash) window.history.pushState(null, '', '#/dashboard');
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((nextView: View) => {
    const target = `#/${nextView}`;
    if (window.location.hash === target) setView(nextView);
    else window.location.hash = target;
  }, []);

  const [studyWords, setStudyWords] = useState<Word[]>(() => {
    const saved = loadQuizStudyIds();
    if (saved && saved.length > 0) {
      const restored = saved.map(getWordById).filter((word): word is Word => !!word);
      if (restored.length > 0) return restored;
    }
    return randomWords(QUIZ_STUDY_SIZE);
  });

  useEffect(() => {
    saveQuizStudyIds(studyWords.map((word) => word.id));
  }, [studyWords]);

  const rerollStudyWords = useCallback(() => {
    setStudyWords(randomWords(QUIZ_STUDY_SIZE));
  }, []);

  const curriculum = useMemo(() => getCurriculum(progress.settings.goal), [progress.settings.goal]);
  const nextLesson = getNextLesson(curriculum, progress);
  const activeLesson = getLessonById(curriculum, activeLessonId) ?? nextLesson;
  const dailyPlan = useMemo(
    () => buildDailyPlan(ALL_WORDS, progress, curriculum, activeLesson),
    [progress, curriculum, activeLesson],
  );

  const requestLearning = useCallback((mode: PracticeMode, lessonId?: string) => {
    if (lessonId) setActiveLessonId(lessonId);
    setLearningRequest((current) => ({ key: current.key + 1, mode }));
    navigate('quiz');
  }, [navigate]);

  const handleSelectLesson = useCallback((lesson: CurriculumLesson) => {
    setActiveLessonId(lesson.id);
    navigate('quiz');
  }, [navigate]);

  const handleToggleMemorized = useCallback((wordId: string) => {
    const isMemorized = progress.memorizedWordIds.includes(wordId);
    toggleMemorized(wordId);
    recordMemorized(isMemorized ? -1 : 1);
  }, [progress.memorizedWordIds, toggleMemorized, recordMemorized]);

  const handleCompleteLesson = useCallback((lessonId: string) => {
    completeLesson(lessonId);
    if (activeLessonId === lessonId) setActiveLessonId(null);
  }, [activeLessonId, completeLesson]);

  const handleStartHandled = useCallback(() => {
    setHandledLearningRequest(learningRequest.key);
  }, [learningRequest.key]);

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
        <div className="mx-auto w-full max-w-[1200px] px-4 pb-24 pt-6 lg:pb-10 lg:pt-8">
          {view === 'dashboard' && (
            <DashboardView
              progress={progress}
              todayActivity={todayActivity}
              curriculum={curriculum}
              dailyPlan={dailyPlan}
              onSelectLesson={handleSelectLesson}
              onStartDaily={() => requestLearning('daily', dailyPlan.lesson?.id)}
              onOpenSettings={() => setSettingsOpen(true)}
              onShowKoreanReadingChange={handleShowKoreanReadingChange}
            />
          )}
          {view === 'words' && (
            <WordBookView
              progress={progress}
              initialCategory={null}
              onToggleMemorized={handleToggleMemorized}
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
              onReroll={rerollStudyWords}
              onReviewWord={reviewWord}
              onToggleFavorite={toggleFavorite}
              onRecordKanaPractice={recordKanaPractice}
              onCompleteLesson={handleCompleteLesson}
              onSaveQuizScore={saveQuizScore}
              startRequest={learningRequest.key === handledLearningRequest ? 0 : learningRequest.key}
              startMode={learningRequest.mode}
              onStartHandled={handleStartHandled}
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
