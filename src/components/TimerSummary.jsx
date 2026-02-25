import { RotateCcw, Share2, Trophy } from 'lucide-react';
import { formatTime } from '../utils/helpers';

export default function TimerSummary({ timer, onRestart }) {
  const { seconds, mode, round, settings } = timer;

  const elapsed = mode === 'AMRAP' || mode === 'EMOM'
    ? settings.duration * 60
    : mode === 'Tabata'
      ? settings.rounds * (settings.work + settings.rest)
      : seconds;

  const shareText = encodeURIComponent(
    `Just crushed a ${mode === 'AMRAP' ? `${settings.duration}-min AMRAP` :
      mode === 'EMOM' ? `${settings.duration}-min EMOM (${round} rounds)` :
      mode === 'Tabata' ? `${settings.rounds}-round Tabata` :
      `${formatTime(seconds)} For Time`}! 💪\n\nhttps://movementrebels.github.io/wod-timer/`
  );

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      <div className="max-w-md w-full text-center">
        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <Trophy size={32} className="text-green-400" />
        </div>

        <h2 className="text-2xl font-black text-green-400 mb-1">WORKOUT COMPLETE!</h2>
        <p className="text-gray-400 text-sm mb-6">{mode === 'For Time' ? 'FOR TIME' : mode.toUpperCase()}</p>

        <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 mb-6 space-y-3">
          <div>
            <div className="text-gray-500 text-xs font-bold uppercase">Time</div>
            <div className="text-3xl font-black text-yellow-500 font-mono">{formatTime(elapsed)}</div>
          </div>
          {(mode === 'EMOM' || mode === 'Tabata') && (
            <div>
              <div className="text-gray-500 text-xs font-bold uppercase">Rounds</div>
              <div className="text-xl font-black text-blue-400 font-mono">{mode === 'Tabata' ? settings.rounds : round}</div>
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button onClick={onRestart}
            className="flex-1 bg-yellow-500 text-black py-3 rounded-xl font-black flex items-center justify-center gap-2 hover:bg-yellow-400">
            <RotateCcw size={18} /> GO AGAIN
          </button>
          <a href={`https://x.com/intent/tweet?text=${shareText}`} target="_blank" rel="noopener noreferrer"
            className="bg-gray-700 text-white px-4 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-gray-600">
            <Share2 size={18} />
          </a>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-800">
          <p className="text-gray-500 text-xs mb-2">Want AI-coached workouts?</p>
          <a href="https://movementrebels.com" target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-yellow-500 hover:text-yellow-400 font-bold text-sm">
            Try Movement Rebels &rarr;
          </a>
        </div>
      </div>
    </div>
  );
}
