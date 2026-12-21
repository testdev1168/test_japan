// N5 학습 진행 상태의 브라우저 저장과 복원을 담당하는 모듈
import type { N5Progress } from '../types/n5.ts';
import { isN5Progress, normalizeN5Progress } from './n5-progress-validation.ts';
import { readJsonStorage, removeStorageKey, writeJsonStorage } from './storage-utils.ts';

export const N5_PROGRESS_STORAGE_KEY = 'jp-vocab-n5-progress-v1';
const STORAGE_KEY = N5_PROGRESS_STORAGE_KEY;

export function createDefaultN5Progress(): N5Progress {
  return {
    grammarCompletedLessonIds: [],
    grammarWrongQuestionIds: [],
    readingCompletedPassageIds: [],
    mockExamResults: [],
  };
}

export function loadN5Progress(): N5Progress {
  const stored = readJsonStorage(STORAGE_KEY);
  return normalizeN5Progress(stored.status === 'ok' ? stored.value : null, createDefaultN5Progress());
}

export function saveN5Progress(progress: N5Progress): boolean {
  return isN5Progress(progress) && writeJsonStorage(STORAGE_KEY, progress);
}

export function resetN5Progress(): void {
  removeStorageKey(STORAGE_KEY);
}
