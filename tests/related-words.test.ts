// 관련 단어 버튼의 상세 모달 전환 연결과 렌더링을 확인하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

test('관련 단어 칩은 버튼이며 클릭 시 모달을 유지한 채 선택 단어를 교체한다', async (context) => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  context.after(() => server.close());
  const [detailModule, dataModule] = await Promise.all([
    server.ssrLoadModule('/src/components/words/WordDetail.tsx'),
    server.ssrLoadModule('/src/data/index.ts'),
  ]);
  const word = dataModule.ALL_WORDS.find((candidate: { relatedWordIds: string[] }) => candidate.relatedWordIds.length > 0);
  assert.ok(word);
  const related = dataModule.getWordById(word.relatedWordIds[0]);
  assert.ok(related);
  const html = renderToString(createElement(detailModule.WordDetail, {
    word,
    favorite: false,
    memorized: false,
    onClose: () => {},
    onToggleFavorite: () => {},
    onToggleMemorized: () => {},
    onSelectWord: () => {},
    showKoreanReading: true,
  }));
  assert.ok(html.includes('함께 배우면 좋은 단어'));
  assert.ok(html.includes('상세 보기'));
  assert.ok(html.includes(related.japanese));
  assert.ok(html.includes('tabindex="-1"'));

  const [detailSource, bookSource] = await Promise.all([
    readFile(new URL('../src/components/words/WordDetail.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../src/components/words/WordBookView.tsx', import.meta.url), 'utf8'),
  ]);
  assert.ok(detailSource.includes('onClick={() => onSelectWord(related)}'));
  assert.ok(detailSource.includes('}, [word.id]);'));
  assert.ok(detailSource.includes('dialog?.focus({ preventScroll: true })'));
  assert.ok(bookSource.includes('onSelectWord={setSelectedWord}'));
  assert.ok(!bookSource.includes('onSelectWord={() => setSelectedWord(null)}'));
});
