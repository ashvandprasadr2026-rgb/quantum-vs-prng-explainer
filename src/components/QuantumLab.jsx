import React, { useState } from 'react';
import { Atom, Sparkles, Zap, RotateCcw, Play } from 'lucide-react';
import BlochSphere3D from './BlochSphere3D';
import BeamSplitterCanvas from './BeamSplitterCanvas';
import {
  initialGroundState,
  applyHadamard,
  stateFromAngle,
  beamSplitterState,
  getProbabilities,
  stateToBloch,
  formatComplex,
  measureState,
  generateQuantumBits,
} from '../engine/quantum';

export default function QuantumLab() {
  const [activeTab, setActiveTab] = useState('circuit'); // 'circuit' | 'optics'
  const [qubitState, setQubitState] = useState(initialGroundState);
  const [thetaDeg, setThetaDeg] = useState(90);
  const [qubitHistory, setQubitHistory] = useState([]);
  const [byteBits, setByteBits] = useState([]);

  // Optics (50:50 Beam Splitter) state
  const [reflectivity, setReflectivity] = useState(0.5);
  const [pulseTrigger, setPulseTrigger] = useState(0);
  const [opticsPhase, setOpticsPhase] = useState('idle');
  const [lastDetector, setLastDetector] = useState(null);
  const [opticsCounts, setOpticsCounts] = useState({ d0: 0, d1: 0, history: [] });

  const probs = getProbabilities(qubitState);
  const bloch = stateToBloch(qubitState);

  const handleReset = () => {
    setQubitState(initialGroundState());
    setThetaDeg(90);
  };

  const handleApplyHadamard = () => {
    setThetaDeg(90);
    setQubitState((prev) => applyHadamard(prev.stage === 'collapsed' ? initialGroundState() : prev));
  };

  const handleAngleChange = (deg) => {
    setThetaDeg(deg);
    setQubitState(stateFromAngle((deg * Math.PI) / 180));
  };

  const handleMeasure = () => {
    const active = qubitState.stage === 'ground' ? applyHadamard(qubitState) : qubitState;
    const { outcome, collapsedState } = measureState(active);
    setQubitState(collapsedState);
    setQubitHistory((prev) => [outcome, ...prev].slice(0, 32));
  };

  const handleGenerate8QubitByte = () => {
    const bits = generateQuantumBits(8, 0.5);
    setByteBits(bits);
  };

  const handleFirePhoton = () => {
    const bs = beamSplitterState(reflectivity);
    const { outcome } = measureState(bs);
    setOpticsPhase('collapsed');
    setLastDetector(outcome);
    setPulseTrigger((c) => c + 1);
    setOpticsCounts((prev) => ({
      d0: prev.d0 + (outcome === 0 ? 1 : 0),
      d1: prev.d1 + (outcome === 1 ? 1 : 0),
      history: [outcome, ...prev.history].slice(0, 32),
    }));
  };

  const handlePhotonBurst = (n = 100) => {
    const bits = generateQuantumBits(n, 1 - reflectivity);
    let zeros = 0;
    for (const b of bits) if (b === 0) zeros++;
    const ones = n - zeros;
    setOpticsPhase('collapsed');
    setLastDetector(bits[bits.length - 1]);
    setPulseTrigger((c) => c + 1);
    setOpticsCounts((prev) => ({
      d0: prev.d0 + zeros,
      d1: prev.d1 + ones,
      history: [...bits.slice(0, 32).reverse(), ...prev.history].slice(0, 32),
    }));
  };

  const byteDecimal = byteBits.length === 8 ? parseInt(byteBits.join(''), 2) : null;

  return (
    <section id="quantum-lab" className="section-block">
      <div className="section-header">
        <div>
          <span className="section-num accent-cyan">02 · Quantum Randomness (QRNG)</span>
          <h2 className="section-title">Superposition &amp; Measurement Collapse</h2>
          <p className="section-desc">
            Two physically equivalent realizations of true quantum randomness: a{' '}
            <strong>Hadamard gate quantum circuit</strong> and a{' '}
            <strong>50:50 optical beam splitter</strong>. Outcomes do not exist before measurement.
          </p>
        </div>

        <div className="tab-bar" role="tablist">
          <button
            type="button"
            className={`tab-btn ${activeTab === 'circuit' ? 'active' : ''}`}
            onClick={() => setActiveTab('circuit')}
          >
            Quantum Circuit (H Gate + 3D Bloch)
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'optics' ? 'active' : ''}`}
            onClick={() => setActiveTab('optics')}
          >
            Quantum Optics (50:50 Beam Splitter)
          </button>
        </div>
      </div>

      {activeTab === 'circuit' ? (
        <div className="panel panel-cyan">
          <div className="grid-2">
            <div>
              {/* Interactive Quantum Circuit Diagram */}
              <div
                style={{
                  background: 'rgba(6, 9, 19, 0.9)',
                  border: '1px solid rgba(148, 163, 184, 0.2)',
                  borderRadius: '12px',
                  padding: '0.9rem 1rem',
                  marginBottom: '1rem',
                }}
              >
                <div className="small muted mono" style={{ marginBottom: '0.45rem' }}>
                  SINGLE-QUBIT CIRCUIT DIAGRAM
                </div>
                <svg viewBox="0 0 440 96" style={{ width: '100%', height: 'auto' }}>
                  {/* Wire */}
                  <line x1="56" y1="48" x2="365" y2="48" stroke="#475569" strokeWidth="2.5" />
                  {/* |0> input */}
                  <text x="12" y="53" fill="#22d3ee" fontFamily="JetBrains Mono" fontSize="15" fontWeight="700">
                    |0⟩
                  </text>
                  {/* Hadamard Gate Box */}
                  <rect
                    x="130"
                    y="22"
                    width="56"
                    height="52"
                    rx="8"
                    fill={qubitState.stage === 'superposition' ? 'rgba(167,139,250,0.28)' : 'rgba(34,211,238,0.16)'}
                    stroke={qubitState.stage === 'superposition' ? '#a78bfa' : '#22d3ee'}
                    strokeWidth="2"
                  />
                  <text x="150" y="54" fill="#f8fafc" fontFamily="JetBrains Mono" fontSize="20" fontWeight="700">
                    {thetaDeg === 90 ? 'H' : 'Ry'}
                  </text>
                  {/* Superposition state label */}
                  <text x="240" y="16" textAnchor="middle" fill="#c4b5fd" fontFamily="JetBrains Mono" fontSize="11">
                    {qubitState.stage === 'ground'
                      ? '|0⟩'
                      : qubitState.stage === 'superposition'
                      ? '(|0⟩+|1⟩)/√2'
                      : `Collapsed → |${qubitState.lastOutcome}⟩`}
                  </text>
                  {/* Measurement Box */}
                  <rect
                    x="295"
                    y="22"
                    width="56"
                    height="52"
                    rx="8"
                    fill={qubitState.stage === 'collapsed' ? 'rgba(16,185,129,0.25)' : 'rgba(15,23,42,0.9)'}
                    stroke={qubitState.stage === 'collapsed' ? '#10b981' : '#94a3b8'}
                    strokeWidth="2"
                  />
                  {/* Meter arc & needle */}
                  <path d="M 307 58 A 16 16 0 0 1 339 58" fill="none" stroke="#e2e8f0" strokeWidth="2" />
                  <line x1="323" y1="58" x2="335" y2="36" stroke="#22d3ee" strokeWidth="2.2" />
                  {/* Output classical bit */}
                  <text
                    x="375"
                    y="53"
                    fill={
                      qubitState.lastOutcome === 1
                        ? '#fda4af'
                        : qubitState.lastOutcome === 0
                        ? '#6ee7b7'
                        : '#94a3b8'
                    }
                    fontFamily="JetBrains Mono"
                    fontSize="14"
                    fontWeight="700"
                  >
                    {qubitState.lastOutcome !== null ? `bit=${qubitState.lastOutcome}` : '0 / 1'}
                  </text>
                </svg>
              </div>

              {/* Controls */}
              <div className="controls-row">
                <button type="button" className="btn" onClick={handleReset}>
                  <RotateCcw size={14} /> Reset |0⟩
                </button>
                <button type="button" className="btn btn-cyan" onClick={handleApplyHadamard}>
                  <Sparkles size={14} /> Apply Hadamard (H)
                </button>
                <button type="button" className="btn btn-emerald" onClick={handleMeasure}>
                  <Zap size={14} /> Measure (Collapse!)
                </button>
              </div>

              <div className="callout" style={{ marginBottom: '0.9rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                  <span className="small muted">Rotation Angle θ (90° = Ideal Hadamard)</span>
                  <span className="mono small accent-cyan">θ = {thetaDeg}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={180}
                  value={thetaDeg}
                  onChange={(e) => handleAngleChange(Number(e.target.value))}
                  style={{ width: '100%' }}
                />
              </div>

              {/* Statevector Amplitudes & Born Probabilities */}
              <div className="formula-box" style={{ marginBottom: '0.85rem' }}>
                <div>
                  <strong>Statevector |ψ⟩:</strong> ({formatComplex(qubitState.alpha)})|0⟩ + (
                  {formatComplex(qubitState.beta)})|1⟩
                </div>
                <div className="muted" style={{ marginTop: '0.3rem', fontSize: '0.78rem' }}>
                  Stage:{' '}
                  <strong style={{ color: '#e2e8f0' }}>
                    {qubitState.stage === 'ground'
                      ? 'Ground State |0⟩ (100% deterministic)'
                      : qubitState.stage === 'superposition'
                      ? 'Coherent Superposition (Born Rule active)'
                      : `Measurement Collapsed → |${qubitState.lastOutcome}⟩`}
                  </strong>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                  <span className="mono">P(|0⟩) = |α|² = {(probs.p0 * 100).toFixed(1)}%</span>
                  <span className="mono">P(|1⟩) = |β|² = {(probs.p1 * 100).toFixed(1)}%</span>
                </div>
                <div className="prob-bar-track" style={{ display: 'flex' }}>
                  <div
                    className="prob-bar-fill"
                    style={{ width: `${probs.p0 * 100}%`, background: '#22d3ee' }}
                  />
                  <div
                    className="prob-bar-fill"
                    style={{ width: `${probs.p1 * 100}%`, background: '#f43f5e' }}
                  />
                </div>
              </div>

              {qubitHistory.length > 0 && (
                <div style={{ marginTop: '0.9rem' }}>
                  <div className="small muted mono">RECENT COLLAPSED MEASUREMENTS</div>
                  <div className="bit-stream">
                    {qubitHistory.map((b, i) => (
                      <span key={i} className={`bit-chip ${b === 1 ? 'bit-1' : 'bit-0'}`}>
                        {b}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <BlochSphere3D
                bloch={bloch}
                stage={qubitState.stage}
                lastOutcome={qubitState.lastOutcome}
              />

              {/* Multi-qubit 8-bit Quantum Byte Generator */}
              <div className="callout callout-cyan">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.5rem',
                    marginBottom: '0.5rem',
                  }}
                >
                  <strong style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Atom size={16} className="accent-cyan" /> 8-Qubit Quantum Byte Generator
                  </strong>
                  <button
                    type="button"
                    className="btn btn-cyan"
                    style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}
                    onClick={handleGenerate8QubitByte}
                  >
                    <Play size={13} /> Sample H⊗⁸
                  </button>
                </div>
                {byteBits.length === 8 ? (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div className="bit-stream" style={{ marginTop: 0 }}>
                      {byteBits.map((b, i) => (
                        <span key={i} className={`bit-chip ${b === 1 ? 'bit-1' : 'bit-0'}`}>
                          {b}
                        </span>
                      ))}
                    </div>
                    <span className="badge badge-cyan">
                      Byte = {byteDecimal} (0x{byteDecimal.toString(16).toUpperCase().padStart(2, '0')})
                    </span>
                  </div>
                ) : (
                  <div className="small muted">
                    Applies Hadamard gates to 8 independent qubits simultaneously to generate a random byte (0–255).
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="panel panel-cyan">
          <div className="grid-2">
            <div>
              <BeamSplitterCanvas
                reflectivity={reflectivity}
                pulseTrigger={pulseTrigger}
                lastDetector={lastDetector}
                phaseStage={opticsPhase}
              />
              <div className="controls-row" style={{ marginTop: '0.9rem', marginBottom: 0 }}>
                <button type="button" className="btn btn-cyan" onClick={handleFirePhoton}>
                  <Zap size={14} /> Fire Single Photon
                </button>
                <button type="button" className="btn btn-emerald" onClick={() => handlePhotonBurst(100)}>
                  <Play size={14} /> Fire 100-Photon Burst
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setOpticsPhase('idle');
                    setLastDetector(null);
                    setOpticsCounts({ d0: 0, d1: 0, history: [] });
                  }}
                >
                  <RotateCcw size={14} /> Clear Detectors
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div className="formula-box">
                <strong>Beam Splitter Unitary:</strong> |1<sub>in</sub>⟩ → √T |D0⟩ + i√R |D1⟩
                <div className="muted" style={{ marginTop: '0.28rem', fontSize: '0.78rem' }}>
                  A single photon cannot split in half upon detection—it travels both paths in
                  superposition and collapses at either Detector D0 (bit <code>0</code>) or Detector D1 (bit <code>1</code>).
                </div>
              </div>

              <div className="callout">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                  <span className="small muted">Beam Splitter Reflectivity R (50% = Balanced 50:50)</span>
                  <span className="mono small accent-cyan">
                    T = {Math.round((1 - reflectivity) * 100)}% / R = {Math.round(reflectivity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={0.9}
                  step={0.05}
                  value={reflectivity}
                  onChange={(e) => setReflectivity(Number(e.target.value))}
                  style={{ width: '100%' }}
                />
              </div>

              <div className="stat-grid">
                <div className="stat-tile">
                  <div className="stat-tile-label">Detector D0 (Bit 0)</div>
                  <div className="stat-tile-val accent-cyan">
                    {opticsCounts.d0}{' '}
                    <span className="small muted">
                      (
                      {opticsCounts.d0 + opticsCounts.d1 > 0
                        ? ((opticsCounts.d0 / (opticsCounts.d0 + opticsCounts.d1)) * 100).toFixed(1)
                        : '0.0'}
                      %)
                    </span>
                  </div>
                </div>
                <div className="stat-tile">
                  <div className="stat-tile-label">Detector D1 (Bit 1)</div>
                  <div className="stat-tile-val accent-rose">
                    {opticsCounts.d1}{' '}
                    <span className="small muted">
                      (
                      {opticsCounts.d0 + opticsCounts.d1 > 0
                        ? ((opticsCounts.d1 / (opticsCounts.d0 + opticsCounts.d1)) * 100).toFixed(1)
                        : '0.0'}
                      %)
                    </span>
                  </div>
                </div>
              </div>

              {opticsCounts.history.length > 0 && (
                <div>
                  <div className="small muted mono">PHOTON DETECTION STREAM</div>
                  <div className="bit-stream">
                    {opticsCounts.history.map((b, i) => (
                      <span key={i} className={`bit-chip ${b === 1 ? 'bit-1' : 'bit-0'}`}>
                        {b}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
