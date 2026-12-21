import test from 'node:test';
import assert from 'node:assert/strict';
import { loadProgress, resetProgress, saveProgress } from '../src/utils/storage.ts';
import { createWordProgress } from '../src/utils/srs.ts';
import { makeProgress } from './helpers.ts';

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

test('기존 v2 진도를 읽고 새 학습 필드를 기본값으로 채운다', () => {
  const values = installStorage();
  values.set('jp-vocab-progress-v2', JSON.stringify({
    xp: 30,
    memorizedWordIds: ['w-neko'],
    favoriteWordIds: ['w-inu'],
    dailyActivity: { '2026-01-01': { memorized: 2, quizCount: 3, quizCorrect: 2, kanaPractice: 1 } },
  }));
  const progress = loadProgress();
  assert.equal(progress.xp, 30);
  assert.deepEqual(progress.memorizedWordIds, ['w-neko']);
  assert.deepEqual(progress.wordProgress, {});
  assert.deepEqual(progress.completedLessonIds, []);
  assert.equal(progress.settings.onboarded, false);
  assert.equal(progress.settings.showKoreanReading, true);
  assert.equal(progress.dailyActivity['2026-01-01'].reviews, 0);
  assert.equal(progress.dailyActivity['2026-01-01'].kanaScoreCount, 0);
});

test('손상된 v3는 유효한 v2로 읽고 온전한 v3은 기존 우선순위를 유지한다', () => {
  const values = installStorage();
  values.set('jp-vocab-progress-v3', '{손상된 JSON');
  values.set('jp-vocab-progress-v2', JSON.stringify({ xp: 77, memorizedWordIds: ['w-neko'] }));
  assert.equal(loadProgress().xp, 77);

  values.set('jp-vocab-progress-v3', JSON.stringify({ xp: 10 }));
  values.set('jp-vocab-progress-v2', JSON.stringify({ xp: 99 }));
  assert.equal(loadProgress().xp, 10);
});

test('SRS와 설정이 저장된 v3 데이터를 그대로 복원한다', () => {
  installStorage();
  const wordProgress = createWordProgress('w-neko', '2026-01-01');
  const progress = makeProgress({
    wordProgress: { 'w-neko': wordProgress },
    settings: { onboarded: true, goal: 'travel', level: 'elementary', dailyMinutes: 20, showKoreanReading: false },
  });
  saveProgress(progress);
  const restored = loadProgress();
  assert.equal(restored.settings.goal, 'travel');
  assert.equal(restored.settings.dailyMinutes, 20);
  assert.equal(restored.settings.showKoreanReading, false);
  assert.deepEqual(restored.wordProgress['w-neko'], wordProgress);
});

test('초기화는 현재와 이전 저장 키를 모두 삭제한다', () => {
  const values = installStorage();
  values.set('jp-vocab-progress-v2', '{}');
  values.set('jp-vocab-progress-v3', '{}');
  resetProgress();
  assert.equal(values.has('jp-vocab-progress-v2'), false);
  assert.equal(values.has('jp-vocab-progress-v3'), false);
});
