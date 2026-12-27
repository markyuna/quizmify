/** Party mode's sounds, made by the browser: no audio files to load. */

export type PartySound = "tick" | "go" | "correct" | "wrong" | "finish";

/** [frequency in Hz, start in s, length in s] */
type Note = [number, number, number];

const SOUNDS: Record<PartySound, Note[]> = {
  tick: [[660, 0, 0.08]],
  go: [[990, 0, 0.22]],
  correct: [
    [784, 0, 0.1],
    [1175, 0.09, 0.24],
  ],
  wrong: [
    [247, 0, 0.14],
    [185, 0.12, 0.26],
  ],
  finish: [
    [523, 0, 0.12],
    [659, 0.11, 0.12],
    [784, 0.22, 0.12],
    [1047, 0.33, 0.36],
  ],
};

const VOLUME = 0.12;
const STORAGE_KEY = "quizmify:party-sound";

let context: AudioContext | null = null;
let mutedWithoutStorage = false;
const listeners = new Set<() => void>();

export function isPartySoundMuted(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "off";
  } catch {
    return mutedWithoutStorage;
  }
}

export function setPartySoundMuted(muted: boolean): void {
  mutedWithoutStorage = muted;
  try {
    localStorage.setItem(STORAGE_KEY, muted ? "off" : "on");
  } catch {
    // Remembered for this visit only.
  }
  listeners.forEach((listener) => listener());
}

/** For useSyncExternalStore. */
export function subscribeToPartySound(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getContext(): AudioContext {
  if (!context) {
    // Mixes with the player's own music instead of stopping it (Safari only).
    const { audioSession } = navigator as Navigator & { audioSession?: { type: string } };
    if (audioSession) audioSession.type = "ambient";
    context = new AudioContext();
  }
  return context;
}

export function playPartySound(name: PartySound): void {
  if (isPartySoundMuted()) return;
  // Browsers stay silent until the page has been touched.
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;

  try {
    const audio = getContext();
    if (audio.state !== "running") {
      // Only a touch can wake it up: queued now, a countdown would be heard
      // all at once on the first answer.
      if (navigator.userActivation && !navigator.userActivation.isActive) return;
      void audio.resume();
    }
    for (const [frequency, start, length] of SOUNDS[name]) {
      const at = audio.currentTime + start;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(VOLUME, at + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(at);
      oscillator.stop(at + length);
    }
  } catch {
    // No sound is never a reason to stop the game.
  }
}
