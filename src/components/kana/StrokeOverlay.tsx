interface StrokeOverlayProps {
  strokes: string[];
}

/** 획순 가이드 오버레이 — SVG path로 표시 */
export function StrokeOverlay({ strokes }: StrokeOverlayProps) {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      {strokes.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke="rgba(37, 99, 235, 0.3)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}
