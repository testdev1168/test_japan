// 학습 모드에 맞는 단어와 문제를 선택해 세션을 만드는 순수 함수
import type {
  CurriculumLesson,
  DailyPlan,
  PracticeMode,
  PracticeQuestion,
  UserProgress,
  Word,
} from '../types/index.ts';
import { ALL_WORDS } from '../data/index.ts';
import { createPracticeQuestions, shuffle } from './practice.ts';
import { getDueWords } from './srs.ts';

export interface LearningSession {
  key: number;
  mode: PracticeMode;
  questions: PracticeQuestion[];
  words?: Word[];
  lesson?: CurriculumLesson;
}

interface BuildPracticeSessionOptions {
  key: number;
  mode: PracticeMode;
  progress: UserProgress;
  dailyPlan: DailyPlan;
  lesson: CurriculumLesson | null;
  allWords?: Word[];
  random?: () => number;
}

export interface PracticeSessionBuildResult {
  session: LearningSession | null;
  notice: string;
}

function uniqueWords(words: Word[]): Word[] {
  return [...new Map(words.map((word) => [word.id, word])).values()];
}

function emptyNotice(mode: PracticeMode): string {
  if (mode === 'mistakes') return '아직 오답 이력이 없어요. 다른 모드로 학습한 뒤 다시 이용해 보세요.';
  if (mode === 'daily') return '현재 출제할 단어가 없어요. 자유 연습을 이용하거나 학습 설정을 변경해 보세요.';
  if (mode === 'study') return '학습할 단어가 없어요. 학습 설정을 변경해 보세요.';
  return '이 모드에서 출제할 수 있는 콘텐츠가 아직 없어요.';
}

export function buildPracticeSession({
  key,
  mode,
  progress,
  dailyPlan,
  lesson,
  allWords = ALL_WORDS,
  random = Math.random,
}: BuildPracticeSessionOptions): PracticeSessionBuildResult {
  const lessonWords = lesson
    ? lesson.wordIds
      .map((wordId) => allWords.find((word) => word.id === wordId))
      .filter((word): word is Word => !!word)
    : [];
  const randomWords = shuffle(allWords, random).slice(0, 20);
  let source: Word[];

  if (mode === 'daily') {
    source = dailyPlan.words;
  } else if (mode === 'mistakes') {
    source = allWords
      .filter((word) => (progress.wordProgress[word.id]?.incorrectCount ?? 0) > 0)
      .sort((a, b) => (progress.wordProgress[b.id]?.incorrectCount ?? 0) - (progress.wordProgress[a.id]?.incorrectCount ?? 0))
      .slice(0, 12);
  } else if (mode === 'cloze') {
    source = shuffle(allWords.filter((word) => word.examples.length > 0), random).slice(0, 10);
  } else if (mode === 'weekly') {
    const learnedWords = allWords.filter((word) => progress.wordProgress[word.id]?.lastReviewedAt);
    source = uniqueWords([
      ...shuffle(learnedWords, random),
      ...lessonWords,
      ...shuffle(allWords, random),
    ]).slice(0, 20);
  } else {
    source = uniqueWords([
      ...getDueWords(allWords, progress.wordProgress),
      ...lessonWords,
      ...randomWords,
    ]).slice(0, 10);
  }

  if (mode === 'study') {
    return source.length > 0
      ? { session: { key, mode, questions: [], words: source, lesson: lesson ?? undefined }, notice: '' }
      : { session: null, notice: emptyNotice(mode) };
  }

  const questions = createPracticeQuestions(mode, source, allWords);
  if (questions.length === 0) return { session: null, notice: emptyNotice(mode) };

  return {
    session: {
      key,
      mode,
      questions,
      lesson: mode === 'daily' ? lesson ?? undefined : undefined,
    },
    notice: '',
  };
}
