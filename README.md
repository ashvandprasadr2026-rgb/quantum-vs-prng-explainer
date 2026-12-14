# Classical PRNG vs. True Quantum Randomness — Visual Explainer

An interactive web simulation (React + Three.js + HTML5 Canvas) and executable Jupyter notebook contrasting **Classical Pseudo-Random Number Generators (PRNGs)** with **True Quantum Randomness** via **Hadamard superposition** and a **50:50 optical beam splitter**.

## Project Contents

- `src/` — Interactive React + Three.js web application:
  - **01 · Classical PRNG Lab:** Weak LCG (`mod 64`, `mod 256`), Classic 31-bit LCG LSB trap, Xorshift32, same-seed replay proof, cycle detection, and next-bit predictability attack.
  - **02 · Quantum RNG Lab:** Interactive **3D Three.js Bloch sphere** + Hadamard circuit (`H|0⟩ = (|0⟩+|1⟩)/√2`), 8-qubit byte generator, and animated **50:50 Beam Splitter** optical bench.
  - **03 · Live Entropy & Randomness Lab:** Live 256 / 1,000 / 1,024 / 4,096-bit 2D heatmaps, histograms, 2-bit transition charts (`00, 01, 10, 11`), Shannon entropy, Monobit & Runs tests, Lag-1..8 autocorrelation, and a Fake `0101...` Balanced Trap demo.
- `notebooks/quantum_vs_prng_explainer.ipynb` — Executable visual Jupyter/Kaggle notebook (supports **Qiskit** `AerSimulator` with automatic **NumPy** statevector fallback + `ipywidgets`).
- `KAGGLE_WRITEUP.md` — Ready-to-submit Kaggle Writeup with mathematical derivations, architecture breakdown, and submission checklist.

## Run Web App Locally

```bash
npm install
npm run dev
```

Build for production (Vercel-ready):

```bash
npm run build
```

## Deploy to Vercel

```bash
npx vercel --prod
```

## Run Jupyter / Kaggle Notebook

Open `notebooks/quantum_vs_prng_explainer.ipynb` in JupyterLab or import it directly into Kaggle Notebooks and run all cells.
