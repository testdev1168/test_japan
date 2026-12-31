// 주요 화면의 지연 로딩 선언과 로딩 UI를 검증하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

test('App은 네 주요 화면을 React.lazy와 Suspense로 분리한다', async () => {
  const source = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  for (const name of ['LearnHubView', 'PracticeHubView', 'WordBookView', 'QuizView']) {
    assert.match(source, new RegExp(`const ${name} = lazy\\(`), name);
  }
  assert.ok(source.includes('<Suspense fallback={<PageLoader />}'));
});

test('공통 로딩 화면은 상태 역할과 안내 문구를 제공한다', async (context) => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  context.after(() => server.close());
  const { PageLoader } = await server.ssrLoadModule('/src/components/ui/PageLoader.tsx');
  const html = renderToString(createElement(PageLoader));
  assert.ok(html.includes('role="status"'));
  assert.ok(html.includes('화면을 불러오고 있어요'));
});
