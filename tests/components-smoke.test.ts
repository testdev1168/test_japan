import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

test('대시보드와 단어 카드 화면은 필수 UI를 렌더링한다', async (context) => {
  const server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });
  context.after(() => server.close());

  const [dashboardModule, studyModule, dataModule, curriculumModule, progressModule] = await Promise.all([
    server.ssrLoadModule('/src/components/dashboard/DashboardView.tsx'),
    server.ssrLoadModule('/src/components/practice/WordStudySession.tsx'),
    server.ssrLoadModule('/src/data/index.ts'),
    server.ssrLoadModule('/src/data/curriculum.ts'),
    server.ssrLoadModule('/src/utils/storage.ts'),
  ]);

  const progress = progressModule.createDefaultProgress();
  const curriculum = curriculumModule.getCurriculum('jlpt');
  const dailyPlan = curriculumModule.buildDailyPlan(dataModule.ALL_WORDS, progress, curriculum, curriculum[0].lessons[0], '2026-01-01');
  const dashboardHtml = renderToString(createElement(dashboardModule.DashboardView, {
    progress,
    todayActivity: progressModule.emptyDailyActivity(),
    curriculum,
    dailyPlan,
    onSelectLesson: () => {},
    onStartDaily: () => {},
    onStartKana: () => {},
    onOpenSettings: () => {},
    onShowKoreanReadingChange: () => {},
  }));
  for (const text of ['JLPT N5 단어장', '먼저 히라가나·가타카나 익히기', '가나 학습 시작', '오늘의 목표', '복습 대기', '오늘의 추천 단어', '한글 발음 표시', '오늘의 레슨', '전체 N5 단어 마스터리']) {
    assert.ok(dashboardHtml.includes(text), text);
  }

  const stageCurriculum = curriculumModule.getCurriculum('stages');
  const stagePlan = curriculumModule.buildDailyPlan(
    dataModule.ALL_WORDS,
    progress,
    stageCurriculum,
    stageCurriculum[0].lessons[0],
    '2026-01-01',
  );
  const stageHtml = renderToString(createElement(dashboardModule.DashboardView, {
    progress,
    todayActivity: progressModule.emptyDailyActivity(),
    curriculum: stageCurriculum,
    dailyPlan: stagePlan,
    onSelectLesson: () => {},
    onStartDaily: () => {},
    onStartKana: () => {},
    onOpenSettings: () => {},
    onShowKoreanReadingChange: () => {},
  }));
  for (const text of ['오늘의 레슨', '인사와 첫 만남 1단계', '학습 시작']) {
    assert.ok(stageHtml.includes(text), text);
  }

  const [hubModule, conversationModule, kanjiModule] = await Promise.all([
    server.ssrLoadModule('/src/components/practice-hub/PracticeHubView.tsx'),
    server.ssrLoadModule('/src/components/conversations/ConversationView.tsx'),
    server.ssrLoadModule('/src/components/kanji/KanjiView.tsx'),
  ]);
  const hubHtml = renderToString(createElement(hubModule.PracticeHubView, { onRecordKanaPractice: () => {} }));
  for (const text of ['드릴', '회화', '한자', '연습 드릴', '숫자·시·분 읽기', '조수사', '지시어', '형용사 활용', '가나 변환', '받아쓰기', '시작하기']) {
    assert.ok(hubHtml.includes(text), text);
  }
  const conversationHtml = renderToString(createElement(conversationModule.ConversationView));
  for (const text of ['회화', '처음 만났을 때', '가게에서', '열기']) {
    assert.ok(conversationHtml.includes(text), text);
  }
  const kanjiHtml = renderToString(createElement(kanjiModule.KanjiView, { onRecordPractice: () => {} }));
  for (const text of ['한자', '읽기 확인', '기초 한자']) {
    assert.ok(kanjiHtml.includes(text), text);
  }

  const studyHtml = renderToString(createElement(studyModule.WordStudySession, {
    words: [dataModule.ALL_WORDS[0]],
    progress,
    onRate: () => {},
    onToggleFavorite: () => {},
    onRecordKanaPractice: () => {},
    onExit: () => {},
    onShowKoreanReadingChange: () => {},
  }));
  const studyContent = studyHtml.replace(/<!--.*?-->/g, '');
  for (const text of [
    '일본어 N5 단어 · 쓰기',
    '1 / 1',
    '북마크 추가',
    '한글 발음 표시',
    '발음 듣기',
    '획순에 맞춰 쓰기',
    '지우기',
    '윤곽 보기',
    'SRS 복습 평가',
    '다시',
    '어려움',
    '좋음',
    '쉬움',
    'kana-write-canvas',
    'safe-area-inset-bottom',
    '<canvas',
  ]) {
    assert.ok(studyContent.includes(text), text);
  }
});
