import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_WORDS } from '../src/data/index.ts';
import { createPracticeQuestions } from '../src/utils/practice.ts';

test('단어 데이터는 ID와 읽기가 비어 있지 않고 고유하다', () => {
  assert.equal(ALL_WORDS.length, 453);
  assert.equal(new Set(ALL_WORDS.map((word) => word.id)).size, ALL_WORDS.length);
  for (const word of ALL_WORDS) {
    assert.ok(word.kanaReading.length > 0, word.id);
    assert.doesNotMatch(word.kanaReading, /[a-z]/i, word.id);
    assert.ok(word.relatedWordIds.every((id) => id !== word.id && ALL_WORDS.some((candidate) => candidate.id === id)), word.id);
  }
});

test('주요 단어의 가나 읽기를 정확히 변환한다', () => {
  const readings = Object.fromEntries(ALL_WORDS.map((word) => [word.id, word.kanaReading]));
  assert.equal(readings['w-gakkou'], 'がっこう');
  assert.equal(readings['w-shucchou-suru'], 'しゅっちょうする');
  assert.equal(readings['w-ryouri-suru'], 'りょうりする');
  assert.equal(readings['w-konbanwa'], 'こんばんは');
  assert.equal(readings['w-koohii'], 'コーヒー');
  assert.equal(readings['w-nan-nani'], 'なん／なに');
  assert.equal(readings['w-gogen'], 'ごぜん');
  assert.equal(readings['w-eikan'], 'えいがかん');
  assert.equal(readings['w-tenin'], 'てんいん');
  assert.equal(ALL_WORDS.find((word) => word.id === 'w-tenin')?.romaji, "ten'in");
  assert.equal(ALL_WORDS.find((word) => word.id === 'w-daisuki')?.partOfSpeech, 'na-adjective');
});

test('확장 콘텐츠의 예문은 빈칸 문제로 사용할 수 있다', () => {
  const enriched = ALL_WORDS.filter((word) => word.contentStatus === 'enriched');
  assert.ok(enriched.length >= 80);
  for (const word of enriched) {
    assert.ok(word.examples.length > 0, word.id);
    assert.ok(word.examples.every((example) => example.japanese && example.korean), word.id);
  }
  const questions = createPracticeQuestions('cloze', enriched, ALL_WORDS);
  assert.equal(questions.length, enriched.length);
  assert.ok(questions.every((question) => question.prompt.includes('____')));
});
