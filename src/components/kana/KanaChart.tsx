import { KANA_COLS, KANA_ROWS, type KanaChar } from '@/data/kana';
import { speakJapanese } from '@/utils/tts';

type Script = 'hiragana' | 'katakana';

interface KanaChartProps {
  chars: KanaChar[];
  script: Script;
  onScriptChange: (s: Script) => void;
}

const SCRIPT_TABS: Array<{ id: Script; label: string }> = [
  { id: 'hiragana', label: '히라가나 표' },
  { id: 'katakana', label: '가타카나 표' },
];

/** 가나 표 — 5개 단을 균등 배치하고 표 밖 글자(ん)는 아래 줄에 따로 표시한다 */
export function KanaChart({ chars, script, onScriptChange }: KanaChartProps) {
  const extras = chars.filter((char) => char.col === '');

  const renderCell = (cell: KanaChar) => (
    <button
      type="button"
      onClick={() => speakJapanese(cell.kana)}
      className="flex min-h-11 w-full flex-col items-center justify-center rounded-button border border-border bg-surface py-1 shadow-card transition hover:border-brand/40 hover:bg-brand/5 active:scale-95"
      aria-label={`${cell.kana} 발음 듣기`}
    >
      <span className="font-jp text-lg font-bold leading-none text-ink">{cell.kana}</span>
      <span className="mt-1 rounded-[0.35rem] text-[10px] font-semibold text-muted">[{cell.ko}]</span>
    </button>
  );

  return (
    <section className="space-y-3">
      <div className="rounded-card bg-brand-soft p-1">
        <div className="grid grid-cols-2 gap-1">
          {SCRIPT_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onScriptChange(tab.id)}
              aria-pressed={script === tab.id}
              className={`min-h-11 rounded-button text-sm font-bold transition ${
                script === tab.id ? 'bg-brand text-white shadow-card' : 'text-muted hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-card border border-border bg-surface p-2 shadow-card">
        <table className="w-full table-fixed border-collapse text-center">
          <thead>
            <tr>
              <th className="w-9 py-2 text-[10px] font-bold text-muted">행</th>
              {KANA_COLS.map((col) => (
                <th key={col} className="py-2 text-[10px] font-bold text-muted">{col}단</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {KANA_ROWS.map((row) => (
              <tr key={row}>
                <td className="py-0.5 text-xs font-bold text-brand">{row}</td>
                {KANA_COLS.map((col) => {
                  const cell = chars.find((kana) => kana.row === row && kana.col === col);
                  return (
                    <td key={col} className="p-0.5">
                      {cell ? renderCell(cell) : <span className="block min-h-11" aria-hidden />}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>

        {extras.length > 0 && (
          <div className="mt-2 flex items-center gap-2 border-t border-border pt-2">
            <span className="text-xs font-bold text-muted">그 밖</span>
            <div className="grid w-16 gap-1">{extras.map((cell) => <div key={cell.kana}>{renderCell(cell)}</div>)}</div>
          </div>
        )}
      </div>
    </section>
  );
}
