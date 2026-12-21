// 가나 획순 경로 또는 윤곽 글자를 SVG로 렌더링하는 컴포넌트
interface StrokeOverlayProps {
  kana: string;
  strokes?: string[];
  animate?: boolean;
}

export function StrokeOverlay({ kana, strokes, animate = false }: StrokeOverlayProps) {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full text-brand"
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden
    >
      {strokes && strokes.length > 0 ? (
        strokes.map((path, index) => (
          <path
            key={index}
            d={path}
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.6"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            className={animate ? 'kana-stroke-path is-animated' : 'kana-stroke-path'}
            style={{ animationDelay: `${index * 350}ms` }}
          />
        ))
      ) : (
        <text
          x="50"
          y="50"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="72"
          fontWeight="700"
          fill="currentColor"
          fillOpacity="0.07"
          stroke="currentColor"
          strokeOpacity="0.55"
          strokeWidth="0.75"
          strokeLinejoin="round"
          paintOrder="stroke"
          className={animate ? 'kana-outline is-animated' : 'kana-outline'}
          style={{ fontFamily: 'var(--font-jp)' }}
        >
          {kana}
        </text>
      )}
    </svg>
  );
}
