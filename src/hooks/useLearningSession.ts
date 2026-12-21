// 학습 세션의 시작·종료·재시작 상태를 소유하는 훅
import { useCallback, useRef, useState } from 'react';
import type { CurriculumLesson, DailyPlan, PracticeMode, UserProgress } from '@/types';
import { buildPracticeSession, type LearningSession } from '@/utils/practice-session';

interface UseLearningSessionOptions {
  progress: UserProgress;
  dailyPlan: DailyPlan;
  lesson: CurriculumLesson | null;
}

interface StartSessionOptions {
  lesson: CurriculumLesson;
  dailyPlan: DailyPlan;
}

export function useLearningSession({ progress, dailyPlan, lesson }: UseLearningSessionOptions) {
  const [session, setSession] = useState<LearningSession | null>(null);
  const [notice, setNotice] = useState('');
  const sessionKey = useRef(0);

  const startSession = useCallback((mode: PracticeMode, options?: StartSessionOptions) => {
    const result = buildPracticeSession({
      key: sessionKey.current + 1,
      mode,
      progress,
      dailyPlan: options?.dailyPlan ?? dailyPlan,
      lesson: options?.lesson ?? lesson,
    });
    if (!result.session) {
      setSession(null);
      setNotice(result.notice);
      return;
    }
    sessionKey.current = result.session.key;
    setNotice('');
    setSession(result.session);
  }, [progress, dailyPlan, lesson]);

  const exitSession = useCallback(() => {
    setSession(null);
    setNotice('');
  }, []);

  const restartSession = useCallback(() => {
    sessionKey.current += 1;
    setSession((current) => current ? { ...current, key: sessionKey.current } : null);
  }, []);

  return { session, notice, startSession, exitSession, restartSession };
}
