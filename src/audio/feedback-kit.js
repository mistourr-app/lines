/**
 * A Quiet Lines — feedback cue kit.
 *
 * Soft paper taps, three small drops and a quiet two-note line. No chimes, no
 * sirens. The Quiet Grid feedback core owns AudioContext, mixing and storage.
 */

export const CUE = Object.freeze({
  start: 'start',
  select: 'select',
  move: 'move',
  spawn: 'spawn',
  clear: 'clear',
  invalid: 'invalid',
  undo: 'undo',
  over: 'over',
});

export const quietLinesKit = Object.freeze({
  id: 'quiet-lines',
  version: 1,
  trim: 0.9,
  haptics: { minIntervalMs: 35 },
  cues: {
    [CUE.start]: {
      kind: 'oneShot',
      family: 'ui',
      cooldownMs: 400,
      priority: 1,
      haptic: 'none',
      recipe: {
        duration: 0.46,
        level: 0.7,
        voices: [
          {
            kind: 'osc',
            wave: 'sine',
            freq: 196,
            freqEnd: 185,
            glide: 0.2,
            gain: 0.09,
            attack: 0.015,
            hold: 0.04,
            decay: 0.36,
            filter: { type: 'lowpass', freq: 700, q: 0.4 },
          },
          {
            kind: 'osc',
            wave: 'sine',
            freq: 247,
            gain: 0.05,
            attack: 0.02,
            hold: 0.04,
            decay: 0.34,
            filter: { type: 'lowpass', freq: 900, q: 0.4 },
          },
        ],
      },
    },

    [CUE.select]: {
      kind: 'oneShot',
      family: 'place',
      cooldownMs: 40,
      priority: 2,
      haptic: 'tick',
      recipe: {
        duration: 0.065,
        level: 0.75,
        voices: [
          {
            kind: 'noise',
            gain: 0.14,
            attack: 0.002,
            hold: 0.001,
            decay: 0.025,
            filter: { type: 'bandpass', freq: 1900, freqEnd: 1400, q: 1.1 },
          },
          {
            kind: 'osc',
            wave: 'sine',
            freq: 330,
            freqEnd: 310,
            glide: 0.03,
            gain: 0.06,
            attack: 0.003,
            hold: 0.002,
            decay: 0.03,
            filter: { type: 'lowpass', freq: 1100, q: 0.4 },
          },
        ],
      },
    },

    [CUE.move]: {
      kind: 'oneShot',
      family: 'place',
      cooldownMs: 45,
      priority: 2,
      haptic: 'tick',
      recipe: {
        duration: 0.09,
        level: 0.75,
        voices: [
          {
            kind: 'noise',
            gain: 0.16,
            attack: 0.004,
            hold: 0.003,
            decay: 0.06,
            filter: { type: 'bandpass', freq: 1200, freqEnd: 800, q: 0.9 },
          },
          {
            kind: 'osc',
            wave: 'sine',
            freq: 220,
            freqEnd: 196,
            glide: 0.05,
            gain: 0.06,
            attack: 0.004,
            hold: 0.003,
            decay: 0.05,
            filter: { type: 'lowpass', freq: 550, q: 0.4 },
          },
        ],
      },
    },

    [CUE.spawn]: {
      kind: 'oneShot',
      family: 'place',
      cooldownMs: 80,
      priority: 2,
      haptic: 'tick',
      recipe: {
        duration: 0.42,
        level: 0.7,
        voices: [
          {
            kind: 'osc',
            wave: 'sine',
            freq: 330,
            gain: 0.05,
            attack: 0.005,
            hold: 0.005,
            decay: 0.12,
            filter: { type: 'lowpass', freq: 1200, q: 0.4 },
          },
          {
            kind: 'osc',
            wave: 'sine',
            freq: 392,
            at: 0.09,
            gain: 0.045,
            attack: 0.005,
            hold: 0.005,
            decay: 0.12,
            filter: { type: 'lowpass', freq: 1400, q: 0.4 },
          },
          {
            kind: 'osc',
            wave: 'sine',
            freq: 294,
            at: 0.18,
            gain: 0.04,
            attack: 0.005,
            hold: 0.005,
            decay: 0.14,
            filter: { type: 'lowpass', freq: 1000, q: 0.4 },
          },
          {
            kind: 'noise',
            gain: 0.03,
            attack: 0.004,
            hold: 0.002,
            decay: 0.06,
            filter: { type: 'bandpass', freq: 2000, q: 1.2 },
          },
        ],
      },
    },

    [CUE.clear]: {
      kind: 'oneShot',
      family: 'discovery',
      cooldownMs: 220,
      priority: 5,
      haptic: 'nudge',
      duck: 0.2,
      recipe: {
        duration: 0.58,
        level: 0.85,
        voices: [
          {
            kind: 'osc',
            wave: 'sine',
            freq: 392,
            gain: 0.11,
            attack: 0.008,
            hold: 0.03,
            decay: 0.5,
            filter: { type: 'lowpass', freq: 2600, q: 0.4 },
          },
          {
            kind: 'osc',
            wave: 'sine',
            freq: 587,
            at: 0.04,
            gain: 0.075,
            attack: 0.01,
            hold: 0.02,
            decay: 0.46,
            filter: { type: 'lowpass', freq: 3200, q: 0.4 },
          },
          {
            kind: 'osc',
            wave: 'sine',
            freq: 784,
            at: 0.09,
            gain: 0.04,
            attack: 0.012,
            hold: 0.02,
            decay: 0.4,
            filter: { type: 'lowpass', freq: 3800, q: 0.4 },
          },
          {
            kind: 'noise',
            gain: 0.035,
            attack: 0.004,
            hold: 0.003,
            decay: 0.1,
            filter: { type: 'bandpass', freq: 1900, freqEnd: 1400, q: 1 },
          },
        ],
      },
    },

    [CUE.invalid]: {
      kind: 'oneShot',
      family: 'feedback',
      cooldownMs: 260,
      priority: 6,
      haptic: 'thud',
      recipe: {
        duration: 0.18,
        level: 0.7,
        voices: [
          {
            kind: 'osc',
            wave: 'triangle',
            freq: 116,
            freqEnd: 92,
            glide: 0.1,
            gain: 0.12,
            attack: 0.004,
            hold: 0.006,
            decay: 0.15,
            filter: { type: 'lowpass', freq: 300, q: 0.5 },
          },
          {
            kind: 'noise',
            gain: 0.04,
            attack: 0.003,
            hold: 0.002,
            decay: 0.05,
            filter: { type: 'lowpass', freq: 500, freqEnd: 300, q: 0.5 },
          },
        ],
      },
    },

    [CUE.undo]: {
      kind: 'oneShot',
      family: 'ui',
      cooldownMs: 80,
      priority: 2,
      haptic: 'tick',
      recipe: {
        duration: 0.14,
        level: 0.7,
        voices: [
          {
            kind: 'osc',
            wave: 'sine',
            freq: 196,
            freqEnd: 220,
            glide: 0.07,
            gain: 0.07,
            attack: 0.005,
            hold: 0.004,
            decay: 0.1,
            filter: { type: 'lowpass', freq: 700, q: 0.4 },
          },
          {
            kind: 'noise',
            gain: 0.05,
            attack: 0.002,
            hold: 0.001,
            decay: 0.03,
            filter: { type: 'bandpass', freq: 1100, q: 1 },
          },
        ],
      },
    },

    [CUE.over]: {
      kind: 'oneShot',
      family: 'outcome',
      cooldownMs: 1200,
      priority: 7,
      haptic: 'lose',
      recipe: {
        duration: 0.82,
        level: 0.8,
        voices: [
          {
            kind: 'osc',
            wave: 'sine',
            freq: 196,
            freqEnd: 146,
            glide: 0.55,
            gain: 0.11,
            attack: 0.02,
            hold: 0.06,
            decay: 0.68,
            filter: { type: 'lowpass', freq: 600, q: 0.4 },
          },
          {
            kind: 'osc',
            wave: 'sine',
            freq: 247,
            freqEnd: 196,
            glide: 0.55,
            gain: 0.06,
            attack: 0.03,
            hold: 0.05,
            decay: 0.62,
            filter: { type: 'lowpass', freq: 800, q: 0.4 },
          },
          {
            kind: 'noise',
            gain: 0.025,
            attack: 0.02,
            hold: 0.015,
            decay: 0.35,
            filter: { type: 'lowpass', freq: 380, freqEnd: 220, q: 0.5 },
          },
        ],
      },
    },
  },
  events(event) {
    if (!event || typeof event.type !== 'string') return null;
    switch (event.type) {
      case 'start':
        return CUE.start;
      case 'select':
        return CUE.select;
      case 'move':
        return CUE.move;
      case 'spawn':
        return CUE.spawn;
      case 'clear':
        return CUE.clear;
      case 'invalid':
        return CUE.invalid;
      case 'undo':
        return CUE.undo;
      case 'over':
        return CUE.over;
      default:
        return null;
    }
  },
});
