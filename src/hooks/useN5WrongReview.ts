// 통합 오답 복습의 문제 스냅샷·답안·채점·진행 상태를 관리하는 훅
import { useCallback, useState } from 'react';
import type { N5ReviewQuestion } from '@/types/n5';

type ReviewPhase = 'intro' | 'running' | 'result';

interface WrongReviewOptions {
  questions: N5ReviewQuestion[];
  onRecordGrammarAnswer: (questionId: string, correct: boolean) => boolean;
}

export function useN5WrongReview({ questions, onRecordGrammarAnswer }: WrongReviewOptions) {
  const [phase, setPhase] = useState<ReviewPhase>('intro');
  const [sessionQuestions, setSessionQuestions] = useState<N5ReviewQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [saveFailed, setSaveFailed] = useState(false);
  const current = sessionQuestions[index] ?? null;

  const start = useCallback(() => {
    if (questions.length === 0) return;
    setSessionQuestions(questions);
    setIndex(0);
    setSelected(null);
    setCorrectCount(0);
    setSaveFailed(false);
    setPhase('running');
  }, [questions]);

  const selectAnswer = useCallback((answer: string) => {
    if (!current || selected !== null) return;
    const correct = answer === current.question.answer;
    setSelected(answer);
    if (correct) setCorrectCount((count) => count + 1);
    if (current.source === 'grammar' && !onRecordGrammarAnswer(current.question.id, correct)) {
      setSaveFailed(true);
    }
  }, [current, selected, onRecordGrammarAnswer]);

  const next = useCallback(() => {
    if (selected === null) return;
    if (index + 1 >= sessionQuestions.length) {
      setPhase('result');
      return;
    }
    setIndex((value) => value + 1);
    setSelected(null);
  }, [index, selected, sessionQuestions.length]);

  const exit = useCallback(() => {
    setPhase('intro');
    setSessionQuestions([]);
    setIndex(0);
    setSelected(null);
    setCorrectCount(0);
    setSaveFailed(false);
  }, []);

  return {
    phase,
    current,
    index,
    total: sessionQuestions.length,
    selected,
    correctCount,
    saveFailed,
    start,
    selectAnswer,
    next,
    exit,
  };
}
