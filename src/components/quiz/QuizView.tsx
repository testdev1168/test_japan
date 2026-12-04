import { useEffect, useState } from 'react';
import type { Word } from '@/types';
import { QUIZ_STUDY_SIZE } from '@/data';
import { useQuiz } from '@/hooks/useQuiz';
import { QuizPlay } from './QuizPlay';
import { QuizStudy } from './QuizStudy';

type Phase = 'study' | 'play';

interface QuizViewProps {
  studyWords: Word[]; // App에서 관리 — 메뉴 이동 시 유지, reroll 시에만 변경
  onReroll: () => void;
  onQuizAnswer: (correct: boolean) => void; // 오늘 퀴즈 활동 기록
  onGameOver: (correctCount: number) => void;
}

/** 퀴즈 — 1단계: 랜덤 단어 외우기 → 2단계: 4지선다 퀴즈 */
export function QuizView({ studyWords, onReroll, onQuizAnswer, onGameOver }: QuizViewProps) {
  const [phase, setPhase] = useState<Phase>('study');
  const { state, currentWord, start, selectOption, next } = useQuiz(studyWords);

  useEffect(() => {
    if (phase === 'play') start();
  }, [phase, start]);

  useEffect(() => {
    if (state.gameOver) onGameOver(state.correctCount);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.gameOver]);

  const hearts = Array.from({ length: state.maxHearts }, (_, i) => i < state.hearts);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-brand">랜덤 단어 외우기 & 퀴즈</h1>
          <p className="text-sm text-muted">
            {phase === 'study'
              ? `전체 단어장에서 랜덤 ${QUIZ_STUDY_SIZE}개를 먼저 외운 뒤, 그 단어로 퀴즈를 풀어요.`
              : `외운 ${state.wordIds.length}개로 4지선다 퀴즈를 풀어요.`}
          </p>
        </div>
        {phase === 'study' && (
          <button
            onClick={() => setPhase('play')}
            className="rounded-card border-2 border-accent bg-surface px-4 py-2 text-sm font-bold text-accent shadow-card transition hover:bg-accent hover:text-white active:scale-95"
          >
            퀴즈 테스트 시작!
          </button>
        )}
      </div>

      {phase === 'study' ? (
        <QuizStudy words={studyWords} onReroll={onReroll} />
      ) : (
        <QuizPlay
          state={state}
          currentWord={currentWord}
          hearts={hearts}
          onSelectOption={selectOption}
          onNext={next}
          onRestart={start}
          onBackToStudy={() => setPhase('study')}
          onQuizAnswer={onQuizAnswer}
        />
      )}
    </div>
  );
}
