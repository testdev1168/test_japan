// 발음 읽기 퀴즈의 문제·답안·점수 상태를 관리하는 훅
import { useState } from 'react';
import { createPronunciationQuiz } from '@/utils/pronunciation-quiz';

export function usePronunciationQuiz() {
  const [questions, setQuestions] = useState(() => createPronunciationQuiz());
  const [index, setIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const current = questions[index];

  const selectAnswer = (answer: string) => {
    if (selectedAnswer !== null || !current) return;
    setSelectedAnswer(answer);
    if (answer === current.answer) setCorrectCount((count) => count + 1);
  };

  const next = () => {
    if (selectedAnswer === null) return;
    if (index + 1 >= questions.length) {
      setFinished(true);
      return;
    }
    setIndex((value) => value + 1);
    setSelectedAnswer(null);
  };

  const restart = () => {
    setQuestions(createPronunciationQuiz());
    setIndex(0);
    setSelectedAnswer(null);
    setCorrectCount(0);
    setFinished(false);
  };

  return { questions, index, current, selectedAnswer, correctCount, finished, selectAnswer, next, restart };
}
