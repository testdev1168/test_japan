// 문법 예문 음성 버튼·읽기 설정과 공통 음성 실패 안내를 검증하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';
import { SPEECH_ERROR_MESSAGE } from '../src/utils/tts.ts';

test('문법 예문은 음성 버튼을 제공하고 설정에 따라 가나 읽기를 표시한다', async (context) => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  context.after(() => server.close());
  const { GrammarExampleList } = await server.ssrLoadModule('/src/components/n5/GrammarExampleList.tsx');
  const examples = [{ japanese: '私は学生です。', reading: 'わたしはがくせいです。', korean: '저는 학생입니다.' }];
  const visible = renderToString(createElement(GrammarExampleList, { examples, showKoreanReading: true }));
  assert.ok(visible.includes('私は学生です。'));
  assert.ok(visible.includes('わたしはがくせいです。'));
  assert.ok(visible.includes('저는 학생입니다.'));
  assert.ok(visible.includes('보통 속도로 듣기'));
  assert.ok(visible.includes('느린 속도로 듣기'));
  assert.ok(visible.includes('min-h-11'));

  const hidden = renderToString(createElement(GrammarExampleList, { examples, showKoreanReading: false }));
  assert.ok(hidden.includes('私は学生です。'));
  assert.ok(!hidden.includes('わたしはがくせいです。'));
  assert.ok(hidden.includes('저는 학생입니다.'));
  assert.ok(hidden.includes('보통 속도로 듣기'));
});

test('음성 실패 토스트는 짧은 안내와 닫기 버튼을 표시한다', async (context) => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  context.after(() => server.close());
  const { SpeechErrorToast } = await server.ssrLoadModule('/src/components/ui/SpeechErrorToast.tsx');
  const html = renderToString(createElement(SpeechErrorToast, { open: true, onDismiss: () => {} }));
  assert.ok(html.includes('role="alert"'));
  assert.ok(html.includes(SPEECH_ERROR_MESSAGE));
  assert.ok(html.includes('닫기'));
  assert.equal(renderToString(createElement(SpeechErrorToast, { open: false, onDismiss: () => {} })), '');
});
