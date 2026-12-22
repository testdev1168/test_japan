// JSON 백업의 왕복·검증 실패·원자적 롤백과 저장소 런타임 검증을 확인하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import type { N5Progress } from '../src/types/n5.ts';
import { emptyDailyActivity } from '../src/utils/activity.ts';
import {
  createProgressBackup,
  importProgressBackup,
  parseProgressBackup,
  serializeProgressBackup,
} from '../src/utils/backup.ts';
import { N5_PROGRESS_STORAGE_KEY, saveN5Progress } from '../src/utils/n5-storage.ts';
import { createWordProgress } from '../src/utils/srs.ts';
import { loadProgress, PROGRESS_STORAGE_KEY, saveProgress } from '../src/utils/storage.ts';
import { makeProgress } from './helpers.ts';

function installStorage() {
  const values = new Map<string, string>();
  let failNextKey: string | null = null;
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (failNextKey === key) {
        failNextKey = null;
        throw new Error('임시 저장 실패');
      }
      values.set(key, value);
    },
    removeItem: (key: string) => { values.delete(key); },
    clear: () => values.clear(),
    key: (index: number) => [...values.keys()][index] ?? null,
    get length() { return values.size; },
  } as Storage;
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
  return { values, storage, failNext: (key: string) => { failNextKey = key; } };
}

function makeBackup() {
  const userProgress = makeProgress({
    xp: 120,
    streak: 4,
    dailyActivity: {
      '2026-01-01': { ...emptyDailyActivity(), reviews: 3, quizCount: 3, quizCorrect: 2 },
    },
    wordProgress: { 'w-neko': createWordProgress('w-neko', '2026-01-01') },
  });
  const n5Progress: N5Progress = {
    grammarCompletedLessonIds: ['grammar-1'],
    grammarWrongQuestionIds: ['grammar-q1'],
    readingCompletedPassageIds: ['reading-1'],
    mockExamResults: [{
      id: 'mock-1',
      completedAt: '2026-01-01T00:00:00.000Z',
      score: 18,
      total: 20,
      wrongQuestionIds: ['mock-q1', 'mock-q2'],
      sectionScores: {
        vocabulary: { correct: 5, total: 5 },
        grammar: { correct: 4, total: 5 },
        reading: { correct: 5, total: 5 },
        listening: { correct: 4, total: 5 },
      },
    }],
  };
  return createProgressBackup(userProgress, n5Progress, '2026-01-02T00:00:00.000Z');
}

test('단어와 N5 진도는 하나의 버전된 JSON으로 왕복 복원된다', () => {
  const { values } = installStorage();
  const backup = makeBackup();
  const raw = serializeProgressBackup(backup);
  assert.deepEqual(parseProgressBackup(raw), backup);
  const result = importProgressBackup(raw);
  assert.equal(result.ok, true);
  assert.deepEqual(JSON.parse(values.get(PROGRESS_STORAGE_KEY)!), backup.userProgress);
  assert.deepEqual(JSON.parse(values.get(N5_PROGRESS_STORAGE_KEY)!), backup.n5Progress);
});

test('잘못된 백업은 두 저장소의 기존 데이터를 전혀 바꾸지 않는다', () => {
  const valid = makeBackup() as unknown as Record<string, unknown>;
  const wrongUser = structuredClone(valid);
  (wrongUser.userProgress as Record<string, unknown>).xp = '많음';
  const wrongN5 = structuredClone(valid);
  (wrongN5.n5Progress as Record<string, unknown>).grammarWrongQuestionIds = [null];
  const wrongVersion = { ...valid, version: 2 };
  const cases = ['{잘못된 JSON', '{}', JSON.stringify(wrongUser), JSON.stringify(wrongN5), JSON.stringify(wrongVersion)];

  for (const raw of cases) {
    const { values } = installStorage();
    values.set(PROGRESS_STORAGE_KEY, '기존-단어-데이터');
    values.set(N5_PROGRESS_STORAGE_KEY, '기존-N5-데이터');
    const result = importProgressBackup(raw);
    assert.equal(result.ok, false);
    assert.equal(values.get(PROGRESS_STORAGE_KEY), '기존-단어-데이터');
    assert.equal(values.get(N5_PROGRESS_STORAGE_KEY), '기존-N5-데이터');
  }
});

