// 일본어 TTS 성공·실패와 공통 오류 이벤트를 검증하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { SPEECH_ERROR_EVENT, speakJapanese } from '../src/utils/tts.ts';

class UtteranceMock {
  lang = '';
  rate = 1;
  voice: unknown = null;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  text: string;
  constructor(text: string) {
    this.text = text;
  }
}

function installWindow(context: test.TestContext, value: Record<string, unknown>) {
  Object.defineProperty(globalThis, 'window', { value, configurable: true });
  Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', { value: UtteranceMock, configurable: true });
  context.after(() => {
    Reflect.deleteProperty(globalThis, 'window');
    Reflect.deleteProperty(globalThis, 'SpeechSynthesisUtterance');
  });
}

function countErrorEvents(target: EventTarget): () => number {
  let count = 0;
  target.addEventListener(SPEECH_ERROR_EVENT, () => { count += 1; });
  return () => count;
}

test('TTS를 지원하지 않으면 false와 함께 오류 이벤트를 발생한다', (context) => {
  const events = new EventTarget();
  const errorCount = countErrorEvents(events);
  installWindow(context, { dispatchEvent: (event: Event) => events.dispatchEvent(event) });
  assert.equal(speakJapanese('あ'), false);
  assert.equal(errorCount(), 1);
});

test('로드된 음성 중 일본어 음성이 없으면 재생하지 않고 안내한다', (context) => {
  const events = new EventTarget();
  const errorCount = countErrorEvents(events);
  let speakCalled = false;
  installWindow(context, {
    dispatchEvent: (event: Event) => events.dispatchEvent(event),
    SpeechSynthesisUtterance: UtteranceMock,
    speechSynthesis: {
      cancel: () => {},
      getVoices: () => [{ lang: 'en-US' }],
      speak: () => { speakCalled = true; },
    },
  });
  assert.equal(speakJapanese('あ'), false);
  assert.equal(speakCalled, false);
  assert.equal(errorCount(), 1);
});

test('음성 목록이 비었으면 기본 처리에 맡기고 재생 오류도 알린다', (context) => {
  const events = new EventTarget();
  const errorCount = countErrorEvents(events);
  let spoken: UtteranceMock | null = null;
  installWindow(context, {
    dispatchEvent: (event: Event) => events.dispatchEvent(event),
    SpeechSynthesisUtterance: UtteranceMock,
    speechSynthesis: {
      cancel: () => {},
      getVoices: () => [],
      speak: (utterance: UtteranceMock) => { spoken = utterance; },
    },
  });
  assert.equal(speakJapanese('こんにちは', 2), true);
  assert.ok(spoken);
  assert.equal(spoken.lang, 'ja-JP');
  assert.equal(spoken.rate, 1.2);
  assert.equal(errorCount(), 0);
  spoken.onerror?.();
  assert.equal(errorCount(), 1);
});
