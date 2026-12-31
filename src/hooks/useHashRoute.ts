// 주소 해시와 화면·학습/연습 서브 탭 상태를 동기화하는 훅
import { useCallback, useEffect, useState } from 'react';
import type { LearnTab, PracticeTab, View } from '@/components/layout/menu';
import { createLearnHash, createPracticeHash, parseHashRoute } from '@/utils/hash-route';

const routeFromHash = () => parseHashRoute(window.location.hash);

export function useHashRoute() {
  const [route, setRoute] = useState(routeFromHash);

  useEffect(() => {
    const onHashChange = () => setRoute(routeFromHash());
    window.addEventListener('hashchange', onHashChange);
    if (!window.location.hash) window.history.replaceState(null, '', '#/dashboard');
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const goTo = useCallback((target: string) => {
    if (window.location.hash === target) setRoute(parseHashRoute(target));
    else window.location.hash = target;
  }, []);

  const navigate = useCallback((nextView: View) => {
    goTo(`#/${nextView}`);
  }, [goTo]);

  const navigateLearn = useCallback((tab: LearnTab) => {
    goTo(createLearnHash(tab));
  }, [goTo]);

  const navigatePractice = useCallback((tab: PracticeTab) => {
    goTo(createPracticeHash(tab));
  }, [goTo]);

  return {
    view: route.view,
    learnTab: route.learnTab,
    practiceTab: route.practiceTab,
    navigate,
    navigateLearn,
    navigatePractice,
  };
}
