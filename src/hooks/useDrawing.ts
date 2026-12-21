import { useCallback, useRef, useState } from 'react';
import { getDrawingLineWidth, type DrawingPointerType } from '@/utils/kana-score';

function canvasStrokeStyle(canvas: HTMLCanvasElement): string {
  const style = getComputedStyle(canvas);
  return style.getPropertyValue('--color-brand').trim() || style.color;
}

export function useDrawing() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const lastPos = useRef<{ x: number; y: number } | null>(null);
  const pointerType = useRef<DrawingPointerType>('mouse');
  const [strokeCount, setStrokeCount] = useState(0);

  const toCanvasPos = useCallback((event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }, []);

  const clear = useCallback(() => {
    drawing.current = false;
    lastPos.current = null;
    setStrokeCount(0);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
  }, []);

  const onPointerDown = useCallback((event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context || drawing.current) return;
    pointerType.current = event.pointerType === 'touch' ? 'touch' : event.pointerType === 'pen' ? 'pen' : 'mouse';
    drawing.current = true;
    setStrokeCount((count) => count + 1);
    canvas.setPointerCapture(event.pointerId);
    const position = toCanvasPos(event);
    lastPos.current = position;
    context.beginPath();
    context.moveTo(position.x, position.y);
    context.strokeStyle = canvasStrokeStyle(canvas);
    context.lineWidth = getDrawingLineWidth(canvas.width, canvas.height, pointerType.current);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.lineTo(position.x + 0.01, position.y + 0.01);
    context.stroke();
  }, [toCanvasPos]);

  const onPointerMove = useCallback((event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    const position = toCanvasPos(event);
    const last = lastPos.current;
    if (!last) return;
    context.beginPath();
    context.moveTo(last.x, last.y);
    context.lineTo(position.x, position.y);
    context.strokeStyle = canvasStrokeStyle(canvas);
    context.lineWidth = getDrawingLineWidth(canvas.width, canvas.height, pointerType.current);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.stroke();
    lastPos.current = position;
  }, [toCanvasPos]);

  const stopDrawing = useCallback(() => {
    drawing.current = false;
    lastPos.current = null;
  }, []);

  return {
    canvasRef,
    strokeCount,
    pointerType: pointerType.current,
    clear,
    onPointerDown,
    onPointerMove,
    onPointerUp: stopDrawing,
    onPointerCancel: stopDrawing,
  };
}
