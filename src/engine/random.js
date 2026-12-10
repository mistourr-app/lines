/**
 * Small deterministic PRNG. The state is a plain object with a uint32 `rng`
 * field, so every board can be saved, replayed and tested without a global.
 */

export function randomSeed() {
  const cryptoRef = globalThis.crypto;
  if (cryptoRef && typeof cryptoRef.getRandomValues === 'function') {
    return cryptoRef.getRandomValues(new Uint32Array(1))[0] >>> 0;
  }
  return (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
}

export function nextRandom(state) {
  state.rng = (state.rng + 0x6d2b79f5) >>> 0;
  let t = state.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function randomInt(state, max) {
  if (!Number.isInteger(max) || max <= 0) return 0;
  return Math.floor(nextRandom(state) * max);
}

export function shuffleInPlace(array, state) {
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = randomInt(state, i + 1);
    const value = array[i];
    array[i] = array[j];
    array[j] = value;
  }
  return array;
}
