// 주간 학습 집계의 날짜 경계·이중 계산 방지·대시보드 렌더링을 확인하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';
import type { DailyActivity } from '../src/types/index.ts';
import { emptyDailyActivity } from '../src/utils/activity.ts';
import { getWeeklyActivity } from '../src/utils/weekly-activity.ts';

function activity(overrides: Partial<DailyActivity> = {}): DailyActivity {
  return { ...emptyDailyActivity(), ...overrides };
}

const sampleActivity = {
  '2026-02-22': activity({ reviews: 50 }),
  '2026-02-28': activity({ reviews: 2, quizCount: 2, quizCorrect: 2 }),
  '2026-03-01': activity({ kanaPractice: 1, memorized: 1, quizCount: 99 }),
};

test('최근 7일은 월 경계를 넘고 복습과 퀴즈 수를 이중 계산하지 않는다', () => {
  const summary = getWeeklyActivity(sampleActivity, '2026-03-01');
  assert.equal(summary.days.length, 7);
  assert.equal(summary.days[0].date, '2026-02-23');
  assert.equal(summary.days[6].date, '2026-03-01');
  assert.equal(summary.days.some((day) => day.date === '2026-02-22'), false);
  assert.equal(summary.total, 4);
  assert.equal(summary.reviews, 2);
  assert.equal(summary.kanaPractice, 1);
  assert.equal(summary.memorized, 1);
  assert.equal(summary.activeDays, 2);
  assert.equal(summary.days[5].total, 2);
  assert.equal(summary.days[6].total, 2);
});

test('기록이 없어도 연도 경계의 빈 일곱 날을 안전한 0으로 채운다', () => {
  const summary = getWeeklyActivity({}, '2026-01-01');
  assert.equal(summary.days[0].date, '2025-12-26');
  assert.equal(summary.days[6].date, '2026-01-01');
  assert.equal(summary.total, 0);
  assert.equal(summary.activeDays, 0);
  assert.ok(summary.days.every((day) => day.total === 0));
});

test('주간 카드는 일별 접근성 라벨을 렌더링하고 기존 오늘 기록을 유지한다', async (context) => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  context.after(() => server.close());
  const module = await server.ssrLoadModule('/src/components/dashboard/WeeklyActivityChart.tsx');
  const html = renderToString(createElement(module.WeeklyActivityChart, {
    dailyActivity: sampleActivity,
    today: '2026-03-01',
  })).replace(/<!--.*?-->/g, '');
  for (const text of ['최근 7일 학습 추이', '총 4회', '2일 기록했어요', '2026-02-28 학습 2회', '오늘', '같은 날 숙지 표시를 취소']) {
    assert.ok(html.includes(text), text);
  }
  assert.equal((html.match(/role="img"/g) ?? []).length, 7);

  const dashboard = await readFile(new URL('../src/components/dashboard/DashboardView.tsx', import.meta.url), 'utf8');
  assert.ok(dashboard.includes('<WeeklyActivityChart dailyActivity={progress.dailyActivity} />'));
  assert.ok(dashboard.includes('<TodayStudy activity={todayActivity} showTitle={false} />'));
});
