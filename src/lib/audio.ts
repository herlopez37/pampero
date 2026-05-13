// Preview MP3 de Spotify — "Brasil Decime Que Se Siente" (Argentina FanChants)
const PREVIEW_URL =
  "https://p.scdn.co/mp3-preview/2144b9ca81a5facf60cb4b069706228caa8c794a.mp3";

let audio: HTMLAudioElement | null = null;
let muted = false;

export function initAudio(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio(PREVIEW_URL);
    audio.loop = true;
    audio.volume = 0.35;
  }
  return audio;
}

export function playAudio(): void {
  const a = initAudio();
  if (!muted) {
    a.play().catch(() => {});
  }
}

export function pauseAudio(): void {
  audio?.pause();
}

export function toggleMute(): boolean {
  if (!audio) return true;
  muted = !muted;
  if (muted) {
    audio.pause();
  } else {
    audio.play().catch(() => {});
  }
  return muted;
}

export function isMuted(): boolean {
  return muted;
}
