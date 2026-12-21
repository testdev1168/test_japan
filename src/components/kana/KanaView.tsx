import { useState } from 'react';
import { HIRAGANA, KATAKANA } from '@/data/kana';
import { KanaChart } from './KanaChart';
import { KanaPractice } from './KanaPractice';
import { PronunciationCheatSheet } from './PronunciationCheatSheet';
import { Button } from '@/components/ui/Button';

type Script = 'hiragana' | 'katakana';

interface KanaViewProps {
  onRecordPractice: (score: number) => void;
}

export function KanaView({ onRecordPractice }: KanaViewProps) {
  const [script, setScript] = useState<Script>('hiragana');
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const chars = script === 'hiragana' ? HIRAGANA : KATAKANA;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-brand">히라가나 · 가타카나</h1>
          <p className="mt-1 text-sm text-muted">기본 46자를 익히고 발음을 들은 뒤, 직접 쓰고 모양·획 수 점수로 확인해 보세요.</p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => setCheatSheetOpen(true)}>기초 규칙 요약</Button>
      </div>
      <KanaChart chars={chars} script={script} onScriptChange={setScript} />
      <KanaPractice chars={chars} onRecordPractice={onRecordPractice} />
      <PronunciationCheatSheet open={cheatSheetOpen} onClose={() => setCheatSheetOpen(false)} />
    </div>
  );
}
