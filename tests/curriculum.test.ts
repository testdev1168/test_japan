import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_WORDS } from '../src/data/index.ts';
import { buildDailyPlan, getCurriculum, getNextLesson, isLessonComplete } from '../src/data/curriculum.ts';
import { createWordProgress } from '../src/utils/srs.ts';
import { emptyDailyActivity } from '../src/utils/storage.ts';
import { makeProgress, makeWord } from './helpers.ts';

test('목표별 커리큘럼은 카테고리를 필터링하고 10단어 레슨으로 나눈다', () => {
  const foundation = getCurriculum('foundation');
  const jlpt = getCurriculum('jlpt');
  assert.ok(foundation.length < jlpt.length);
  assert.ok(foundation.every((unit) => unit.category !== '동물'));
  assert.ok(jlpt.every((unit) => unit.lessons.every((lesson) => lesson.wordIds.length <= 10)));
  const lessonIds = jlpt.flatMap((unit) => unit.lessons.map((lesson) => lesson.id));
  assert.equal(new Set(lessonIds).size, lessonIds.length);
});

test('레슨 완료는 명시적 완료 또는 전 단어 정답 이력으로 판정한다', () => {
  const curriculum = getCurriculum('jlpt');
  const lesson = curriculum[0].lessons[0];
  const progress = makeProgress();
  assert.equal(isLessonComplete(lesson, progress), false);
  const wordProgress = Object.fromEntries(lesson.wordIds.map((id) => [id, { ...createWordProgress(id), correctCount: 1 }]));
  const learned = makeProgress({ wordProgress });
  assert.equal(isLessonComplete(lesson, learned), true);
  assert.notEqual(getNextLesson(curriculum, learned)?.id, lesson.id);
});

test('하루 큐는 복습과 새 단어를 수용량 안에서 섞는다', () => {
  const curriculum = getCurriculum('jlpt');
  const lesson = curriculum[0].lessons[0];
  const reviewWord = ALL_WORDS.find((word) => !lesson.wordIds.includes(word.id))!;
  const due = { ...createWordProgress(reviewWord.id, '2026-01-01'), lastReviewedAt: '2026-01-01', dueDate: '2026-01-01' };
  const progress = makeProgress({
    settings: { onboarded: true, goal: 'jlpt', level: 'elementary', dailyMinutes: 10, showKoreanReading: true },
    wordProgress: { [reviewWord.id]: due },
  });
  const plan = buildDailyPlan(ALL_WORDS, progress, curriculum, lesson, '2026-01-02');
  assert.ok(plan.words.length <= 10);
  assert.equal(plan.newWords.length, 4);
  assert.ok(plan.reviewWords.some((word) => word.id === reviewWord.id));
  assert.equal(new Set(plan.words.map((word) => word.id)).size, plan.words.length);
});

test('학습 수준에 따라 새 단어 비중이 달라진다', () => {
  const curriculum = getCurriculum('jlpt');
  const lesson = curriculum[0].lessons[0];
  const beginner = makeProgress({ settings: { onboarded: true, goal: 'jlpt', level: 'beginner', dailyMinutes: 20, showKoreanReading: true } });
  const n5 = makeProgress({ settings: { onboarded: true, goal: 'jlpt', level: 'n5', dailyMinutes: 20, showKoreanReading: true } });
  const beginnerPlan = buildDailyPlan(ALL_WORDS, beginner, curriculum, lesson, '2026-01-01');
  const n5Plan = buildDailyPlan(ALL_WORDS, n5, curriculum, lesson, '2026-01-01');
  assert.ok(n5Plan.newWords.length > beginnerPlan.newWords.length);
});

test('하루 큐는 이미 완료한 문제와 새 단어 수를 차감한다', () => {
  const curriculum = getCurriculum('jlpt');
  const lesson = curriculum[0].lessons[0];
  const reviewWord = ALL_WORDS.find((word) => !lesson.wordIds.includes(word.id))!;
  const due = { ...createWordProgress(reviewWord.id, '2026-01-01'), lastReviewedAt: '2026-01-01', dueDate: '2026-01-01' };
  const settings = { onboarded: true, goal: 'jlpt' as const, level: 'elementary' as const, dailyMinutes: 10, showKoreanReading: true };
  const newLimitReached = makeProgress({
    settings,
    dailyActivity: { '2026-01-02': { ...emptyDailyActivity(), newWords: 4 } },
  });
  const newPlan = buildDailyPlan(ALL_WORDS, newLimitReached, curriculum, lesson, '2026-01-02');
  assert.equal(newPlan.newWords.length, 0);

  const capacityReached = makeProgress({
    settings,
    wordProgress: { [reviewWord.id]: due },
    dailyActivity: { '2026-01-02': { ...emptyDailyActivity(), reviews: 10, newWords: 4 } },
  });
  const completedPlan = buildDailyPlan(ALL_WORDS, capacityReached, curriculum, lesson, '2026-01-02');
  assert.equal(completedPlan.words.length, 0);
});

test('빈 단어 목록에서도 하루 큐가 안전하게 반환된다', () => {
  const progress = makeProgress();
  const plan = buildDailyPlan([], progress, [], null, '2026-01-01');
  assert.deepEqual(plan.words, []);
  assert.equal(plan.lesson, null);
  assert.ok(makeWord('safe'));
});
