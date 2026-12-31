// 형용사 활용 드릴 — い형용사·な형용사의 부정·과거·연결 형태를 규칙으로 만들어 내는 문제 모음
import type { DrillQuestion, DrillSet } from '../../types/drill.ts';
import { arrangeOptions, pickDistractors } from '../../utils/drill.ts';

interface AdjectiveRule {
  word: string;
  kana: string;
  type: 'i' | 'na';
  irregular?: Partial<Record<FormKey, string>>;
}

type FormKey = 'negative' | 'past' | 'pastNegative' | 'te' | 'modifier';

const FORM_LABELS: Record<FormKey, string> = {
  negative: '부정형',
  past: '과거형',
  pastNegative: '과거 부정형',
  te: 'て형',
  modifier: '명사 수식형',
};

const ADJECTIVES: AdjectiveRule[] = [
  { word: '高い', kana: 'たかい', type: 'i' },
  { word: '安い', kana: 'やすい', type: 'i' },
  { word: '新しい', kana: 'あたらしい', type: 'i' },
  { word: '古い', kana: 'ふるい', type: 'i' },
  { word: '暑い', kana: 'あつい', type: 'i' },
  { word: '寒い', kana: 'さむい', type: 'i' },
  { word: '忙しい', kana: 'いそがしい', type: 'i' },
  { word: '面白い', kana: 'おもしろい', type: 'i' },
  { word: '難しい', kana: 'むずかしい', type: 'i' },
  { word: 'いい', kana: 'いい', type: 'i', irregular: { negative: 'よくない', past: 'よかった', pastNegative: 'よくなかった', te: 'よくて' } },
  { word: '静か', kana: 'しずか', type: 'na' },
  { word: 'きれい', kana: 'きれい', type: 'na' },
  { word: '元気', kana: 'げんき', type: 'na' },
  { word: '便利', kana: 'べんり', type: 'na' },
  { word: '有名', kana: 'ゆうめい', type: 'na' },
  { word: '上手', kana: 'じょうず', type: 'na' },
];

export function conjugateAdjective(adjective: AdjectiveRule, form: FormKey): string {
  if (adjective.irregular?.[form]) return adjective.irregular[form] as string;
  if (adjective.type === 'i') {
    const stem = adjective.word.slice(0, -1);
    if (form === 'negative') return `${stem}くない`;
    if (form === 'past') return `${stem}かった`;
    if (form === 'pastNegative') return `${stem}くなかった`;
    if (form === 'te') return `${stem}くて`;
    return adjective.word;
  }
  if (form === 'negative') return `${adjective.word}じゃない`;
  if (form === 'past') return `${adjective.word}だった`;
  if (form === 'pastNegative') return `${adjective.word}じゃなかった`;
  if (form === 'te') return `${adjective.word}で`;
  return `${adjective.word}な`;
}

const ASKED_FORMS: Record<'i' | 'na', FormKey[]> = {
  i: ['negative', 'past', 'te'],
  na: ['negative', 'modifier', 'te'],
};

function questions(): DrillQuestion[] {
  const built: DrillQuestion[] = [];
  ADJECTIVES.forEach((adjective, adjectiveIndex) => {
    const pool = (Object.keys(FORM_LABELS) as FormKey[])
      .filter((form) => adjective.type === 'na' || form !== 'modifier')
      .map((form) => conjugateAdjective(adjective, form));
    ASKED_FORMS[adjective.type].forEach((form, formIndex) => {
      const answer = conjugateAdjective(adjective, form);
      const seed = adjectiveIndex * 5 + formIndex + 1;
      built.push({
        id: `conjugation-${adjective.kana}-${form}`,
        prompt: `${adjective.word} (${adjective.kana})`,
        hint: `${adjective.type === 'i' ? 'い형용사' : 'な형용사'}의 ${FORM_LABELS[form]}을 고르세요.`,
        options: arrangeOptions(answer, pickDistractors(answer, pool, seed), seed),
        answer,
        explanation: `${adjective.word}의 ${FORM_LABELS[form]}은 「${answer}」입니다.`,
      });
    });
  });
  return built;
}

export const CONJUGATIONS_DRILL: DrillSet = {
  kind: 'conjugations',
  title: '형용사 활용',
  description: '高い → 高くない·高かった·高くて처럼 い·な형용사의 형태 변화를 연습해요.',
  mode: 'choice',
  questions: questions(),
};
