import React, { useState, useEffect } from 'react';
import { ArrowLeft, Play, Pause, RotateCcw, Flag, Volume2, VolumeX, Mic } from 'lucide-react';
import { formatTime } from '../utils/helpers';
import CircularProgress from './CircularProgress';

export default function TimerDisplay({ timer, onBack, onFinish }) {
  const {
    seconds, isRunning, isFinished, mode, round, tabataPhase, settings,
    isPreparing, prepCountdown, audioMode, setAudioMode, isWorkPhase, everStarted,
    resume, pause, reset, skipPrep,
    displaySeconds, emomDisplaySeconds, progress, progressColor,
  } = timer;

  // Landscape detection
  const [isLandscape, setIsLandscape] = useState(
    typeof window !== 'undefined' && window.innerWidth > window.innerHeight
  );
  useEffect(() => {
    const handle = () => setIsLandscape(window.innerWidth > window.innerHeight);
    window.addEventListener('resize', handle);
    window.addEventListener('orientationchange', () => setTimeout(handle, 100));
    return () => {
      window.removeEventListener('resize', handle);
      window.removeEventListener('orientationchange', handle);
    };
  }, []);

  const cycleAudioMode = () => {
    const modes = ['sound', 'voice', 'silent'];
    setAudioMode(modes[(modes.indexOf(audioMode) + 1) % 3]);
  };

  const ringSize = isLandscape ? 180 : 220;
  const showRing = mode === 'AMRAP' || mode === 'EMOM' || mode === 'Tabata';

  // Which seconds to display inside the ring
  const ringSeconds = mode === 'EMOM' ? emomDisplaySeconds() : displaySeconds();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-2 bg-black/90 border-b border-gray-800 flex-shrink-0">
        <button onClick={onBack} className="text-gray-400 hover:text-white"><ArrowLeft size={20} /></button>
        <h2 className="text-yellow-500 font-bold text-base flex-1">
          WOD TIMER &mdash; {mode === 'For Time' ? 'FOR TIME' : mode.toUpperCase()}
        </h2>
        <button onClick={cycleAudioMode}
          className="flex items-center gap-1 text-[10px] px-2 py-1 rounded-lg bg-gray-800 active:bg-gray-700">
          {audioMode === 'sound' && <><Volume2 size={12} className="text-green-500" /><span className="text-green-500 font-bold">SOUND</span></>}
          {audioMode === 'voice' && <><Mic size={12} className="text-blue-400" /><span className="text-blue-400 font-bold">VOICE</span></>}
          {audioMode === 'silent' && <><VolumeX size={12} className="text-red-500" /><span className="text-red-500 font-bold">SILENT</span></>}
        </button>
      </div>

      {/* Timer area */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-6 text-center">

        {/* Prep Countdown */}
        {isPreparing && (
          <div className="bg-gradient-to-b from-yellow-900/80 to-black border-2 border-yellow-500 rounded-2xl p-8 w-full max-w-md">
            <div className="text-yellow-400 text-sm font-bold mb-2 tracking-widest uppercase">Get Ready</div>
            <div className="text-8xl font-black text-yellow-500 font-mono leading-none mb-3" style={{ fontSize: '8rem' }}>
              {prepCountdown}
            </div>
            <button onClick={skipPrep} className="text-gray-400 hover:text-white text-xs mt-2">Skip &rarr;</button>
          </div>
        )}

        {/* Active Timer */}
        {!isPreparing && (
          <div className="w-full max-w-md">

            {/* Tabata indicator + round dots */}
            {mode === 'Tabata' && (
              <div className="mb-3">
                <div className="text-xs font-bold tracking-wider mb-1.5">
                  <span className="text-yellow-500 font-mono">TABATA</span>
                  <span className={`ml-2 px-2 py-0.5 rounded-full text-[10px] font-black ${
                    isWorkPhase ? 'bg-green-500 text-black' : 'bg-red-500 text-white'
                  }`}>{isWorkPhase ? 'WORK' : 'REST'}</span>
                </div>
                <div className="flex gap-1 justify-center flex-wrap">
                  {Array.from({ length: settings.rounds }, (_, i) => (
                    <div key={i} className={`w-2.5 h-2.5 rounded-full transition-colors ${
                      i + 1 < round ? 'bg-yellow-500' :
                      i + 1 === round ? 'bg-yellow-500 ring-2 ring-yellow-300 animate-pulse' : 'bg-gray-700'
                    }`} />
                  ))}
                </div>
              </div>
            )}

            {/* EMOM indicator */}
            {mode === 'EMOM' && (
              <div className="mb-2">
                <div className="text-yellow-500 text-xs font-bold tracking-wider font-mono">EMOM &mdash; ROUND {round}</div>
              </div>
            )}

            {/* AMRAP indicator */}
            {mode === 'AMRAP' && (
              <div className="mb-2">
                <div className="text-yellow-500 text-xs font-bold tracking-wider font-mono">AMRAP &mdash; TIME REMAINING</div>
              </div>
            )}

            {/* For Time indicator */}
            {mode === 'For Time' && (
              <div className="mb-2">
                <div className="text-yellow-500 text-xs font-bold tracking-wider font-mono">FOR TIME &mdash; ELAPSED</div>
              </div>
            )}

            {/* Timer display */}
            {showRing ? (
              <div className="flex justify-center mb-4">
                <CircularProgress progress={progress()} size={ringSize} color={progressColor()}>
                  <div className="font-black text-yellow-500 font-mono leading-none"
                    style={{ fontSize: isLandscape ? 'clamp(2rem, 8vw, 3.5rem)' : 'clamp(2.5rem, 10vw, 4.5rem)' }}>
                    {formatTime(ringSeconds)}
                  </div>
                  {mode === 'EMOM' && <div className="text-gray-400 text-xs font-bold mt-1 font-mono">ROUND {round}</div>}
                  {mode === 'Tabata' && (
                    <div className={`text-xs font-bold mt-1 font-mono ${isWorkPhase ? 'text-green-400' : 'text-red-400'}`}>
                      {isWorkPhase ? 'WORK' : 'REST'}
                    </div>
                  )}
                </CircularProgress>
              </div>
            ) : (
              <div className="font-black text-yellow-500 font-mono leading-none mb-4" style={{ fontSize: 'clamp(3.5rem, 12vw, 6rem)' }}>
                {formatTime(seconds)}
              </div>
            )}

            {/* Finished overlay */}
            {isFinished && (
              <div className="mb-4 bg-green-900/30 border border-green-500/40 rounded-xl p-4">
                <div className="text-green-400 font-black text-lg">TIME&apos;S UP!</div>
                <div className="text-gray-400 text-sm mt-1">
                  {mode === 'AMRAP' && `${settings.duration} min AMRAP complete`}
                  {mode === 'EMOM' && `${settings.duration} min EMOM — ${round} rounds`}
                  {mode === 'Tabata' && `${settings.rounds} rounds Tabata complete`}
                  {mode === 'For Time' && `Finished in ${formatTime(seconds)}`}
                </div>
              </div>
            )}

            {/* Controls */}
            <div className="flex gap-2 justify-center mb-3">
              {!isFinished && (
                <button
                  onClick={() => { isRunning ? pause() : resume(); }}
                  className={`${isLandscape ? 'px-4 py-2' : 'px-6 py-3'} rounded-xl font-black flex items-center gap-2 text-base ${
                    isRunning ? 'bg-orange-500 text-black' : 'bg-yellow-500 text-black'
                  }`}>
                  {isRunning ? <><Pause size={18} /> PAUSE</> : <><Play size={18} /> {everStarted ? 'RESUME' : 'START'}</>}
                </button>
              )}
              <button onClick={() => { reset(); onBack(); }}
                className={`bg-gray-700 text-white ${isLandscape ? 'px-3 py-2' : 'px-4 py-3'} rounded-xl font-bold flex items-center gap-2 text-base`}>
                <RotateCcw size={18} /> RESET
              </button>
            </div>

            {/* For Time: manual finish */}
            {mode === 'For Time' && everStarted && !isFinished && (
              <button onClick={onFinish}
                className="w-full bg-green-600 text-white px-6 py-3 rounded-xl font-black flex items-center justify-center gap-2 text-base hover:bg-green-500">
                <Flag size={18} /> STOP — I&apos;M DONE
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
