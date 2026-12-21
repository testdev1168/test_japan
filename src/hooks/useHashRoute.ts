// 주소 해시와 앱 화면·N5 서브 탭 상태를 동기화하는 훅
import { useCallback, useEffect, useState } from 'react';
import type { View } from '@/components/layout/menu';
import type { N5Tab } from '@/types/n5';
import { createN5Hash, parseHashRoute } from '@/utils/hash-route';

const routeFromHash = () => parseHashRoute(window.location.hash);

export function useHashRoute() {
  const [route, setRoute] = useState(routeFromHash);

  useEffect(() => {
    const onHashChange = () => setRoute(routeFromHash());
    window.addEventListener('hashchange', onHashChange);
    if (!window.location.hash) window.history.replaceState(null, '', '#/dashboard');
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((nextView: View) => {
    const target = `#/${nextView}`;
    if (window.location.hash === target) setRoute(parseHashRoute(target));
    else window.location.hash = target;
  }, []);

  const navigateN5 = useCallback((nextTab: N5Tab) => {
    const target = createN5Hash(nextTab);
    if (window.location.hash === target) setRoute(parseHashRoute(target));
    else window.location.hash = target;
  }, []);

  return { view: route.view, n5Tab: route.n5Tab, navigate, navigateN5 };
}
