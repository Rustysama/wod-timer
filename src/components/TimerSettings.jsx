import React from 'react';
import { Volume2, Mic, VolumeX, Timer, Zap } from 'lucide-react';
import { safeParseInt } from '../utils/helpers';

export default function TimerSettings({ settings, setSettings, mode, setMode, audioMode, setAudioMode, onStart }) {
  return (
    <div className="max-w-md mx-auto px-4 py-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-yellow-500 rounded-xl flex items-center justify-center">
          <Timer size={22} className="text-black" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-yellow-500">WOD TIMER</h1>
          <p className="text-gray-500 text-xs">Free CrossFit workout timer</p>
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-700 rounded-xl p-4 mb-4 space-y-4">
        {/* Timer Type */}
        <div>
          <label className="text-white text-sm font-bold mb-2 block">Timer Type</label>
          <div className="grid grid-cols-4 gap-1.5">
            {['AMRAP', 'For Time', 'EMOM', 'Tabata'].map(t => (
              <button key={t} onClick={() => setMode(t)}
                className={`py-2.5 rounded-lg text-xs font-black transition-all ${
                  mode === t
                    ? 'bg-yellow-500 text-black'
                    : 'bg-gray-800 text-gray-400 hover:text-white border border-gray-700'
                }`}>
                {t === 'For Time' ? 'FOR TIME' : t.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Audio Mode */}
        <div>
          <label className="text-white text-sm font-bold mb-2 block">Audio</label>
          <div className="flex gap-2">
            {[
              { key: 'sound', icon: Volume2, label: 'SOUND', color: 'green' },
              { key: 'voice', icon: Mic, label: 'VOICE', color: 'blue' },
              { key: 'silent', icon: VolumeX, label: 'SILENT', color: 'red' },
            ].map(({ key, icon: Icon, label, color }) => (
              <button key={key} onClick={() => setAudioMode(key)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-bold transition-all ${
                  audioMode === key
                    ? `bg-${color}-500/20 border border-${color}-500 text-${color}-400`
                    : 'bg-gray-800 border border-gray-700 text-gray-500'
                }`}>
                <Icon size={14} /> {label}
              </button>
            ))}
          </div>
        </div>

        {/* AMRAP / EMOM settings */}
        {(mode === 'AMRAP' || mode === 'EMOM') && (
          <div>
            <label className="text-white text-sm font-bold mb-2 block">Duration (minutes)</label>
            <div className="flex gap-2">
              {[10, 15, 20, 30].map(d => (
                <button key={d} onClick={() => setSettings(s => ({ ...s, duration: d }))}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all ${
                    settings.duration === d
                      ? 'bg-yellow-500/20 border border-yellow-500 text-yellow-400'
                      : 'bg-gray-800 border border-gray-700 text-gray-400'
                  }`}>
                  {d}
                </button>
              ))}
            </div>
            <input type="number" value={settings.duration} min={1} max={120}
              onChange={e => setSettings(s => ({ ...s, duration: safeParseInt(e.target.value, 20) }))}
              className="w-full mt-2 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-center font-mono"
            />
          </div>
        )}

        {/* Tabata settings */}
        {mode === 'Tabata' && (
          <div className="space-y-3">
            <div>
              <label className="text-white text-sm font-bold mb-1 block">Work (seconds)</label>
              <input type="number" value={settings.work} min={5} max={120}
                onChange={e => setSettings(s => ({ ...s, work: safeParseInt(e.target.value, 20) }))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-center font-mono" />
            </div>
            <div>
              <label className="text-white text-sm font-bold mb-1 block">Rest (seconds)</label>
              <input type="number" value={settings.rest} min={5} max={120}
                onChange={e => setSettings(s => ({ ...s, rest: safeParseInt(e.target.value, 10) }))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-center font-mono" />
            </div>
            <div>
              <label className="text-white text-sm font-bold mb-1 block">Rounds</label>
              <input type="number" value={settings.rounds} min={1} max={50}
                onChange={e => setSettings(s => ({ ...s, rounds: safeParseInt(e.target.value, 8) }))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-center font-mono" />
            </div>
          </div>
        )}
      </div>

      {/* START button */}
      <button onClick={onStart}
        className="w-full bg-yellow-500 hover:bg-yellow-400 text-black py-4 rounded-xl font-black text-lg flex items-center justify-center gap-2 transition-colors active:scale-95">
        <Zap size={20} /> START TIMER
      </button>

      {/* Feature info */}
      <div className="mt-4 bg-gray-900/50 border border-gray-800 rounded-xl p-3 text-xs text-gray-400 space-y-1">
        <p><strong className="text-gray-300">Sound:</strong> Countdown beeps, round alerts, transitions</p>
        <p><strong className="text-gray-300">Voice:</strong> AI voice cues — "Go!", "Rest!", round callouts</p>
        <p><strong className="text-gray-300">Features:</strong> Circular progress ring, screen wake lock, landscape mode, drift correction</p>
      </div>
    </div>
  );
}
