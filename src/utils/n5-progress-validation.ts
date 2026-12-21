// N5 진도의 과거 데이터 보정과 엄격한 런타임 검증을 담당하는 모듈
import type { MockExamResult, N5Progress, N5Section } from '../types/n5.ts';
import { isNonNegativeNumber, isRecord, isStringArray, stringArrayOr } from './storage-utils.ts';

const SECTIONS: readonly N5Section[] = ['vocabulary', 'grammar', 'reading', 'listening'];

export function isMockExamResult(value: unknown): value is MockExamResult {
  if (!isRecord(value)) return false;
  if (typeof value.id !== 'string' || typeof value.completedAt !== 'string') return false;
  if (!isNonNegativeNumber(value.score) || !isNonNegativeNumber(value.total)) return false;
  if (!isStringArray(value.wrongQuestionIds) || !isRecord(value.sectionScores)) return false;
  const sectionScores = value.sectionScores;
  return SECTIONS.every((section) => {
    const score = sectionScores[section];
    return isRecord(score) && isNonNegativeNumber(score.correct) && isNonNegativeNumber(score.total);
  });
}

export function normalizeN5Progress(value: unknown, defaults: N5Progress): N5Progress {
  if (!isRecord(value)) return defaults;
  return {
    grammarCompletedLessonIds: stringArrayOr(value.grammarCompletedLessonIds, defaults.grammarCompletedLessonIds),
    grammarWrongQuestionIds: stringArrayOr(value.grammarWrongQuestionIds, defaults.grammarWrongQuestionIds),
    readingCompletedPassageIds: stringArrayOr(value.readingCompletedPassageIds, defaults.readingCompletedPassageIds),
    mockExamResults: Array.isArray(value.mockExamResults)
      ? value.mockExamResults.filter(isMockExamResult).slice(0, 20)
      : [...defaults.mockExamResults],
  };
}

export function isN5Progress(value: unknown): value is N5Progress {
  return isRecord(value)
    && isStringArray(value.grammarCompletedLessonIds)
    && isStringArray(value.grammarWrongQuestionIds)
    && isStringArray(value.readingCompletedPassageIds)
    && Array.isArray(value.mockExamResults)
    && value.mockExamResults.every(isMockExamResult);
}
