// N5 문법 학습 데이터를 조회하는 모듈
import type { GrammarLesson, N5Question } from '../../types/n5.ts';
import { GRAMMAR_EXPRESSIONS } from './grammar-expressions.ts';
import { GRAMMAR_PARTICLES } from './grammar-particles.ts';

export const GRAMMAR_LESSONS: GrammarLesson[] = [...GRAMMAR_PARTICLES, ...GRAMMAR_EXPRESSIONS];

export function getGrammarLessonById(lessonId: string): GrammarLesson | undefined {
  return GRAMMAR_LESSONS.find((lesson) => lesson.id === lessonId);
}

export function getGrammarQuestionById(questionId: string): N5Question | undefined {
  return GRAMMAR_LESSONS.flatMap((lesson) => lesson.questions).find((question) => question.id === questionId);
}
