import type { DailyActivity, UserProgress, UserSettings } from '../types/index.ts';

const STORAGE_KEY = 'jp-vocab-progress-v3';
const LEGACY_STORAGE_KEY = 'jp-vocab-progress-v2';

export const DEFAULT_SETTINGS: UserSettings = {
  onboarded: false,
  goal: 'jlpt',
  level: 'beginner',
  dailyMinutes: 15,
  showKoreanReading: true,
};

export function emptyDailyActivity(): DailyActivity {
  return {
    memorized: 0,
    quizCount: 0,
    quizCorrect: 0,
    kanaPractice: 0,
    reviews: 0,
    newWords: 0,
    kanaScoreTotal: 0,
    kanaScoreCount: 0,
  };
}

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
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const dailyActivity = Object.fromEntries(
      Object.entries(parsed.dailyActivity ?? {}).map(([date, activity]) => [
        date,
        { ...emptyDailyActivity(), ...activity },
      ]),
    );
    return {
      ...defaults,
      ...parsed,
      memorizedWordIds: Array.isArray(parsed.memorizedWordIds) ? parsed.memorizedWordIds : [],
      favoriteWordIds: Array.isArray(parsed.favoriteWordIds) ? parsed.favoriteWordIds : [],
      completedQuestIds: Array.isArray(parsed.completedQuestIds) ? parsed.completedQuestIds : [],
      completedLessonIds: Array.isArray(parsed.completedLessonIds) ? parsed.completedLessonIds : [],
      dailyActivity,
      wordProgress: parsed.wordProgress ?? {},
      settings: { ...defaults.settings, ...parsed.settings },
    };
  } catch {
    return defaults;
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    return;
  }
}

export function resetProgress(): void {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(LEGACY_STORAGE_KEY);
}

const QUIZ_STUDY_KEY = 'jp-vocab-quiz-study-v1';

export function loadQuizStudyIds(): string[] | null {
  try {
    const raw = localStorage.getItem(QUIZ_STUDY_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : null;
  } catch {
    return null;
  }
}

export function saveQuizStudyIds(ids: string[]): void {
  try {
    localStorage.setItem(QUIZ_STUDY_KEY, JSON.stringify(ids));
  } catch {
    return;
  }
}
