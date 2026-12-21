// 기본 가나 다음에 확장 발음 규칙과 읽기 퀴즈를 연결하는 학습 섹션
import { PRONUNCIATION_RULES } from '@/data/pronunciation-rules';
import { Badge } from '@/components/ui/Badge';
import { PronunciationRuleCard } from './PronunciationRuleCard';
import { PronunciationQuiz } from './PronunciationQuiz';

export function KanaExpansion() {
  return (
    <section className="space-y-4" aria-labelledby="kana-expansion-title">
      <div>
        <Badge tone="accent">기본 46자 다음</Badge>
        <h2 id="kana-expansion-title" className="mt-2 text-xl font-extrabold text-brand">확장 발음 규칙과 읽기 확인</h2>
        <p className="mt-1 text-sm leading-6 text-muted">탁음·반탁음·요음·촉음·장음과 ん 발음을 예시로 듣고, 바로 읽기를 확인해 보세요.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {PRONUNCIATION_RULES.map((rule) => (
          <div key={rule.id} id={`kana-rule-${rule.id}`}>
            <PronunciationRuleCard rule={rule} showAudio />
          </div>
        ))}
      </div>
      <PronunciationQuiz />
    </section>
  );
}
