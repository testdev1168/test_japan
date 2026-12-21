// 영속 상태 훅의 공통화와 기존 저장 함수 연결을 검증하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('단어와 N5 진행 훅은 usePersistedState를 공통으로 사용한다', async () => {
  const [progress, n5Progress, shared] = await Promise.all([
    readFile(new URL('../src/hooks/useProgress.ts', import.meta.url), 'utf8'),
    readFile(new URL('../src/hooks/useN5Progress.ts', import.meta.url), 'utf8'),
    readFile(new URL('../src/hooks/usePersistedState.ts', import.meta.url), 'utf8'),
  ]);
  assert.ok(progress.includes('usePersistedState<UserProgress>(loadProgress, saveProgress)'));
  assert.ok(n5Progress.includes('usePersistedState<N5Progress>(loadN5Progress, saveN5Progress)'));
  assert.ok(!progress.includes('useRef'));
  assert.ok(!n5Progress.includes('useRef'));
  assert.ok(shared.includes('stateRef.current = next'));
  assert.ok(shared.includes('save(next)'));
  assert.ok(shared.includes('return next'));
});