test('의미상 잘못된 백업은 저장소를 변경하지 않고 거부한다', () => {
  const valid = makeBackup();
  const invalidExportedAt = structuredClone(valid);
  invalidExportedAt.exportedAt = '어제';
  const invalidCompletedAt = structuredClone(valid);
  invalidCompletedAt.n5Progress.mockExamResults[0].completedAt = 'not-a-date';
  const invalidScore = structuredClone(valid);
  invalidScore.n5Progress.mockExamResults[0].score = 999;
  const invalidSectionScore = structuredClone(valid);
  invalidSectionScore.n5Progress.mockExamResults[0].sectionScores.vocabulary.correct = 99;
  const fractionalScore = structuredClone(valid);
  fractionalScore.n5Progress.mockExamResults[0].score = 18.5;
  const inconsistentSectionTotal = structuredClone(valid);
  inconsistentSectionTotal.n5Progress.mockExamResults[0].total = 21;
  inconsistentSectionTotal.n5Progress.mockExamResults[0].wrongQuestionIds = ['mock-q1', 'mock-q2', 'mock-q3'];
  const inconsistentCorrectTotal = structuredClone(valid);
  inconsistentCorrectTotal.n5Progress.mockExamResults[0].sectionScores.grammar.correct = 3;
  const invalidWrongCount = structuredClone(valid);
  invalidWrongCount.n5Progress.mockExamResults[0].wrongQuestionIds = ['mock-q1'];
  const tooManyResults = structuredClone(valid);
  tooManyResults.n5Progress.mockExamResults = Array.from({ length: 21 }, (_, index) => ({
    ...structuredClone(valid.n5Progress.mockExamResults[0]),
    id: `mock-${index}`,
  }));

  const cases = [
    invalidExportedAt,
    invalidCompletedAt,
    invalidScore,
    invalidSectionScore,
    fractionalScore,
    inconsistentSectionTotal,
    inconsistentCorrectTotal,
    invalidWrongCount,
    tooManyResults,
  ];
  for (const backup of cases) {
    const { values } = installStorage();
    values.set(PROGRESS_STORAGE_KEY, '기존-단어-데이터');
    values.set(N5_PROGRESS_STORAGE_KEY, '기존-N5-데이터');
    const result = importProgressBackup(serializeProgressBackup(backup));
    assert.equal(result.ok, false);
    assert.equal(values.get(PROGRESS_STORAGE_KEY), '기존-단어-데이터');
    assert.equal(values.get(N5_PROGRESS_STORAGE_KEY), '기존-N5-데이터');
  }

  const twentyResults = structuredClone(valid);
  twentyResults.n5Progress.mockExamResults = Array.from({ length: 20 }, (_, index) => ({
    ...structuredClone(valid.n5Progress.mockExamResults[0]),
    id: `mock-${index}`,
  }));
  assert.ok(parseProgressBackup(serializeProgressBackup(twentyResults)));
});

test('두 번째 저장소 쓰기가 실패하면 첫 번째 저장소도 이전 값으로 롤백한다', () => {
  const { values, failNext } = installStorage();
  values.set(PROGRESS_STORAGE_KEY, '기존-단어-데이터');
  values.set(N5_PROGRESS_STORAGE_KEY, '기존-N5-데이터');
  failNext(N5_PROGRESS_STORAGE_KEY);
  const result = importProgressBackup(serializeProgressBackup(makeBackup()));
  assert.equal(result.ok, false);
  assert.ok(result.message.includes('기존 데이터를 복구했습니다'));
  assert.equal(values.get(PROGRESS_STORAGE_KEY), '기존-단어-데이터');
  assert.equal(values.get(N5_PROGRESS_STORAGE_KEY), '기존-N5-데이터');
});

