// 문법·최신 모의시험 오답의 문제 매핑과 잘못된 ID 필터링을 확인하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import type { MockExamResult, N5Progress } from '../src/types/n5.ts';
import { getLatestMockExamResult, getN5ReviewQuestions } from '../src/utils/n5-review.ts';
import { recordGrammarAnswerWithStatus } from '../src/utils/n5-progress.ts';

function mockResult(id: string, wrongQuestionIds: string[], completedAt = '2026-01-01T00:00:00.000Z'): MockExamResult {
  return {
    id,
    completedAt,
    score: 20 - wrongQuestionIds.length,
    total: 20,
    wrongQuestionIds,
    sectionScores: {
      vocabulary: { correct: 5, total: 5 },
      grammar: { correct: 5, total: 5 },
      reading: { correct: 5, total: 5 },
      listening: { correct: 5, total: 5 },
    },
  };
}

function progress(overrides: Partial<N5Progress> = {}): N5Progress {
  return {
    grammarCompletedLessonIds: [],
    grammarWrongQuestionIds: [],
    readingCompletedPassageIds: [],
    mockExamResults: [],
    ...overrides,
  };
}

test('문법과 최신 모의시험의 네 영역 오답을 실제 문제로 연결한다', () => {
  const items = getN5ReviewQuestions(progress({
    grammarWrongQuestionIds: ['g-wa-1', 'g-wa-1', 'deleted-grammar'],
    mockExamResults: [
      mockResult('latest', ['mock-vocab-1', 'mock-g-wa-1', 'mock-r-daily-1', 'mock-l-cafe-1', 'deleted-mock', 'mock-vocab-1']),
      mockResult('older', ['mock-vocab-2']),
    ],
  }));
  assert.deepEqual(items.map((item) => item.question.id), [
    'g-wa-1',
    'mock-vocab-1',
    'mock-g-wa-1',
    'mock-r-daily-1',
    'mock-l-cafe-1',
  ]);
  assert.equal(items[0].source, 'grammar');
  assert.ok(items.slice(1).every((item) => item.source === 'mock'));
  assert.equal(items.some((item) => item.question.id === 'mock-vocab-2'), false);

  const listening = items.find((item) => item.question.id === 'mock-l-cafe-1');
  assert.ok(listening?.source === 'mock');
  assert.equal(listening.question.section, 'listening');
  assert.ok(listening.question.audioText);
  const reading = items.find((item) => item.question.id === 'mock-r-daily-1');
  assert.ok(reading?.source === 'mock');
  assert.ok(reading.question.passageJapanese);
});

test('오답이 없거나 최신 결과에 없으면 이전 기록과 알 수 없는 ID를 부활시키지 않는다', () => {
  assert.deepEqual(getN5ReviewQuestions(progress()), []);
  const items = getN5ReviewQuestions(progress({
    grammarWrongQuestionIds: ['unknown'],
    mockExamResults: [mockResult('latest', []), mockResult('older', ['mock-vocab-1'])],
  }));
  assert.deepEqual(items, []);
});

test('배열 순서가 달라도 완료 시각이 가장 최근인 모의시험 오답을 선택한다', () => {
  const older = mockResult('older', ['mock-vocab-2'], '2026-01-01T00:00:00.000Z');
  const newer = mockResult('newer', ['mock-vocab-1'], '2026-02-01T00:00:00.000Z');
  const state = progress({ mockExamResults: [older, newer] });
  assert.equal(getLatestMockExamResult(state)?.id, 'newer');
  assert.deepEqual(getN5ReviewQuestions(state).map((item) => item.question.id), ['mock-vocab-1']);
});

test('문법 답안 저장 성공과 실패를 복습 훅에 구분해 전달한다', () => {
  const state = progress({ grammarWrongQuestionIds: ['g-wa-1'] });
  const saved = recordGrammarAnswerWithStatus((update) => update(state), 'g-wa-1', true);
  const failed = recordGrammarAnswerWithStatus((update) => {
    update(state);
    return state;
  }, 'g-wa-1', true);
  assert.equal(saved, true);
  assert.equal(failed, false);
});
