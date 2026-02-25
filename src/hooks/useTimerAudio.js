/**
 * useTimerAudio — Voice cue playback for WOD Timer.
 * HTML Audio pool (mobile primary) + Web Audio API (desktop enhancement).
 */
import { useCallback, useRef, useState } from 'react';
import { getTimerCueUrl, getAllTimerCueUrls } from '../constants/timerAudioMap';

const isMobile = () => /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

export default function useTimerAudio({ ensureContext }) {
  const rawCacheRef = useRef(new Map());
  const bufferCacheRef = useRef(new Map());
  const audioPoolRef = useRef(new Map());
  const activeSourcesRef = useRef(new Set());
  const [isLoaded, setIsLoaded] = useState(false);

  const preloadAll = useCallback(() => {
    setIsLoaded(false);
    const urls = getAllTimerCueUrls();
    if (!urls.length) { setIsLoaded(true); return; }

    let loaded = 0;
    const check = () => { loaded++; if (loaded >= urls.length) setIsLoaded(true); };

    urls.forEach(url => {
      if (audioPoolRef.current.has(url)) { check(); return; }
      try {
        const audio = new Audio(url);
        audio.preload = 'auto';
        audio.load();
        audioPoolRef.current.set(url, audio);
      } catch {}
      fetch(url)
        .then(r => r.ok ? r.arrayBuffer() : Promise.reject())
        .then(buf => { rawCacheRef.current.set(url, buf); check(); })
        .catch(() => check());
    });

    setTimeout(() => setIsLoaded(true), 8000);
  }, []);

  const playViaHtml = useCallback((url) => {
    try {
      let audio = audioPoolRef.current.get(url);
      if (audio) {
        audio.currentTime = 0;
        audio.volume = 1.0;
        const p = audio.play();
        if (p?.catch) p.catch(() => {
          const fresh = new Audio(url);
          fresh.volume = 1.0;
          fresh.play().catch(() => {});
          audioPoolRef.current.set(url, fresh);
        });
      } else {
        const fresh = new Audio(url);
        fresh.volume = 1.0;
        fresh.play().catch(() => {});
        audioPoolRef.current.set(url, fresh);
      }
    } catch {}
  }, []);

  const playViaWebAudio = useCallback((url, ctx) => {
    const decoded = bufferCacheRef.current.get(url);
    if (decoded) {
      try {
        const source = ctx.createBufferSource();
        source.buffer = decoded;
        source.connect(ctx.destination);
        activeSourcesRef.current.add(source);
        source.onended = () => activeSourcesRef.current.delete(source);
        source.start(0);
        return true;
      } catch {}
    }
    return false;
  }, []);

  const warmUp = useCallback(() => {
    const ctx = ensureContext ? ensureContext() : null;
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      try {
        const buf = ctx.createBuffer(1, 1, ctx.sampleRate);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
      } catch {}
    }
    audioPoolRef.current.forEach(audio => {
      try {
        audio.volume = 0;
        audio.currentTime = 0;
        const p = audio.play();
        if (p?.then) p.then(() => { audio.pause(); audio.currentTime = 0; audio.volume = 1.0; }).catch(() => {});
      } catch {}
    });
  }, [ensureContext]);

  const playCue = useCallback((cueKey) => {
    if (!cueKey) return;
    const url = getTimerCueUrl(cueKey);
    if (!url) return;

    if (isMobile()) { playViaHtml(url); return; }

    const ctx = ensureContext ? ensureContext() : null;
    if (ctx && ctx.state !== 'closed') {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      if (playViaWebAudio(url, ctx)) return;
      const raw = rawCacheRef.current.get(url);
      if (raw) {
        const copy = raw.slice(0);
        ctx.decodeAudioData(copy).then(buf => {
          bufferCacheRef.current.set(url, buf);
          if (!playViaWebAudio(url, ctx)) playViaHtml(url);
        }).catch(() => playViaHtml(url));
        return;
      }
    }
    playViaHtml(url);
  }, [ensureContext, playViaWebAudio, playViaHtml]);

  const stopAll = useCallback(() => {
    activeSourcesRef.current.forEach(s => { try { s.stop(); } catch {} });
    activeSourcesRef.current.clear();
    audioPoolRef.current.forEach(a => { try { a.pause(); a.currentTime = 0; } catch {} });
  }, []);

  return { preloadAll, playCue, stopAll, warmUp, isLoaded };
}
