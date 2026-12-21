// Quiz ProgressContext의 제공·소비와 App prop 제거를 검증하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';
import { makeProgress } from './helpers.ts';

const actions = {
  onStartSession: () => {},
  onExitSession: () => {},
  onRestartSession: () => {},
  onReroll: () => {},
  onReviewWord: () => {},
  onToggleFavorite: () => {},
  onRecordKanaPractice: () => {},
  onSaveQuizScore: () => {},
  onShowKoreanReadingChange: () => {},
};

const state = {
  progress: makeProgress(),
  dailyPlan: { lesson: null, newWords: [], reviewWords: [], words: [], capacity: 0, newLimit: 0 },
  activeLesson: null,
  studyWords: [],
  session: null,
  notice: 'Context 안내문',
};

test('App과 QuizView는 Provider와 Context 훅으로 상태를 연결한다', async () => {
  const [app, quiz] = await Promise.all([
    readFile(new URL('../src/App.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../src/components/quiz/QuizView.tsx', import.meta.url), 'utf8'),
  ]);
  assert.ok(app.includes('<ProgressProvider state={quizState} actions={quizActions}>'));
  assert.ok(app.includes('<QuizView />'));
  assert.ok(quiz.includes('useProgressContext()'));
  assert.ok(!quiz.includes('interface QuizViewProps'));
});

test('QuizView는 Provider 값을 렌더링하고 Provider가 없으면 명확한 오류를 발생한다', async (context) => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  context.after(() => server.close());
  const [{ ProgressProvider }, { QuizView }] = await Promise.all([
    server.ssrLoadModule('/src/context/ProgressContext.tsx'),
    server.ssrLoadModule('/src/components/quiz/QuizView.tsx'),
  ]);
  const html = renderToString(createElement(ProgressProvider, { state, actions }, createElement(QuizView)));
  assert.ok(html.includes('학습 센터'));
  assert.ok(html.includes('Context 안내문'));
  assert.throws(() => renderToString(createElement(QuizView)), /ProgressProvider/);
});
