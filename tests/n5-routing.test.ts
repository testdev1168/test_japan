// N5 서브 해시의 직접 진입·기존 주소 호환·히스토리 복원 연결을 확인하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createN5Hash, parseHashRoute } from '../src/utils/hash-route.ts';

test('N5 서브 경로는 탭을 복원하고 기존 #/n5는 문법 탭으로 유지한다', () => {
  assert.deepEqual(parseHashRoute('#/n5'), { view: 'n5', n5Tab: 'grammar' });
  assert.deepEqual(parseHashRoute('#/n5/'), { view: 'n5', n5Tab: 'grammar' });
  for (const tab of ['grammar', 'reading', 'mock', 'review'] as const) {
    assert.deepEqual(parseHashRoute(createN5Hash(tab)), { view: 'n5', n5Tab: tab });
  }
  assert.deepEqual(parseHashRoute('#/n5/unknown'), { view: 'dashboard', n5Tab: 'grammar' });
  assert.deepEqual(parseHashRoute('#/words'), { view: 'words', n5Tab: 'grammar' });
});

test('뒤로가기 해시 변경이 뷰와 N5 탭을 함께 복원하도록 연결한다', async () => {
  const history = ['#/n5/grammar', '#/n5/reading', '#/n5/mock', '#/n5/review'];
  assert.deepEqual(history.map(parseHashRoute).map((route) => route.n5Tab), ['grammar', 'reading', 'mock', 'review']);
  assert.deepEqual(history.slice().reverse().map(parseHashRoute).map((route) => route.n5Tab), ['review', 'mock', 'reading', 'grammar']);

  const [hookSource, appSource] = await Promise.all([
    readFile(new URL('../src/hooks/useHashRoute.ts', import.meta.url), 'utf8'),
    readFile(new URL('../src/App.tsx', import.meta.url), 'utf8'),
  ]);
  assert.ok(hookSource.includes("window.addEventListener('hashchange', onHashChange)"));
  assert.ok(hookSource.includes('const onHashChange = () => setRoute(routeFromHash())'));
  assert.ok(hookSource.includes('window.location.hash = target'));
  assert.ok(hookSource.includes("window.history.replaceState(null, '', '#/dashboard')"));
  assert.ok(!hookSource.includes('window.history.pushState'));
  assert.ok(appSource.includes('activeTab={n5Tab}'));
  assert.ok(appSource.includes('onTabChange={navigateN5}'));
});
