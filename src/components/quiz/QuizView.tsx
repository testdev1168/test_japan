import { useEffect, useRef, useState } from 'react';
import type {
  CurriculumLesson,
  DailyPlan,
  PracticeMode,
  PracticeQuestion,
  PracticeResult,
  ReviewRating,
  UserProgress,
  Word,
} from '@/types';
import { ALL_WORDS, randomWords } from '@/data';
import { getLessonWords } from '@/data/curriculum';
import { createPracticeQuestions, shuffle } from '@/utils/practice';
import { getDueWords } from '@/utils/srs';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PracticeSession } from '@/components/practice/PracticeSession';
import { WordStudySession } from '@/components/practice/WordStudySession';
import { QuizStudy } from './QuizStudy';

interface QuizViewProps {
  progress: UserProgress;
  dailyPlan: DailyPlan;
  activeLesson: CurriculumLesson | null;
  studyWords: Word[];
  onReroll: () => void;
  onReviewWord: (wordId: string, rating: ReviewRating, lesson?: CurriculumLesson) => UserProgress;
  onToggleFavorite: (wordId: string) => void;
  onRecordKanaPractice: (score: number) => void;
  onCompleteLesson: (lessonId: string) => void;
  onSaveQuizScore: (correctCount: number) => void;
  startRequest: number;
  startMode: PracticeMode;
  onStartHandled: () => void;
  onShowKoreanReadingChange: (show: boolean) => void;
}

interface ActiveSession {
  key: number;
  mode: PracticeMode;
  title: string;
  questions: PracticeQuestion[];
  words?: Word[];
  lesson?: CurriculumLesson;
}

const MODE_DETAILS: Array<{ mode: PracticeMode; icon: string; title: string; description: string }> = [
  { mode: 'study', icon: '🃏', title: '단어 카드 · 쓰기', description: '단어 카드와 가나 쓰기, SRS 평가로 학습해요.' },
  { mode: 'multiple-choice', icon: '🔤', title: '단어 퀴즈', description: '일본어 단어를 보고 뜻을 골라요.' },
  { mode: 'reverse', icon: '↔️', title: '뜻 → 일본어', description: '한국어 뜻을 보고 일본어를 골라요.' },
  { mode: 'listening', icon: '🎧', title: '듣기', description: '발음을 듣고 뜻을 선택해요.' },
  { mode: 'typing', icon: '⌨️', title: '읽기 입력', description: '가나 또는 로마자를 직접 입력해요.' },
  { mode: 'cloze', icon: '📝', title: '예문 빈칸', description: 'AI 초안 예문의 빈칸을 채워요.' },
  { mode: 'mistakes', icon: '🔁', title: '오답노트', description: '틀린 이력이 있는 단어만 복습해요.' },
  { mode: 'weekly', icon: '📊', title: '주간 테스트', description: '여러 문제 유형을 섞어 20문제 풀어요.' },
];

function uniqueWords(words: Word[]): Word[] {
  return [...new Map(words.map((word) => [word.id, word])).values()];
}

