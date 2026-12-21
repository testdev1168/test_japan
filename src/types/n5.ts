// N5 문법·읽기·모의시험 콘텐츠와 진행 상태의 타입을 정의하는 모듈
import type { WordExample } from './index.ts';

export type N5Section = 'vocabulary' | 'grammar' | 'reading' | 'listening';

export interface N5Question {
  id: string;
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
}

export interface GrammarLesson {
  id: string;
  title: string;
  pattern: string;
  meaning: string;
  explanation: string;
  examples: WordExample[];
  questions: N5Question[];
  reviewStatus: 'ai_draft';
}

export interface ReadingPassage {
  id: string;
  mode: 'reading' | 'listening';
  title: string;
  japanese: string;
  korean: string;
  questions: N5Question[];
  reviewStatus: 'ai_draft';
}

export interface MockQuestion extends N5Question {
  section: N5Section;
  passageJapanese?: string;
  audioText?: string;
}

export interface MockExam {
  title: string;
  description: string;
  timeLimitSeconds: number;
  questions: MockQuestion[];
  reviewStatus: 'ai_draft';
}

export interface MockSectionScore {
  correct: number;
  total: number;
}

export interface MockExamResult {
  id: string;
  completedAt: string;
  score: number;
  total: number;
  sectionScores: Record<N5Section, MockSectionScore>;
  wrongQuestionIds: string[];
}

export interface N5Progress {
  grammarCompletedLessonIds: string[];
  grammarWrongQuestionIds: string[];
  readingCompletedPassageIds: string[];
  mockExamResults: MockExamResult[];
}

export type N5Tab = 'grammar' | 'reading' | 'mock' | 'review';

export type N5ReviewQuestion =
  | { source: 'grammar'; question: N5Question }
  | { source: 'mock'; question: MockQuestion };

export interface N5ProgressActions {
  completeGrammarLesson: (lessonId: string) => void;
  recordGrammarAnswer: (questionId: string, correct: boolean) => boolean;
  completeReadingPassage: (passageId: string) => void;
  saveMockExamResult: (result: MockExamResult) => void;
}
