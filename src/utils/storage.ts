// 학습 진도와 설정의 브라우저 저장·복원·마이그레이션을 담당하는 모듈
import type { UserProgress, UserSettings } from '../types/index.ts';
import { emptyDailyActivity } from './activity.ts';
import { normalizeUserProgress, isUserProgress } from './progress-validation.ts';
import { isRecord, readJsonStorage, removeStorageKey, writeJsonStorage } from './storage-utils.ts';

export { emptyDailyActivity };

export const PROGRESS_STORAGE_KEY = 'jp-vocab-progress-v3';
const STORAGE_KEY = PROGRESS_STORAGE_KEY;
const LEGACY_STORAGE_KEY = 'jp-vocab-progress-v2';

export const DEFAULT_SETTINGS: UserSettings = {
  onboarded: false,
  goal: 'jlpt',
  level: 'beginner',
  dailyMinutes: 15,
  showKoreanReading: true,
};

export function createDefaultProgress(): UserProgress {
  return {
    xp: 0,
    streak: 0,
    lastStudyDate: null,
    memorizedWordIds: [],
    favoriteWordIds: [],
    completedQuestIds: [],
    completedLessonIds: [],
    quizBestScore: 0,
    dailyActivity: {},
    wordProgress: {},
    settings: { ...DEFAULT_SETTINGS },
  };
}

export const DEFAULT_PROGRESS: UserProgress = createDefaultProgress();

export function loadProgress(): UserProgress {
  const defaults = createDefaultProgress();
  const current = readJsonStorage(STORAGE_KEY);
  const currentIsUsable = current.status === 'ok' && isRecord(current.value);
  const legacy = !currentIsUsable ? readJsonStorage(LEGACY_STORAGE_KEY) : null;
  const parsed = currentIsUsable
    ? current.value
    : legacy?.status === 'ok' ? legacy.value : null;
  return normalizeUserProgress(parsed, defaults);
}

export function saveProgress(progress: UserProgress): boolean {
  return isUserProgress(progress) && writeJsonStorage(STORAGE_KEY, progress);
}

export function resetProgress(): void {
  removeStorageKey(STORAGE_KEY);
  removeStorageKey(LEGACY_STORAGE_KEY);
}

const QUIZ_STUDY_KEY = 'jp-vocab-quiz-study-v1';

export function loadQuizStudyIds(): string[] | null {
  const stored = readJsonStorage(QUIZ_STUDY_KEY);
  if (stored.status !== 'ok' || !Array.isArray(stored.value)) return null;
  return stored.value.filter((id): id is string => typeof id === 'string');
}

export function saveQuizStudyIds(ids: string[]): boolean {
  return writeJsonStorage(QUIZ_STUDY_KEY, ids);
}
