import type {
  Category,
  CurriculumLesson,
  CurriculumUnit,
  DailyPlan,
  LearningGoal,
  LearningLevel,
  UserProgress,
  Word,
} from '../types/index.ts';
import { todayKey } from '../utils/date.ts';
import { getDueWords } from '../utils/srs.ts';
import { ALL_WORDS, CATEGORIES, wordsByCategory } from './index.ts';
import type { LearningStage, StageSource } from './learning-stages.ts';
import { LEARNING_STAGES } from './learning-stages.ts';

export const LESSON_SIZE = 10;

export const GOAL_OPTIONS: Array<{
  value: LearningGoal;
  label: string;
  description: string;
  icon: string;
  categories: Category[];
}> = [
  {
    value: 'stages',
    label: '단계별 코스',
    description: '주제별 10단계로 기초 단어를 차례대로 배워요.',
    icon: '🧭',
    categories: ['인사·표현', '숫자·수량', '날짜·시간', '일상·사물', '기타', '장소·여행', '형용사', '동사', '음식', '가족', '동물'],
  },
  {
    value: 'jlpt',
    label: 'JLPT N5 정복',
    description: '11개 카테고리를 순서대로 학습해요.',
    icon: '🎌',
    categories: ['인사·표현', '숫자·수량', '날짜·시간', '가족', '동사', '형용사', '일상·사물', '음식', '동물', '장소·여행', '기타'],
  },
  {
    value: 'travel',
    label: '일본 여행',
    description: '인사, 이동, 음식, 숙소 표현을 우선해요.',
    icon: '✈️',
    categories: ['인사·표현', '숫자·수량', '날짜·시간', '장소·여행', '음식', '일상·사물', '동사', '형용사'],
  },
  {
    value: 'daily',
    label: '일상 회화',
    description: '가족과 일상에서 쓰는 표현을 익혀요.',
    icon: '💬',
    categories: ['인사·표현', '가족', '일상·사물', '음식', '동물', '동사', '형용사', '장소·여행'],
  },
  {
    value: 'foundation',
    label: '기초 다지기',
    description: '핵심 단어와 문형부터 차근차근 시작해요.',
    icon: '🌱',
    categories: ['인사·표현', '숫자·수량', '날짜·시간', '일상·사물', '동사', '형용사'],
  },
];

export const LEVEL_OPTIONS: Array<{ value: LearningLevel; label: string; description: string }> = [
  { value: 'beginner', label: '처음 시작해요', description: '히라가나와 일본어가 익숙하지 않아요.' },
  { value: 'elementary', label: '기초는 알고 있어요', description: '가나를 읽고 간단한 단어를 알고 있어요.' },
  { value: 'n5', label: 'N5 수준을 점검하고 싶어요', description: '아는 단어를 복습하고 빈틈을 메우고 싶어요.' },
];

export const DAILY_MINUTE_OPTIONS = [10, 15, 20, 30];

const UNIT_DESCRIPTIONS: Record<Category, string> = {
  '인사·표현': '만날 때와 헤어질 때 쓰는 기본 표현',
  '숫자·수량': '가격과 수량을 말하는 데 필요한 표현',
  '날짜·시간': '언제 하는지 이야기하는 표현',
  가족: '가족과 사람을 소개하는 단어',
  동사: '행동과 상태를 나타내는 말',
  형용사: '모양과 감정을 설명하는 말',
  '일상·사물': '집과 생활에서 자주 보는 것들',
  음식: '먹고 마시는 것들에 대한 단어',
  동물: '동물을 부르는 이름',
  '장소·여행': '이동과 장소를 표현하는 단어',
  기타: '학습을 넓혀주는 유용한 표현',
};

export function getGoalDetails(goal: LearningGoal) {
  return GOAL_OPTIONS.find((option) => option.value === goal) ?? GOAL_OPTIONS[0];
}

function buildLessonGroup(
  idPrefix: string,
  category: Category,
  titlePrefix: string,
  wordIds: string[],
): CurriculumLesson[] {
  const lessons: CurriculumLesson[] = [];
  for (let offset = 0; offset < wordIds.length; offset += LESSON_SIZE) {
    const index = Math.floor(offset / LESSON_SIZE) + 1;
    lessons.push({
      id: `${idPrefix}-${index}`,
      category,
      index,
      title: `${titlePrefix} ${index}단계`,
      wordIds: wordIds.slice(offset, offset + LESSON_SIZE),
    });
  }
  return lessons;
}

function matchesStage(
  word: Word,
  sources: LearningStage['sources'],
): StageSource | undefined {
  return sources.find((source) => (
    source.category === word.category
    && (!source.partsOfSpeech || source.partsOfSpeech.includes(word.partOfSpeech))
  ));
}

