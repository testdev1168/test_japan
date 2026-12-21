import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { parseCsv, toCsv } from '../scripts/content-qa/csv.mjs';
import { entriesForWord, loadDictionaryEntries } from '../scripts/content-qa/dictionary.mjs';
import { compareTranslation, inspectExample, inspectReading, textSimilarity } from '../scripts/content-qa/rules.mjs';
import { makeWord } from './helpers.ts';
import { ALL_WORDS } from '../src/data/index.ts';

test('문자 유사도는 동일한 문장과 다른 문장을 구분한다', () => {
  assert.equal(textSimilarity('学校に行く。', '学校に行く。'), 1);
  assert.ok(textSimilarity('学校に行く。', '全く違う文です。') < 0.35);
});

test('번역 비교는 숫자·의문·엔진 불일치를 찾는다', () => {
  const result = compareTranslation('3開を買う？', '세 개를 사요', '집에 돌아온다', '3開を買う？');
  const ruleIds = result.findings.map((item) => item.ruleId);
  assert.ok(ruleIds.includes('translation_number_mismatch'));
  assert.ok(ruleIds.includes('translation_question_mismatch'));
  assert.ok(ruleIds.includes('translation_engine_conflict'));
});

test('숫자 검사는 한자 숫자와 아라비아 숫자를 비교하고 고유어 수사는 오탐하지 않는다', () => {
  const numeric = (source: string, translated: string, back: string) => compareTranslation(source, translated, '', back)
    .findings.some((item) => item.ruleId === 'translation_number_mismatch');
  assert.equal(numeric('八時に起きます。', '8시에 일어납니다.', '八時に起きます。'), false);
  assert.equal(numeric('千二百円です。', '1,200원입니다.', '千二百円です。'), false);
  assert.equal(numeric('みかんを三つ食べました。', '귤 세 개를 먹었어요.', 'みかんを三つ食べました。'), false);
  assert.equal(numeric('一人います。', '한 명 있습니다.', '一人います。'), false);
  assert.equal(numeric('八時に起きます。', '9시에 일어납니다.', '八時に起きます。'), true);
  assert.equal(numeric('八時に起きます。', '8시에 일어납니다.', '九時に起きます。'), true);
});

test('すみません는 부정문으로 오탐하지 않고 실제 부정은 검사한다', () => {
  const apology = compareTranslation('すみません、トイレはどこですか。', '실례합니다, 화장실은 어디인가요?', '', 'すみません、トイレはどこですか。');
  assert.equal(apology.findings.some((item) => item.ruleId === 'translation_negation_mismatch'), false);
  const negation = compareTranslation('お金がありません。', '돈이 있습니다.', '', 'お金があります。');
  assert.equal(negation.findings.some((item) => item.ruleId === 'translation_negation_mismatch'), true);
  const lexicalAdjective = compareTranslation('あそこで遊ぶのは危ないです。', '저기서 노는 것은 위험합니다.', '', 'あそこで遊ぶのは危ないです。');
  assert.equal(lexicalAdjective.findings.some((item) => item.ruleId === 'translation_negation_mismatch'), false);
  const koreanNegation = compareTranslation('全然わかりません。', '전혀 모르겠습니다.', '', '全然わかりません。');
  assert.equal(koreanNegation.findings.some((item) => item.ruleId === 'translation_negation_mismatch'), false);
});

test('예문 검사는 대상 단어와 번역 증거를 확인한다', () => {
  const word = makeWord('school', { japanese: '学校', kanaReading: 'がっこう' });
  const example = { japanese: '学校に行く。', korean: '학교에 가다.' };
  const checked = inspectExample(word, example, { engineA: '학교에 가다.', engineB: '', backTranslation: '学校に行く。' });
  assert.equal(checked.status, 'machine_checked');
  assert.equal(inspectExample(word, example).status, 'review_needed');
  const missing = inspectExample(word, { japanese: '公園に行く。', korean: '공원에 가다.' }, { engineA: '공원에 가다.', engineB: '', backTranslation: '公園に行く。' });
  assert.equal(missing.status, 'conflict');
  assert.ok(missing.findings.some((item) => item.ruleId === 'example_target_missing'));
});

test('복수 읽기는 서로 다른 사전 항목에 있어도 함께 인정한다', () => {
  const word = makeWord('what', { japanese: '何', kanaReading: 'なん／なに', partOfSpeech: 'numeral' });
  const entries = [
    { id: '1', expressions: ['何'], readings: ['なに'], pos: ['n'] },
    { id: '2', expressions: ['何'], readings: ['なん'], pos: ['n'] },
  ];
  assert.equal(inspectReading(word, entries).status, 'dictionary_checked');
  assert.equal(inspectReading(word, entries.slice(0, 1)).status, 'review_needed');
  assert.equal(inspectReading(word, []).status, 'review_needed');
});

test('명사+する 복합어는 어간을 비교하고 する 단독 단어는 제외한다', () => {
  const compound = makeWord('study', { japanese: '勉強する', kanaReading: 'べんきょうする', partOfSpeech: 'verb' });
  const result = inspectReading(compound, [{ id: '1', expressions: ['勉強'], readings: ['べんきょう'], pos: ['n', 'vs'] }]);
  assert.equal(result.status, 'dictionary_checked');
  assert.deepEqual(result.proposedReadings, ['べんきょうする']);
  assert.ok(result.findings.some((item) => item.ruleId === 'suru_composite_match'));

  const standalone = makeWord('suru', { japanese: 'する', kanaReading: 'する', partOfSpeech: 'verb' });
  const standaloneResult = inspectReading(standalone, [{ id: '2', expressions: ['為る', 'する'], readings: ['する'], pos: ['v1'] }]);
  assert.equal(standaloneResult.status, 'dictionary_checked');
  assert.equal(standaloneResult.findings.some((item) => item.ruleId === 'reading_empty'), false);
});

