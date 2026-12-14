import { useCallback, useEffect, useRef } from 'react';

/**
 * Returns a stable function that runs `callback` once calls have stopped for `delay` ms.
 * Pending calls are cancelled on unmount.
 */
export function useDebouncedCallback<Args extends unknown[]>(callback: (...args: Args) => void, delay = 250) {
  const callbackRef = useRef(callback);
  const timeoutRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => () => window.clearTimeout(timeoutRef.current), []);

  return useCallback(
    (...args: Args) => {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = window.setTimeout(() => callbackRef.current(...args), delay);
    },
    [delay],
  );
}
