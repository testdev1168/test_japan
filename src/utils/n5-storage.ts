// N5 학습 진행 상태의 브라우저 저장과 복원을 담당하는 모듈
import type { MockExamResult, N5Progress, N5Section } from '../types/n5.ts';

const STORAGE_KEY = 'jp-vocab-n5-progress-v1';
const SECTIONS: N5Section[] = ['vocabulary', 'grammar', 'reading', 'listening'];

export function createDefaultN5Progress(): N5Progress {
  return {
    grammarCompletedLessonIds: [],
    grammarWrongQuestionIds: [],
    readingCompletedPassageIds: [],
    mockExamResults: [],
  };
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isMockExamResult(value: unknown): value is MockExamResult {
  if (!value || typeof value !== 'object') return false;
  const result = value as Record<string, unknown>;
  if (typeof result.id !== 'string' || typeof result.completedAt !== 'string') return false;
  if (!isFiniteNumber(result.score) || !isFiniteNumber(result.total)) return false;
  if (!Array.isArray(result.wrongQuestionIds) || !result.wrongQuestionIds.every((id) => typeof id === 'string')) return false;
  if (!result.sectionScores || typeof result.sectionScores !== 'object') return false;
  const scores = result.sectionScores as Record<string, unknown>;
  return SECTIONS.every((section) => {
    const score = scores[section] as Record<string, unknown> | undefined;
    return !!score && typeof score === 'object' && isFiniteNumber(score.correct) && isFiniteNumber(score.total);
  });
}

export function loadN5Progress(): N5Progress {
  const defaults = createDefaultN5Progress();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<N5Progress> | null;
    if (!parsed || typeof parsed !== 'object') return defaults;
    return {
      grammarCompletedLessonIds: stringArray(parsed.grammarCompletedLessonIds),
      grammarWrongQuestionIds: stringArray(parsed.grammarWrongQuestionIds),
      readingCompletedPassageIds: stringArray(parsed.readingCompletedPassageIds),
      mockExamResults: Array.isArray(parsed.mockExamResults)
        ? parsed.mockExamResults.filter(isMockExamResult).slice(0, 20)
        : [],
    };
  } catch {
    return defaults;
  }
}

export function saveN5Progress(progress: N5Progress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    return;
  }
}

export function resetN5Progress(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    return;
  }
}
