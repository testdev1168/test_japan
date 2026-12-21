// 발음 규칙 하나와 예시를 렌더링하는 재사용 카드
import type { PronunciationRule } from '@/types';
import { JapaneseAudioButtons } from '@/components/ui/JapaneseAudioButtons';

interface PronunciationRuleCardProps {
  rule: PronunciationRule;
  showAudio?: boolean;
}

export function PronunciationRuleCard({ rule, showAudio = false }: PronunciationRuleCardProps) {
  return (
    <section className="rounded-card border border-border bg-surface p-4 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-extrabold text-ink">{rule.title}</h3>
        <span className="font-jp rounded-badge bg-accent/10 px-2.5 py-1 text-sm font-bold text-accent">{rule.marker}</span>
      </div>
      <p className="mt-2 text-sm leading-6 text-muted">{rule.summary}</p>
      <div className="mt-3 space-y-2">
        {rule.examples.map((example) => (
          <div key={example.japanese} className="rounded-button bg-background px-3 py-2">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="font-jp font-bold text-brand">{example.japanese}</span>
              <span className="text-xs font-semibold italic text-accent">{example.sound}</span>
              <span className="text-xs text-muted">{example.meaning}</span>
            </div>
            {showAudio && <div className="mt-2"><JapaneseAudioButtons text={example.japanese} /></div>}
          </div>
        ))}
      </div>
    </section>
  );
}
