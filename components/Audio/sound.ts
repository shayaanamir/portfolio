'use client';

/**
 * Site audio: the menu-navigation blip and the looping background music.
 * Module-level, so the music keeps playing when switching between 3D and simple mode.
 */

const NAV_SRC = '/audio/menu-move.wav';
const MUSIC_SRC = '/audio/royal-days.m4a';
const NAV_VOLUME = 0.2;
const MUSIC_VOLUME = 0.07;
const MUSIC_KEY = 'portfolio-music';
const SOUND_KEY = 'portfolio-sound';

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

/** Play the menu-navigation sound (unless sound effects are switched off). */
export function playNavSound() {
  if (typeof window === 'undefined' || !isSoundOn()) return;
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

/* ── Settings: music (off by default) and sound effects (on by default) ── */

const settings: Record<string, boolean | null> = { [MUSIC_KEY]: null, [SOUND_KEY]: null };
const listeners = new Set<() => void>();

function readSetting(key: string, fallback: boolean): boolean {
  const cached = settings[key];
  if (cached !== null && cached !== undefined) return cached;
  let value = fallback;
  try {
    const stored = window.localStorage.getItem(key);
    if (stored === 'on') value = true;
    else if (stored === 'off') value = false;
  } catch {
    // Storage blocked: use the default
  }
  settings[key] = value;
  return value;
}

function writeSetting(key: string, value: boolean) {
  settings[key] = value;
  try {
    window.localStorage.setItem(key, value ? 'on' : 'off');
  } catch {
    // Private mode etc.: the choice just lasts for this visit
  }
  listeners.forEach((fn) => fn());
}

export function isMusicOn(): boolean {
  if (typeof window === 'undefined') return false;
  return readSetting(MUSIC_KEY, false);
}

export function isSoundOn(): boolean {
  if (typeof window === 'undefined') return true;
  return readSetting(SOUND_KEY, true);
}

export function subscribeAudioSettings(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function setSoundOn(next: boolean) {
  writeSetting(SOUND_KEY, next);
  // A blip on switching it on, so the visitor hears what they enabled
  if (next) playNavSound();
}

/* ── Background music ──────────────────────────────────────────────────── */

let music: HTMLAudioElement | null = null;
let wanted = false; // startMusic has been called: the music should be playing if it's on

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
      if (wanted && isMusicOn()) void el.play().catch(() => { });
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
  // Music is off: don't download the track at all. Switching it on later is itself a
  // click, so the browser lets it play then without unlocking it here.
  if (!isMusicOn()) return;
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

/** The music should now be playing (if it's switched on). Safe to call more than once. */
export function startMusic() {
  if (typeof window === 'undefined') return;
  wanted = true;
  if (!isMusicOn()) return;
  const el = getMusic();
  unlocking = false;
  el.muted = false;
  if (!el.paused) return;
  playWhenAllowed();
}

export function setMusicOn(next: boolean) {
  writeSetting(MUSIC_KEY, next);
  if (!next) music?.pause();
  // Before startMusic (e.g. on the loading screen) this just records the choice
  else if (wanted) startMusic();
}
