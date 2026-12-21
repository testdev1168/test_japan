// 단어 카드 세션의 단어 정보와 예문을 렌더링하는 컴포넌트
import type { Word } from '@/types';
import { PART_OF_SPEECH_LABELS } from '@/data/word-meta';
import { speakJapanese } from '@/utils/tts';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConjugationHint } from '@/components/words/ConjugationHint';

interface WordStudyCardProps {
  word: Word;
  showKoreanReading: boolean;
}

export function WordStudyCard({ word, showKoreanReading }: WordStudyCardProps) {
  const example = word.examples[0];

  return (
    <Card className="p-6 text-center sm:p-8">
      <p className="font-jp text-lg font-medium text-muted">{word.kanaReading}</p>
      <h2 className="font-jp mt-2 text-5xl font-extrabold tracking-tight text-brand sm:text-6xl">{word.japanese}</h2>
      <p className="mt-3 text-lg font-medium text-muted">
        {word.meaning} <span className="text-sm">[{PART_OF_SPEECH_LABELS[word.partOfSpeech]}]</span>
      </p>
      <p className="mt-2 text-sm text-muted">
        {showKoreanReading && <>{word.reading} · </>}<span className="italic">{word.romaji}</span>
      </p>
      <Button
        type="button"
        className="mt-5 rounded-full bg-brand px-5 text-white"
        onClick={() => speakJapanese(word.kanaReading || word.japanese, 0.9)}
      >
        🔊 발음 듣기
      </Button>
      <div className="mt-6 border-t border-border pt-4">
        <p className="font-jp text-base font-semibold leading-7 text-ink">{example?.japanese ?? '예문이 준비 중인 단어예요.'}</p>
        <p className="mt-1 text-sm leading-6 text-muted">{example?.korean ?? '예문 번역이 준비 중이에요.'}</p>
        <ConjugationHint hint={example?.conjugationHint} />
      </div>
    </Card>
  );
}
