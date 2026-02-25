/**
 * useWodTimer — Self-contained WOD timer hook.
 * Supports: AMRAP (countdown), For Time (stopwatch), EMOM (interval), Tabata (work/rest).
 * Drift-corrected via Date.now(). No external dependencies.
 */
import { useState, useRef, useCallback, useEffect } from 'react';

export default function useWodTimer() {
  // ── State ──────────────────────────────────────────────────────
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState('AMRAP');
  const [round, setRound] = useState(1);
  const [tabataPhase, setTabataPhase] = useState('work');
  const [isFinished, setIsFinished] = useState(false);
  const [isPreparing, setIsPreparing] = useState(false);
  const [prepCountdown, setPrepCountdown] = useState(0);
  const [audioMode, setAudioMode] = useState(() => {
    try { return localStorage.getItem('wt_audio') || 'sound'; } catch { return 'sound'; }
  });

  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('wt_settings');
      return saved ? JSON.parse(saved) : { duration: 20, work: 20, rest: 10, rounds: 8 };
    } catch { return { duration: 20, work: 20, rest: 10, rounds: 8 }; }
  });

  // Persist settings
  useEffect(() => {
    try { localStorage.setItem('wt_settings', JSON.stringify(settings)); } catch {}
  }, [settings]);
  useEffect(() => {
    try { localStorage.setItem('wt_audio', audioMode); } catch {}
  }, [audioMode]);

  // ── Refs ────────────────────────────────────────────────────────
  const intervalRef = useRef(null);
  const startTimeRef = useRef(null);
  const pausedAtRef = useRef(0);
  const prepIntervalRef = useRef(null);

  // Audio callbacks — injected by the component
  const onBeepRef = useRef(null);
  const onFinishBeepRef = useRef(null);
  const onVoiceCueRef = useRef(null);

  // Cleanup
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (prepIntervalRef.current) clearInterval(prepIntervalRef.current);
    };
  }, []);

  // ── Audio callback registration ────────────────────────────────
  const registerAudio = useCallback(({ onBeep, onFinishBeep, onVoiceCue }) => {
    onBeepRef.current = onBeep || null;
    onFinishBeepRef.current = onFinishBeep || null;
    onVoiceCueRef.current = onVoiceCue || null;
  }, []);

  // Helper to fire beep/voice based on audioMode
  const fireBeep = useCallback((...args) => {
    if (audioMode === 'silent') return;
    if (audioMode === 'voice') return; // voice cues handled separately
    if (onBeepRef.current) onBeepRef.current(...args);
  }, [audioMode]);

  const fireFinishBeep = useCallback(() => {
    if (audioMode === 'silent') return;
    if (audioMode === 'voice') return;
    if (onFinishBeepRef.current) onFinishBeepRef.current();
  }, [audioMode]);

  const fireVoiceCue = useCallback((cue) => {
    if (audioMode !== 'voice') return;
    if (onVoiceCueRef.current) onVoiceCueRef.current(cue);
  }, [audioMode]);

  // ── Target / helpers ───────────────────────────────────────────
  const getTargetSeconds = useCallback(() => {
    if (mode === 'AMRAP' || mode === 'EMOM') return settings.duration * 60;
    if (mode === 'Tabata') return settings.rounds * (settings.work + settings.rest);
    return 0;
  }, [mode, settings]);

  // ── Tick ────────────────────────────────────────────────────────
  const tick = useCallback(() => {
    const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
    const newSeconds = pausedAtRef.current + elapsed;

    // AMRAP / EMOM — countdown finish
    if (mode === 'AMRAP' || mode === 'EMOM') {
      const target = settings.duration * 60;
      if (newSeconds >= target) {
        setSeconds(target);
        setIsRunning(false);
        setIsFinished(true);
        fireFinishBeep();
        if (intervalRef.current) clearInterval(intervalRef.current);
        return;
      }
      // AMRAP: final 3s beeps + halfway
      if (mode === 'AMRAP') {
        const remaining = target - newSeconds;
        if (remaining <= 3 && remaining > 0) fireBeep(800);
      }
    }

    // EMOM — round transitions
    if (mode === 'EMOM') {
      const currentRound = Math.floor(newSeconds / 60) + 1;
      setRound(prev => {
        if (currentRound !== prev) {
          fireBeep(1000, 0.2, 0.5);
          fireVoiceCue(`round_${currentRound}`);
        }
        return currentRound;
      });
    }

    // Tabata — phase transitions + finish
    if (mode === 'Tabata') {
      const cycleLen = settings.work + settings.rest;
      const totalTarget = settings.rounds * cycleLen;
      if (newSeconds >= totalTarget) {
        setSeconds(totalTarget);
        setIsRunning(false);
        setIsFinished(true);
        fireFinishBeep();
        if (intervalRef.current) clearInterval(intervalRef.current);
        return;
      }
      const currentRound = Math.floor(newSeconds / cycleLen) + 1;
      const posInCycle = newSeconds % cycleLen;
      const phase = posInCycle < settings.work ? 'work' : 'rest';

      setRound(prev => {
        if (currentRound !== prev) fireVoiceCue(`round_${currentRound}`);
        return currentRound;
      });
      setTabataPhase(prev => {
        if (prev !== phase) {
          fireBeep(phase === 'work' ? 800 : 600, 0.15, 0.4);
          fireVoiceCue(phase);
        }
        return phase;
      });
    }

    setSeconds(newSeconds);
  }, [mode, settings, fireBeep, fireFinishBeep, fireVoiceCue]);

  // ── Prep countdown ─────────────────────────────────────────────
  const startPrep = useCallback(() => {
    setIsPreparing(true);
    setPrepCountdown(10);
    let count = 10;
    const prepStart = Date.now();

    prepIntervalRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - prepStart) / 1000);
      const remaining = 10 - elapsed;
      if (remaining <= 0) {
        clearInterval(prepIntervalRef.current);
        setIsPreparing(false);
        setPrepCountdown(0);
        // Start actual timer
        startTimeRef.current = Date.now();
        pausedAtRef.current = 0;
        if (mode === 'AMRAP') {
          setSeconds(0);
        } else {
          setSeconds(0);
        }
        setRound(1);
        setTabataPhase('work');
        setIsRunning(true);
        setIsFinished(false);
        intervalRef.current = setInterval(tick, 200);
        fireVoiceCue('go');
        return;
      }
      if (remaining !== count) {
        count = remaining;
        setPrepCountdown(remaining);
        if (remaining === 5) fireVoiceCue('get_ready');
        if (remaining <= 3) {
          fireBeep(800 + (3 - remaining) * 100);
          fireVoiceCue(String(remaining));
        }
      }
    }, 100);
  }, [mode, tick, fireBeep, fireVoiceCue]);

  // ── Controls ───────────────────────────────────────────────────
  const start = useCallback(() => {
    if (isRunning || isPreparing) return;
    startPrep();
  }, [isRunning, isPreparing, startPrep]);

  const resume = useCallback(() => {
    if (isRunning) return;
    startTimeRef.current = Date.now();
    setIsRunning(true);
    intervalRef.current = setInterval(tick, 200);
  }, [isRunning, tick]);

  const pause = useCallback(() => {
    if (!isRunning) return;
    pausedAtRef.current = seconds;
    setIsRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, [isRunning, seconds]);

  const reset = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (prepIntervalRef.current) clearInterval(prepIntervalRef.current);
    setSeconds(0);
    setRound(1);
    setTabataPhase('work');
    setIsRunning(false);
    setIsFinished(false);
    setIsPreparing(false);
    setPrepCountdown(0);
    pausedAtRef.current = 0;
    startTimeRef.current = null;
  }, []);

  const finish = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsRunning(false);
    setIsFinished(true);
  }, []);

  const skipPrep = useCallback(() => {
    if (prepIntervalRef.current) clearInterval(prepIntervalRef.current);
    setIsPreparing(false);
    setPrepCountdown(0);
    startTimeRef.current = Date.now();
    pausedAtRef.current = 0;
    setSeconds(0);
    setRound(1);
    setTabataPhase('work');
    setIsRunning(true);
    setIsFinished(false);
    intervalRef.current = setInterval(tick, 200);
  }, [tick]);

  // ── Display helpers ────────────────────────────────────────────
  const displaySeconds = useCallback(() => {
    if (mode === 'AMRAP' || mode === 'EMOM') {
      return Math.max(0, settings.duration * 60 - seconds);
    }
    if (mode === 'Tabata') {
      const cycleLen = settings.work + settings.rest;
      const posInCycle = seconds % cycleLen;
      const isWork = posInCycle < settings.work;
      return isWork ? (settings.work - posInCycle) : (cycleLen - posInCycle);
    }
    return seconds;
  }, [mode, seconds, settings]);

  const emomDisplaySeconds = useCallback(() => {
    if (mode !== 'EMOM') return 0;
    return 60 - (seconds % 60);
  }, [mode, seconds]);

  const progress = useCallback(() => {
    if (mode === 'AMRAP') {
      const target = settings.duration * 60;
      return target > 0 ? (target - seconds) / target : 0;
    }
    if (mode === 'EMOM') {
      return (60 - (seconds % 60)) / 60;
    }
    if (mode === 'Tabata') {
      const cycleLen = settings.work + settings.rest;
      const posInCycle = seconds % cycleLen;
      const isWork = posInCycle < settings.work;
      if (isWork) return 1 - (posInCycle / settings.work);
      return 1 - ((posInCycle - settings.work) / settings.rest);
    }
    return 0;
  }, [mode, seconds, settings]);

  const progressColor = useCallback(() => {
    if (mode === 'AMRAP') {
      const remaining = settings.duration * 60 - seconds;
      return remaining <= 30 ? '#ef4444' : '#eab308';
    }
    if (mode === 'Tabata') {
      const cycleLen = settings.work + settings.rest;
      const isWork = (seconds % cycleLen) < settings.work;
      return isWork ? '#22c55e' : '#ef4444';
    }
    return '#eab308';
  }, [mode, seconds, settings]);

  const isWorkPhase = mode === 'Tabata'
    ? (seconds % (settings.work + settings.rest)) < settings.work
    : true;

  const everStarted = seconds > 0 || isRunning || isFinished;

  return {
    // State
    seconds, isRunning, isFinished, mode, round, tabataPhase, settings,
    isPreparing, prepCountdown, audioMode, isWorkPhase, everStarted,
    // Setters
    setMode, setSettings, setAudioMode,
    // Controls
    start, resume, pause, reset, finish, skipPrep,
    // Display
    displaySeconds, emomDisplaySeconds, progress, progressColor, getTargetSeconds,
    // Audio
    registerAudio,
  };
}
