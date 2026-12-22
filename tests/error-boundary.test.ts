// 오류 경계의 정상 렌더링·오류 상태·복구 UI를 검증하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

test('오류 경계는 정상 자식을 유지하고 예외 시 오류 상태로 전환한다', async (context) => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  context.after(() => server.close());
  const { ErrorBoundary } = await server.ssrLoadModule('/src/components/ui/ErrorBoundary.tsx');
  const html = renderToString(createElement(ErrorBoundary, { children: createElement('p', null, '정상 화면') }));
  assert.ok(html.includes('정상 화면'));
  assert.deepEqual(ErrorBoundary.getDerivedStateFromError(new Error('테스트')), { hasError: true });
});

test('홈 복구는 같은 예외를 즉시 다시 렌더링하지 않고 화면 이동에 위임한다', async (context) => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  context.after(() => server.close());
  const { ErrorBoundary } = await server.ssrLoadModule('/src/components/ui/ErrorBoundary.tsx');
  let homeCalled = false;
  const boundary = new ErrorBoundary({ children: null, onHome: () => { homeCalled = true; } });
  boundary.state = { hasError: true };
  (boundary as unknown as { handleHome: () => void }).handleHome();
  assert.equal(homeCalled, true);
  assert.deepEqual(boundary.state, { hasError: true });
});

test('전역 홈 복구는 오류 주소를 대시보드로 교체하고 새로고침한다', async (context) => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  context.after(() => server.close());
  const { ErrorBoundary } = await server.ssrLoadModule('/src/components/ui/ErrorBoundary.tsx');
  const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const calls: string[] = [];
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      location: {
        pathname: '/index.html',
        search: '?from=error',
        replace: (url: string) => calls.push(`replace:${url}`),
        reload: () => calls.push('reload'),
      },
    },
  });
  context.after(() => {
    if (windowDescriptor) Object.defineProperty(globalThis, 'window', windowDescriptor);
    else Reflect.deleteProperty(globalThis, 'window');
  });

  const boundary = new ErrorBoundary({ children: null });
  boundary.state = { hasError: true };
  (boundary as unknown as { handleHome: () => void }).handleHome();
  assert.deepEqual(calls, ['replace:/index.html?from=error#/dashboard', 'reload']);
});

test('복구 화면은 오류 안내와 홈·새로고침 버튼을 제공한다', async (context) => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  context.after(() => server.close());
  const { ErrorFallback } = await server.ssrLoadModule('/src/components/ui/ErrorFallback.tsx');
  const html = renderToString(createElement(ErrorFallback, {
    title: '가나 학습을 표시하지 못했어요',
    onHome: () => {},
    onReload: () => {},
  }));
  assert.ok(html.includes('role="alert"'));
  assert.ok(html.includes('가나 학습을 표시하지 못했어요'));
  assert.ok(html.includes('홈으로 이동'));
  assert.ok(html.includes('새로고침'));
});
