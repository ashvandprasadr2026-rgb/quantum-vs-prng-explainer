/**
 * Statistical & visual randomness tests for bitstreams.
 * Computes Monobit Frequency (Chi-square + p-value), Shannon Entropy,
 * 2-bit Transition Balance (00, 01, 10, 11), Runs Test, Max Run, and Lag Autocorrelation.
 */

function erfc(x) {
  // Abramowitz & Stegun approximation 7.1.26
  const z = Math.abs(x);
  const t = 1 / (1 + 0.5 * z);
  const ans =
    t *
    Math.exp(
      -z * z -
        1.26551223 +
        t *
          (1.00002368 +
            t *
              (0.37409196 +
                t *
                  (0.09678418 +
                    t *
                      (-0.18628806 +
                        t *
                          (0.27886807 +
                            t *
                              (-1.13520398 +
                                t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))
    );
  return x >= 0 ? ans : 2 - ans;
}

export function analyzeBitstream(bits) {
  const n = bits.length;
  if (n === 0) {
    return null;
  }

  let ones = 0;
  for (let i = 0; i < n; i++) ones += bits[i];
  const zeros = n - ones;
  const p0 = zeros / n;
  const p1 = ones / n;

  // Shannon entropy per bit
  let shannonEntropy = 0;
  if (p0 > 0) shannonEntropy -= p0 * Math.log2(p0);
  if (p1 > 0) shannonEntropy -= p1 * Math.log2(p1);

  // Monobit Chi-square & NIST-style p-value
  const expected = n / 2;
  const monobitChi2 = ((zeros - expected) ** 2 + (ones - expected) ** 2) / expected;
  const monobitPValue = erfc(Math.sqrt(monobitChi2 / 2));

  // Runs test (consecutive identical bits)
  let runs = 1;
  let currentRun = 1;
  let maxRun = 1;
  for (let i = 1; i < n; i++) {
    if (bits[i] !== bits[i - 1]) {
      runs++;
      currentRun = 1;
    } else {
      currentRun++;
      if (currentRun > maxRun) maxRun = currentRun;
    }
  }

  const pi = ones / n;
  let runsPValue = 0;
  let runsZ = 0;
  const expectedRuns = 2 * n * pi * (1 - pi) + 1;
  const denom = 2 * Math.sqrt(2 * n) * pi * (1 - pi);
  if (denom > 1e-9 && pi > 0 && pi < 1) {
    const absDiff = Math.abs(runs - 2 * n * pi * (1 - pi));
    runsZ = (runs - expectedRuns) / (Math.sqrt(2 * n) * 2 * pi * (1 - pi) || 1);
    runsPValue = erfc(absDiff / denom);
  }

  // Overlapping 2-bit transitions: 00, 01, 10, 11
  const pairs = { '00': 0, '01': 0, '10': 0, '11': 0 };
  for (let i = 0; i < n - 1; i++) {
    const key = `${bits[i]}${bits[i + 1]}`;
    pairs[key]++;
  }
  const pairTotal = Math.max(1, n - 1);
  const pairExpected = pairTotal / 4;
  const pairChi2 =
    Object.values(pairs).reduce((acc, c) => acc + (c - pairExpected) ** 2 / pairExpected, 0);

  // Lag autocorrelation for lags 1..8 using bipolar mapping {-1, +1}
  const mean = bits.reduce((a, b) => a + (b === 1 ? 1 : -1), 0) / n;
  const variance =
    bits.reduce((a, b) => {
      const v = (b === 1 ? 1 : -1) - mean;
      return a + v * v;
    }, 0) / n || 1;

  const autocorr = [];
  for (let lag = 1; lag <= 8; lag++) {
    if (n <= lag) {
      autocorr.push(0);
      continue;
    }
    let cov = 0;
    for (let i = 0; i < n - lag; i++) {
      const a = (bits[i] === 1 ? 1 : -1) - mean;
      const b = (bits[i + lag] === 1 ? 1 : -1) - mean;
      cov += a * b;
    }
    autocorr.push(cov / ((n - lag) * variance));
  }

  const maxAbsAutocorr = Math.max(...autocorr.map((v) => Math.abs(v)));

  // Overall heuristic assessment
  const passesMonobit = monobitPValue >= 0.01;
  const passesRuns = runsPValue >= 0.01;
  const passesPairs = pairChi2 < 16.27; // df=3, alpha=0.001
  const passesAutocorr = maxAbsAutocorr < Math.max(0.12, 4 / Math.sqrt(n));

  let status = 'PASS';
  let verdict = 'Uniform & Uncorrelated';
  if (!passesMonobit) {
    status = 'FAIL';
    verdict = 'Biased 0/1 Balance';
  } else if (!passesRuns || !passesPairs || !passesAutocorr) {
    status = 'WARN';
    verdict = 'Balanced Histogram, Predictable Pattern!';
  }

  return {
    n,
    zeros,
    ones,
    pct0: p0 * 100,
    pct1: p1 * 100,
    shannonEntropy,
    monobitChi2,
    monobitPValue,
    runs,
    expectedRuns,
    runsZ,
    runsPValue,
    maxRun,
    pairs,
    pairTotal,
    pairChi2,
    autocorr,
    maxAbsAutocorr,
    passesMonobit,
    passesRuns,
    passesPairs,
    passesAutocorr,
    status,
    verdict,
  };
}

export function generateAlternatingTrapBits(count = 1000) {
  const bits = new Array(count);
  for (let i = 0; i < count; i++) {
    bits[i] = i % 2;
  }
  return bits;
}
