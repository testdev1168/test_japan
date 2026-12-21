// 브라우저 저장소와 동기화되는 상태를 최신 ref로 갱신하는 공용 훅
import { useCallback, useRef, useState } from 'react';

export function usePersistedState<T>(load: () => T, save: (state: T) => boolean | void) {
  const [state, setState] = useState<T>(load);
  const stateRef = useRef(state);

  const update = useCallback((fn: (current: T) => T): T => {
    const next = fn(stateRef.current);
    if (save(next) === false) return stateRef.current;
    stateRef.current = next;
    setState(next);
    return next;
  }, [save]);

  const replace = useCallback((next: T, persist = true) => {
    if (persist && save(next) === false) return;
    stateRef.current = next;
    setState(next);
  }, [save]);

  return { state, update, replace };
}
