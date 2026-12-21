// 주소 해시와 앱 화면 상태를 동기화하는 훅
import { useCallback, useEffect, useState } from 'react';
import { isView, type View } from '@/components/layout/menu';

const viewFromHash = (): View => {
  const hash = window.location.hash.replace(/^#\/?/, '');
  return isView(hash) ? hash : 'dashboard';
};

export function useHashRoute() {
  const [view, setView] = useState<View>(viewFromHash);

  useEffect(() => {
    const onHashChange = () => setView(viewFromHash());
    window.addEventListener('hashchange', onHashChange);
    if (!window.location.hash) window.history.pushState(null, '', '#/dashboard');
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((nextView: View) => {
    const target = `#/${nextView}`;
    if (window.location.hash === target) setView(nextView);
    else window.location.hash = target;
  }, []);

  return { view, navigate };
}
