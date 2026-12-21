// 입문자 첫 가나 학습 카드의 노출 조건을 검증하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { shouldShowBeginnerKanaCard } from '../src/utils/beginner.ts';
import { emptyDailyActivity } from '../src/utils/activity.ts';
import { makeProgress } from './helpers.ts';

test('가나 학습 기록이 없는 입문자에게 첫 학습 카드를 보여준다', () => {
  const progress = makeProgress({
    settings: { ...makeProgress().settings, level: 'beginner' },
  });
  assert.equal(shouldShowBeginnerKanaCard(progress), true);
});

test('가나 필기를 한 번이라도 하면 첫 학습 카드를 숨긴다', () => {
  const progress = makeProgress({
    settings: { ...makeProgress().settings, level: 'beginner' },
    dailyActivity: {
      '2026-01-01': { ...emptyDailyActivity(), kanaPractice: 1 },
    },
  });
  assert.equal(shouldShowBeginnerKanaCard(progress), false);
});

test('입문자 수준이 아니면 첫 학습 카드를 보여주지 않는다', () => {
  const progress = makeProgress({
    settings: { ...makeProgress().settings, level: 'elementary' },
  });
  assert.equal(shouldShowBeginnerKanaCard(progress), false);
});
