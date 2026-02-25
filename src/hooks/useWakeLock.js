/**
 * useWakeLock — Keeps screen on during workouts.
 */
import { useEffect, useRef } from 'react';

export default function useWakeLock(active) {
  const lockRef = useRef(null);

  useEffect(() => {
    if (!active || !navigator.wakeLock) {
      if (lockRef.current) { lockRef.current.release().catch(() => {}); lockRef.current = null; }
      return;
    }

    const request = async () => {
      try { lockRef.current = await navigator.wakeLock.request('screen'); } catch {}
    };
    request();

    const reacquire = () => { if (document.visibilityState === 'visible' && active) request(); };
    document.addEventListener('visibilitychange', reacquire);

    return () => {
      document.removeEventListener('visibilitychange', reacquire);
      if (lockRef.current) { lockRef.current.release().catch(() => {}); lockRef.current = null; }
    };
  }, [active]);
}