test('품사 검사는 나형용사와 일반 명사를 구분한다', () => {
  const word = makeWord('like', { japanese: '大好き', kanaReading: 'だいすき', partOfSpeech: 'na-adjective' });
  const entries = [{ id: '1', expressions: ['大好き'], readings: ['だいすき'], pos: ['adj-na'] }];
  assert.equal(inspectReading(word, entries).status, 'dictionary_checked');
  assert.equal(inspectReading({ ...word, partOfSpeech: 'i-adjective' }, entries).status, 'review_needed');
});

test('사전 조회는 정확한 표기를 동음이의어보다 우선한다', () => {
  const exact = { id: 'exact', expressions: ['店員'], readings: ['てんいん'], pos: ['n'] };
  const homophone = { id: 'homophone', expressions: ['手仁'], readings: ['てにん'], pos: ['n'] };
  const entries = new Map([['店員', [exact]], ['てにん', [homophone]]]);
  const word = makeWord('clerk', { japanese: '店員', kanaReading: 'てにん' });
  assert.deepEqual(entriesForWord(entries, word), [exact]);

  const stem = { id: 'stem', expressions: ['勉強'], readings: ['べんきょう'], pos: ['n'] };
  const compoundEntries = new Map([['勉強', [stem]]]);
  const compound = makeWord('study', { japanese: '勉強する', kanaReading: 'べんきょうする' });
  assert.deepEqual(entriesForWord(compoundEntries, compound), [stem]);
});

test('가나 전용 표기는 동음이의어를 유지하고 통과한 읽기만 제안한다', () => {
  const word = makeWord('ramen', { japanese: 'ラーメン', kanaReading: 'ラーメン', partOfSpeech: 'noun' });
  const entries = [
    { id: '1', expressions: [], readings: ['ラーメン'], pos: ['n'], matchedAsExpression: false, matchedAsReading: true },
    { id: '2', expressions: ['拉麵'], readings: ['ラーメン', 'らあめん'], pos: ['n'], matchedAsExpression: false, matchedAsReading: true },
  ];
  const entriesByTarget = new Map([['ラーメン', entries]]);
  assert.equal(entriesForWord(entriesByTarget, word).length, 2);
  const result = inspectReading(word, entries);
  assert.equal(result.status, 'dictionary_checked');
  assert.deepEqual(result.proposedReadings, ['ラーメン']);
});

test('AI 보조 검토는 453개 예문 전체의 번역·역번역과 비교 판정을 포함한다', async () => {
  const rows = parseCsv(await readFile(new URL('../reports/ai-translations.csv', import.meta.url), 'utf8'));
  const expectedIds = ALL_WORDS.flatMap((word) => word.examples.map((_, index) => `${word.id}:example:${index}`));
  assert.equal(expectedIds.length, 453);
  assert.equal(rows.length, expectedIds.length);
  assert.deepEqual(new Set(rows.map((row) => row.item_id)), new Set(expectedIds));
  for (const row of rows) {
    assert.equal(row.provider, 'AI_DIRECT', row.item_id);
    assert.ok(row.engine_a, row.item_id);
    assert.ok(row.back_translation, row.item_id);
    assert.equal(row.engine_b, '', row.item_id);
    assert.equal(row.error, '', row.item_id);
    assert.ok(['aligned', 'corrected', 'review_needed'].includes(row.ai_review_status), row.item_id);
    if (row.ai_review_status !== 'aligned') assert.ok(row.ai_review_note, row.item_id);
  }
  assert.equal(rows.filter((row) => row.ai_review_status === 'corrected').length, 25);
  assert.match(rows.find((row) => row.item_id === 'w-ganbatte:example:0')?.ai_review_note ?? '', /자연스러운 요청 표현/);
});

test('CSV는 쉼표·따옴표·줄바꿈을 왕복 변환한다', () => {
  const rows = [{ id: '1', text: 'hello, "world"\nnext' }];
  const parsed = parseCsv(toCsv(rows, ['id', 'text']));
  assert.deepEqual(parsed, rows);
});

test('JMdict XML 스트림에서 읽기·품사·뜻을 파싱한다', async () => {
  const directory = join(process.cwd(), '.cache', `qa-test-${process.pid}`);
  await mkdir(directory, { recursive: true });
  const filePath = join(directory, 'sample.gz');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<JMdict>\n<entry>\n<ent_seq>1440670</ent_seq>\n<k_ele><keb>店員</keb></k_ele>\n<r_ele><reb>てんいん</reb></r_ele>\n<sense><pos>&n;</pos><gloss>shop assistant</gloss></sense>\n</entry>\n</JMdict>\n`;
  try {
    await writeFile(filePath, gzipSync(xml));
    const entries = await loadDictionaryEntries(filePath, ['店員']);
    assert.equal(entries.get('店員')?.[0].readings[0], 'てんいん');
    assert.equal(entries.get('店員')?.[0].pos[0], 'n');
    assert.equal(entries.get('店員')?.[0].glosses[0], 'shop assistant');
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
