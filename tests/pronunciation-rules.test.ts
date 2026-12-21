import test from 'node:test';
import assert from 'node:assert/strict';
import { PRONUNCIATION_RULES } from '../src/data/pronunciation-rules.ts';

test('기초 발음 치트시트는 다섯 규칙과 규칙별 대표 예시 두 개를 제공한다', () => {
  assert.deepEqual(PRONUNCIATION_RULES.map((rule) => rule.id), [
    'long-vowel',
    'small-tsu',
    'nasal-n',
    'voiced-sounds',
    'contracted-sounds',
  ]);
  assert.equal(new Set(PRONUNCIATION_RULES.map((rule) => rule.id)).size, 5);
  for (const rule of PRONUNCIATION_RULES) {
    assert.equal(rule.examples.length, 2, rule.id);
    assert.ok(rule.summary.length > 0, rule.id);
    for (const example of rule.examples) {
      assert.ok(example.japanese && example.sound && example.meaning, rule.id);
    }
  }
});
