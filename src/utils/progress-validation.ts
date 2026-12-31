// 단어 학습 진도의 과거 데이터 보정과 엄격한 런타임 검증을 담당하는 모듈
import type {
  DailyActivity,
  LearningGoal,
  LearningLevel,
  MasteryStage,
  UserProgress,
  UserSettings,
  WordProgress,
} from '../types/index.ts';
import { emptyDailyActivity } from './activity.ts';
import { createWordProgress } from './srs.ts';
import {
  booleanOr,
  enumOr,
  isNonNegativeNumber,
  isRecord,
  isStringArray,
  numberOr,
  stringArrayOr,
  stringOr,
} from './storage-utils.ts';

const GOALS: readonly LearningGoal[] = ['jlpt', 'travel', 'daily', 'foundation', 'stages'];
const LEVELS: readonly LearningLevel[] = ['beginner', 'elementary', 'n5'];
const STAGES: readonly MasteryStage[] = ['new', 'learning', 'review', 'familiar', 'mastered'];
const ACTIVITY_KEYS = Object.keys(emptyDailyActivity()) as Array<keyof DailyActivity>;

function normalizeActivity(value: unknown): DailyActivity {
  const activity = isRecord(value) ? value : {};
  const normalized = emptyDailyActivity();
  for (const key of ACTIVITY_KEYS) {
    normalized[key] = Math.max(0, numberOr(activity[key], 0));
  }
  return normalized;
}

function isActivity(value: unknown): value is DailyActivity {
  return isRecord(value) && ACTIVITY_KEYS.every((key) => isNonNegativeNumber(value[key]));
}

function normalizeWordProgress(key: string, value: unknown): WordProgress | null {
  if (!isRecord(value)) return null;
  const fallback = createWordProgress(key);
  return {
    wordId: stringOr(value.wordId, key),
    stage: enumOr(value.stage, STAGES, fallback.stage),
    easeFactor: Math.max(1.3, numberOr(value.easeFactor, fallback.easeFactor)),
    intervalDays: Math.max(0, numberOr(value.intervalDays, 0)),
    dueDate: stringOr(value.dueDate, fallback.dueDate),
    repetitions: Math.max(0, numberOr(value.repetitions, 0)),
    lapses: Math.max(0, numberOr(value.lapses, 0)),
    correctCount: Math.max(0, numberOr(value.correctCount, 0)),
    incorrectCount: Math.max(0, numberOr(value.incorrectCount, 0)),
    lastReviewedAt: typeof value.lastReviewedAt === 'string' ? value.lastReviewedAt : null,
    lastResult: value.lastResult === 'correct' || value.lastResult === 'incorrect' ? value.lastResult : null,
  };
}

function isWordProgress(value: unknown): value is WordProgress {
  if (!isRecord(value)) return false;
  return typeof value.wordId === 'string'
    && typeof value.stage === 'string' && STAGES.includes(value.stage as MasteryStage)
    && isFinitePositive(value.easeFactor)
    && isNonNegativeNumber(value.intervalDays)
    && typeof value.dueDate === 'string'
    && isNonNegativeNumber(value.repetitions)
    && isNonNegativeNumber(value.lapses)
    && isNonNegativeNumber(value.correctCount)
    && isNonNegativeNumber(value.incorrectCount)
    && (value.lastReviewedAt === null || typeof value.lastReviewedAt === 'string')
    && (value.lastResult === null || value.lastResult === 'correct' || value.lastResult === 'incorrect');
}

function isFinitePositive(value: unknown): value is number {
  return isNonNegativeNumber(value) && value > 0;
}

function normalizeSettings(value: unknown, fallback: UserSettings): UserSettings {
  const settings = isRecord(value) ? value : {};
  const dailyMinutes = numberOr(settings.dailyMinutes, fallback.dailyMinutes);
  return {
    onboarded: booleanOr(settings.onboarded, fallback.onboarded),
    goal: enumOr(settings.goal, GOALS, fallback.goal),
    level: enumOr(settings.level, LEVELS, fallback.level),
    dailyMinutes: dailyMinutes > 0 ? dailyMinutes : fallback.dailyMinutes,
    showKoreanReading: booleanOr(settings.showKoreanReading, fallback.showKoreanReading),
  };
}

function isSettings(value: unknown): value is UserSettings {
  if (!isRecord(value)) return false;
  return typeof value.onboarded === 'boolean'
    && typeof value.goal === 'string' && GOALS.includes(value.goal as LearningGoal)
    && typeof value.level === 'string' && LEVELS.includes(value.level as LearningLevel)
    && isFinitePositive(value.dailyMinutes)
    && typeof value.showKoreanReading === 'boolean';
}

export function normalizeUserProgress(value: unknown, defaults: UserProgress): UserProgress {
  if (!isRecord(value)) return defaults;
  const dailyActivity = isRecord(value.dailyActivity)
    ? Object.fromEntries(Object.entries(value.dailyActivity).map(([date, activity]) => [date, normalizeActivity(activity)]))
    : {};
  const wordProgress = isRecord(value.wordProgress)
    ? Object.fromEntries(Object.entries(value.wordProgress).flatMap(([key, progress]) => {
      const normalized = normalizeWordProgress(key, progress);
      return normalized ? [[key, normalized]] : [];
    }))
    : {};
  return {
    xp: Math.max(0, numberOr(value.xp, defaults.xp)),
    streak: Math.max(0, numberOr(value.streak, defaults.streak)),
    lastStudyDate: typeof value.lastStudyDate === 'string' ? value.lastStudyDate : null,
    memorizedWordIds: stringArrayOr(value.memorizedWordIds, defaults.memorizedWordIds),
    favoriteWordIds: stringArrayOr(value.favoriteWordIds, defaults.favoriteWordIds),
    completedQuestIds: stringArrayOr(value.completedQuestIds, defaults.completedQuestIds),
    completedLessonIds: stringArrayOr(value.completedLessonIds, defaults.completedLessonIds),
    quizBestScore: Math.max(0, numberOr(value.quizBestScore, defaults.quizBestScore)),
    dailyActivity,
    wordProgress,
    settings: normalizeSettings(value.settings, defaults.settings),
  };
}

export function isUserProgress(value: unknown): value is UserProgress {
  if (!isRecord(value) || !isSettings(value.settings)) return false;
  const activities = isRecord(value.dailyActivity) && Object.values(value.dailyActivity).every(isActivity);
  const words = isRecord(value.wordProgress) && Object.values(value.wordProgress).every(isWordProgress);
  return isNonNegativeNumber(value.xp)
    && isNonNegativeNumber(value.streak)
    && (value.lastStudyDate === null || typeof value.lastStudyDate === 'string')
    && isStringArray(value.memorizedWordIds)
    && isStringArray(value.favoriteWordIds)
    && isStringArray(value.completedQuestIds)
    && isStringArray(value.completedLessonIds)
    && isNonNegativeNumber(value.quizBestScore)
    && activities
    && words;
}
