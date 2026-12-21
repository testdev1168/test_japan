// 퀴즈 화면의 상태와 액션을 제공하는 Context
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { ProgressContextValue, QuizProgressActions, QuizProgressState } from '@/types';

const ProgressContext = createContext<ProgressContextValue | null>(null);

interface ProgressProviderProps {
  state: QuizProgressState;
  actions: QuizProgressActions;
  children: ReactNode;
}

export function ProgressProvider({ state, actions, children }: ProgressProviderProps) {
  const value = useMemo<ProgressContextValue>(() => ({ state, actions }), [state, actions]);
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgressContext(): ProgressContextValue {
  const context = useContext(ProgressContext);
  if (!context) throw new Error('useProgressContext는 ProgressProvider 안에서 사용해야 합니다.');
  return context;
}
