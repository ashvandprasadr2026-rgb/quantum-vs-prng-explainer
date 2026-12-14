# Quantum-Learn-A-Thon Writeup (Ready to Paste — Under 500 Words)

**Track:** `Track 6: Quantum Random Number Generation (QRNG)`
**Title (71/80 chars):** `Classical PRNG vs. True Quantum Randomness: Interactive Visual Explainer`
**Subtitle (118/140 chars):** `Contrast deterministic PRNG seed replay with Hadamard superposition, 50:50 beam splitters, and live 2D entropy audits.`

---

## Project Description (Paste into Kaggle Editor — ~335 words, strictly under 500 words)

**Team Name:** THE ONE AND ONLY
**Team Members:** Vijukannan SJ (26BEC1213), Ashvand Prasad.R (26BEC1265), Jaison I (26BEC1158)
**Institution:** Vellore Institute of Technology Chennai

### Problem Statement
Classical Pseudo-Random Number Generators (PRNGs) rely on deterministic arithmetic and an initial seed. Although their output bits appear chaotic, identical seeds reproduce identical sequences forever, and exposing internal state makes future outputs 100% predictable. Learners also frequently mistake a balanced 50:50 histogram for true randomness.

### Solution Overview
We built an interactive dual-format visual explainer—an **Interactive Web App (React, Three.js, HTML5 Canvas)** paired with an **Executable Visual Jupyter Notebook (Qiskit/NumPy & ipywidgets)**—contrasting deterministic PRNGs against True Quantum Randomness across four live modules:

1. **Classical PRNG Determinism & Predictability:** Simulates Weak LCG (`mod 64`), Low-Period LCG (`mod 256`), Classic 31-bit LCG (LSB trap), and Xorshift32. Users can replay identical seeds side-by-side, observe red-highlighted repeating state cycles, trace step-by-step recurrence equations, and execute a live 16-bit predictability attack from an observed internal state.
2. **Dual-Path Quantum Randomness:**
   - **Quantum Circuit + 3D Bloch Sphere:** Evolves $|0\rangle$ via a Hadamard gate $H|0\rangle = (|0\rangle+|1\rangle)/\sqrt{2}$ (plus tunable $R_y(\theta)$ rotation) on a Three.js 3D Bloch sphere, animates Born-rule measurement collapse, and samples 8-qubit quantum bytes ($H^{\otimes 8}$).
   - **Quantum Optics 50:50 Beam Splitter:** Animates single-photon wavepacket splitting across transmitted ($D_0 \to 0$) and reflected ($D_1 \to 1$) paths before detector collapse, supporting single shots and 100-photon bursts.
3. **Live Randomness & Entropy Lab:** Generates 256 to 4,096 bits side-by-side with `40×25` / `32×32` 2D bit-distribution heatmaps, 0/1 histograms, 2-bit transitions (`00, 01, 10, 11`), Shannon entropy, Monobit and Runs tests, and Lag-1..8 autocorrelation. A "Fake 50:50 Trap (`0101...`)" mode proves why histogram balance alone fails independence tests.
4. **Scientific Integrity Note:** On classical hardware, exact complex statevectors and Born probabilities are computed and sampled using hardware-backed CSPRNG (`crypto.getRandomValues` / `secrets.SystemRandom`) or Qiskit `AerSimulator`, clearly distinguishing simulator sampling from physical QPU collapse.

---

## Submission Links (Fill after publishing GitHub / Vercel / YouTube)
- **Live Interactive Web App:** `<PASTE_VERCEL_URL>`
- **Public GitHub Repository:** `<PASTE_GITHUB_REPO_URL>`
- **Executable Notebook:** `notebooks/quantum_vs_prng_explainer.ipynb`
