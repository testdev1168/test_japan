// N5 읽기·듣기 지문과 문제를 조회하는 모듈
import type { N5Question, ReadingPassage } from '../../types/n5.ts';
import { LISTENING_PASSAGES } from './listening-passages.ts';
import { READING_ONLY_PASSAGES } from './reading-passages.ts';

export const READING_PASSAGES: ReadingPassage[] = [...READING_ONLY_PASSAGES, ...LISTENING_PASSAGES];

export function getPassageById(passageId: string): ReadingPassage | undefined {
  return READING_PASSAGES.find((passage) => passage.id === passageId);
}

export function getPassageQuestionById(questionId: string): N5Question | undefined {
  return READING_PASSAGES.flatMap((passage) => passage.questions).find((question) => question.id === questionId);
}
