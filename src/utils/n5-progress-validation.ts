// N5 진도의 과거 데이터 보정과 엄격한 런타임 검증을 담당하는 모듈
import type { MockExamResult, N5Progress, N5Section } from '../types/n5.ts';
import {
  isNonNegativeInteger,
  isRecord,
  isStringArray,
  isValidTimestamp,
  stringArrayOr,
} from './storage-utils.ts';

const SECTIONS: readonly N5Section[] = ['vocabulary', 'grammar', 'reading', 'listening'];
const MAX_MOCK_EXAM_RESULTS = 20;

export function isMockExamResult(value: unknown): value is MockExamResult {
  if (!isRecord(value)) return false;
  if (typeof value.id !== 'string' || !isValidTimestamp(value.completedAt)) return false;
  if (!isNonNegativeInteger(value.score) || !isNonNegativeInteger(value.total)) return false;
  if (value.score > value.total) return false;
  if (!isStringArray(value.wrongQuestionIds) || !isRecord(value.sectionScores)) return false;
  if (value.wrongQuestionIds.length !== value.total - value.score) return false;

  let correctTotal = 0;
  let questionTotal = 0;
  for (const section of SECTIONS) {
    const score = value.sectionScores[section];
    if (!isRecord(score)) return false;
    if (!isNonNegativeInteger(score.correct) || !isNonNegativeInteger(score.total)) return false;
    if (score.correct > score.total) return false;
    correctTotal += score.correct;
    questionTotal += score.total;
  }
  return correctTotal === value.score && questionTotal === value.total;
}

export function normalizeN5Progress(value: unknown, defaults: N5Progress): N5Progress {
  if (!isRecord(value)) return defaults;
  return {
    grammarCompletedLessonIds: stringArrayOr(value.grammarCompletedLessonIds, defaults.grammarCompletedLessonIds),
    grammarWrongQuestionIds: stringArrayOr(value.grammarWrongQuestionIds, defaults.grammarWrongQuestionIds),
    readingCompletedPassageIds: stringArrayOr(value.readingCompletedPassageIds, defaults.readingCompletedPassageIds),
    mockExamResults: Array.isArray(value.mockExamResults)
      ? value.mockExamResults.filter(isMockExamResult).slice(0, MAX_MOCK_EXAM_RESULTS)
      : [...defaults.mockExamResults],
  };
}

export function isN5Progress(value: unknown): value is N5Progress {
  return isRecord(value)
    && isStringArray(value.grammarCompletedLessonIds)
    && isStringArray(value.grammarWrongQuestionIds)
    && isStringArray(value.readingCompletedPassageIds)
    && Array.isArray(value.mockExamResults)
    && value.mockExamResults.length <= MAX_MOCK_EXAM_RESULTS
    && value.mockExamResults.every(isMockExamResult);
}
