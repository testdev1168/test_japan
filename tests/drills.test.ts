import test from 'node:test';
import assert from 'node:assert/strict';
import { DRILL_SETS, getDrillSet } from '../src/data/drills/index.ts';
import { NUMBERS_DRILL } from '../src/data/drills/numbers.ts';
import { COUNTERS_DRILL } from '../src/data/drills/counters.ts';
import { DEMONSTRATIVES_DRILL } from '../src/data/drills/demonstratives.ts';
import { CONJUGATIONS_DRILL } from '../src/data/drills/conjugations.ts';
import { KANA_DRILL } from '../src/data/drills/kana.ts';
import { DICTATION_DRILL } from '../src/data/drills/dictation.ts';
import { isDrillAnswerCorrect, normalizeDrillInput } from '../src/utils/drill.ts';

test('연습 드릴 6종은 고유 id와 4지선다 보기·정답을 갖춘다', () => {
  assert.equal(DRILL_SETS.length, 6);
  assert.deepEqual(
    DRILL_SETS.map((set) => set.kind),
    ['numbers', 'counters', 'demonstratives', 'conjugations', 'kana', 'dictation'],
  );
  assert.equal(new Set(DRILL_SETS.map((set) => set.kind)).size, 6);
  for (const set of DRILL_SETS) {
    assert.ok(set.questions.length > 0, set.kind);
    const ids = set.questions.map((question) => question.id);
    assert.equal(new Set(ids).size, ids.length, `${set.kind}의 문제 id가 중복됩니다`);
    for (const question of set.questions) {
      assert.ok(question.prompt.length > 0, question.id);
      assert.ok(question.explanation.length > 0, question.id);
      if (set.mode === 'choice') {
        assert.ok(question.options, question.id);
        assert.equal(question.options!.length, 4, question.id);
        assert.equal(new Set(question.options).size, 4, question.id);
        assert.ok(question.options!.includes(question.answer), question.id);
      } else {
        assert.equal(question.options, undefined, question.id);
        assert.ok(question.audio, question.id);
        assert.ok(isDrillAnswerCorrect(question, question.answer), question.id);
      }
    }
  }
  assert.equal(getDrillSet('numbers')?.title, NUMBERS_DRILL.title);
  assert.equal(getDrillSet('dictation')?.mode, 'typing');
});

test('숫자 드릴은 시·분 불규칙 읽기를 정확히 채점한다', () => {
  const find = (id: string) => NUMBERS_DRILL.questions.find((question) => question.id === id)!;
  assert.equal(find('time-hour-4').answer, 'よじ');
  assert.equal(find('time-hour-9').answer, 'くじ');
  assert.equal(find('time-hour-7').answer, 'しちじ');
  assert.ok(isDrillAnswerCorrect(find('time-hour-7'), 'ななじ'));
  assert.equal(isDrillAnswerCorrect(find('time-hour-4'), 'よんじ'), false);
  assert.equal(find('time-minute-3').answer, 'さんぷん');
  assert.equal(find('time-minute-1').answer, 'いっぷん');
  assert.equal(NUMBERS_DRILL.questions.length, 22);
});

test('조수사 드릴은 사람·나이·개수·장수와 고유 수사를 다룬다', () => {
  const find = (id: string) => COUNTERS_DRILL.questions.find((question) => question.id === id)!;
  assert.equal(find('counter-人-1').answer, 'ひとり');
  assert.equal(find('counter-人-2').answer, 'ふたり');
  assert.equal(find('counter-人-4').answer, 'よにん');
  assert.equal(find('counter-歳-20').answer, 'はたち');
  assert.equal(find('counter-個-1').answer, 'いっこ');
  assert.equal(find('counter-枚-1').answer, 'いちまい');
  assert.equal(find('native-10').answer, 'とお');
  assert.ok(COUNTERS_DRILL.table);
});

test('지시어 드릴은 こ·そ·あ·ど 네 열의 쓰임을 구분한다', () => {
  const find = (id: string) => DEMONSTRATIVES_DRILL.questions.find((question) => question.id === id)!;
  assert.equal(find('demonstrative-2-こ').answer, 'ここ');
  assert.equal(find('demonstrative-2-あ').answer, 'あそこ');
  assert.equal(find('demonstrative-0-ど').answer, 'どの');
  assert.equal(find('demonstrative-3-そ').answer, 'そちら');
  assert.equal(DEMONSTRATIVES_DRILL.questions.length, 16);
});

test('형용사 활용 드릴은 규칙과 불규칙 활용을 모두 포함한다', () => {
  const find = (id: string) => CONJUGATIONS_DRILL.questions.find((question) => question.id === id)!;
  assert.equal(find('conjugation-たかい-negative').answer, '高くない');
  assert.equal(find('conjugation-たかい-past').answer, '高かった');
  assert.equal(find('conjugation-いい-negative').answer, 'よくない');
  assert.equal(find('conjugation-いい-past').answer, 'よかった');
  assert.equal(find('conjugation-しずか-modifier').answer, '静かな');
  assert.equal(find('conjugation-しずか-negative').answer, '静かじゃない');
});

test('가나 변환 드릴은 히라가나에 대응하는 가타카나를 정답으로 둔다', () => {
  const find = (id: string) => KANA_DRILL.questions.find((question) => question.id === id)!;
  assert.equal(find('kana-to-katakana-あ').answer, 'ア');
  assert.equal(find('kana-to-katakana-き').answer, 'キ');
  assert.ok(KANA_DRILL.questions.every((question) => /^[\u30A0-\u30FF]$/u.test(question.answer)));
});

test('받아쓰기는 히라가나·로마자·표기 모두를 정답으로 인정하고 입력을 정규화한다', () => {
  const question = DICTATION_DRILL.questions[0];
  assert.ok(question.audio);
  for (const candidate of [question.answer, ...(question.accepts ?? [])]) {
    assert.ok(isDrillAnswerCorrect(question, candidate), candidate);
  }
  assert.equal(isDrillAnswerCorrect(question, 'でたらめなこたえ'), false);
  assert.equal(isDrillAnswerCorrect(question, '   '), false);
  assert.equal(normalizeDrillInput('  TaBeRu  '), 'taberu');
  assert.equal(normalizeDrillInput('た・べる'), 'たべる');
});