function getStageCurriculum(): CurriculumUnit[] {
  const assigned = new Set<string>();
  const units: CurriculumUnit[] = [];

  for (const stage of LEARNING_STAGES) {
    const words = ALL_WORDS.filter((word) => !assigned.has(word.id) && matchesStage(word, stage.sources));
    words.forEach((word) => assigned.add(word.id));
    if (words.length === 0) continue;
    const title = `${String(stage.order).padStart(2, '0')}단계 ${stage.title}`;
    units.push({
      category: words[0].category,
      title,
      description: stage.focus.join(' · '),
      lessons: buildLessonGroup(stage.id, words[0].category, stage.title, words.map((word) => word.id)),
    });
  }

  for (const category of CATEGORIES) {
    const wordIds = ALL_WORDS.filter((word) => word.category === category && !assigned.has(word.id)).map((word) => word.id);
    if (wordIds.length === 0) continue;
    wordIds.forEach((wordId) => assigned.add(wordId));
    units.push({
      category,
      title: `${category} 보충`,
      description: '단계별 코스에 담기지 않은 단어를 모아 둔 보충 단계',
      lessons: buildLessonGroup(`stage-extra-${category}`, category, `${category} 보충`, wordIds),
    });
  }

  return units;
}

export function getCurriculum(goal: LearningGoal): CurriculumUnit[] {
  if (goal === 'stages') return getStageCurriculum();
  const { categories } = getGoalDetails(goal);
  return categories.map((category) => {
    const words = wordsByCategory(category);
    return {
      category,
      title: category,
      description: UNIT_DESCRIPTIONS[category],
      lessons: buildLessonGroup(category, category, `${category}`, words.map((word) => word.id)),
    };
  }).filter((unit) => unit.lessons.length > 0);
}

export function getAllLessons(curriculum: CurriculumUnit[]): CurriculumLesson[] {
  return curriculum.flatMap((unit) => unit.lessons);
}

export function getLessonById(
  curriculum: CurriculumUnit[],
  lessonId: string | null,
): CurriculumLesson | null {
  if (!lessonId) return null;
  return getAllLessons(curriculum).find((lesson) => lesson.id === lessonId) ?? null;
}

export function isLessonComplete(
  lesson: CurriculumLesson,
  progress: Pick<UserProgress, 'wordProgress' | 'completedLessonIds'>,
): boolean {
  if (progress.completedLessonIds.includes(lesson.id)) return true;
  return lesson.wordIds.every((wordId) => {
    const wordProgress = progress.wordProgress[wordId];
    return !!wordProgress && wordProgress.correctCount > 0;
  });
}

export function getNextLesson(
  curriculum: CurriculumUnit[],
  progress: Pick<UserProgress, 'wordProgress' | 'completedLessonIds'>,
): CurriculumLesson | null {
  return getAllLessons(curriculum).find((lesson) => !isLessonComplete(lesson, progress)) ?? null;
}

export function buildDailyPlan(
  words: Word[],
  progress: UserProgress,
  curriculum: CurriculumUnit[],
  activeLesson: CurriculumLesson | null,
  today = todayKey(),
): DailyPlan {
  const capacity = Math.max(5, Math.min(50, progress.settings.dailyMinutes));
  const newWordRatio = progress.settings.level === 'beginner'
    ? 0.3
    : progress.settings.level === 'n5'
      ? 0.5
      : 0.4;
  const newLimit = Math.max(1, Math.round(capacity * newWordRatio));
  const lesson = activeLesson ?? getNextLesson(curriculum, progress);
  const wordMap = new Map(words.map((word) => [word.id, word]));
  const lessonWords = lesson
    ? lesson.wordIds.map((wordId) => wordMap.get(wordId)).filter((word): word is Word => !!word)
    : [];
  const unseenWords = lessonWords.filter((word) => {
    const wordProgress = progress.wordProgress[word.id];
    return !wordProgress || wordProgress.lastReviewedAt === null;
  });
  const dueWords = getDueWords(words, progress.wordProgress, today);
  const activity = progress.dailyActivity[today];
  const remainingCapacity = Math.max(0, capacity - (activity?.reviews ?? 0));
  const remainingNewLimit = Math.max(0, newLimit - (activity?.newWords ?? 0));
  const newWords = unseenWords.slice(0, remainingNewLimit);
  const reviewWords = dueWords.slice(0, Math.max(0, remainingCapacity - newWords.length));

  return {
    lesson,
    newWords,
    reviewWords,
    words: [...newWords, ...reviewWords],
    capacity,
    newLimit,
  };
}

export function getLessonWords(lesson: CurriculumLesson | null): Word[] {
  if (!lesson) return [];
  return lesson.wordIds
    .map((wordId) => ALL_WORDS.find((word) => word.id === wordId))
    .filter((word): word is Word => !!word);
}
