import test, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

async function createTestServer(context: TestContext) {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  context.after(() => server.close());
  return server;
}

function installStorage() {
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
    removeItem: (key: string) => { values.delete(key); },
    clear: () => { values.clear(); },
    key: (index: number) => [...values.keys()][index] ?? null,
    get length() { return values.size; },
  } as Storage;
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
  return values;
}

test('영속 상태는 최신 값으로 연속 갱신하고 저장 실패는 반영하지 않는다', async (context) => {
  const server = await createTestServer(context);
  const { usePersistedState } = await server.ssrLoadModule('/src/hooks/usePersistedState.ts');
  let api;
  let fail = false;
  const saves: number[] = [];

  function Harness() {
    api = usePersistedState(() => ({ count: 0 }), (next) => {
      saves.push(next.count);
      return !fail;
    });
    return createElement('span', null, api.state.count);
  }

  renderToString(createElement(Harness));
  assert.equal(api.update((current) => ({ count: current.count + 1 })).count, 1);
  fail = true;
  assert.equal(api.update((current) => ({ count: current.count + 1 })).count, 1);
  fail = false;
  assert.equal(api.update((current) => ({ count: current.count + 1 })).count, 2);
  assert.deepEqual(saves, [1, 2, 2]);
});

test('상태 복원은 저장 여부를 선택하고 실패 시 이전 값을 유지한다', async (context) => {
  const server = await createTestServer(context);
  const { usePersistedState } = await server.ssrLoadModule('/src/hooks/usePersistedState.ts');
  let api;
  let fail = false;
  const saves: number[] = [];

  function Harness() {
    api = usePersistedState(() => ({ count: 0 }), (next) => {
      saves.push(next.count);
      return !fail;
    });
    return createElement('span', null, api.state.count);
  }

  renderToString(createElement(Harness));
  api.replace({ count: 4 }, false);
  assert.deepEqual(saves, []);
  assert.equal(api.update((current) => ({ count: current.count + 1 })).count, 5);
  fail = true;
  api.replace({ count: 9 });
  fail = false;
  assert.equal(api.update((current) => ({ count: current.count + 1 })).count, 6);
  assert.deepEqual(saves, [5, 9, 6]);
});

test('단어와 N5 훅은 공통 영속 상태를 실제 저장소에 반영한다', async (context) => {
  const values = installStorage();
  const server = await createTestServer(context);
  const [{ useProgress }, { useN5Progress }] = await Promise.all([
    server.ssrLoadModule('/src/hooks/useProgress.ts'),
    server.ssrLoadModule('/src/hooks/useN5Progress.ts'),
  ]);
  let progressApi;
  let n5Api;

  function Harness() {
    progressApi = useProgress();
    n5Api = useN5Progress();
    return createElement('span', null, 'ready');
  }

  renderToString(createElement(Harness));
  progressApi.toggleMemorized('w-neko');
  n5Api.actions.completeGrammarLesson('lesson-1');

  const userProgress = JSON.parse(values.get('jp-vocab-progress-v3')!);
  const n5Progress = JSON.parse(values.get('jp-vocab-n5-progress-v1')!);
  assert.deepEqual(userProgress.memorizedWordIds, ['w-neko']);
  assert.deepEqual(n5Progress.grammarCompletedLessonIds, ['lesson-1']);
});
