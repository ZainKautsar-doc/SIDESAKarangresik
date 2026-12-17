import { useEffect, useRef } from 'react';

const ACTIVITY_EVENTS: (keyof WindowEventMap)[] = [
  'mousemove',
  'mousedown',
  'keydown',
  'scroll',
  'touchstart',
];

/**
 * Memanggil callback `onIdle` secara otomatis apabila tidak ada aktivitas pengguna
 * selama `timeoutMs` (default 30 menit). Berguna untuk keamanan komputer bersama.
 */
export function useIdleLogout(
  onIdle: () => void,
  timeoutMs = 30 * 60 * 1000
) {
  const onIdleRef = useRef(onIdle);
  onIdleRef.current = onIdle;

  useEffect(() => {
    let timerId: number | undefined;

    const resetTimer = () => {
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
      timerId = window.setTimeout(() => {
        onIdleRef.current();
      }, timeoutMs);
    };

    resetTimer();

    for (const eventName of ACTIVITY_EVENTS) {
      window.addEventListener(eventName, resetTimer, { passive: true });
    }

    return () => {
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
      for (const eventName of ACTIVITY_EVENTS) {
        window.removeEventListener(eventName, resetTimer);
      }
    };
  }, [timeoutMs]);
}
