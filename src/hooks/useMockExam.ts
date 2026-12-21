// 모의시험 응시·절대 시각 타이머·제출·오답 재풀이 상태를 관리하는 훅
import { useCallback, useEffect, useRef, useState } from 'react';
import type { MockExamResult, MockQuestion } from '@/types/n5';
import { MOCK_EXAM } from '@/data/n5/mock-exam';
import { calculateRemainingSeconds, scoreMockExam } from '@/utils/mock-exam';

type MockPhase = 'intro' | 'running' | 'result';

export function useMockExam(onSaveResult: (result: MockExamResult) => void) {
  const [phase, setPhase] = useState<MockPhase>('intro');
  const [questions, setQuestions] = useState<MockQuestion[]>(MOCK_EXAM.questions);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState(MOCK_EXAM.timeLimitSeconds);
  const [result, setResult] = useState<MockExamResult | null>(null);
  const phaseRef = useRef(phase);
  const questionsRef = useRef(questions);
  const answersRef = useRef(answers);
  const onSaveResultRef = useRef(onSaveResult);
  const deadlineRef = useRef<number | null>(null);
  const submittedRef = useRef(false);
  phaseRef.current = phase;
  questionsRef.current = questions;
  answersRef.current = answers;
  onSaveResultRef.current = onSaveResult;

  const start = useCallback((retryWrong = false) => {
    submittedRef.current = false;
    deadlineRef.current = Date.now() + MOCK_EXAM.timeLimitSeconds * 1000;
    const source = retryWrong && result
      ? MOCK_EXAM.questions.filter((question) => result.wrongQuestionIds.includes(question.id))
      : MOCK_EXAM.questions;
    setQuestions(source);
    setAnswers({});
    setIndex(0);
    setRemaining(MOCK_EXAM.timeLimitSeconds);
    setResult(null);
    setPhase('running');
  }, [result]);

  const submit = useCallback(() => {
    if (phaseRef.current !== 'running' || submittedRef.current) return;
    submittedRef.current = true;
    deadlineRef.current = null;
    const scored = scoreMockExam(questionsRef.current, answersRef.current);
    onSaveResultRef.current(scored);
    setResult(scored);
    setPhase('result');
  }, []);

  useEffect(() => {
    if (phase !== 'running') return;
    let active = true;
    let timer: number | undefined;
    const tick = () => {
      if (!active) return;
      if (timer !== undefined) {
        window.clearTimeout(timer);
        timer = undefined;
      }
      const deadline = deadlineRef.current;
      if (deadline === null) return;
      const next = calculateRemainingSeconds(deadline);
      setRemaining(next);
      if (next <= 0) {
        submit();
        return;
      }
      timer = window.setTimeout(tick, Math.min(1000, Math.max(0, deadline - Date.now())));
    };
    tick();
    document.addEventListener('visibilitychange', tick);
    return () => {
      active = false;
      if (timer !== undefined) window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [phase, submit]);

  const selectAnswer = useCallback((answer: string) => {
    const question = questions[index];
    if (question) setAnswers((current) => ({ ...current, [question.id]: answer }));
  }, [questions, index]);

  const next = useCallback(() => {
    if (index + 1 >= questions.length) submit();
    else setIndex((current) => current + 1);
  }, [index, questions.length, submit]);

  const exit = useCallback(() => {
    deadlineRef.current = null;
    setPhase('intro');
    setResult(null);
  }, []);

  return { phase, questions, answers, index, remaining, result, start, selectAnswer, next, exit };
}
