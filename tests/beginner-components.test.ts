import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

const normalizeHtml = (html: string) => html.replace(/<!--.*?-->/g, '');

test('발음 설정·치트시트·활용 힌트가 화면에 반영되고 퀴즈 정답을 노출하지 않는다', async (context) => {
  const server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });
  context.after(() => server.close());

  const [studyModule, practiceModule, cheatSheetModule, dataModule, progressModule] = await Promise.all([
    server.ssrLoadModule('/src/components/practice/WordStudySession.tsx'),
    server.ssrLoadModule('/src/components/practice/PracticeSession.tsx'),
    server.ssrLoadModule('/src/components/kana/PronunciationCheatSheet.tsx'),
    server.ssrLoadModule('/src/data/index.ts'),
    server.ssrLoadModule('/src/utils/storage.ts'),
  ]);
  const word = dataModule.ALL_WORDS.find((candidate: { id: string }) => candidate.id === 'w-taberu');
  assert.ok(word);
  const visibleProgress = progressModule.createDefaultProgress();
  const hiddenProgress = {
    ...visibleProgress,
    settings: { ...visibleProgress.settings, showKoreanReading: false },
  };
  const studyProps = {
    words: [word],
    onRate: () => {},
    onToggleFavorite: () => {},
    onRecordKanaPractice: () => {},
    onExit: () => {},
    onShowKoreanReadingChange: () => {},
  };

  const visibleStudy = normalizeHtml(renderToString(createElement(studyModule.WordStudySession, {
    ...studyProps,
    progress: visibleProgress,
  })));
  assert.ok(visibleStudy.includes(word.reading));
  assert.ok(visibleStudy.includes('aria-checked="true"'));
  assert.ok(visibleStudy.includes('활용 힌트'));
  assert.ok(visibleStudy.includes('食べます'));

  const hiddenStudy = normalizeHtml(renderToString(createElement(studyModule.WordStudySession, {
    ...studyProps,
    progress: hiddenProgress,
  })));
  assert.ok(!hiddenStudy.includes(word.reading));
  assert.ok(hiddenStudy.includes(word.kanaReading));
  assert.ok(hiddenStudy.includes('aria-checked="false"'));
  assert.ok(hiddenStudy.includes('食べます'));

  const cheatSheet = normalizeHtml(renderToString(createElement(cheatSheetModule.PronunciationCheatSheet, {
    open: true,
    onClose: () => {},
  })));
  for (const text of ['기초 발음 규칙 요약', '장음', '촉음', '발음', '탁음·반탁음', '요음', 'コーヒー', 'きって', 'こんばん', 'がっこう', 'きゃく']) {
    assert.ok(cheatSheet.includes(text), text);
  }
  assert.ok(cheatSheet.includes('role="dialog"'));

  const makeQuestion = (kind: string) => ({
    id: `${kind}-1`,
    wordId: word.id,
    kind,
    prompt: kind === 'reverse' ? word.meaning : word.japanese,
    instruction: '테스트 문제',
    options: [kind === 'reverse' ? word.japanese : word.meaning],
    answer: kind === 'reverse' ? word.japanese : word.meaning,
    acceptedAnswers: [],
    explanation: '테스트 설명',
  });
  const practiceProps = {
    title: '테스트',
    progress: hiddenProgress,
    onAnswer: () => {},
    onExit: () => {},
    onRestart: () => {},
    onComplete: () => {},
    onShowKoreanReadingChange: () => {},
  };
  const multipleChoice = normalizeHtml(renderToString(createElement(practiceModule.PracticeSession, {
    ...practiceProps,
    questions: [makeQuestion('multiple-choice')],
  })));
  assert.ok(multipleChoice.includes('한글 발음 표시'));
  assert.ok(multipleChoice.includes(word.kanaReading));
  assert.ok(!multipleChoice.includes(word.reading));

  const reverse = normalizeHtml(renderToString(createElement(practiceModule.PracticeSession, {
    ...practiceProps,
    questions: [makeQuestion('reverse')],
  })));
  assert.ok(!reverse.includes(word.kanaReading));
  assert.ok(!reverse.includes(word.reading));
});
