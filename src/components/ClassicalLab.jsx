import React, { useMemo, useState } from 'react';
import { LockOpen, Repeat, Play, Shuffle, Eye, AlertTriangle } from 'lucide-react';
import {
  PRNG_PRESETS,
  generatePRNGBits,
  predictNextPRNGBits,
} from '../engine/prng';

export default function ClassicalLab() {
  const [algoId, setAlgoId] = useState('toy_lcg_64');
  const [seedA, setSeedA] = useState(7);
  const [seedB, setSeedB] = useState(7);
  const [stepCount, setStepCount] = useState(80);
  const [revealPrediction, setRevealPrediction] = useState(false);

  const preset = PRNG_PRESETS[algoId];

  const runA = useMemo(
    () => generatePRNGBits(algoId, seedA, stepCount + 16),
    [algoId, seedA, stepCount]
  );

  const runB = useMemo(
    () => generatePRNGBits(algoId, seedB, stepCount),
    [algoId, seedB, stepCount]
  );

  const visibleBitsA = runA.bits.slice(0, stepCount);
  const visibleBitsB = runB.bits.slice(0, stepCount);

  const matchCount = useMemo(() => {
    let m = 0;
    for (let i = 0; i < stepCount; i++) {
      if (visibleBitsA[i] === visibleBitsB[i]) m++;
    }
    return m;
  }, [visibleBitsA, visibleBitsB, stepCount]);

  // Predictability demo: given state at index 15, predict indices 16..31
  const observedPrefix = runA.bits.slice(0, 16);
  const stateAt15 = runA.states[15];
  const { predictedBits } = useMemo(
    () => predictNextPRNGBits(algoId, stateAt15, 16),
    [algoId, stateAt15]
  );
  const actualNext16 = runA.bits.slice(16, 32);

  return (
    <section id="classical-lab" className="section-block">
      <div className="section-header">
        <div>
          <span className="section-num accent-amber">01 · Classical PRNG</span>
          <h2 className="section-title">Deterministic Algorithm &amp; Seed Replay</h2>
          <p className="section-desc">
            A classical pseudo-random number generator transforms an initial <strong>seed</strong>{' '}
            through deterministic arithmetic. Same seed + same formula = identical output forever.
          </p>
        </div>
        <span className="badge badge-warn">
          <AlertTriangle size={13} /> Predictable if seed or state is known
        </span>
      </div>

      <div className="panel panel-amber">
        <div className="controls-row">
          <div className="field-group">
            <label className="field-label" htmlFor="prng-algo">
              Algorithm
            </label>
            <select
              id="prng-algo"
              value={algoId}
              onChange={(e) => {
                setAlgoId(e.target.value);
                setRevealPrediction(false);
              }}
            >
              {Object.values(PRNG_PRESETS).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="seed-a">
              Seed A
            </label>
            <input
              id="seed-a"
              type="number"
              value={seedA}
              onChange={(e) => {
                setSeedA(Number(e.target.value));
                setRevealPrediction(false);
              }}
              style={{ width: '110px' }}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="seed-b">
              Seed B (Replay)
            </label>
            <input
              id="seed-b"
              type="number"
              value={seedB}
              onChange={(e) => setSeedB(Number(e.target.value))}
              style={{ width: '110px' }}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="prng-len">
              Bits Shown
            </label>
            <select
              id="prng-len"
              value={stepCount}
              onChange={(e) => setStepCount(Number(e.target.value))}
            >
              <option value={32}>32 bits</option>
              <option value={48}>48 bits</option>
              <option value={80}>80 bits</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', alignSelf: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-amber"
              onClick={() => setSeedB(seedA)}
              title="Set Seed B equal to Seed A to prove deterministic replay"
            >
              <Repeat size={14} /> Replay Same Seed
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                const r = Math.floor(Math.random() * 997) + 1;
                setSeedA(r);
                setSeedB(r);
                setRevealPrediction(false);
              }}
            >
              <Shuffle size={14} /> New Random Seed
            </button>
          </div>
        </div>

        <div className="formula-box">
          <strong>Formula:</strong> {preset.formula} &nbsp;|&nbsp;{' '}
          <span className="muted">{preset.description}</span>
        </div>

        <div className="grid-2" style={{ marginTop: '1rem' }}>
          <div className="callout callout-amber">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '0.4rem',
              }}
            >
              <strong className="mono">RUN A · Seed = {runA.seed}</strong>
              {runA.cycleLength ? (
                <span className="badge badge-fail">
                  Cycle repeats every {runA.cycleLength} steps!
                </span>
              ) : (
                <span className="badge badge-cyan">Max Period ≤ {preset.maxPeriod.toLocaleString()}</span>
              )}
            </div>
            <div className="bit-stream">
              {visibleBitsA.map((b, idx) => {
                const isRepeat = runA.firstRepeatIndex !== null && idx >= runA.firstRepeatIndex;
                return (
                  <span
                    key={idx}
                    title={`Step ${idx}: state = ${runA.states[idx]}, bit = ${b}${
                      isRepeat ? ' (REPEATING CYCLE)' : ''
                    }`}
                    className={`bit-chip ${b === 1 ? 'bit-1-amber' : 'bit-0'} ${
                      isRepeat ? 'bit-repeat' : ''
                    }`}
                  >
                    {b}
                  </span>
                );
              })}
            </div>
            {runA.firstRepeatIndex !== null && (
              <div className="small muted" style={{ marginTop: '0.55rem' }}>
                <span style={{ color: '#fda4af' }}>Red-outlined bits</span> starting at index{' '}
                <code className="mono">{runA.firstRepeatIndex}</code> are an exact repeat of the
                earlier cycle!
              </div>
            )}
          </div>

          <div className="callout">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '0.4rem',
              }}
            >
              <strong className="mono">RUN B · Seed = {runB.seed}</strong>
              <span
                className={`badge ${
                  matchCount === stepCount ? 'badge-warn' : 'badge-cyan'
                }`}
              >
                {matchCount}/{stepCount} bits identical ({((matchCount / stepCount) * 100).toFixed(0)}%)
              </span>
            </div>
            <div className="bit-stream">
              {visibleBitsB.map((b, idx) => (
                <span
                  key={idx}
                  title={`Step ${idx}: state = ${runB.states[idx]}, bit = ${b}`}
                  className={`bit-chip ${b === 1 ? 'bit-1-amber' : 'bit-0'}`}
                >
                  {b}
                </span>
              ))}
            </div>
            <div className="small muted" style={{ marginTop: '0.55rem' }}>
              {seedA === seedB
                ? 'Deterministic proof: identical seed produces 100% bit-for-bit identical output.'
                : 'Different seed shifts the starting point on the same deterministic state graph.'}
            </div>
          </div>
        </div>

        <div className="grid-2" style={{ marginTop: '1rem' }}>
          <div className="callout">
            <div style={{ fontWeight: 600, marginBottom: '0.4rem' }}>
              Step-by-Step Arithmetic Trace (First 5 Steps)
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.32rem' }}>
              {runA.steps.slice(0, 5).map((st) => (
                <div key={st.index} className="mono small" style={{ color: '#cbd5e1' }}>
                  <span style={{ color: 'var(--amber)' }}>#{st.index}</span> {st.equationText}
                </div>
              ))}
            </div>
          </div>

          <div className="callout">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '0.45rem',
              }}
            >
              <strong style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <LockOpen size={15} className="accent-rose" /> Predictability Attack
              </strong>
              <button
                type="button"
                className="btn btn-rose"
                style={{ padding: '0.32rem 0.7rem', fontSize: '0.76rem' }}
                onClick={() => setRevealPrediction((v) => !v)}
              >
                <Eye size={13} /> {revealPrediction ? 'Hide Actual Next 16' : 'Predict & Verify Next 16 Bits'}
              </button>
            </div>
            <div className="small muted" style={{ marginBottom: '0.4rem' }}>
              Observed first 16 bits (<span className="mono">{observedPrefix.join('')}</span>).
              Knowing state <code className="mono">X₁₅ = {stateAt15}</code> predicts the future:
            </div>
            <div className="mono small" style={{ color: '#fcd34d' }}>
              Predicted [16..31]: {predictedBits.join(' ')}
            </div>
            {revealPrediction && (
              <div className="mono small" style={{ color: '#6ee7b7', marginTop: '0.25rem' }}>
                Actual&nbsp;&nbsp;&nbsp; [16..31]: {actualNext16.join(' ')} &nbsp;✓ 100% Match!
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
