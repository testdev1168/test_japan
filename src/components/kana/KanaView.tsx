import { useState } from 'react';
import { HIRAGANA, KATAKANA } from '@/data/kana';
import { KanaChart } from './KanaChart';
import { KanaPractice } from './KanaPractice';

type Script = 'hiragana' | 'katakana';

/** 히라가나/가타카나 뷰 — 표(위) + 쓰기 연습(아래) */
export function KanaView() {
  const [script, setScript] = useState<Script>('hiragana');
  const chars = script === 'hiragana' ? HIRAGANA : KATAKANA;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-brand">히라가나 · 가타카나</h1>
        <p className="text-sm text-muted">기본 46자를 표로 익히고, 아래에서 직접 써보세요. 표의 셀을 누르면 발음이 들려요.</p>
      </div>

      <KanaChart chars={chars} script={script} onScriptChange={setScript} />
      <KanaPractice chars={chars} />
    </div>
  );
}
