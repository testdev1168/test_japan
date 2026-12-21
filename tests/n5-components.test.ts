// N5 허브·지문·모의시험 화면의 서버 렌더링을 검증하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

test('N5 화면은 학습 콘텐츠와 AI 초안 및 오답 분석 안내를 표시한다', async (context) => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  context.after(() => server.close());
  const [hubModule, readingModule, mockModule, resultModule, storageModule, examModule, scoreModule] = await Promise.all([
    server.ssrLoadModule('/src/components/n5/N5HubView.tsx'),
    server.ssrLoadModule('/src/components/n5/ReadingView.tsx'),
    server.ssrLoadModule('/src/components/n5/MockExamView.tsx'),
    server.ssrLoadModule('/src/components/n5/MockExamResultView.tsx'),
    server.ssrLoadModule('/src/utils/n5-storage.ts'),
    server.ssrLoadModule('/src/data/n5/mock-exam.ts'),
    server.ssrLoadModule('/src/utils/mock-exam.ts'),
  ]);
  const progress = storageModule.createDefaultN5Progress();
  const actions = {
    completeGrammarLesson: () => {},
    recordGrammarAnswer: () => true,
    completeReadingPassage: () => {},
    saveMockExamResult: () => {},
  };

  const hub = renderToString(createElement(hubModule.N5HubView, {
    progress,
    actions,
    showKoreanReading: true,
    onShowKoreanReadingChange: () => {},
  }));
  assert.ok(hub.includes('N5 종합 학습'));
  assert.ok(hub.includes('N5 문법·문형'));
  assert.ok(hub.includes('가나 읽기 표시'));
  assert.ok(hub.includes('〜は〜です'));
  assert.ok(hub.includes('AI 생성 초안'));

  const reading = renderToString(createElement(readingModule.ReadingView, { progress, actions }));
  assert.ok(reading.includes('읽기·듣기 지문'));
  assert.ok(reading.includes('미나의 하루'));
  assert.ok(reading.includes('카페에서'));

  const mock = renderToString(createElement(mockModule.MockExamView, { progress, onSaveResult: () => {} }));
  assert.ok(mock.includes('N5 미니 모의시험'));
  assert.ok(mock.includes('시험 시작'));

  const questions = examModule.MOCK_EXAM.questions.slice(0, 2);
  const answers = { [questions[0].id]: questions[0].answer };
  const result = scoreModule.scoreMockExam(questions, answers, '2026-01-01T00:00:00.000Z', 'result-1');
  const resultHtml = renderToString(createElement(resultModule.MockExamResultView, {
    result,
    questions,
    answers,
    onRetryWrong: () => {},
    onExit: () => {},
  }));
  assert.ok(resultHtml.includes('오답 분석'));
  assert.ok(resultHtml.includes('내 답안'));
  assert.ok(resultHtml.includes('어휘'));
  assert.ok(resultHtml.includes('문법'));

  const listening = examModule.MOCK_EXAM.questions.find((question: { section: string }) => question.section === 'listening');
  const listeningResult = scoreModule.scoreMockExam([listening], {}, '2026-01-01T00:00:00.000Z', 'result-2');
  const listeningHtml = renderToString(createElement(resultModule.MockExamResultView, {
    result: listeningResult,
    questions: [listening],
    answers: {},
    onRetryWrong: () => {},
    onExit: () => {},
  }));
  assert.ok(listeningHtml.includes('A：何を飲みますか。'));
  assert.ok(listeningHtml.includes('미응답'));
});
