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
    onStartMistakes: () => {},
    onShowKoreanReadingChange: () => {},
  }));
  for (const text of ['먼저 히라가나·가타카나 익히기', '오늘의 목표', 'SRS 복습', '오늘의 추천 학습', '학습 시작하기', '가나표 · 기초 규칙', '오늘의 추천 단어', '한글 발음 표시', '오늘의 레슨', '전체 N5 단어 마스터리']) {
    assert.ok(dashboardHtml.includes(text), text);
  }
  assert.ok(!dashboardHtml.includes('JLPT N5 단어장'), '홈 본문의 중복 타이틀이 남아 있습니다');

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
    onStartMistakes: () => {},
    onShowKoreanReadingChange: () => {},
  }));
  for (const text of ['오늘의 레슨', '인사와 첫 만남 1단계', '학습 시작']) {
    assert.ok(stageHtml.includes(text), text);
  }

  const n5StorageModule = await server.ssrLoadModule('/src/utils/n5-storage.ts');
  const n5Progress = n5StorageModule.createDefaultN5Progress();
  const n5Actions = {
    completeGrammarLesson: () => {},
    recordGrammarAnswer: () => true,
    completeReadingPassage: () => {},
    saveMockExamResult: () => {},
  };
  const [learnModule, practiceModule, conversationModule, kanjiModule] = await Promise.all([
    server.ssrLoadModule('/src/components/learn/LearnHubView.tsx'),
    server.ssrLoadModule('/src/components/practice-hub/PracticeHubView.tsx'),
    server.ssrLoadModule('/src/components/conversations/ConversationView.tsx'),
    server.ssrLoadModule('/src/components/kanji/KanjiView.tsx'),
  ]);

  const learnKanaHtml = renderToString(createElement(learnModule.LearnHubView, {
    activeTab: 'kana',
    onTabChange: () => {},
    n5Progress,
    n5Actions,
    showKoreanReading: true,
    onShowKoreanReadingChange: () => {},
    onRecordKanaPractice: () => {},
  }));
  for (const text of ['가나', '문법', '읽기·듣기', '한자', '히라가나 표', '가타카나 표', '기초 규칙 요약', '그 밖']) {
    assert.ok(learnKanaHtml.includes(text), text);
  }
  assert.ok(!learnKanaHtml.includes('기타</th>'), '가나 표의 빈 기타 열이 남아 있습니다');
  assert.equal((learnKanaHtml.match(/단<\/th>/g) ?? []).length, 5, '가나 표는 5개 단이어야 합니다');

  const learnGrammarHtml = renderToString(createElement(learnModule.LearnHubView, {
    activeTab: 'grammar',
    onTabChange: () => {},
    n5Progress,
    n5Actions,
    showKoreanReading: true,
    onShowKoreanReadingChange: () => {},
    onRecordKanaPractice: () => {},
  }));
  for (const text of ['N5 문법·문형', '핵심 20항목', '가나 읽기', '전체', '오답', '학습함']) {
    assert.ok(learnGrammarHtml.includes(text), text);
  }
  assert.ok(!learnGrammarHtml.includes('AI 생성 초안'), '메인 화면의 검수 배지가 남아 있습니다');

  const practiceBase = {
    onTabChange: () => {},
    progress,
    n5Progress,
    n5Actions,
    dailyPlan,
    activeLesson: curriculum[0].lessons[0],
    mistakeCount: 3,
    onStartDaily: () => {},
    onStartMode: () => {},
  };
  const practiceSrsHtml = renderToString(createElement(practiceModule.PracticeHubView, { ...practiceBase, activeTab: 'srs' }));
  for (const text of ['SRS·퀴즈', '드릴', '회화', '모의시험', '오늘의 추천 학습', '학습 시작하기', '연습 모드', '단어 카드 · 쓰기', '단어 퀴즈', '통합 오답 복습', '오답 노트']) {
    assert.ok(practiceSrsHtml.includes(text), text);
  }

  const practiceDrillsHtml = renderToString(createElement(practiceModule.PracticeHubView, { ...practiceBase, activeTab: 'drills' }));
  for (const text of ['연습 드릴', '숫자·시·분 읽기', '조수사', '지시어', '형용사 활용', '가나 변환', '받아쓰기', '시작하기']) {
    assert.ok(practiceDrillsHtml.includes(text), text);
  }

  const practiceMockHtml = renderToString(createElement(practiceModule.PracticeHubView, { ...practiceBase, activeTab: 'mock' }));
  for (const text of ['모의시험', 'N5 미니 모의시험', '시험 시작']) {
    assert.ok(practiceMockHtml.includes(text), text);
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
