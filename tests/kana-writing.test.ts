import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_WORDS } from '../src/data/index.ts';
import { HIRAGANA, KATAKANA } from '../src/data/kana.ts';
import { countSkippedWritingCharacters, getWritingCharacters } from '../src/utils/kana-writing.ts';
import { createPracticeQuestions } from '../src/utils/practice.ts';
import { makeWord } from './helpers.ts';

test('기본 가나의 필기 획수를 교정한 값을 유지한다', () => {
  const characters = new Map([...HIRAGANA, ...KATAKANA].map((character) => [character.kana, character]));
  const expected = { ね: 2, ほ: 4, ウ: 3, キ: 3, ク: 2, シ: 3, チ: 3, ツ: 3, ニ: 2, レ: 1 };
  for (const [kana, strokeCount] of Object.entries(expected)) {
    assert.equal(characters.get(kana)?.strokeCount, strokeCount, kana);
  }
});

test('탁음과 작은 っ의 필기 획수를 기본 글자와 획순 표기에서 계산한다', () => {
  const word = makeWord('school', { kanaReading: 'がっこう' });
  const characters = getWritingCharacters(word);
  assert.deepEqual(characters.map((character) => character.kana), ['が', 'っ', 'こ', 'う']);
  assert.deepEqual(characters.map((character) => character.strokeCount), [5, 1, 2, 2]);
  assert.equal(countSkippedWritingCharacters(word), 0);
});

test('ガ타카나와 작은 ヤ行 및 장음도 원문과 획수를 유지해 제공한다', () => {
  const word = makeWord('shampoo', { kanaReading: 'シャンプー' });
  const characters = getWritingCharacters(word);
  assert.deepEqual(characters.map((character) => character.kana), ['シ', 'ャ', 'ン', 'プ', 'ー']);
  assert.deepEqual(characters.map((character) => character.strokeCount), [3, 2, 2, 2, 1]);
  assert.equal(countSkippedWritingCharacters(word), 0);
});

test('반탁점은 한 획으로 계산하고 작은 모음도 쓰기 대상에 포함한다', () => {
  const handakuten = makeWord('pan', { kanaReading: 'ぱぴぷぺぽ' });
  assert.deepEqual(getWritingCharacters(handakuten).map((character) => character.strokeCount), [4, 2, 5, 2, 5]);
  const smallVowels = makeWord('small-vowels', { kanaReading: 'ぁぃぅぇぉ' });
  assert.deepEqual(getWritingCharacters(smallVowels).map((character) => character.strokeCount), [3, 2, 2, 2, 3]);
});

test('복수 읽기는 첫 번째 읽기를 쓰기 가이드로 사용하고 미지원 문자는 건너뛴다', () => {
  const multiple = makeWord('what', { kanaReading: 'なん／なに' });
  assert.deepEqual(getWritingCharacters(multiple).map((character) => character.kana), ['な', 'ん']);
  const unsupported = makeWord('halfwidth-a', { kanaReading: 'ｱ' });
  assert.deepEqual(getWritingCharacters(unsupported), []);
  assert.equal(countSkippedWritingCharacters(unsupported), 1);
});

test('현재 N5 단어의 모든 읽기는 쓰기 가이드를 제공한다', () => {
  const missing = ALL_WORDS
    .filter((word) => countSkippedWritingCharacters(word) > 0)
    .map((word) => `${word.japanese}:${word.kanaReading}`);
  assert.deepEqual(missing, []);
});

test('단어 카드 모드는 객관식 문제를 만들지 않는다', () => {
  const word = makeWord('study');
  assert.deepEqual(createPracticeQuestions('study', [word], [word]), []);
});
