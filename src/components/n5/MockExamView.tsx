// 모의시험 안내·응시·결과 화면을 연결하는 컨테이너
import { useEffect } from 'react';
import type { MockExamResult, N5Progress } from '@/types/n5';
import { MOCK_EXAM } from '@/data/n5/mock-exam';
import { useMockExam } from '@/hooks/useMockExam';
import { stopJapanese } from '@/utils/tts';
import { MockExamIntro } from './MockExamIntro';
import { MockExamRunner } from './MockExamRunner';
import { MockExamResultView } from './MockExamResultView';

interface MockExamViewProps {
  progress: N5Progress;
  onSaveResult: (result: MockExamResult) => void;
}

export function MockExamView({ progress, onSaveResult }: MockExamViewProps) {
  const { phase, questions, answers, index, remaining, result, start, selectAnswer, next, exit } = useMockExam(onSaveResult);

  useEffect(() => () => stopJapanese(), []);

  if (phase === 'running') {
    const question = questions[index];
    if (!question) return null;
    return (
      <MockExamRunner
        question={question}
        index={index}
        total={questions.length}
        remaining={remaining}
        selected={answers[question.id]}
        onSelect={selectAnswer}
        onNext={next}
      />
    );
  }

  if (phase === 'result' && result) {
    return <MockExamResultView result={result} questions={questions} answers={answers} onRetryWrong={() => start(true)} onExit={exit} />;
  }

  return <MockExamIntro exam={MOCK_EXAM} results={progress.mockExamResults} onStart={() => start(false)} />;
}
