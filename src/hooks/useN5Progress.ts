// N5 학습 진행 상태와 브라우저 저장소를 연결하는 훅
import { useMemo } from 'react';
import { usePersistedState } from './usePersistedState';
import type { MockExamResult, N5Progress, N5ProgressActions } from '@/types/n5';
import {
  completeGrammarLesson as completeGrammar,
  completeReadingPassage as completeReading,
  recordGrammarAnswerWithStatus,
  saveMockExamResult as saveResult,
} from '@/utils/n5-progress';
import { loadN5Progress, saveN5Progress } from '@/utils/n5-storage';

export function useN5Progress() {
  const { state: progress, update, replace: replaceProgress } = usePersistedState<N5Progress>(loadN5Progress, saveN5Progress);

  const actions = useMemo<N5ProgressActions>(() => ({
    completeGrammarLesson: (lessonId) => update((current) => completeGrammar(current, lessonId)),
    recordGrammarAnswer: (questionId, correct) => recordGrammarAnswerWithStatus(update, questionId, correct),
    completeReadingPassage: (passageId) => update((current) => completeReading(current, passageId)),
    saveMockExamResult: (result: MockExamResult) => update((current) => saveResult(current, result)),
  }), [update]);

  return { progress, replaceProgress, actions };
}
