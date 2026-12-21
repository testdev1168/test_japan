// Map 단어 조회와 단어장의 Set 조회 최적화를 검증하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ALL_WORDS, getWordById } from '../src/data/index.ts';

test('getWordById는 모든 단어의 동일 객체를 반환하고 없는 ID는 undefined를 반환한다', () => {
  for (const word of ALL_WORDS) assert.equal(getWordById(word.id), word, word.id);
  assert.equal(getWordById('missing-word'), undefined);
});

test('단어장은 배열 includes 대신 메모이제이션된 Set 조회를 사용한다', async () => {
  const source = await readFile(new URL('../src/components/words/WordBookView.tsx', import.meta.url), 'utf8');
  assert.ok(source.includes('useMemo(() => new Set(progress.memorizedWordIds)'));
  assert.ok(source.includes('useMemo(() => new Set(progress.favoriteWordIds)'));
  assert.ok(!source.includes('progress.memorizedWordIds.includes'));
  assert.ok(!source.includes('progress.favoriteWordIds.includes'));
  assert.ok(source.includes('memorizedIdSet.has(word.id)'));
  assert.ok(source.includes('favoriteIdSet.has(word.id)'));
});
