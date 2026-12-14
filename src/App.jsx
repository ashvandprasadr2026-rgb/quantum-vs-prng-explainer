import React from 'react';
import { Cpu, Atom } from 'lucide-react';
import ClassicalLab from './components/ClassicalLab';
import QuantumLab from './components/QuantumLab';
import RandomnessTestLab from './components/RandomnessTestLab';
import ComparisonSection from './components/ComparisonSection';

export default function App() {
  return (
    <div className="app-shell">
      <header className="top-nav">
        <div className="top-nav-inner">
          <div className="brand">
            <span className="brand-dot" />
            <span>PRNG vs. Quantum Randomness</span>
          </div>
          <nav className="nav-links" aria-label="Sections">
            <a className="nav-pill" href="#classical-lab">
              01 · Classical PRNG
            </a>
            <a className="nav-pill" href="#quantum-lab">
              02 · Quantum RNG
            </a>
            <a className="nav-pill" href="#randomness-lab">
              03 · Live Entropy Lab
            </a>
            <a className="nav-pill" href="#comparison">
              04 · Comparison
            </a>
          </nav>
        </div>
      </header>

      <main className="container">
        <section className="hero">
          <div className="hero-kicker">Interactive Visual Explainer · Classical vs. Quantum Entropy</div>
          <h1>
            <span className="accent-amber">Deterministic Seed Algorithms</span> vs.{' '}
            <span className="accent-cyan">Quantum Measurement Collapse</span>
          </h1>
          <p className="hero-sub">
            Explore why classical Pseudo-Random Number Generators repeat and leak predictability when
            their seed or state is exposed—and how quantum superposition (via a{' '}
            <strong>Hadamard gate</strong> or <strong>50:50 optical beam splitter</strong>) generates
            fundamentally probabilistic outcomes upon measurement.
          </p>

          <div className="hero-cards">
            <div className="mini-summary amber">
              <h3 className="accent-amber">
                <Cpu size={16} /> Classical PRNG Simulation
              </h3>
              <p>
                Replay identical bitstreams from the same seed, inspect short LCG cycles, and watch
                live next-bit prediction from internal state.
              </p>
            </div>
            <div className="mini-summary cyan">
              <h3 className="accent-cyan">
                <Atom size={16} /> Dual Quantum RNG Simulation
              </h3>
              <p>
                Rotate qubits on a 3D Three.js Bloch sphere with Hadamard gates, fire single photons
                through a 50:50 beam splitter, and test 1,000+ bits live.
              </p>
            </div>
          </div>
        </section>

        <ClassicalLab />
        <QuantumLab />
        <RandomnessTestLab />
        <ComparisonSection />

        <footer className="footer">
          <span>Classical PRNG vs. True Quantum Randomness — Interactive Visual Simulation</span>
          <span className="mono">H|0⟩ = (|0⟩ + |1⟩)/√2 · Xₙ₊₁ = (aXₙ + c) mod m</span>
        </footer>
      </main>
    </div>
  );
}
