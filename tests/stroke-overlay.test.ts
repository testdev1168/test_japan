// 가나 윤곽 글자의 중앙 정렬과 획순 경로 렌더링을 검증하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

test('윤곽 가나는 캔버스 중앙에 오고 획순 경로는 그대로 렌더링한다', async (context) => {
  const server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });
  context.after(() => server.close());
  const { StrokeOverlay } = await server.ssrLoadModule('/src/components/kana/StrokeOverlay.tsx');

  const outline = renderToString(createElement(StrokeOverlay, { kana: 'え' }));
  assert.ok(outline.includes('x="50"'));
  assert.ok(outline.includes('y="50"'));
  assert.ok(outline.includes('text-anchor="middle"'));
  assert.ok(outline.includes('dominant-baseline="central"'));

  const strokes = renderToString(createElement(StrokeOverlay, {
    kana: 'え',
    strokes: ['M 10 10 L 90 90'],
  }));
  assert.ok(strokes.includes('<path'));
  assert.ok(!strokes.includes('<text'));
});
