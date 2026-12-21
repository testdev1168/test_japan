import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateStrokeScore,
  getDrawingLineWidth,
  getKanaTolerance,
  summarizeKanaScore,
} from '../src/utils/kana-score.ts';

test('터치 입력은 마우스보다 넉넉하되 과도하게 헐겁지 않은 허용 오차를 사용한다', () => {
  const mouse = getKanaTolerance(300, 'mouse');
  const touch = getKanaTolerance(300, 'touch');
  assert.ok(touch.coverage > mouse.coverage);
  assert.ok(touch.precision > mouse.precision);
  assert.ok(touch.coverage <= 300 * 0.12);
  assert.ok(touch.precision <= 300 * 0.14);
  assert.ok(getKanaTolerance(1, 'touch').coverage >= 4);
  assert.ok(getKanaTolerance(1, 'touch').precision >= 5);
  assert.ok(Number.isInteger(getKanaTolerance(333, 'touch').coverage));
  assert.ok(Number.isInteger(getKanaTolerance(333, 'touch').precision));
});

test('선 굵기는 캔버스 짧은 변과 포인터 유형으로 일관되게 계산한다', () => {
  assert.equal(getDrawingLineWidth(600, 300), getDrawingLineWidth(300, 300));
  assert.ok(getDrawingLineWidth(600, 600, 'touch') > getDrawingLineWidth(600, 600, 'mouse'));
  assert.ok(getDrawingLineWidth(10000, 10000) <= 14);
  assert.ok(getDrawingLineWidth(1, 1) >= 3);
});

test('획 수 점수는 한 획짜리 글자도 과도하게 깎지 않고 범위를 유지한다', () => {
  assert.equal(calculateStrokeScore(1, 1), 100);
  assert.equal(calculateStrokeScore(0, 1), 50);
  assert.equal(calculateStrokeScore(4, 5), 80);
  assert.equal(calculateStrokeScore(20, 2), 0);
  assert.equal(calculateStrokeScore(0, 0), 100);
});

test('채점 요약은 포함도·정확도·획 수를 범위 안의 총점으로 결합한다', () => {
  const perfect = summarizeKanaScore({
    coveredSamples: 100,
    targetSamples: 100,
    preciseSamples: 80,
    drawnSamples: 80,
    strokeCount: 3,
    expectedStrokeCount: 3,
  });
  assert.equal(perfect.total, 100);
  assert.equal(perfect.coverage, 100);
  assert.equal(perfect.precision, 100);
  const mismatch = summarizeKanaScore({
    coveredSamples: 50,
    targetSamples: 100,
    preciseSamples: 40,
    drawnSamples: 80,
    strokeCount: 2,
    expectedStrokeCount: 3,
  });
  assert.ok(mismatch.total >= 0 && mismatch.total <= 100);
  assert.match(mismatch.feedback, /권장 3획/);
});
