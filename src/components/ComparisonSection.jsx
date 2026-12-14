import React from 'react';
import { ShieldAlert, Cpu } from 'lucide-react';

export default function ComparisonSection() {
  const rows = [
    ['Entropy Source', 'Mathematical recurrence + initial seed', 'Quantum superposition + measurement collapse'],
    ['Determinism', '100% deterministic given algorithm & seed', 'Intrinsically probabilistic (Born rule |α|²)'],
    ['Reproducibility', 'Same seed reproduces identical bitstream forever', 'Uncopyable & irreproducible across runs'],
    ['Predictability', 'Predictable once internal state or seed is known', 'Fundamentally unpredictable (even with full setup knowledge)'],
    ['Period / Cycles', 'Finite state space → eventually repeats', 'No algorithmic period or cycle'],
    ['Physical Realization', 'CPU arithmetic (LCG, Xorshift, Mersenne Twister)', 'Hadamard gate H|0⟩ or 50:50 Beam Splitter + detectors'],
    ['Best Use Cases', 'Simulations, procedural worlds, reproducible ML splits', 'Cryptographic keys, QKD, lottery/auditable randomness'],
  ];

  return (
    <section id="comparison" className="section-block">
      <div className="section-header">
        <div>
          <span className="section-num accent-cyan">04 · Architectural &amp; Physical Comparison</span>
          <h2 className="section-title">Classical PRNG vs. Quantum RNG</h2>
          <p className="section-desc">
            Why statistical uniformity alone is insufficient—and what separates mathematical
            pseudorandomness from physical quantum randomness.
          </p>
        </div>
      </div>

      <div className="panel" style={{ overflowX: 'auto', marginBottom: '1.1rem' }}>
        <table className="comparison-table">
          <thead>
            <tr>
              <th>Dimension</th>
              <th className="accent-amber">Classical PRNG</th>
              <th className="accent-cyan">Quantum RNG (QRNG)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([dim, classical, quantum]) => (
              <tr key={dim}>
                <td style={{ fontWeight: 600 }}>{dim}</td>
                <td style={{ color: '#fde68a' }}>{classical}</td>
                <td style={{ color: '#a5f3fc' }}>{quantum}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid-2">
        <div className="callout callout-cyan">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, marginBottom: '0.35rem' }}>
            <Cpu size={16} className="accent-cyan" /> Scientific Integrity Note (Simulator vs. QPU)
          </div>
          <p className="small muted" style={{ margin: 0 }}>
            This browser app executes an exact complex statevector simulation of{' '}
            <code>H|0⟩ = (|0⟩+|1⟩)/√2</code> and the 50:50 beam-splitter unitary, then samples
            measurement collapse via Web Crypto (<code>crypto.getRandomValues</code>). A classical
            computer can imitate Born-rule statistics, but true physical unpredictability requires real
            quantum hardware (e.g., superconducting qubits in Qiskit Runtime or a physical
            single-photon beam splitter).
          </p>
        </div>

        <div className="callout callout-amber">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, marginBottom: '0.35rem' }}>
            <ShieldAlert size={16} className="accent-amber" /> Key Takeaway
          </div>
          <p className="small muted" style={{ margin: 0 }}>
            <strong>Classical PRNG:</strong> <code>Same Seed + Same Algorithm = Same Sequence</code>.
            <br />
            <strong>Quantum RNG:</strong> <code>Superposition + Measurement Collapse = Unpredictable</code>.
            Passing a 50:50 histogram test is necessary—never sufficient—without independence and
            non-deterministic physical entropy.
          </p>
        </div>
      </div>
    </section>
  );
}
