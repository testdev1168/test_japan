// 문법 예문의 뜻과 음성 재생을 렌더링하는 목록
import type { WordExample } from '@/types';
import { PassageAudio } from './PassageAudio';

interface GrammarExampleListProps {
  examples: WordExample[];
  showKoreanReading: boolean;
}

export function GrammarExampleList({ examples, showKoreanReading }: GrammarExampleListProps) {
  return (
    <div className="space-y-3 rounded-card bg-background p-3">
      {examples.map((example, index) => (
        <div key={`${example.japanese}-${index}`} className="border-b border-border pb-3 last:border-b-0 last:pb-0">
          <p className="font-jp font-semibold leading-7 text-ink">{example.japanese}</p>
          {showKoreanReading && example.reading && (
            <p className="mt-1 text-xs font-semibold text-accent">가나 읽기 · <span className="font-jp">{example.reading}</span></p>
          )}
          <p className="mt-1 text-sm leading-6 text-muted">{example.korean}</p>
          <div className="mt-2"><PassageAudio text={example.japanese} /></div>
        </div>
      ))}
      <p className="text-xs text-muted">AI 생성 초안 · 자동 규칙 검사 대상</p>
    </div>
  );
}
