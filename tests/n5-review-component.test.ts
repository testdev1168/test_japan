// 통합 오답 진입 화면과 문제 풀이·듣기·해설 UI를 서버 렌더링으로 확인하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

const cleanHtml = (html: string) => html.replace(/<!--.*?-->/g, '');

test('N5 통합 오답 탭은 문법과 최신 모의시험 문제 수와 시작 버튼을 보여준다', async (context) => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  context.after(() => server.close());
  const [hubModule, reviewModule] = await Promise.all([
    server.ssrLoadModule('/src/components/n5/N5HubView.tsx'),
    server.ssrLoadModule('/src/utils/n5-review.ts'),
  ]);
  const progress = {
    grammarCompletedLessonIds: [],
    grammarWrongQuestionIds: ['g-wa-1'],
    readingCompletedPassageIds: [],
    mockExamResults: [{
      id: 'latest',
      completedAt: '2026-01-01T00:00:00.000Z',
      score: 19,
      total: 20,
      wrongQuestionIds: ['mock-vocab-1'],
      sectionScores: {
        vocabulary: { correct: 4, total: 5 }, grammar: { correct: 5, total: 5 },
        reading: { correct: 5, total: 5 }, listening: { correct: 5, total: 5 },
      },
    }],
  };
  const questions = reviewModule.getN5ReviewQuestions(progress);
  assert.equal(questions.length, 2);
  const html = cleanHtml(renderToString(createElement(hubModule.N5HubView, {
    progress,
    actions: {
      completeGrammarLesson: () => {}, recordGrammarAnswer: () => true,
      completeReadingPassage: () => {}, saveMockExamResult: () => {},
    },
    showKoreanReading: true,
    onShowKoreanReadingChange: () => {},
    activeTab: 'review',
    onTabChange: () => {},
  })));
  for (const text of ['통합 오답 복습', '문법 오답', '최신 모의시험 오답', '오답 2문제 풀기', '가장 최근 모의시험']) {
    assert.ok(html.includes(text), text);
  }
  const [hookSource, viewSource] = await Promise.all([
    readFile(new URL('../src/hooks/useN5WrongReview.ts', import.meta.url), 'utf8'),
    readFile(new URL('../src/components/n5/N5WrongReviewView.tsx', import.meta.url), 'utf8'),
  ]);
  assert.ok(hookSource.includes('setSaveFailed(true)'));
  assert.ok(viewSource.includes('저장에 성공한 정답만 오답 목록에서 제외됐습니다'));
  assert.ok(viewSource.includes('일부 문법 오답 상태는 저장하지 못했어요'));
});

test('듣기 오답은 음성과 채점 후 지문·정답·해설을 제공한다', async (context) => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  context.after(() => server.close());
  const [runnerModule, examModule] = await Promise.all([
    server.ssrLoadModule('/src/components/n5/N5ReviewRunner.tsx'),
    server.ssrLoadModule('/src/data/n5/mock-exam.ts'),
  ]);
  const question = examModule.getMockQuestionById('mock-l-cafe-1');
  assert.ok(question);
  const html = cleanHtml(renderToString(createElement(runnerModule.N5ReviewRunner, {
    item: { source: 'mock', question },
    index: 0,
    total: 1,
    selected: question.answer,
    onSelect: () => {},
    onNext: () => {},
  })));
  for (const text of ['모의시험 · 듣기', '보통 속도로 듣기', '정답이에요!', question.explanation, question.passageJapanese, '결과 보기', '오답 복습 진행률']) {
    assert.ok(html.includes(text), text);
  }
});
