// N5 진행 상태의 브라우저 저장·복원·초기화를 검증하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultN5Progress, loadN5Progress, resetN5Progress, saveN5Progress } from '../src/utils/n5-storage.ts';
import { scoreMockExam } from '../src/utils/mock-exam.ts';

function installStorage() {
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
    removeItem: (key: string) => { values.delete(key); },
    clear: () => values.clear(),
    key: (index: number) => [...values.keys()][index] ?? null,
    get length() { return values.size; },
  } as Storage;
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
  return values;
}

test('N5 진행이 없으면 기본값을 반환하고 저장 후 복원한다', () => {
  installStorage();
  assert.deepEqual(loadN5Progress(), createDefaultN5Progress());
  const progress = {
    ...createDefaultN5Progress(),
    grammarCompletedLessonIds: ['lesson-1'],
    grammarWrongQuestionIds: ['question-1'],
    readingCompletedPassageIds: ['passage-1'],
    mockExamResults: [scoreMockExam([], {}, '2026-01-01T00:00:00.000Z', 'mock-1')],
  };
  saveN5Progress(progress);
  assert.deepEqual(loadN5Progress(), progress);
});

test('손상된 N5 저장 데이터는 기본값으로 안전하게 대체한다', () => {
  const values = installStorage();
  values.set('jp-vocab-n5-progress-v1', '{잘못된 JSON');
  assert.deepEqual(loadN5Progress(), createDefaultN5Progress());
});

test('형식상 유효한 JSON이라도 잘못된 진행 항목은 걸러낸다', () => {
  const values = installStorage();
  values.set('jp-vocab-n5-progress-v1', JSON.stringify({
    grammarCompletedLessonIds: ['lesson-1', null, 3],
    mockExamResults: [null, { id: 'incomplete' }],
  }));
  const progress = loadN5Progress();
  assert.deepEqual(progress.grammarCompletedLessonIds, ['lesson-1']);
  assert.deepEqual(progress.mockExamResults, []);
});

test('저장된 모의시험 기록도 날짜와 점수가 유효한 것만 복원한다', () => {
  const values = installStorage();
  const valid = scoreMockExam([], {}, '2026-01-01T00:00:00.000Z', 'valid');
  const invalidDate = { ...valid, id: 'invalid-date', completedAt: 'not-a-date' };
  const invalidScore = { ...valid, id: 'invalid-score', score: 1 };
  values.set('jp-vocab-n5-progress-v1', JSON.stringify({
    ...createDefaultN5Progress(),
    mockExamResults: [valid, invalidDate, invalidScore],
  }));

  const progress = loadN5Progress();
  assert.deepEqual(progress.mockExamResults, [valid]);
});

test('N5 초기화는 전용 저장 키만 삭제한다', () => {
  const values = installStorage();
  values.set('jp-vocab-n5-progress-v1', '{}');
  values.set('jp-vocab-progress-v3', '{}');
  resetN5Progress();
  assert.equal(values.has('jp-vocab-n5-progress-v1'), false);
  assert.equal(values.has('jp-vocab-progress-v3'), true);
});
