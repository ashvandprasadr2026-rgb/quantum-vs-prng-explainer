import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BarChart3, CheckCircle2, AlertTriangle, XCircle, RefreshCw, Sparkles } from 'lucide-react';
import { PRNG_PRESETS, generatePRNGBits } from '../engine/prng';
import { generateQuantumBits } from '../engine/quantum';
import { analyzeBitstream, generateAlternatingTrapBits } from '../engine/stats';

function BitHeatmapCanvas({ bits, colorOne, label }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !bits || bits.length === 0) return;
    const ctx = canvas.getContext('2d');
    const cols = bits.length === 1000 ? 40 : Math.ceil(Math.sqrt(bits.length));
    const rows = Math.ceil(bits.length / cols);
    canvas.width = cols;
    canvas.height = rows;

    const img = ctx.createImageData(cols, rows);
    const [r1, g1, b1] = colorOne;
    for (let i = 0; i < cols * rows; i++) {
      const idx = i * 4;
      if (i >= bits.length) {
        img.data[idx] = 6;
        img.data[idx + 1] = 9;
        img.data[idx + 2] = 19;
        img.data[idx + 3] = 255;
      } else if (bits[i] === 1) {
        img.data[idx] = r1;
        img.data[idx + 1] = g1;
        img.data[idx + 2] = b1;
        img.data[idx + 3] = 255;
      } else {
        img.data[idx] = 13;
        img.data[idx + 1] = 20;
        img.data[idx + 2] = 38;
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [bits, colorOne]);

  return (
    <div className="heatmap-wrap">
      <canvas ref={canvasRef} className="heatmap-canvas" aria-label={label} />
      <div className="small muted mono">{label}</div>
    </div>
  );
}

function StatusBadge({ status, verdict }) {
  if (status === 'PASS') {
    return (
      <span className="badge badge-pass">
        <CheckCircle2 size={13} /> {verdict}
      </span>
    );
  }
  if (status === 'WARN') {
    return (
      <span className="badge badge-warn">
        <AlertTriangle size={13} /> {verdict}
      </span>
    );
  }
  return (
    <span className="badge badge-fail">
      <XCircle size={13} /> {verdict}
    </span>
  );
}

