import { useCallback, useEffect, useRef } from 'react';

type Timer = ReturnType<typeof setTimeout>;

/**
 * Returns `schedule(fn, ms)`, a setTimeout that is cancelled automatically
 * when the component unmounts, so it never updates state on a closed screen.
 */
export function useTimeout() {
  const timers = useRef(new Set<Timer>());

  useEffect(() => {
    const active = timers.current;
    return () => {
      active.forEach(clearTimeout);
      active.clear();
    };
  }, []);

  return useCallback((callback: () => void, ms: number) => {
    const id = setTimeout(() => {
      timers.current.delete(id);
      callback();
    }, ms);
    timers.current.add(id);
  }, []);
}
