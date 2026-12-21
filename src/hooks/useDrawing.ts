import { useCallback, useRef, useState } from 'react';

/** 캔버스 그리기 훅 — 포인터 이벤트 기반 선 그리기 */
export function useDrawing() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const lastPos = useRef<{ x: number; y: number } | null>(null);
  const [strokeCount, setStrokeCount] = useState(0);

  /** CSS 좌표를 캔버스 내부 좌표로 변환 (해상도 불일치 보정) */
  const toCanvasPos = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }, []);

  const clear = useCallback(() => {
    setStrokeCount(0);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, []);

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (drawing.current) return;
    drawing.current = true;
    setStrokeCount((count) => count + 1);
    canvas.setPointerCapture(e.pointerId);
    const pos = toCanvasPos(e);
    lastPos.current = pos;
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // 시작점도 찍어줌 (한 점만 찍을 때도 보이게)
    ctx.lineTo(pos.x + 0.01, pos.y + 0.01);
    ctx.stroke();
  }, [toCanvasPos]);

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pos = toCanvasPos(e);
    const last = lastPos.current;
    if (!last) return;
    // 이전 위치부터 현재 위치까지 한 선분만 그림 (경로 누적 방지)
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    lastPos.current = pos;
  }, [toCanvasPos]);

  const stopDrawing = useCallback(() => {
    drawing.current = false;
    lastPos.current = null;
  }, []);

  return { canvasRef, strokeCount, clear, onPointerDown, onPointerMove, onPointerUp: stopDrawing, onPointerCancel: stopDrawing };
}