function GeneratorColumn({ title, accentClass, accentHex, colorRgb, stats, bits, extraNote }) {
  if (!stats) return null;
  const maxPair = Math.max(1, ...Object.values(stats.pairs));

  return (
    <div className="callout" style={{ borderColor: `${accentHex}44` }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.5rem',
          flexWrap: 'wrap',
          marginBottom: '0.85rem',
        }}
      >
        <strong className={accentClass} style={{ fontSize: '1rem' }}>
          {title}
        </strong>
        <StatusBadge status={stats.status} verdict={stats.verdict} />
      </div>

      {extraNote && (
        <div className="small muted" style={{ marginBottom: '0.75rem' }}>
          {extraNote}
        </div>
      )}

      {/* 2D Bit-Distribution Heatmap + Histogram */}
      <div className="grid-2" style={{ alignItems: 'center' }}>
        <BitHeatmapCanvas
          bits={bits}
          colorOne={colorRgb}
          label={`2D Bit Grid (${bits.length === 1000 ? 40 : Math.ceil(Math.sqrt(bits.length))}×${Math.ceil(
            bits.length / (bits.length === 1000 ? 40 : Math.ceil(Math.sqrt(bits.length)))
          )})`}
        />

        <div>
          <div className="small muted mono" style={{ marginBottom: '0.45rem' }}>
            BIT HISTOGRAM (N = {stats.n.toLocaleString()})
          </div>

          <div style={{ marginBottom: '0.65rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
              <span className="mono">Bit 0</span>
              <span className="mono">
                {stats.zeros} ({stats.pct0.toFixed(1)}%)
              </span>
            </div>
            <div className="prob-bar-track">
              <div
                className="prob-bar-fill"
                style={{ width: `${stats.pct0}%`, background: '#64748b' }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
              <span className="mono">Bit 1</span>
              <span className="mono">
                {stats.ones} ({stats.pct1.toFixed(1)}%)
              </span>
            </div>
            <div className="prob-bar-track">
              <div
                className="prob-bar-fill"
                style={{ width: `${stats.pct1}%`, background: accentHex }}
              />
            </div>
          </div>

          <div className="small muted mono" style={{ marginBottom: '0.35rem' }}>
            2-BIT TRANSITIONS (IDEAL = 25% EACH)
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.35rem' }}>
            {['00', '01', '10', '11'].map((pair) => {
              const count = stats.pairs[pair];
              const pct = (count / stats.pairTotal) * 100;
              return (
                <div
                  key={pair}
                  style={{
                    background: 'rgba(6, 9, 19, 0.85)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '8px',
                    padding: '0.35rem',
                    textAlign: 'center',
                  }}
                >
                  <div className="mono small" style={{ color: '#94a3b8' }}>
                    {pair}
                  </div>
                  <div
                    style={{
                      height: '28px',
                      display: 'flex',
                      alignItems: 'flex-end',
                      justifyContent: 'center',
                      margin: '0.2rem 0',
                    }}
                  >
                    <div
                      style={{
                        width: '65%',
                        height: `${Math.max(4, (count / maxPair) * 26)}px`,
                        background: accentHex,
                        borderRadius: '3px',
                        opacity: 0.85,
                      }}
                    />
                  </div>
                  <div className="mono" style={{ fontSize: '0.7rem' }}>
                    {pct.toFixed(0)}%
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Statistical Scorecard */}
      <div className="stat-grid">
        <div className="stat-tile">
          <div className="stat-tile-label">Shannon Entropy</div>
          <div className="stat-tile-val">{stats.shannonEntropy.toFixed(4)} / 1.0</div>
        </div>
        <div className="stat-tile">
          <div className="stat-tile-label">Monobit p-value</div>
          <div
            className="stat-tile-val"
            style={{ color: stats.passesMonobit ? '#6ee7b7' : '#fda4af' }}
          >
            {stats.monobitPValue.toFixed(3)} {stats.passesMonobit ? '✓' : '✗'}
          </div>
        </div>
        <div className="stat-tile">
          <div className="stat-tile-label">Runs Test p-value</div>
          <div
            className="stat-tile-val"
            style={{ color: stats.passesRuns ? '#6ee7b7' : '#fda4af' }}
          >
            {stats.runsPValue.toFixed(3)} ({stats.runs} runs)
          </div>
        </div>
        <div className="stat-tile">
          <div className="stat-tile-label">Max |Autocorr| (lag 1–8)</div>
          <div
            className="stat-tile-val"
            style={{ color: stats.passesAutocorr ? '#6ee7b7' : '#fda4af' }}
          >
            {stats.maxAbsAutocorr.toFixed(3)} (max run {stats.maxRun})
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RandomnessTestLab() {
  const [bitCount, setBitCount] = useState(1000);
  const [classicalAlgo, setClassicalAlgo] = useState('toy_lcg_256');
  const [classicalSeed, setClassicalSeed] = useState(13);
  const [useAlternatingTrap, setUseAlternatingTrap] = useState(false);
  const [quantumNonce, setQuantumNonce] = useState(1);

  const classicalBits = useMemo(() => {
    if (useAlternatingTrap) {
      return generateAlternatingTrapBits(bitCount);
    }
    return generatePRNGBits(classicalAlgo, classicalSeed, bitCount).bits;
  }, [classicalAlgo, classicalSeed, bitCount, useAlternatingTrap]);

  const quantumBits = useMemo(() => {
    // Re-runs whenever quantumNonce or bitCount changes
    void quantumNonce;
    return generateQuantumBits(bitCount, 0.5);
  }, [bitCount, quantumNonce]);

  const classicalStats = useMemo(() => analyzeBitstream(classicalBits), [classicalBits]);
  const quantumStats = useMemo(() => analyzeBitstream(quantumBits), [quantumBits]);

  return (
    <section id="randomness-lab" className="section-block">
      <div className="section-header">
        <div>
          <span className="section-num accent-emerald">03 · Live Randomness &amp; Entropy Lab</span>
          <h2 className="section-title">Histogram, 2D Bit Heatmap &amp; Statistical Tests</h2>
          <p className="section-desc">
            A balanced 50:50 histogram alone does <em>not</em> prove randomness. Inspect the 2D bit
            matrix, transition pairs (<code>00, 01, 10, 11</code>), Runs test, and lag
            autocorrelation side-by-side.
          </p>
        </div>
        <span className="badge badge-cyan">
          <BarChart3 size={13} /> Live N={bitCount.toLocaleString()} Bit Suite
        </span>
      </div>

      <div className="panel">
        <div className="controls-row">
          <div className="field-group">
            <label className="field-label" htmlFor="test-count">
              Sample Size
            </label>
            <select
              id="test-count"
              value={bitCount}
              onChange={(e) => setBitCount(Number(e.target.value))}
            >
              <option value={256}>256 bits (16×16)</option>
              <option value={1000}>1,000 bits</option>
              <option value={1024}>1,024 bits (32×32)</option>
              <option value={4096}>4,096 bits (64×64)</option>
            </select>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="test-prng">
              Classical Source
            </label>
            <select
              id="test-prng"
              value={classicalAlgo}
              onChange={(e) => {
                setClassicalAlgo(e.target.value);
                setUseAlternatingTrap(false);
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
            <label className="field-label" htmlFor="test-seed">
              PRNG Seed
            </label>
            <input
              id="test-seed"
              type="number"
              value={classicalSeed}
              onChange={(e) => {
                setClassicalSeed(Number(e.target.value));
                setUseAlternatingTrap(false);
              }}
              style={{ width: '96px' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', alignSelf: 'flex-end', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-cyan"
              onClick={() => setQuantumNonce((n) => n + 1)}
            >
              <Sparkles size={14} /> Generate {bitCount.toLocaleString()} Quantum Bits
            </button>
            <button
              type="button"
              className={`btn ${useAlternatingTrap ? 'btn-active' : 'btn-amber'}`}
              onClick={() => setUseAlternatingTrap((v) => !v)}
              title="Demonstrate why a 50:50 0/1 histogram alone does not prove randomness"
            >
              <RefreshCw size={14} />{' '}
              {useAlternatingTrap ? 'Using Fake 010101... Trap' : 'Test Fake 50:50 Trap (0101...)'}
            </button>
          </div>
        </div>

        <div className="grid-2">
          <GeneratorColumn
            title={
              useAlternatingTrap
                ? 'Fake Balanced Sequence (010101...)'
                : `Classical PRNG · ${PRNG_PRESETS[classicalAlgo].shortName}`
            }
            accentClass="accent-amber"
            accentHex="#f59e0b"
            colorRgb={[245, 158, 11]}
            stats={classicalStats}
            bits={classicalBits}
            extraNote={
              useAlternatingTrap
                ? 'Notice: exact 50.0% / 50.0% histogram & 1.0000 Shannon entropy, yet 2D periodic stripes & Runs test immediately expose zero randomness!'
                : 'Notice diagonal bands / periodic stripes on low-period LCGs vs uniform static.'
            }
          />

          <GeneratorColumn
            title="Quantum RNG · Hadamard / 50:50 Beam Splitter"
            accentClass="accent-cyan"
            accentHex="#22d3ee"
            colorRgb={[34, 211, 238]}
            stats={quantumStats}
            bits={quantumBits}
            extraNote="Each bit arises from an independent |+⟩ = (|0⟩+|1⟩)/√2 measurement collapse; click Generate again to observe fresh unpredictable samples."
          />
        </div>
      </div>
    </section>
  );
}
