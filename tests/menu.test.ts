// 사이드바와 하단 메뉴의 이름·짧은 라벨·라우팅을 검증하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

test('메뉴는 전체 이름과 모바일 짧은 라벨 및 N5 항목을 표시한다', async (context) => {
  const server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });
  context.after(() => server.close());

  const [menuModule, sidebarModule, bottomModule] = await Promise.all([
    server.ssrLoadModule('/src/components/layout/menu.ts'),
    server.ssrLoadModule('/src/components/layout/Sidebar.tsx'),
    server.ssrLoadModule('/src/components/layout/BottomNav.tsx'),
  ]);
  const kanaItem = menuModule.MENU_ITEMS.find((entry: { view: string }) => entry.view === 'kana');
  const n5Item = menuModule.MENU_ITEMS.find((entry: { view: string }) => entry.view === 'n5');
  assert.equal(kanaItem.label, '히라가나·가타카나');
  assert.equal(kanaItem.shortLabel, '가나');
  assert.equal(kanaItem.icon, '가');
  assert.equal(n5Item.label, 'N5 종합');
  assert.equal(n5Item.shortLabel, 'N5');
  assert.equal(menuModule.isView('n5'), true);
  assert.equal(menuModule.isView('unknown'), false);

  const sidebar = renderToString(createElement(sidebarModule.Sidebar, {
    current: 'n5',
    onNavigate: () => {},
    onOpenSettings: () => {},
  }));
  const bottom = renderToString(createElement(bottomModule.BottomNav, {
    current: 'n5',
    onNavigate: () => {},
  }));
  assert.ok(sidebar.includes('히라가나·가타카나'));
  assert.ok(sidebar.includes('N5 종합'));
  assert.ok(sidebar.includes('>가</span>'));
  assert.equal(sidebar.match(/aria-current="page"/g)?.length, 1);
  assert.ok(bottom.includes('>가나</span>'));
  assert.ok(bottom.includes('>N5</span>'));
  assert.ok(bottom.includes(`repeat(${menuModule.MENU_ITEMS.length}, minmax(0, 1fr))`));
  assert.ok(bottom.includes('text-center leading-tight'));
  assert.ok(bottom.includes('aria-current="page"'));
  assert.ok(bottom.includes('safe-area-inset-bottom'));
});