test('이전 값 읽기조차 실패하면 쓰기 전에 복원을 중단한다', () => {
  const { values, storage } = installStorage();
  values.set(PROGRESS_STORAGE_KEY, '기존-단어-데이터');
  values.set(N5_PROGRESS_STORAGE_KEY, '기존-N5-데이터');
  const getItem = storage.getItem;
  const setItem = storage.setItem;
  let writes = 0;
  storage.getItem = (key: string) => {
    if (key === N5_PROGRESS_STORAGE_KEY) throw new Error('읽기 실패');
    return getItem(key);
  };
  storage.setItem = (key: string, value: string) => {
    writes += 1;
    setItem(key, value);
  };
  const result = importProgressBackup(serializeProgressBackup(makeBackup()));
  assert.equal(result.ok, false);
  assert.ok(result.message.includes('복원을 시작하지 않았어요'));
  assert.equal(writes, 0);
  assert.equal(values.get(PROGRESS_STORAGE_KEY), '기존-단어-데이터');
  assert.equal(values.get(N5_PROGRESS_STORAGE_KEY), '기존-N5-데이터');
});

test('롤백까지 실패하면 데이터 안전을 단정하지 않고 복구 확인을 안내한다', () => {
  const { values, storage } = installStorage();
  values.set(PROGRESS_STORAGE_KEY, '기존-단어-데이터');
  values.set(N5_PROGRESS_STORAGE_KEY, '기존-N5-데이터');
  const setItem = storage.setItem;
  let userWrites = 0;
  let n5Failed = false;
  storage.setItem = (key: string, value: string) => {
    if (key === PROGRESS_STORAGE_KEY) {
      userWrites += 1;
      if (userWrites === 2) throw new Error('롤백 실패');
    }
    if (key === N5_PROGRESS_STORAGE_KEY && !n5Failed) {
      n5Failed = true;
      throw new Error('두 번째 쓰기 실패');
    }
    setItem(key, value);
  };
  const result = importProgressBackup(serializeProgressBackup(makeBackup()));
  assert.equal(result.ok, false);
  assert.ok(result.message.includes('복구 확인이 필요해요'));
  assert.notEqual(values.get(PROGRESS_STORAGE_KEY), '기존-단어-데이터');
  assert.equal(values.get(N5_PROGRESS_STORAGE_KEY), '기존-N5-데이터');
});

test('읽기는 과거 필드를 보정하고 쓰기는 잘못된 런타임 값을 거부한다', () => {
  const { values } = installStorage();
  values.set(PROGRESS_STORAGE_KEY, JSON.stringify({
    xp: '잘못된 값',
    memorizedWordIds: ['w-neko', 3],
    dailyActivity: { '2026-01-01': { memorized: 2, reviews: '잘못된 값' } },
    settings: { goal: '알 수 없음', dailyMinutes: -5 },
  }));
  const restored = loadProgress();
  assert.equal(restored.xp, 0);
  assert.deepEqual(restored.memorizedWordIds, ['w-neko']);
  assert.equal(restored.dailyActivity['2026-01-01'].memorized, 2);
  assert.equal(restored.dailyActivity['2026-01-01'].reviews, 0);
  assert.equal(restored.settings.goal, 'jlpt');
  assert.equal(restored.settings.dailyMinutes, 15);

  const backup = makeBackup();
  saveProgress(backup.userProgress);
  const beforeUser = values.get(PROGRESS_STORAGE_KEY);
  assert.equal(saveProgress({ ...backup.userProgress, xp: Number.NaN }), false);
  assert.equal(values.get(PROGRESS_STORAGE_KEY), beforeUser);
  saveN5Progress(backup.n5Progress);
  const beforeN5 = values.get(N5_PROGRESS_STORAGE_KEY);
  const invalidN5 = { ...backup.n5Progress, grammarWrongQuestionIds: [42] } as unknown as N5Progress;
  assert.equal(saveN5Progress(invalidN5), false);
  assert.equal(values.get(N5_PROGRESS_STORAGE_KEY), beforeN5);
});
