/**
 * WOD Timer Audio Cue Map
 * Maps cue keys to static MP3 filenames in /public/audio/timer/.
 */

const BASE = import.meta.env.BASE_URL + 'audio/timer';

export const TIMER_CUE_FILES = {
  '10': '10.mp3', '9': '9.mp3', '8': '8.mp3', '7': '7.mp3', '6': '6.mp3',
  '5': '5.mp3', '4': '4.mp3', '3': '3.mp3', '2': '2.mp3', '1': '1.mp3',
  'go': 'go.mp3', 'rest': 'rest.mp3', 'work': 'work.mp3',
  'times_up': 'times_up.mp3', 'get_ready': 'get_ready.mp3', 'halfway': 'halfway.mp3',
  'round_1': 'round_1.mp3', 'round_2': 'round_2.mp3', 'round_3': 'round_3.mp3',
  'round_4': 'round_4.mp3', 'round_5': 'round_5.mp3', 'round_6': 'round_6.mp3',
  'round_7': 'round_7.mp3', 'round_8': 'round_8.mp3', 'round_9': 'round_9.mp3',
  'round_10': 'round_10.mp3', 'round_11': 'round_11.mp3', 'round_12': 'round_12.mp3',
  'round_13': 'round_13.mp3', 'round_14': 'round_14.mp3', 'round_15': 'round_15.mp3',
  'round_16': 'round_16.mp3', 'round_17': 'round_17.mp3', 'round_18': 'round_18.mp3',
  'round_19': 'round_19.mp3', 'round_20': 'round_20.mp3',
};

export function getTimerCueUrl(cueKey) {
  if (!cueKey) return null;
  const file = TIMER_CUE_FILES[cueKey];
  return file ? `${BASE}/${file}` : null;
}

export function getAllTimerCueUrls() {
  return Object.values(TIMER_CUE_FILES).map(file => `${BASE}/${file}`);
}
