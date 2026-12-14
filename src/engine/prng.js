/**
 * Classical Pseudo-Random Number Generator (PRNG) simulation engine.
 * Demonstrates determinism, finite state cycles, lattice structure, and predictability.
 */

export const PRNG_PRESETS = {
  toy_lcg_64: {
    id: 'toy_lcg_64',
    name: 'Weak LCG (mod 64)',
    shortName: 'Weak LCG-64',
    formula: 'Xₙ₊₁ = (21·Xₙ + 11) mod 64',
    description:
      'Tiny 6-bit state space. Repeats every 64 steps and exhibits obvious repeating patterns.',
    maxPeriod: 64,
    a: 21,
    c: 11,
    m: 64,
    bitMode: 'msb', // bit 5 (state >= 32)
  },
  toy_lcg_256: {
    id: 'toy_lcg_256',
    name: 'Low-Period LCG (mod 256)',
    shortName: 'LCG-256',
    formula: 'Xₙ₊₁ = (13·Xₙ + 5) mod 256',
    description:
      '8-bit state space. Shows strong diagonal stripes on a 2D bit heatmap and repeats every 256 steps.',
    maxPeriod: 256,
    a: 13,
    c: 5,
    m: 256,
    bitMode: 'lsb_mid', // bit 3
  },
  glibc_lcg_lsb: {
    id: 'glibc_lcg_lsb',
    name: 'Classic 31-bit LCG (LSB trap)',
    shortName: 'LCG-31 LSB',
    formula: 'Xₙ₊₁ = (1103515245·Xₙ + 12345) mod 2³¹',
    description:
      'Extracting the least-significant bit of a classic LCG alternates 0, 1, 0, 1... — 50% balanced yet 100% predictable!',
    maxPeriod: 2147483648,
    a: 1103515245,
    c: 12345,
    m: 2147483648,
    bitMode: 'lsb',
  },
  xorshift32: {
    id: 'xorshift32',
    name: 'Xorshift32',
    shortName: 'Xorshift32',
    formula: 'x ^= x≪13; x ^= x≫17; x ^= x≪5',
    description:
      'Modern fast PRNG. Passes basic visual tests, yet remains 100% deterministic and reproducible from the seed.',
    maxPeriod: 4294967295,
    bitMode: 'msb32',
  },
};

export function normalizeSeed(algoId, rawSeed) {
  const numeric = Number.isFinite(Number(rawSeed)) ? Math.floor(Math.abs(Number(rawSeed))) : 42;
  if (algoId === 'xorshift32') {
    const s = numeric >>> 0;
    return s === 0 ? 2463534242 : s;
  }
  const preset = PRNG_PRESETS[algoId] || PRNG_PRESETS.toy_lcg_64;
  return numeric % preset.m;
}

export function stepPRNG(algoId, state) {
  if (algoId === 'xorshift32') {
    let x = state >>> 0;
    if (x === 0) x = 2463534242;
    const prev = x;
    x ^= (x << 13) >>> 0;
    x ^= x >>> 17;
    x ^= (x << 5) >>> 0;
    x = x >>> 0;
    const bit = (x >>> 31) & 1;
    return {
      prevState: prev,
      nextState: x,
      bit,
      equationText: `x = ${prev} → xorshift32 → ${x} (MSB = ${bit})`,
    };
  }

  const preset = PRNG_PRESETS[algoId] || PRNG_PRESETS.toy_lcg_64;
  const prev = ((state % preset.m) + preset.m) % preset.m;
  const next = (preset.a * prev + preset.c) % preset.m;

  let bit = 0;
  let bitNote = '';
  if (preset.bitMode === 'msb') {
    bit = next >= preset.m / 2 ? 1 : 0;
    bitNote = `${next} ≥ ${preset.m / 2} ? 1 : 0 → ${bit}`;
  } else if (preset.bitMode === 'lsb_mid') {
    bit = (next >> 3) & 1;
    bitNote = `bit[3] of ${next} (0b${next.toString(2).padStart(8, '0')}) → ${bit}`;
  } else {
    bit = next & 1;
    bitNote = `${next} mod 2 → ${bit}`;
  }

  return {
    prevState: prev,
    nextState: next,
    bit,
    equationText: `(${preset.a}×${prev} + ${preset.c}) mod ${preset.m} = ${next} | ${bitNote}`,
  };
}

export function generatePRNGBits(algoId, rawSeed, count = 1000) {
  let state = normalizeSeed(algoId, rawSeed);
  const initialSeed = state;
  const bits = new Array(count);
  const states = new Array(count);
  const steps = [];

  const seenAt = new Map();
  seenAt.set(state, 0);
  let cycleLength = null;
  let firstRepeatIndex = null;

  for (let i = 0; i < count; i++) {
    const res = stepPRNG(algoId, state);
    state = res.nextState;
    bits[i] = res.bit;
    states[i] = state;
    if (i < 16) {
      steps.push({ index: i, ...res });
    }
    if (firstRepeatIndex === null) {
      if (seenAt.has(state)) {
        firstRepeatIndex = i + 1;
        cycleLength = i + 1 - seenAt.get(state);
      } else if (seenAt.size < 4096) {
        seenAt.set(state, i + 1);
      }
    }
  }

  return {
    algoId,
    seed: initialSeed,
    bits,
    states,
    steps,
    cycleLength,
    firstRepeatIndex,
  };
}

export function predictNextPRNGBits(algoId, currentState, horizon = 16) {
  let s = currentState;
  const predictedBits = [];
  const predictedStates = [];
  for (let i = 0; i < horizon; i++) {
    const res = stepPRNG(algoId, s);
    s = res.nextState;
    predictedBits.push(res.bit);
    predictedStates.push(s);
  }
  return { predictedBits, predictedStates };
}
