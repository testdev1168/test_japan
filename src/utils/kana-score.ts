import type { KanaScore } from '../types/index.ts';

function nearby(
  mask: Uint8Array,
  width: number,
  height: number,
  x: number,
  y: number,
  radius: number,
): boolean {
  const radiusSquared = radius * radius;
  for (let offsetY = -radius; offsetY <= radius; offsetY += 2) {
    for (let offsetX = -radius; offsetX <= radius; offsetX += 2) {
      if (offsetX * offsetX + offsetY * offsetY > radiusSquared) continue;
      const targetX = x + offsetX;
      const targetY = y + offsetY;
      if (targetX < 0 || targetX >= width || targetY < 0 || targetY >= height) continue;
      if (mask[targetY * width + targetX] === 1) return true;
    }
  }
  return false;
}

function emptyScore(strokeCount: number, expectedStrokeCount: number, feedback: string): KanaScore {
  return {
    total: 0,
    coverage: 0,
    precision: 0,
    strokeScore: 0,
    strokeCount,
    expectedStrokeCount,
    feedback,
  };
}

export function evaluateKanaDrawing(
  canvas: HTMLCanvasElement,
  kana: string,
  expectedStrokeCount: number,
  strokeCount: number,
): KanaScore {
  const context = canvas.getContext('2d');
  if (!context) return emptyScore(strokeCount, expectedStrokeCount, '캔버스를 초기화한 뒤 다시 그려주세요.');
  const { width, height } = canvas;
  const userPixels = context.getImageData(0, 0, width, height).data;
  const userMask = new Uint8Array(width * height);
  let userSamples = 0;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (userPixels[(y * width + x) * 4 + 3] > 20) {
        userMask[y * width + x] = 1;
        if (x % 3 === 0 && y % 3 === 0) userSamples += 1;
      }
    }
  }
  if (userSamples === 0) return emptyScore(strokeCount, expectedStrokeCount, '캔버스에 글자를 그린 뒤 채점해 주세요.');

  const targetCanvas = document.createElement('canvas');
  targetCanvas.width = width;
  targetCanvas.height = height;
  const targetContext = targetCanvas.getContext('2d');
  if (!targetContext) return emptyScore(strokeCount, expectedStrokeCount, '채점 환경을 준비하지 못했어요.');
  const fontSize = height * 0.58;
  targetContext.fillStyle = '#000000';
  targetContext.textAlign = 'center';
  targetContext.textBaseline = 'middle';
  targetContext.font = `700 ${fontSize}px "Noto Sans JP", "Hiragino Kaku Gothic ProN", sans-serif`;
  targetContext.fillText(kana, width / 2, height / 2);
  const targetPixels = targetContext.getImageData(0, 0, width, height).data;
  const targetMask = new Uint8Array(width * height);
  let targetSamples = 0;
  let coveredSamples = 0;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (targetPixels[(y * width + x) * 4 + 3] <= 40) continue;
      targetMask[y * width + x] = 1;
      if (x % 3 !== 0 || y % 3 !== 0) continue;
      targetSamples += 1;
      if (nearby(userMask, width, height, x, y, Math.max(8, Math.round(height * 0.05)))) {
        coveredSamples += 1;
      }
    }
  }

  let preciseSamples = 0;
  let drawnSamples = 0;
  for (let y = 0; y < height; y += 3) {
    for (let x = 0; x < width; x += 3) {
      if (userMask[y * width + x] !== 1) continue;
      drawnSamples += 1;
      if (nearby(targetMask, width, height, x, y, Math.max(10, Math.round(height * 0.065)))) {
        preciseSamples += 1;
      }
    }
  }

  const coverage = targetSamples > 0 ? Math.round((coveredSamples / targetSamples) * 100) : 0;
  const precision = drawnSamples > 0 ? Math.round((preciseSamples / drawnSamples) * 100) : 0;
  const strokeScore = expectedStrokeCount > 0
    ? Math.round(Math.max(0, 1 - Math.abs(strokeCount - expectedStrokeCount) / expectedStrokeCount) * 100)
    : 100;
  const total = Math.round(coverage * 0.55 + precision * 0.25 + strokeScore * 0.2);
  let feedback = '윤곽 가이드를 따라 천천히 다시 써보세요.';
  if (total >= 85) feedback = '아주 잘 썼어요! 모양과 획 수도 정확해요.';
  else if (total >= 70) feedback = '비슷하게 썼어요. 가이드와 겹치는 부분을 확인해 보세요.';
  else if (total >= 50) feedback = '글자의 위치와 크기를 가이드에 더 맞춰보세요.';
  if (strokeCount !== expectedStrokeCount) {
    feedback += ` 현재 ${strokeCount}획, 권장 ${expectedStrokeCount}획이에요.`;
  }

  return { total, coverage, precision, strokeScore, strokeCount, expectedStrokeCount, feedback };
}
