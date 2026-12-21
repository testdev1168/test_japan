// 저장된 문법·최신 모의시험 오답 ID를 실제 복습 문제로 연결하는 모듈
import type { MockExamResult, N5Progress, N5ReviewQuestion } from '../types/n5.ts';
import { GRAMMAR_LESSONS } from '../data/n5/grammar.ts';
import { MOCK_EXAM } from '../data/n5/mock-exam.ts';

const GRAMMAR_QUESTIONS = new Map(
  GRAMMAR_LESSONS.flatMap((lesson) => lesson.questions).map((question) => [question.id, question]),
);
const MOCK_QUESTIONS = new Map(MOCK_EXAM.questions.map((question) => [question.id, question]));

function uniqueIds(ids: string[]): string[] {
  return [...new Set(ids)];
}

export function getLatestMockExamResult(progress: N5Progress): MockExamResult | undefined {
  return progress.mockExamResults.reduce<MockExamResult | undefined>((latest, result) => {
    if (!latest) return result;
    const latestTime = Date.parse(latest.completedAt);
    const resultTime = Date.parse(result.completedAt);
    if (Number.isNaN(resultTime)) return latest;
    if (Number.isNaN(latestTime) || resultTime > latestTime) return result;
    return latest;
  }, undefined);
}

export function getN5ReviewQuestions(progress: N5Progress): N5ReviewQuestion[] {
  const grammar = uniqueIds(progress.grammarWrongQuestionIds).flatMap((id) => {
    const question = GRAMMAR_QUESTIONS.get(id);
    return question ? [{ source: 'grammar' as const, question }] : [];
  });
  const latestMockWrongIds = getLatestMockExamResult(progress)?.wrongQuestionIds ?? [];
  const mock = uniqueIds(latestMockWrongIds).flatMap((id) => {
    const question = MOCK_QUESTIONS.get(id);
    return question ? [{ source: 'mock' as const, question }] : [];
  });
  return [...grammar, ...mock];
}
