/**
 * useAudioEngine — Web Audio API oscillator beeps.
 * Auto-initializes on first user interaction.
 */
import { useCallback, useRef, useEffect } from 'react';

export default function useAudioEngine() {
  const ctxRef = useRef(null);

  const ensureContext = useCallback(() => {
    try {
      if (ctxRef.current) {
        if (ctxRef.current.state === 'suspended') ctxRef.current.resume();
        return ctxRef.current;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') ctx.resume();
      ctxRef.current = ctx;
      return ctx;
    } catch { return null; }
  }, []);

  // Auto-init on first click/touch
  useEffect(() => {
    const init = () => ensureContext();
    document.addEventListener('click', init, { once: true });
    document.addEventListener('touchstart', init, { once: true });
    return () => {
      document.removeEventListener('click', init);
      document.removeEventListener('touchstart', init);
    };
  }, [ensureContext]);

  const playBeep = useCallback((frequency = 800, duration = 0.15, volume = 0.4) => {
    try {
      const ctx = ctxRef.current || ensureContext();
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + duration);
    } catch {}
  }, [ensureContext]);

  const playFinishBeep = useCallback(() => {
    playBeep(1200, 0.3, 0.5);
    setTimeout(() => playBeep(1200, 0.4, 0.5), 350);
  }, [playBeep]);

  return { ensureContext, playBeep, playFinishBeep };
}