export function QuizView({
  progress,
  dailyPlan,
  activeLesson,
  studyWords,
  onReroll,
  onReviewWord,
  onToggleFavorite,
  onRecordKanaPractice,
  onCompleteLesson,
  onSaveQuizScore,
  startRequest,
  startMode,
  onStartHandled,
  onShowKoreanReadingChange,
}: QuizViewProps) {
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [notice, setNotice] = useState('');
  const [showStudy, setShowStudy] = useState(false);
  const sessionKey = useRef(0);
  const handledRequest = useRef(0);
  const lesson = activeLesson ?? dailyPlan.lesson;
  const mistakeCount = ALL_WORDS.filter((word) => (progress.wordProgress[word.id]?.incorrectCount ?? 0) > 0).length;

  const startSession = (mode: PracticeMode) => {
    setNotice('');
    if (mode === 'study') {
      const words = uniqueWords([
        ...getDueWords(ALL_WORDS, progress.wordProgress),
        ...getLessonWords(lesson),
        ...randomWords(20),
      ]).slice(0, 10);
      if (words.length === 0) {
        setNotice('학습할 단어가 없어요. 학습 설정을 변경해 보세요.');
        return;
      }
      sessionKey.current += 1;
      setSession({
        key: sessionKey.current,
        mode,
        title: '단어 카드 · 쓰기',
        questions: [],
        words,
        lesson: lesson ?? undefined,
      });
      return;
    }
    let source: Word[];
    if (mode === 'daily') source = dailyPlan.words;
    else if (mode === 'mistakes') {
      source = ALL_WORDS
        .filter((word) => (progress.wordProgress[word.id]?.incorrectCount ?? 0) > 0)
        .sort((a, b) => (progress.wordProgress[b.id]?.incorrectCount ?? 0) - (progress.wordProgress[a.id]?.incorrectCount ?? 0))
        .slice(0, 12);
    } else if (mode === 'cloze') {
      source = shuffle(ALL_WORDS.filter((word) => word.examples.length > 0)).slice(0, 10);
    } else if (mode === 'weekly') {
      const learnedWords = ALL_WORDS.filter((word) => progress.wordProgress[word.id]?.lastReviewedAt);
      source = uniqueWords([
        ...shuffle(learnedWords),
        ...getLessonWords(lesson),
        ...shuffle(ALL_WORDS),
      ]).slice(0, 20);
    } else {
      source = uniqueWords([
        ...getDueWords(ALL_WORDS, progress.wordProgress),
        ...getLessonWords(lesson),
        ...randomWords(20),
      ]).slice(0, 10);
    }

    const questions = createPracticeQuestions(mode, source, ALL_WORDS);
    if (questions.length === 0) {
      setNotice(mode === 'mistakes'
        ? '아직 오답 이력이 없어요. 다른 모드로 학습한 뒤 다시 이용해 보세요.'
        : mode === 'daily'
          ? '현재 출제할 단어가 없어요. 자유 연습을 이용하거나 학습 설정을 변경해 보세요.'
          : '이 모드에서 출제할 수 있는 콘텐츠가 아직 없어요.');
      return;
    }

    sessionKey.current += 1;
    setSession({
      key: sessionKey.current,
      mode,
      title: MODE_DETAILS.find((detail) => detail.mode === mode)?.title ?? '오늘의 학습',
      questions,
      lesson: mode === 'daily' ? lesson ?? undefined : undefined,
    });
  };

  useEffect(() => {
    if (startRequest > 0 && handledRequest.current !== startRequest) {
      handledRequest.current = startRequest;
      startSession(startMode);
      onStartHandled();
    }
  }, [startRequest]);

  const reviewAnswer = (wordId: string, rating: ReviewRating, lesson?: CurriculumLesson) => {
    const next = onReviewWord(wordId, rating, lesson);
    if (lesson && next.completedLessonIds.includes(lesson.id) && !progress.completedLessonIds.includes(lesson.id)) {
      onCompleteLesson(lesson.id);
    }
  };

  const completeSession = (results: PracticeResult[]) => {
    if (!session) return;
    const correctCount = results.filter((result) => result.correct).length;
    onSaveQuizScore(correctCount);
  };

  if (session?.mode === 'study') {
    return (
      <WordStudySession
        key={session.key}
        words={session.words ?? []}
        progress={progress}
        onRate={(wordId, rating) => reviewAnswer(wordId, rating, session.lesson)}
        onToggleFavorite={onToggleFavorite}
        onRecordKanaPractice={onRecordKanaPractice}
        onExit={() => setSession(null)}
        onShowKoreanReadingChange={onShowKoreanReadingChange}
      />
    );
  }

  if (session) {
    return (
      <PracticeSession
        key={session.key}
        title={session.title}
        questions={session.questions}
        progress={progress}
        onAnswer={(wordId, _correct, rating) => reviewAnswer(wordId, rating, session.lesson)}
        onExit={() => setSession(null)}
        onRestart={() => {
          sessionKey.current += 1;
          setSession((current) => current ? { ...current, key: sessionKey.current } : null);
        }}
        onComplete={completeSession}
        onShowKoreanReadingChange={onShowKoreanReadingChange}
      />
    );
  }

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-2xl font-bold text-brand">학습 센터</h1>
        <p className="text-sm text-muted">복습 알고리즘에 따라 오늘의 문제를 구성하고, 원하는 방식으로 연습해 보세요.</p>
      </div>

      {notice && <Card className="border-accent/30 bg-accent/5 p-4 text-sm text-ink" role="status">{notice}</Card>}

      <Card className="border-accent/20 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-brand">오늘의 추천 학습</h2>
              <Badge tone="accent">SRS 복습</Badge>
            </div>
            <p className="mt-2 text-sm text-muted">{lesson?.title ?? '자유 복습'} · 새 단어 {dailyPlan.newWords.length}개 · 복습 {dailyPlan.reviewWords.length}개</p>
          </div>
          <Button type="button" onClick={() => startSession('daily')} disabled={dailyPlan.words.length === 0}>학습 시작</Button>
        </div>
        <p className="mt-4 text-xs leading-5 text-muted">정답은 복습 간격을 늘리고, 오답은 간격을 줄여 오늘 다시 출제해요.</p>
      </Card>

      <section>
        <h2 className="mb-3 text-lg font-bold">연습 모드</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {MODE_DETAILS.map((detail) => (
            <button
              key={detail.mode}
              type="button"
              onClick={() => startSession(detail.mode)}
              className="rounded-card border border-border bg-surface p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:border-accent hover:shadow-lift focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span className="flex items-center justify-between gap-2">
                <span className="text-2xl" aria-hidden>{detail.icon}</span>
                {detail.mode === 'mistakes' && <Badge tone={mistakeCount > 0 ? 'danger' : 'muted'}>{mistakeCount}단어</Badge>}
                {detail.mode === 'cloze' && <Badge tone="success">예문 {ALL_WORDS.filter((word) => word.examples.length > 0).length}단어</Badge>}
              </span>
              <span className="mt-3 block font-bold text-ink">{detail.title}</span>
              <span className="mt-1 block text-sm leading-5 text-muted">{detail.description}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">랜덤 단어 미리 보기</h2>
            <p className="text-sm text-muted">퀴즈 전에 단어와 발음을 자유롭게 살펴보세요.</p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => setShowStudy((current) => !current)}>
            {showStudy ? '닫기' : '단어 30개 보기'}
          </Button>
        </div>
        {showStudy && <div className="mt-4"><QuizStudy
          words={studyWords}
          onReroll={onReroll}
          showKoreanReading={progress.settings.showKoreanReading}
          onShowKoreanReadingChange={onShowKoreanReadingChange}
        /></div>}
      </section>
    </div>
  );
}
