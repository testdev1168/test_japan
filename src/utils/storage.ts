// localStorage 저장/복원 유틸
import type { UserProgress } from '@/types';

const STORAGE_KEY = 'jp-vocab-progress-v2';

export const DEFAULT_PROGRESS: UserProgress = {
  xp: 0,
  streak: 0,
  lastStudyDate: null,
  memorizedWordIds: [],
  favoriteWordIds: [],
  completedQuestIds: [],
  quizBestScore: 0,
  dailyActivity: {},
};

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    return { ...DEFAULT_PROGRESS, ...(JSON.parse(raw) as Partial<UserProgress>) };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: UserProgress): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function resetProgress(): void {
  localStorage.removeItem(STORAGE_KEY);
}

// 퀴즈 학습용 랜덤 단어 id 저장 — 새로고침해도 유지, '랜덤 단어 뽑기'를 누를 때만 갱신
const QUIZ_STUDY_KEY = 'jp-vocab-quiz-study-v1';

export function loadQuizStudyIds(): string[] | null {
  try {
    const raw = localStorage.getItem(QUIZ_STUDY_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : null;
  } catch {
    return null;
  }
}

export function saveQuizStudyIds(ids: string[]): void {
  try {
    localStorage.setItem(QUIZ_STUDY_KEY, JSON.stringify(ids));
  } catch {
    // 저장 실패(용량/권한) 시 무시 — 세션 내에서는 그대로 동작
  }
}
