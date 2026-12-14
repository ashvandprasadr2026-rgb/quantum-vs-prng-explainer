/**
 * Quantum statevector and quantum optics (50:50 Beam Splitter) simulation engine.
 *
 * Uses exact complex probability amplitudes α|0⟩ + β|1⟩ and the Born rule (P(0)=|α|², P(1)=|β|²).
 * Note: In a classical browser, measurement collapse samples the Born distribution using
 * Web Crypto CSPRNG (crypto.getRandomValues) as a simulation proxy. True hardware QRNGs
 * obtain entropy from physical quantum measurement collapse (e.g., superconducting qubits or single photons).
 */

export function complex(re, im = 0) {
  return { re, im };
}

export function cAdd(a, b) {
  return { re: a.re + b.re, im: a.im + b.im };
}

export function cMul(a, b) {
  return {
    re: a.re * b.re - a.im * b.im,
    im: a.re * b.im + a.im * b.re,
  };
}

export function cAbs2(a) {
  return a.re * a.re + a.im * a.im;
}

export function formatComplex(z, decimals = 3) {
  const r = Math.abs(z.re) < 1e-6 ? 0 : z.re;
  const i = Math.abs(z.im) < 1e-6 ? 0 : z.im;
  if (i === 0) return r.toFixed(decimals);
  if (r === 0) return `${i.toFixed(decimals)}i`;
  const sign = i >= 0 ? '+' : '-';
  return `${r.toFixed(decimals)}${sign}${Math.abs(i).toFixed(decimals)}i`;
}

export function initialGroundState() {
  return {
    alpha: complex(1, 0),
    beta: complex(0, 0),
    stage: 'ground', // 'ground' | 'superposition' | 'collapsed'
    lastOutcome: null,
  };
}

/**
 * Apply Hadamard gate H = 1/sqrt(2) * [[1, 1], [1, -1]]
 */
export function applyHadamard(state) {
  const invSqrt2 = Math.SQRT1_2;
  const alpha = {
    re: invSqrt2 * (state.alpha.re + state.beta.re),
    im: invSqrt2 * (state.alpha.im + state.beta.im),
  };
  const beta = {
    re: invSqrt2 * (state.alpha.re - state.beta.re),
    im: invSqrt2 * (state.alpha.im - state.beta.im),
  };
  return {
    alpha,
    beta,
    stage: 'superposition',
    lastOutcome: null,
  };
}

/**
 * Apply Ry(theta) rotation from |0⟩: cos(theta/2)|0⟩ + sin(theta/2)|1⟩.
 * At theta = pi/2 (90 deg), probabilities are 50/50 like Hadamard from |0⟩.
 */
export function stateFromAngle(thetaRad) {
  const half = thetaRad / 2;
  return {
    alpha: complex(Math.cos(half), 0),
    beta: complex(Math.sin(half), 0),
    stage: Math.abs(thetaRad) < 1e-6 ? 'ground' : 'superposition',
    lastOutcome: null,
  };
}

/**
 * Apply 50:50 (or tunable reflectivity R) Beam Splitter unitary to a photon entering port 0:
 * |ψ⟩ = sqrt(T)|D0⟩ + i * sqrt(R)|D1⟩
 */
export function beamSplitterState(reflectivity = 0.5) {
  const r = Math.max(0, Math.min(1, reflectivity));
  const t = 1 - r;
  return {
    alpha: complex(Math.sqrt(t), 0),
    beta: complex(0, Math.sqrt(r)),
    stage: 'superposition',
    lastOutcome: null,
  };
}

export function getProbabilities(state) {
  const p0 = cAbs2(state.alpha);
  const p1 = cAbs2(state.beta);
  const norm = p0 + p1 || 1;
  return {
    p0: p0 / norm,
    p1: p1 / norm,
  };
}

/**
 * Convert single-qubit statevector (alpha, beta) to Bloch sphere coordinates (x, y, z).
 * x = 2 Re(alpha* beta), y = 2 Im(alpha* beta), z = |alpha|^2 - |beta|^2
 */
export function stateToBloch(state) {
  const { alpha, beta } = state;
  const x = 2 * (alpha.re * beta.re + alpha.im * beta.im);
  const y = 2 * (alpha.re * beta.im - alpha.im * beta.re);
  const z = cAbs2(alpha) - cAbs2(beta);
  return { x, y, z };
}

/**
 * Unbiased [0, 1) sample via Web Crypto CSPRNG (proxy for Born-rule quantum collapse in browser).
 */
export function cryptoRandomUnit() {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return arr[0] / 4294967296;
  }
  return Math.random();
}

export function measureState(state) {
  const { p0 } = getProbabilities(state);
  const sample = cryptoRandomUnit();
  const outcome = sample < p0 ? 0 : 1;
  return {
    outcome,
    sample,
    p0,
    collapsedState: {
      alpha: outcome === 0 ? complex(1, 0) : complex(0, 0),
      beta: outcome === 1 ? complex(1, 0) : complex(0, 0),
      stage: 'collapsed',
      lastOutcome: outcome,
    },
  };
}

/**
 * Generate N bits via independent single-qubit Hadamard/Ry measurements (or beam splitter clicks).
 */
export function generateQuantumBits(count = 1000, pZero = 0.5) {
  const bits = new Array(count);
  const buffer = new Uint32Array(count);

  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    window.crypto.getRandomValues(buffer);
    for (let i = 0; i < count; i++) {
      const u = buffer[i] / 4294967296;
      bits[i] = u < pZero ? 0 : 1;
    }
  } else {
    for (let i = 0; i < count; i++) {
      bits[i] = Math.random() < pZero ? 0 : 1;
    }
  }
  return bits;
}
