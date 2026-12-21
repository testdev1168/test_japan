// 문제 정답 해설, 발음 버튼과 SRS 평가 입력을 렌더링하는 컴포넌트
import type { PracticeQuestion, ReviewRating, Word, WordProgress } from '@/types';
import { ConjugationHint } from '@/components/words/ConjugationHint';
import { WordAudioButtons } from '@/components/words/WordAudioButtons';
import { SrsRatingBar } from './SrsRatingBar';

interface AnswerFeedbackProps {
  current: PracticeQuestion;
  currentWord: Word;
  feedback: boolean;
  wordProgress?: WordProgress;
  onRate: (rating: ReviewRating) => void;
}

export function AnswerFeedback({ current, currentWord, feedback, wordProgress, onRate }: AnswerFeedbackProps) {
  const correctAnswer = current.kind === 'typing'
    ? `${currentWord.kanaReading} (${currentWord.romaji})`
    : current.answer;

  return (
    <div className={`mt-6 rounded-card border p-4 ${feedback ? 'border-success/40 bg-success/10' : 'border-danger/40 bg-danger/10'}`}>
      <p className={`font-bold ${feedback ? 'text-success' : 'text-danger'}`}>
        {feedback ? '정답입니다!' : current.isRetry ? '다시 한번 확인해 보세요.' : '아쉬워요. 이 단어는 한 번 더 출제돼요.'}
      </p>
      <p className="mt-2 text-sm font-semibold text-ink">정답: {correctAnswer}</p>
      <p className="mt-1 text-sm text-muted">{current.explanation}</p>
      {current.example && <p className="mt-2 text-sm text-muted">{current.example.japanese} — {current.example.korean}</p>}
      <ConjugationHint hint={current.example?.conjugationHint} />
      <div className="mt-4 flex justify-center">
        <WordAudioButtons word={currentWord} compact />
      </div>
      <SrsRatingBar progress={wordProgress} onRate={onRate} className="mt-4" />
      <p className="mt-2 text-center text-xs text-muted">스피커 버튼으로 발음을 듣거나 1~4 키로 평가해 다음 문제로 이동해요</p>
    </div>
  );
}
