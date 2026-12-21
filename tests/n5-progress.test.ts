// N5 진행 갱신과 모의시험 채점·시간 표시를 검증하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import type { MockExamResult, MockQuestion } from '../src/types/n5.ts';
import { createDefaultN5Progress } from '../src/utils/n5-storage.ts';
import {
  completeGrammarLesson,
  completeReadingPassage,
  recordGrammarAnswer,
  saveMockExamResult,
} from '../src/utils/n5-progress.ts';
import { calculateRemainingSeconds, formatRemainingSeconds, scoreMockExam } from '../src/utils/mock-exam.ts';

const questions: MockQuestion[] = [
  { id: 'v', section: 'vocabulary', prompt: 'v', options: ['a', 'b'], answer: 'a', explanation: 'v' },
  { id: 'g', section: 'grammar', prompt: 'g', options: ['a', 'b'], answer: 'a', explanation: 'g' },
  { id: 'r', section: 'reading', prompt: 'r', options: ['a', 'b'], answer: 'a', explanation: 'r' },
  { id: 'l', section: 'listening', prompt: 'l', options: ['a', 'b'], answer: 'a', explanation: 'l' },
];

test('문법 완료와 오답 해결 및 지문 완료는 중복 없이 갱신한다', () => {
  const initial = createDefaultN5Progress();
  const completed = completeGrammarLesson(completeGrammarLesson(initial, 'lesson-1'), 'lesson-1');
  assert.deepEqual(completed.grammarCompletedLessonIds, ['lesson-1']);
  const wrong = recordGrammarAnswer(completed, 'question-1', false);
  assert.deepEqual(wrong.grammarWrongQuestionIds, ['question-1']);
  const corrected = recordGrammarAnswer(wrong, 'question-1', true);
  assert.deepEqual(corrected.grammarWrongQuestionIds, []);
  const reading = completeReadingPassage(completeReadingPassage(corrected, 'passage-1'), 'passage-1');
  assert.deepEqual(reading.readingCompletedPassageIds, ['passage-1']);
});

test('모의시험은 미응답을 포함해 오답과 영역별 점수를 계산한다', () => {
  const result = scoreMockExam(questions, { v: 'a', g: 'b' }, '2026-01-01T00:00:00.000Z', 'mock-1');
  assert.equal(result.score, 1);
  assert.equal(result.total, 4);
  assert.deepEqual(result.wrongQuestionIds, ['g', 'r', 'l']);
  assert.deepEqual(result.sectionScores.vocabulary, { correct: 1, total: 1 });
  assert.deepEqual(result.sectionScores.grammar, { correct: 0, total: 1 });
  assert.deepEqual(result.sectionScores.reading, { correct: 0, total: 1 });
  assert.deepEqual(result.sectionScores.listening, { correct: 0, total: 1 });
});

test('모의시험 기록은 최근 20개를 유지하고 같은 ID는 교체한다', () => {
  let progress = createDefaultN5Progress();
  for (let index = 0; index < 25; index += 1) {
    const result: MockExamResult = {
      id: `mock-${index}`,
      completedAt: '2026-01-01T00:00:00.000Z',
      score: index,
      total: 20,
      sectionScores: scoreMockExam([], {}).sectionScores,
      wrongQuestionIds: [],
    };
    progress = saveMockExamResult(progress, result);
  }
  assert.equal(progress.mockExamResults.length, 20);
  assert.equal(progress.mockExamResults[0].id, 'mock-24');
  const replacement = { ...progress.mockExamResults[0], score: 99 };
  progress = saveMockExamResult(progress, replacement);
  assert.equal(progress.mockExamResults.length, 20);
  assert.equal(progress.mockExamResults[0].score, 99);
});

test('남은 시간은 절대 종료 시각으로 계산하고 분과 초로 표시한다', () => {
  assert.equal(calculateRemainingSeconds(10_000, 1_000), 9);
  assert.equal(calculateRemainingSeconds(10_000, 1_001), 9);
  assert.equal(calculateRemainingSeconds(10_000, 10_000), 0);
  assert.equal(calculateRemainingSeconds(10_000, 11_000), 0);
  assert.equal(formatRemainingSeconds(900), '15:00');
  assert.equal(formatRemainingSeconds(65), '01:05');
  assert.equal(formatRemainingSeconds(-1), '00:00');
});
