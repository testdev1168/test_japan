// N5 학습 진행 상태를 불변으로 갱신하는 순수 함수
import type { MockExamResult, N5Progress } from '../types/n5.ts';

function appendUnique(items: string[], value: string): string[] {
  return items.includes(value) ? items : [...items, value];
}

export function completeGrammarLesson(progress: N5Progress, lessonId: string): N5Progress {
  return {
    ...progress,
    grammarCompletedLessonIds: appendUnique(progress.grammarCompletedLessonIds, lessonId),
  };
}

export function recordGrammarAnswer(progress: N5Progress, questionId: string, correct: boolean): N5Progress {
  return {
    ...progress,
    grammarWrongQuestionIds: correct
      ? progress.grammarWrongQuestionIds.filter((id) => id !== questionId)
      : appendUnique(progress.grammarWrongQuestionIds, questionId),
  };
}

type N5ProgressUpdate = (fn: (current: N5Progress) => N5Progress) => N5Progress;

export function recordGrammarAnswerWithStatus(
  update: N5ProgressUpdate,
  questionId: string,
  correct: boolean,
): boolean {
  let previous: N5Progress | null = null;
  const next = update((current) => {
    previous = current;
    return recordGrammarAnswer(current, questionId, correct);
  });
  return previous !== null && next !== previous;
}

export function completeReadingPassage(progress: N5Progress, passageId: string): N5Progress {
  return {
    ...progress,
    readingCompletedPassageIds: appendUnique(progress.readingCompletedPassageIds, passageId),
  };
}

export function saveMockExamResult(progress: N5Progress, result: MockExamResult): N5Progress {
  return {
    ...progress,
    mockExamResults: [result, ...progress.mockExamResults.filter((item) => item.id !== result.id)].slice(0, 20),
  };
}
