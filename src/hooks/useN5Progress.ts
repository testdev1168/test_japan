// N5 학습 진행 상태와 브라우저 저장소를 연결하는 훅
import { useCallback, useMemo, useRef, useState } from 'react';
import type { MockExamResult, N5Progress, N5ProgressActions } from '@/types/n5';
import {
  completeGrammarLesson as completeGrammar,
  completeReadingPassage as completeReading,
  recordGrammarAnswer as recordAnswer,
  saveMockExamResult as saveResult,
} from '@/utils/n5-progress';
import { loadN5Progress, saveN5Progress } from '@/utils/n5-storage';

export function useN5Progress() {
  const [progress, setProgress] = useState<N5Progress>(() => loadN5Progress());
  const progressRef = useRef(progress);

  const update = useCallback((fn: (current: N5Progress) => N5Progress) => {
    const next = fn(progressRef.current);
    progressRef.current = next;
    saveN5Progress(next);
    setProgress(next);
  }, []);

  const actions = useMemo<N5ProgressActions>(() => ({
    completeGrammarLesson: (lessonId) => update((current) => completeGrammar(current, lessonId)),
    recordGrammarAnswer: (questionId, correct) => update((current) => recordAnswer(current, questionId, correct)),
    completeReadingPassage: (passageId) => update((current) => completeReading(current, passageId)),
    saveMockExamResult: (result: MockExamResult) => update((current) => saveResult(current, result)),
  }), [update]);

  return { progress, actions };
}
