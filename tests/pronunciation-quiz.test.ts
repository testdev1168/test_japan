// 발음 읽기 퀴즈 생성과 가나 확장 학습 화면을 검증하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';
import { createPronunciationQuiz } from '../src/utils/pronunciation-quiz.ts';

function seededRandom(initialSeed: number): () => number {
  let seed = initialSeed;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

test('발음 퀴즈는 결정적이며 정답이 포함된 중복 없는 4지선다를 만든다', () => {
  const first = createPronunciationQuiz(seededRandom(42));
  const second = createPronunciationQuiz(seededRandom(42));
  assert.deepEqual(first, second);
  assert.equal(first.length, 10);
  assert.equal(new Set(first.map((question) => question.id)).size, 10);
  for (const question of first) {
    assert.equal(question.options.length, 4, question.id);
    assert.equal(new Set(question.options).size, 4, question.id);
    assert.ok(question.options.includes(question.answer), question.id);
    assert.ok(question.ruleTitle && question.summary && question.meaning, question.id);
  }
});

test('가나 화면은 기본 학습 다음에 확장 규칙·음성·읽기 퀴즈를 연결한다', async (context) => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  context.after(() => server.close());
  const { KanaView } = await server.ssrLoadModule('/src/components/kana/KanaView.tsx');
  const html = renderToString(createElement(KanaView, { onRecordPractice: () => {} }));
  for (const text of [
    '히라가나 표',
    '기초 규칙 요약',
    '확장 발음 규칙과 읽기 확인',
    '탁음·반탁음',
    '요음',
    '촉음',
    '장음',
    '발음 읽기 퀴즈',
    '보통 속도로 듣기',
    '다음 문제',
  ]) {
    assert.ok(html.includes(text), text);
  }
  assert.ok(html.indexOf('히라가나 표') < html.indexOf('확장 발음 규칙과 읽기 확인'));
  assert.ok(html.indexOf('확장 발음 규칙과 읽기 확인') < html.indexOf('발음 읽기 퀴즈'));
  assert.ok(!html.includes('정답이에요!'));
});
