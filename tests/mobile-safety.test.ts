import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

test('필기 캔버스는 터치 스크롤을 막고 고정 SRS 바만 safe-area 패딩을 사용한다', async (context) => {
  const css = await readFile(new URL('../src/globals.css', import.meta.url), 'utf8');
  assert.match(css, /\.kana-write-canvas\s*\{[^}]*touch-action:\s*none;/s);

  const server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });
  context.after(() => server.close());
  const [ratingModule, kanaPracticeModule, kanaModule] = await Promise.all([
    server.ssrLoadModule('/src/components/practice/SrsRatingBar.tsx'),
    server.ssrLoadModule('/src/components/kana/KanaPractice.tsx'),
    server.ssrLoadModule('/src/data/kana.ts'),
  ]);

  const fixedBar = renderToString(createElement(ratingModule.SrsRatingBar, { fixed: true, onRate: () => {} }));
  assert.ok(fixedBar.includes('safe-area-inset-bottom'));
  const inlineBar = renderToString(createElement(ratingModule.SrsRatingBar, { onRate: () => {} }));
  assert.ok(!inlineBar.includes('safe-area-inset-bottom'));

  const practice = renderToString(createElement(kanaPracticeModule.KanaPractice, {
    chars: kanaModule.HIRAGANA,
    onRecordPractice: () => {},
  }));
  assert.ok(practice.includes('kana-write-canvas'));
  assert.ok(practice.includes('touch-none'));
});
