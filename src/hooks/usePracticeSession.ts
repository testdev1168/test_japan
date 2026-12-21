// 문제 큐, 답안 입력, 오답 재출제와 세션 완료 상태를 관리하는 훅
import { useCallback, useState } from 'react';
import type { PracticeQuestion, PracticeResult, ReviewRating } from '@/types';
import { getWordById } from '@/data';
import { isAcceptedAnswer } from '@/utils/practice';

interface UsePracticeSessionOptions {
  questions: PracticeQuestion[];
  onAnswer: (wordId: string, correct: boolean, rating: ReviewRating) => void;
  onComplete: (results: PracticeResult[]) => void;
}

export function usePracticeSession({ questions, onAnswer, onComplete }: UsePracticeSessionOptions) {
  const [queue, setQueue] = useState<PracticeQuestion[]>(questions);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<boolean | null>(null);
  const [results, setResults] = useState<PracticeResult[]>([]);
  const [finished, setFinished] = useState(false);
  const current = queue[index];
  const currentWord = current ? getWordById(current.wordId) : undefined;

  const recordAnswer = useCallback((correct: boolean) => {
    if (!current || feedback !== null) return;
    setFeedback(correct);
    setResults((currentResults) => [...currentResults, {
      questionId: current.id,
      wordId: current.wordId,
      kind: current.kind,
      correct,
    }]);
    if (!correct && !current.isRetry) {
      setQueue((currentQueue) => [...currentQueue, { ...current, id: `${current.id}-retry`, isRetry: true }]);
    }
  }, [current, feedback]);

  const checkAnswer = useCallback(() => {
    if (!current || !currentWord || feedback !== null) return;
    if (current.kind === 'typing' && !input.trim()) return;
    if (current.kind !== 'typing' && !selected) return;
    const correct = current.kind === 'typing'
      ? isAcceptedAnswer(input, currentWord)
      : selected === current.answer;
    recordAnswer(correct);
  }, [current, currentWord, feedback, input, selected, recordAnswer]);

  const revealAnswer = useCallback(() => {
    if (!current || feedback !== null) return;
    recordAnswer(false);
  }, [current, feedback, recordAnswer]);

  const next = useCallback(() => {
    if (feedback === null || !current) return;
    if (index + 1 >= queue.length) {
      setFinished(true);
      onComplete(results);
      return;
    }
    setIndex((currentIndex) => currentIndex + 1);
    setSelected(null);
    setInput('');
    setFeedback(null);
  }, [feedback, current, index, queue.length, onComplete, results]);

  const rate = useCallback((rating: ReviewRating) => {
    if (!current || !currentWord || feedback === null) return;
    onAnswer(current.wordId, feedback, rating);
    next();
  }, [current, currentWord, feedback, onAnswer, next]);

  return {
    current,
    currentWord,
    queueLength: queue.length,
    index,
    selected,
    setSelected,
    input,
    setInput,
    feedback,
    results,
    finished,
    checkAnswer,
    revealAnswer,
    rate,
  };
}
