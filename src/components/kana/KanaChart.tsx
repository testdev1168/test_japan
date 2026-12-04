import { KANA_COLS, KANA_ROWS, type KanaChar } from '@/data/kana';
import { speakJapanese } from '@/utils/tts';

type Script = 'hiragana' | 'katakana';

interface KanaChartProps {
  chars: KanaChar[];
  script: Script;
  onScriptChange: (s: Script) => void;
}

const SCRIPT_TABS: Array<{ key: Script; label: string }> = [
  { key: 'hiragana', label: '히라가나 표' },
  { key: 'katakana', label: '가타카나 표' },
];

/** 가나 표 — 앱 디자인 토큰 기준. 셀 클릭 시 발음 재생. 헤더에 표 전환 탭 포함 */
export function KanaChart({ chars, script, onScriptChange }: KanaChartProps) {
  return (
    <section className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
      <div className="flex border-b border-border bg-brand p-1.5 gap-1.5">
        {SCRIPT_TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => onScriptChange(tab.key)}
            className={`flex-1 rounded-badge px-3 py-2 text-sm font-bold transition ${
              script === tab.key
                ? 'bg-white/20 text-white'
                : 'text-white/60 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="overflow-x-auto p-2 sm:p-3">
        <table className="w-full min-w-0 border-collapse text-center sm:min-w-[420px]">
          <thead>
            <tr>
              <th className="w-10 px-0.5 py-1.5 text-[10px] font-bold text-muted sm:w-16 sm:px-1 sm:py-2 sm:text-xs">행</th>
              {KANA_COLS.map((col) => (
                <th key={col} className="px-0.5 py-1.5 text-[10px] font-bold text-muted sm:px-1 sm:py-2 sm:text-xs">
                  {col}단
                </th>
              ))}
              <th className="px-0.5 py-1.5 text-[10px] font-bold text-muted sm:px-1 sm:py-2 sm:text-xs">기타</th>
            </tr>
          </thead>
          <tbody>
            {KANA_ROWS.map((row) => {
              const extraCells = chars.filter((k) => k.row === row && k.col === '');
              return (
              <tr key={row}>
                <td className="whitespace-nowrap px-0.5 py-0.5 text-[10px] font-bold text-accent sm:px-1 sm:py-1 sm:text-xs">{row}</td>
                {KANA_COLS.map((col) => {
                  const cell = chars.find((k) => k.row === row && k.col === col);
                  if (!cell) {
                    return <td key={col} className="px-0.5 py-0.5 sm:px-1 sm:py-1" />;
                  }
                  return (
                    <td key={col} className="px-0.5 py-0.5 sm:px-1 sm:py-1">
                      <button
                        onClick={() => speakJapanese(cell.kana)}
                        className="flex h-11 w-full min-w-0 flex-col items-center justify-center rounded-button border border-border bg-surface shadow-card transition hover:border-accent hover:bg-accent/5 active:scale-95 sm:h-14 sm:min-w-14"
                        aria-label={`${cell.kana} 발음 듣기`}
                      >
                        <span className="font-jp text-sm font-bold leading-none text-ink sm:text-xl">{cell.kana}</span>
                        <span className="mt-0 text-[8px] font-semibold text-muted sm:mt-0.5 sm:text-[10px]">[{cell.ko}]</span>
                      </button>
                    </td>
                  );
                })}
                {extraCells.map((cell) => (
                  <td key={cell.kana} className="px-0.5 py-0.5 sm:px-1 sm:py-1">
                    <button
                      onClick={() => speakJapanese(cell.kana)}
                      className="flex h-11 w-full min-w-0 flex-col items-center justify-center rounded-button border border-border bg-surface shadow-card transition hover:border-accent hover:bg-accent/5 active:scale-95 sm:h-14 sm:min-w-14"
                      aria-label={`${cell.kana} 발음 듣기`}
                    >
                      <span className="font-jp text-sm font-bold leading-none text-ink sm:text-xl">{cell.kana}</span>
                      <span className="mt-0 text-[8px] font-semibold text-muted sm:mt-0.5 sm:text-[10px]">[{cell.ko}]</span>
                    </button>
                  </td>
                ))}
                {extraCells.length === 0 && <td className="px-0.5 py-0.5 sm:px-1 sm:py-1" />}
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
