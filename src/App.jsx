import { useState, useEffect } from 'react';
import useWodTimer from './hooks/useWodTimer';
import useAudioEngine from './hooks/useAudioEngine';
import useTimerAudio from './hooks/useTimerAudio';
import useWakeLock from './hooks/useWakeLock';
import TimerSettings from './components/TimerSettings';
import TimerDisplay from './components/TimerDisplay';
import TimerSummary from './components/TimerSummary';
import Footer from './components/Footer';

export default function App() {
  const [view, setView] = useState('settings');
  const timer = useWodTimer();
  const audio = useAudioEngine();
  const voiceAudio = useTimerAudio({ ensureContext: audio.ensureContext });

  // Keep screen awake during timer
  useWakeLock(timer.isRunning || timer.isPreparing);

  // Preload voice cues on mount
  useEffect(() => { voiceAudio.preloadAll(); }, [voiceAudio.preloadAll]);

  // Register audio callbacks with the timer hook
  useEffect(() => {
    timer.registerAudio({
      onBeep: audio.playBeep,
      onFinishBeep: audio.playFinishBeep,
      onVoiceCue: voiceAudio.playCue,
    });
  }, [timer.registerAudio, audio.playBeep, audio.playFinishBeep, voiceAudio.playCue]);

  // Auto-navigate to summary when timer finishes
  useEffect(() => {
    if (timer.isFinished && view === 'timer') setView('summary');
  }, [timer.isFinished, view]);

  const handleStart = () => {
    audio.ensureContext();
    voiceAudio.warmUp();
    timer.start();
    setView('timer');
  };

  const handleBack = () => {
    timer.reset();
    voiceAudio.stopAll();
    setView('settings');
  };

  const handleFinish = () => {
    timer.finish();
    setView('summary');
  };

  const handleRestart = () => {
    timer.reset();
    setView('settings');
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      {view === 'settings' && (
        <>
          <TimerSettings
            settings={timer.settings}
            setSettings={timer.setSettings}
            mode={timer.mode}
            setMode={timer.setMode}
            audioMode={timer.audioMode}
            setAudioMode={timer.setAudioMode}
            onStart={handleStart}
          />
          <Footer />
        </>
      )}
      {view === 'timer' && (
        <TimerDisplay timer={timer} onBack={handleBack} onFinish={handleFinish} />
      )}
      {view === 'summary' && (
        <TimerSummary timer={timer} onRestart={handleRestart} />
      )}
    </div>
  );
}
