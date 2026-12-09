'use client';

/**
 * Site audio: the menu-navigation blip and the looping background music.
 * Module-level, so the music keeps playing when switching between 3D and simple mode.
 */

const NAV_SRC = '/audio/menu-move.wav';
const MUSIC_SRC = '/audio/royal-days.mp3';
const NAV_VOLUME = 0.2;
const MUSIC_VOLUME = 0.07;
const MUTE_KEY = 'portfolio-music-muted';

/* ── Navigation blip ───────────────────────────────────────────────────── */

// Web Audio rather than <audio>, so rapid dial turns each get their own instant blip
let ctx: AudioContext | null = null;
let navBuffer: AudioBuffer | null = null;
let navLoading: Promise<void> | null = null;

function loadNav(): Promise<void> {
  if (navLoading) return navLoading;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return Promise.resolve();
  ctx = new Ctor();
  navLoading = fetch(NAV_SRC)
    .then((res) => res.arrayBuffer())
    .then((data) => ctx!.decodeAudioData(data))
    .then((buffer) => {
      navBuffer = buffer;
    })
    .catch(() => {
      // No sound is better than a broken menu
    });
  return navLoading;
}

/** Fetch the blip ahead of time so the first menu move isn't silent. */
export function preloadNavSound() {
  if (typeof window === 'undefined') return;
  void loadNav();
}

/** Play the menu-navigation sound. */
export function playNavSound() {
  if (typeof window === 'undefined') return;
  void loadNav().then(() => {
    if (!ctx || !navBuffer) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const source = ctx.createBufferSource();
    source.buffer = navBuffer;
    const gain = ctx.createGain();
    gain.gain.value = NAV_VOLUME;
    source.connect(gain).connect(ctx.destination);
    source.start();
  });
}

/* ── Background music ──────────────────────────────────────────────────── */

let music: HTMLAudioElement | null = null;
let wanted = false; // startMusic has been called
let muted: boolean | null = null;
const listeners = new Set<() => void>();

function readMuted(): boolean {
  if (muted !== null) return muted;
  try {
    muted = window.localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    muted = false;
  }
  return muted;
}

function getMusic(): HTMLAudioElement {
  if (!music) {
    music = new Audio(MUSIC_SRC);
    music.loop = true;
    music.volume = MUSIC_VOLUME;
    music.preload = 'auto';
  }
  return music;
}

let waitingForGesture = false;

/** Browsers block audio until the visitor interacts, so retry on their first gesture. */
function playWhenAllowed() {
  const el = getMusic();
  el.play().catch(() => {
    if (waitingForGesture) return;
    waitingForGesture = true;
    const retry = () => {
      waitingForGesture = false;
      window.removeEventListener('pointerdown', retry, true);
      window.removeEventListener('keydown', retry, true);
      window.removeEventListener('touchend', retry, true);
      if (wanted && !readMuted()) void el.play().catch(() => { });
    };
    window.addEventListener('pointerdown', retry, true);
    window.addEventListener('keydown', retry, true);
    window.addEventListener('touchend', retry, true);
  });
}

let unlocking = false;

/**
 * Call from inside a click or key press: browsers only allow sound after one, so this
 * plays both sounds silently once. The music can then start later with no gesture.
 */
export function unlockAudio() {
  if (typeof window === 'undefined') return;
  void loadNav();
  if (ctx?.state === 'suspended') void ctx.resume();
  const el = getMusic();
  if (!el.paused) return;
  unlocking = true;
  el.muted = true;
  el.play()
    .then(() => {
      if (!unlocking) return; // startMusic took over meanwhile
      el.pause();
      el.currentTime = 0;
    })
    .catch(() => { })
    .finally(() => {
      if (unlocking) el.muted = false;
      unlocking = false;
    });
}

/** Start the background music loop (unless muted). Safe to call more than once. */
export function startMusic() {
  if (typeof window === 'undefined') return;
  wanted = true;
  if (readMuted()) return;
  const el = getMusic();
  unlocking = false;
  el.muted = false;
  if (!el.paused) return;
  playWhenAllowed();
}

export function isMusicMuted(): boolean {
  if (typeof window === 'undefined') return false;
  return readMuted();
}

export function setMusicMuted(next: boolean) {
  muted = next;
  try {
    window.localStorage.setItem(MUTE_KEY, next ? '1' : '0');
  } catch {
    // Private mode etc.: the choice just lasts for this visit
  }
  if (next) music?.pause();
  else if (wanted) playWhenAllowed();
  listeners.forEach((fn) => fn());
}

export function subscribeMusicMuted(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
