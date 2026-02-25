# ⏱️ WOD Timer

Free, open-source workout timer for CrossFit WODs. AMRAP, EMOM, Tabata & For Time — with voice cues, circular progress ring, and dark theme.

**[▶ Live Demo](https://movementrebels.github.io/wod-timer/)**

Built by **[Movement Rebels](https://movementrebels.com)** — AI Training Coach

---

## Features

- **4 Timer Modes** — AMRAP (countdown), For Time (stopwatch), EMOM (intervals), Tabata (work/rest)
- **Voice Cues** — "Get ready", countdown callouts, round announcements, "Time!" finish
- **10s Prep Countdown** — Get set before the clock starts
- **Circular Progress Ring** — Visual progress with color-coded phases
- **Beep Sounds** — Web Audio oscillator beeps (works even when voice is off)
- **Audio Modes** — Full voice, beeps only, or silent
- **Dark Theme** — Easy on the eyes in any gym
- **Wake Lock** — Screen stays on during workouts
- **Responsive** — Works on phone, tablet, and desktop
- **Drift-Corrected** — Accurate timing using `Date.now()`, not `setInterval` alone
- **Post-Workout Summary** — See your results and share on X
- **Zero Dependencies on External APIs** — Runs 100% client-side
- **No Tracking, No Ads** — Just a timer

## Timer Modes

| Mode | Description |
|------|-------------|
| **AMRAP** | As Many Rounds As Possible — countdown from set duration |
| **For Time** | Stopwatch — counts up until you hit finish |
| **EMOM** | Every Minute On the Minute — round-based intervals |
| **Tabata** | Work/rest intervals (default 20s/10s × 8 rounds) |

## Quick Start

```bash
git clone https://github.com/movementrebels/wod-timer.git
cd wod-timer
npm install
npm run dev
```

Open [http://localhost:5173/wod-timer/](http://localhost:5173/wod-timer/) in your browser.

## Build & Deploy

```bash
npm run build      # Output in dist/
npm run preview    # Preview production build locally
```

Deploys automatically to GitHub Pages on push to `main` via GitHub Actions.

## Tech Stack

- [React 19](https://react.dev/) — UI
- [Vite](https://vitejs.dev/) — Build tool
- [Tailwind CSS](https://tailwindcss.com/) — Styling
- [Lucide React](https://lucide.dev/) — Icons
- [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) — Beep sounds
- [Screen Wake Lock API](https://developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API) — Keep screen on

## Project Structure

```
src/
  hooks/
    useWodTimer.js      # Core timer engine (all 4 modes)
    useAudioEngine.js   # Web Audio oscillator beeps
    useTimerAudio.js    # Voice cue playback (HTML Audio + Web Audio)
    useWakeLock.js      # Screen wake lock
  components/
    TimerSettings.jsx   # Settings & start screen
    TimerDisplay.jsx    # Running timer UI
    TimerSummary.jsx    # Post-workout results
    CircularProgress.jsx # SVG progress ring
    Footer.jsx          # Branding footer
  constants/
    timerAudioMap.js    # Audio file mapping
  utils/
    helpers.js          # formatTime, safeParseInt
  App.jsx               # Root component & view router
  main.jsx              # Vite entry point
```

## Voice Cues

38 MP3 voice cues including:
- Prep: "Get ready", countdown 10→1
- Timing: "Go!", "Halfway", "One minute left", "Time!"
- EMOM: "Round 1" through "Round 20"
- Tabata: "Work!", "Rest!"
- For Time: "Great job"

## License

[MIT](LICENSE) — free for personal and commercial use.

## Contributing

Contributions welcome! Feel free to open issues or submit pull requests.

---

**Want AI-coached workouts?** Check out [Movement Rebels](https://movementrebels.com) — your personal training coach without the price tag.
