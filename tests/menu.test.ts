// 사이드바·하단 메뉴의 4개 탭 구성과 선형 아이콘 사용을 검증하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

test('메뉴는 4개 탭과 이모지 없는 단일 아이콘 키를 사용한다', async (context) => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  context.after(() => server.close());

  const [menuModule, sidebarModule, bottomModule] = await Promise.all([
    server.ssrLoadModule('/src/components/layout/menu.ts'),
    server.ssrLoadModule('/src/components/layout/Sidebar.tsx'),
    server.ssrLoadModule('/src/components/layout/BottomNav.tsx'),
  ]);

  const items = menuModule.MENU_ITEMS;
  assert.equal(items.length, 4);
  assert.deepEqual(items.map((item: { view: string }) => item.view), ['dashboard', 'learn', 'practice', 'words']);
  assert.deepEqual(items.map((item: { label: string }) => item.label), ['홈', '학습', '연습', '단어장']);
  assert.deepEqual(items.map((item: { icon: string }) => item.icon), ['home', 'learn', 'practice', 'words']);
  const emojiPattern = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  for (const item of items) {
    assert.ok(!emojiPattern.test(`${item.label}${item.shortLabel ?? ''}${item.icon}`), item.label);
  }

  assert.deepEqual(menuModule.LEARN_TABS.map((tab: { id: string }) => tab.id), ['kana', 'grammar', 'reading', 'kanji']);
  assert.deepEqual(menuModule.PRACTICE_TABS.map((tab: { id: string }) => tab.id), ['srs', 'drills', 'conversation', 'mock']);
  assert.equal(menuModule.isView('practice'), true);
  assert.equal(menuModule.isView('n5'), false);
  assert.equal(menuModule.isLearnTab('kanji'), true);
  assert.equal(menuModule.isPracticeTab('conversation'), true);

  const sidebar = renderToString(createElement(sidebarModule.Sidebar, {
    current: 'learn',
    onNavigate: () => {},
    onOpenSettings: () => {},
  }));
  const bottom = renderToString(createElement(bottomModule.BottomNav, {
    current: 'learn',
    onNavigate: () => {},
  }));

  for (const label of ['홈', '학습', '연습', '단어장']) {
    assert.ok(sidebar.includes(label), label);
    assert.ok(bottom.includes(label), label);
  }
  assert.ok(sidebar.includes('<svg'), '사이드바 아이콘이 벡터가 아닙니다');
  assert.ok(bottom.includes('<svg'), '하단 탭 아이콘이 벡터가 아닙니다');
  assert.ok(!emojiPattern.test(bottom.replace(/<[^>]*>/g, '')), '하단 탭에 이모지가 남아 있습니다');
  assert.equal(sidebar.match(/aria-current="page"/g)?.length, 1);
  assert.ok(bottom.includes(`repeat(${items.length}, minmax(0, 1fr))`));
  assert.ok(bottom.includes('min-h-14'));
  assert.ok(bottom.includes('bg-coral-soft'), '활성 탭 강조 배경이 없습니다');
  assert.ok(bottom.includes('safe-area-inset-bottom'));
});
