import { useCallback, useEffect, useState } from 'react';
import type { Category, Word } from '@/types';
import { QUIZ_STUDY_SIZE, getWordById, randomWords } from '@/data';
import { loadQuizStudyIds, saveQuizStudyIds } from '@/utils/storage';
import { DashboardView } from '@/components/dashboard/DashboardView';
import { BottomNav } from '@/components/layout/BottomNav';
import { isView, type View } from '@/components/layout/menu';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { KanaView } from '@/components/kana/KanaView';
import { QuizView } from '@/components/quiz/QuizView';
import { WordBookView } from '@/components/words/WordBookView';
import { useProgress } from '@/hooks/useProgress';
import { speakJapanese } from '@/utils/tts';

// 해시 라우팅 — 뒤로가기/앞으로가기가 앱 밖으로 나가지 않고 화면 전환만 되게 함
const viewFromHash = (): View => {
  const h = window.location.hash.replace(/^#\/?/, '');
  return isView(h) ? h : 'dashboard';
};

export default function App() {
  const [view, setView] = useState<View>(viewFromHash);
  const [roadmapCategory, setRoadmapCategory] = useState<Category | null>(null);

  // 해시 변경(뒤로가기 포함) → 화면 전환
  useEffect(() => {
    const onHashChange = () => setView(viewFromHash());
    window.addEventListener('hashchange', onHashChange);
    // 첫 진입 시 해시가 없으면 대시보드 해시를 history에 추가 — 뒤로가기가 사이트를 벗어나지 않게
    if (!window.location.hash) window.history.pushState(null, '', '#/dashboard');
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // 메뉴 클릭 → 해시 변경 (hashchange 리스너가 view를 갱신)
  const navigate = useCallback((v: View) => {
    const target = `#/${v}`;
    if (window.location.hash === target) setView(v);
    else window.location.hash = target;
  }, []);
  // 퀴즈 학습용 랜덤 단어 — localStorage에 id를 저장해 새로고침해도 유지,
  // 메뉴 이동으로는 바뀌지 않고 '랜덤 단어 뽑기'를 누를 때만 갱신
  const [studyWords, setStudyWords] = useState<Word[]>(() => {
    const saved = loadQuizStudyIds();
    if (saved && saved.length > 0) {
      const restored = saved.map(getWordById).filter((w): w is Word => !!w);
      if (restored.length > 0) return restored;
    }
    return randomWords(QUIZ_STUDY_SIZE);
  });

  // studyWords가 바뀌는 순간(최초 추출 포함)마다 localStorage에 저장 — 새로고침해도 유지
  useEffect(() => {
    saveQuizStudyIds(studyWords.map((w) => w.id));
  }, [studyWords]);

  const rerollStudyWords = useCallback(() => {
    setStudyWords(randomWords(QUIZ_STUDY_SIZE));
  }, []);
  const { progress, toggleMemorized, toggleFavorite, saveQuizScore, recordMemorized, recordQuiz, todayActivity } = useProgress();

  const goWordsFromRoadmap = useCallback((category: Category) => {
    setRoadmapCategory(category);
    navigate('words');
  }, [navigate]);

  const handleGameOver = useCallback(
    (correctCount: number) => saveQuizScore(correctCount),
    [saveQuizScore],
  );

  /** 외웠어요 토글 + 오늘 암기 기록 */
  const handleToggleMemorized = useCallback(
    (wordId: string) => {
      const isMemorized = progress.memorizedWordIds.includes(wordId);
      toggleMemorized(wordId);
      recordMemorized(isMemorized ? -1 : 1);
    },
    [progress.memorizedWordIds, toggleMemorized, recordMemorized],
  );

  return (
    <div className="min-h-screen bg-background">
      <Sidebar current={view} onNavigate={navigate} />
      <TopBar current={view} />

      <main className="lg:pl-64">
        <div className="mx-auto w-full max-w-[1200px] px-4 pb-24 pt-6 lg:pb-10 lg:pt-8">
          {view === 'dashboard' && (
            <DashboardView
              progress={progress}
              todayActivity={todayActivity}
              onSelectCategory={goWordsFromRoadmap}
            />
          )}
          {view === 'words' && (
            <WordBookView
              progress={progress}
              initialCategory={roadmapCategory}
              onToggleMemorized={handleToggleMemorized}
              onToggleFavorite={toggleFavorite}
              onSpeak={speakJapanese}
            />
          )}
          {view === 'quiz' && (
            <QuizView
              studyWords={studyWords}
              onReroll={rerollStudyWords}
              onQuizAnswer={recordQuiz}
              onGameOver={handleGameOver}
            />
          )}
          {view === 'kana' && <KanaView />}
        </div>
      </main>

      <BottomNav current={view} onNavigate={navigate} />
    </div>
  );
}
