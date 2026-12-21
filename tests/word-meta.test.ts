// 단어 메타데이터와 전 단어 예문 범위를 검증하는 테스트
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

test('혼입 문자와 오독을 수정해도 기존 단어 ID는 유지한다', () => {
  const words = Object.fromEntries(ALL_WORDS.map((word) => [word.id, word]));
  assert.equal(words['w-asatte']?.reading, '아삿테');
  assert.equal(words['w-eakon']?.reading, '에어컨');
  assert.equal(words['w-teeburu']?.reading, '테이부루');
  assert.equal(words['w-shoubousho']?.reading, '쇼보쇼');
  assert.equal(words['w-eakon']?.romaji, 'eakon');
  assert.equal(words['w-teeburu']?.romaji, 'teeburu');
  assert.equal(words['w-gogen']?.romaji, 'gozen');
  assert.equal(words['w-eikan']?.romaji, 'eigakan');
  assert.equal(words['w-tenin']?.romaji, "ten'in");
});

test('AI 번역 검토로 확인한 한국어 예문을 수정한다', () => {
  const examples = Object.fromEntries(ALL_WORDS.map((word) => [word.id, word.examples[0]?.korean]));
  assert.equal(examples['w-ohayou-gozaimasu'], '좋은 아침이에요. 오늘은 날씨가 좋네요.');
  assert.equal(examples['w-konnichiwa'], '안녕하세요, 미니 씨.');
  assert.equal(examples['w-konbanwa'], '좋은 저녁이에요. 푹 쉬세요.');
  assert.equal(examples['w-arigatou'], '고마워, 도움이 됐어.');
  assert.equal(examples['w-ganbatte'], '시험 잘 보세요. 힘내세요.');
  assert.equal(examples['w-tadaima'], '다녀왔습니다. 오늘은 피곤했어.');
  assert.equal(examples['w-okaerinasai'], '어서 들어오세요. 늦었네.');
  assert.equal(examples['w-wakaru'], '일본어를 이해하다.');
  assert.equal(examples['w-suru'], '뭐 해?');
});

test('전 단어의 예문은 검토 상태를 구분하고 빈칸 문제로 사용할 수 있다', () => {
  const enriched = ALL_WORDS.filter((word) => word.contentStatus === 'enriched');
  assert.equal(enriched.length, ALL_WORDS.length);
  for (const word of enriched) {
    assert.ok(word.examples.length > 0, word.id);
    assert.ok(word.examples.every((example) => example.japanese && example.korean), word.id);
  }
  const questions = createPracticeQuestions('cloze', enriched, ALL_WORDS);
  assert.equal(questions.length, ALL_WORDS.length);
  assert.ok(questions.every((question) => question.prompt.includes('____')));

  const examples = ALL_WORDS.flatMap((word) => word.examples);
  assert.equal(examples.filter((example) => example.reviewStatus === 'ai_reviewed').length, 88);
  assert.equal(examples.filter((example) => example.reviewStatus === 'ai_draft').length, 365);
});

test('동사와 형용사 예문은 변화 규칙 힌트를 함께 제공한다', () => {
  const words = Object.fromEntries(ALL_WORDS.map((word) => [word.id, word]));
  assert.match(words['w-taberu']?.examples[0]?.conjugationHint ?? '', /食べます/);
  assert.match(words['w-iku']?.examples[0]?.conjugationHint ?? '', /行きます/);
  assert.match(words['w-oishii']?.examples[0]?.conjugationHint ?? '', /おいしかった/);
  assert.match(words['w-ii-yoi']?.examples[0]?.conjugationHint ?? '', /よかった/);
  assert.equal(words['w-ramen']?.examples[0]?.conjugationHint, undefined);
});
