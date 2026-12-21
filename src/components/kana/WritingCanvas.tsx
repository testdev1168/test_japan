// 가나 획순 안내와 필기 입력을 함께 렌더링하는 공통 캔버스
import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';
import { StrokeOverlay } from './StrokeOverlay';

interface WritingCanvasProps {
  canvasRef: RefObject<HTMLCanvasElement>;
  kana: string;
  strokes?: string[];
  guideKey?: number;
  overlayKey?: string;
  animate?: boolean;
  grid?: 'thirds' | 'cross';
  className?: string;
  onPointerDown: (event: ReactPointerEvent<HTMLCanvasElement>) => void;
  onPointerMove: (event: ReactPointerEvent<HTMLCanvasElement>) => void;
  onPointerUp: (event: ReactPointerEvent<HTMLCanvasElement>) => void;
  onPointerCancel: (event: ReactPointerEvent<HTMLCanvasElement>) => void;
}

export function WritingCanvas({
  canvasRef,
  kana,
  strokes,
  guideKey = 0,
  overlayKey,
  animate = false,
  grid = 'cross',
  className = '',
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
}: WritingCanvasProps) {
  return (
    <div className={`relative mx-auto aspect-square w-full overflow-hidden rounded-card border border-border bg-surface ${className}`}>
      {grid === 'thirds' ? (
        <>
          <span className="pointer-events-none absolute left-1/3 top-0 h-full w-px bg-border/70" />
          <span className="pointer-events-none absolute left-2/3 top-0 h-full w-px bg-border/70" />
          <span className="pointer-events-none absolute left-0 top-1/3 h-px w-full bg-border/70" />
          <span className="pointer-events-none absolute left-0 top-2/3 h-px w-full bg-border/70" />
          <span className="pointer-events-none absolute inset-2 border border-dashed border-border" />
        </>
      ) : (
        <>
          <span className="pointer-events-none absolute left-1/2 top-0 h-full w-px bg-border" />
          <span className="pointer-events-none absolute left-0 top-1/2 h-px w-full bg-border" />
          <span className="pointer-events-none absolute inset-3 border border-dashed border-border" />
        </>
      )}
      <StrokeOverlay
        key={overlayKey ?? `${kana}-${guideKey}`}
        kana={kana}
        strokes={strokes}
        animate={animate}
      />
      <canvas
        ref={canvasRef}
        width={600}
        height={600}
        className="kana-write-canvas absolute inset-0 h-full w-full touch-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        aria-label={`${kana} 필기 캔버스`}
      />
    </div>
  );
}
