// 필기 캔버스 입력과 채점 상태를 공통으로 관리하는 훅
import { useCallback, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { KanaScore } from '@/types';
import { useDrawing } from '@/hooks/useDrawing';
import { evaluateKanaDrawing } from '@/utils/kana-score';

interface UseWritingPracticeOptions {
  kana: string;
  expectedStrokeCount: number;
  onRecordPractice: (score: number) => void;
}

export function useWritingPractice({ kana, expectedStrokeCount, onRecordPractice }: UseWritingPracticeOptions) {
  const {
    canvasRef,
    strokeCount,
    pointerType,
    clear,
    onPointerDown: startDrawing,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
  } = useDrawing();
  const [score, setScore] = useState<KanaScore | null>(null);

  const clearScore = useCallback(() => setScore(null), []);
  const reset = useCallback(() => {
    clear();
    setScore(null);
  }, [clear]);

  const onPointerDown = useCallback((event: ReactPointerEvent<HTMLCanvasElement>) => {
    setScore(null);
    startDrawing(event);
  }, [startDrawing]);

  const scoreDrawing = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !kana) return;
    const result = evaluateKanaDrawing(canvas, kana, expectedStrokeCount, strokeCount, pointerType);
    setScore(result);
    if (strokeCount > 0) onRecordPractice(result.total);
  }, [canvasRef, kana, expectedStrokeCount, strokeCount, pointerType, onRecordPractice]);

  return {
    canvasRef,
    strokeCount,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
    score,
    clearScore,
    reset,
    scoreDrawing,
  };
}
