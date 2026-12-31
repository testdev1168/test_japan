// 드릴 한 세션의 문제 진행·채점 상태를 관리하는 훅
import { useState } from 'react';
import type { DrillKind, DrillQuestion, DrillSet } from '@/types/drill';
import { getDrillSet } from '@/data/drills';
import { isDrillAnswerCorrect } from '@/utils/drill';

export interface DrillResultEntry {
  question: DrillQuestion;
  input: string;
  correct: boolean;
}

export function useDrill() {
  const [set, setSet] = useState<DrillSet | null>(null);
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [results, setResults] = useState<DrillResultEntry[]>([]);

  const current = set ? set.questions[index] : null;
  const finished = !!set && results.length === set.questions.length;
  const correctCount = results.filter((entry) => entry.correct).length;

  const start = (kind: DrillKind) => {
    const next = getDrillSet(kind) ?? null;
    setSet(next);
    setIndex(0);
    setInput('');
    setRevealed(false);
    setResults([]);
  };

  const submit = (value: string) => {
    if (!current || revealed) return;
    const correct = isDrillAnswerCorrect(current, value);
    setInput(value);
    setRevealed(true);
    setResults((entries) => [...entries, { question: current, input: value, correct }]);
  };

  const next = () => {
    if (!set || !revealed) return;
    setRevealed(false);
    setInput('');
    setIndex((value) => Math.min(value + 1, set.questions.length - 1));
  };

  const restart = () => {
    if (!set) return;
    setIndex(0);
    setInput('');
    setRevealed(false);
    setResults([]);
  };

  const exit = () => {
    setSet(null);
    setIndex(0);
    setInput('');
    setRevealed(false);
    setResults([]);
  };

  return {
    set,
    current,
    index,
    input,
    revealed,
    results,
    finished,
    correctCount,
    total: set?.questions.length ?? 0,
    start,
    submit,
    next,
    restart,
    exit,
  };
}
