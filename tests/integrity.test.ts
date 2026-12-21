import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  compareWordData,
  inspectGeneratedWordData,
  inspectWordData,
  inspectWordRow,
} from '../scripts/content-qa/integrity.mjs';

const ruleIds = (findings: Array<{ ruleId: string }>) => findings.map((item) => item.ruleId);

test('정상 단어 행과 이모지 ZWJ는 무결성 검사를 통과한다', () => {
  assert.deepEqual(inspectWordRow('友達 | 토모다치 | 친구 | tomodachi | 기타 | 🧑‍🤝‍🧑 | '), []);
  assert.deepEqual(inspectWordRow('エアコン | 에어컨 | 에어컨 | eakon | 일상·사물 | ❄️ | '), []);
});

test('한글 읽기의 키릴 문자를 탐지한다', () => {
  const findings = inspectWordData('エアコン | 에акон | 에어컨 | eakon | 일상·사물 | ❄️ | ');
  assert.ok(ruleIds(findings).includes('cyrillic_character'));
});

test('한글 읽기의 가나와 한자 혼입을 탐지한다', () => {
  const katakana = inspectWordRow('テーブル | 테ブル | 테이블 | teeburu | 일상·사물 | 🍽️ | ');
  const mixed = inspectWordRow('消防署 | 쇼보ショ | 소방서 | shoubousho | 장소·여행 | 🚒 | ');
  assert.ok(ruleIds(katakana).includes('reading_script_mismatch'));
  assert.ok(ruleIds(mixed).includes('reading_script_mismatch'));
});

test('알려진 오독과 이전 교정값의 재발을 탐지한다', () => {
  const findings = inspectWordRow('明後日 | 앗테 | 모레 | asatte | 날짜·시간 | 🌤️ | ');
  assert.ok(ruleIds(findings).includes('known_reading_mismatch'));
  assert.equal(findings.find((item) => item.ruleId === 'known_reading_mismatch')?.proposedValue, '아삿테');
  const legacy = inspectWordRow('午前 | 고젠 | 오전 | gogen | 날짜·시간 | 🕐 | ');
  assert.ok(ruleIds(legacy).includes('known_romaji_mismatch'));
});

test('생성 파일의 읽기 오류는 잡고 이모지 ZWJ는 오탐하지 않는다', () => {
  const generated = "  { id: 'w-tomodachi', japanese: '友達', reading: '토モダチ', meaning: '친구', romaji: 'tomodachi', category: '기타', emoji: '🧑‍🤝‍🧑', memorized: false },";
  const findings = inspectGeneratedWordData(generated);
  assert.ok(ruleIds(findings).includes('reading_script_mismatch'));
  assert.equal(ruleIds(findings).includes('invisible_character'), false);
});

test('두 원문 파일은 줄 끝 공백만 달라도 같은 내용으로 비교한다', () => {
  const left = '犬 | 이누 | 개 | inu | 동물 | 🐕 | \n';
  assert.deepEqual(compareWordData(left, left.replace(' | \n', ' |\n')), []);
  const findings = compareWordData(left, left.replace('이누', '이누다'));
  assert.ok(ruleIds(findings).includes('data_file_mismatch'));
});

test('현재 원문과 생성 파일 전체는 무결성 검사를 통과한다', async () => {
  const [words, vocab, generated] = await Promise.all([
    readFile(new URL('../words.txt', import.meta.url), 'utf8'),
    readFile(new URL('../vocab-n5.txt', import.meta.url), 'utf8'),
    readFile(new URL('../src/data/index.ts', import.meta.url), 'utf8'),
  ]);
  assert.deepEqual(inspectWordData(words), []);
  assert.deepEqual(inspectWordData(vocab), []);
  assert.deepEqual(inspectGeneratedWordData(generated), []);
  assert.deepEqual(compareWordData(words, vocab), []);
});
