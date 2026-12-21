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
