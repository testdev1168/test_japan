// 학습·연습 서브 해시의 직접 진입, 기존 주소 호환, 히스토리 복원 연결을 확인하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createLearnHash, createPracticeHash, parseHashRoute } from '../src/utils/hash-route.ts';

test('4탭 경로는 화면과 서브 탭을 복원하고 기존 주소를 새 구조로 연결한다', () => {
  assert.deepEqual(parseHashRoute('#/dashboard'), { view: 'dashboard', learnTab: 'kana', practiceTab: 'srs' });
  assert.deepEqual(parseHashRoute('#/learn'), { view: 'learn', learnTab: 'kana', practiceTab: 'srs' });
  assert.deepEqual(parseHashRoute(createLearnHash('grammar')), { view: 'learn', learnTab: 'grammar', practiceTab: 'srs' });
  assert.deepEqual(parseHashRoute(createLearnHash('kanji')), { view: 'learn', learnTab: 'kanji', practiceTab: 'srs' });
  assert.deepEqual(parseHashRoute(createPracticeHash('drills')), { view: 'practice', learnTab: 'kana', practiceTab: 'drills' });
  assert.deepEqual(parseHashRoute(createPracticeHash('mock')), { view: 'practice', learnTab: 'kana', practiceTab: 'mock' });
  assert.deepEqual(parseHashRoute('#/words'), { view: 'words', learnTab: 'kana', practiceTab: 'srs' });
  assert.deepEqual(parseHashRoute('#/quiz'), { view: 'quiz', learnTab: 'kana', practiceTab: 'srs' });

  assert.deepEqual(parseHashRoute('#/kana'), { view: 'learn', learnTab: 'kana', practiceTab: 'srs' });
  assert.deepEqual(parseHashRoute('#/n5'), { view: 'learn', learnTab: 'grammar', practiceTab: 'srs' });
  assert.deepEqual(parseHashRoute('#/n5/reading'), { view: 'learn', learnTab: 'reading', practiceTab: 'srs' });
  assert.deepEqual(parseHashRoute('#/n5/mock'), { view: 'practice', learnTab: 'kana', practiceTab: 'mock' });
  assert.deepEqual(parseHashRoute('#/n5/review'), { view: 'practice', learnTab: 'kana', practiceTab: 'srs' });
  assert.deepEqual(parseHashRoute('#/drills'), { view: 'practice', learnTab: 'kana', practiceTab: 'drills' });

  assert.deepEqual(parseHashRoute('#/learn/unknown'), { view: 'learn', learnTab: 'kana', practiceTab: 'srs' });
  assert.deepEqual(parseHashRoute('#/unknown'), { view: 'dashboard', learnTab: 'kana', practiceTab: 'srs' });
});

test('뒤로가기 해시 변경이 화면과 서브 탭을 함께 복원하도록 연결한다', async () => {
  const history = ['#/learn/kana', '#/learn/grammar', '#/practice/drills', '#/practice/mock'];
  assert.deepEqual(
    history.map(parseHashRoute).map((route) => `${route.view}/${route.learnTab}/${route.practiceTab}`),
    ['learn/kana/srs', 'learn/grammar/srs', 'practice/kana/drills', 'practice/kana/mock'],
  );

  const [hookSource, appSource] = await Promise.all([
    readFile(new URL('../src/hooks/useHashRoute.ts', import.meta.url), 'utf8'),
    readFile(new URL('../src/App.tsx', import.meta.url), 'utf8'),
  ]);
  assert.ok(hookSource.includes("window.addEventListener('hashchange', onHashChange)"));
  assert.ok(hookSource.includes('const onHashChange = () => setRoute(routeFromHash())'));
  assert.ok(hookSource.includes('window.location.hash = target'));
  assert.ok(hookSource.includes("window.history.replaceState(null, '', '#/dashboard')"));
  assert.ok(!hookSource.includes('window.history.pushState'));
  assert.ok(appSource.includes('activeTab={learnTab}'));
  assert.ok(appSource.includes('onTabChange={navigateLearn}'));
  assert.ok(appSource.includes('activeTab={practiceTab}'));
  assert.ok(appSource.includes('onTabChange={navigatePractice}'));
});
