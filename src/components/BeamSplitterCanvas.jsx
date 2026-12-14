import React, { useEffect, useRef } from 'react';

/**
 * Animated Quantum Optics 50:50 Beam Splitter bench on HTML5 Canvas.
 * Visualizes a single photon entering port |0⟩, splitting into a coherent
 * superposition across both transmitted (D0) and reflected (D1) arms,
 * and collapsing into one detector click upon measurement.
 */
export default function BeamSplitterCanvas({
  reflectivity = 0.5,
  pulseTrigger = 0,
  lastDetector = null, // null | 0 | 1
  phaseStage = 'idle', // 'idle' | 'superposition' | 'collapsed'
}) {
  const canvasRef = useRef(null);
  const animStateRef = useRef({
    progress: 0,
    phaseStage,
    lastDetector,
    reflectivity,
    triggerId: pulseTrigger,
  });

  useEffect(() => {
    animStateRef.current = {
      progress: phaseStage === 'idle' ? 0 : 0.02,
      phaseStage,
      lastDetector,
      reflectivity,
      triggerId: pulseTrigger,
    };
  }, [pulseTrigger, phaseStage, lastDetector, reflectivity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf = 0;

    const drawWavePacket = (x, y, radius, color, alpha, label) => {
      if (alpha <= 0.01) return;
      ctx.save();
      const grad = ctx.createRadialGradient(x, y, 2, x, y, radius);
      grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
      grad.addColorStop(0.35, color.replace('ALPHA', (alpha * 0.85).toFixed(3)));
      grad.addColorStop(1, color.replace('ALPHA', '0'));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();

      // Inner wave rings
      ctx.strokeStyle = color.replace('ALPHA', (alpha * 0.65).toFixed(3));
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.55, 0, Math.PI * 2);
      ctx.stroke();

      if (label) {
        ctx.fillStyle = `rgba(241, 245, 249, ${Math.min(1, alpha + 0.2)})`;
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.fillText(label, x + 14, y - 12);
      }
      ctx.restore();
    };

    const render = () => {
      raf = requestAnimationFrame(render);
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const st = animStateRef.current;
      if (st.phaseStage !== 'idle' && st.progress < 1) {
        st.progress = Math.min(1, st.progress + 0.022);
      }

      const sourceX = 64;
      const bsX = w * 0.45;
      const bsY = h * 0.56;
      const det0X = w - 74;
      const det0Y = bsY;
      const det1X = bsX;
      const det1Y = 54;

      // Optical bench grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += 32) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      // Beam paths (dashed guides)
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.28)';
      ctx.lineWidth = 2;
      // Source -> BS -> D0
      ctx.beginPath();
      ctx.moveTo(sourceX, bsY);
      ctx.lineTo(det0X, det0Y);
      ctx.stroke();
      // BS -> D1
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.34)';
      ctx.beginPath();
      ctx.moveTo(bsX, bsY);
      ctx.lineTo(det1X, det1Y);
      ctx.stroke();
      ctx.restore();

      // Single-photon emitter box
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(18, bsY - 24, 52, 48, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillText('γ SRC', 26, bsY + 4);

      // 50:50 Beam Splitter (45-deg glass plate)
      ctx.save();
      ctx.translate(bsX, bsY);
      ctx.rotate(-Math.PI / 4);
      ctx.fillStyle = 'rgba(34, 211, 238, 0.22)';
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 2.5;
      ctx.fillRect(-38, -6, 76, 12);
      ctx.strokeRect(-38, -6, 76, 12);
      ctx.restore();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      const T = Math.round((1 - st.reflectivity) * 100);
      const R = Math.round(st.reflectivity * 100);
      ctx.fillText(`BS (${T}:${R})`, bsX + 34, bsY + 34);

      // Detector D0 (Transmitted -> Bit 0)
      const hit0 = st.phaseStage === 'collapsed' && st.progress > 0.92 && st.lastDetector === 0;
      ctx.fillStyle = hit0 ? 'rgba(16, 185, 129, 0.28)' : '#0f172a';
      ctx.strokeStyle = hit0 ? '#10b981' : '#22d3ee';
      ctx.lineWidth = hit0 ? 3 : 2;
      ctx.beginPath();
      ctx.roundRect(det0X - 10, det0Y - 26, 62, 52, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = hit0 ? '#6ee7b7' : '#cbd5e1';
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.fillText('D0 → 0', det0X - 2, det0Y + 4);

      // Detector D1 (Reflected -> Bit 1)
      const hit1 = st.phaseStage === 'collapsed' && st.progress > 0.92 && st.lastDetector === 1;
      ctx.fillStyle = hit1 ? 'rgba(244, 63, 94, 0.28)' : '#0f172a';
      ctx.strokeStyle = hit1 ? '#f43f5e' : '#a78bfa';
      ctx.lineWidth = hit1 ? 3 : 2;
      ctx.beginPath();
      ctx.roundRect(det1X - 38, det1Y - 34, 76, 40, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = hit1 ? '#fda4af' : '#cbd5e1';
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.fillText('D1 → 1', det1X - 22, det1Y - 10);

      // Animate photon wavepacket!
      if (st.phaseStage !== 'idle') {
        const p = st.progress;
        if (p < 0.45) {
          // Pre-beam-splitter single photon
          const u = p / 0.45;
          const px = sourceX + 12 + (bsX - sourceX - 12) * u;
          drawWavePacket(px, bsY, 22, 'rgba(34, 211, 238, ALPHA)', 0.95, '|ψ⟩');
        } else {
          // Post-beam-splitter superposition across BOTH paths!
          const u = Math.min(1, (p - 0.45) / 0.5);
          const x0 = bsX + (det0X - 12 - bsX) * u;
          const y1 = bsY + (det1Y + 8 - bsY) * u;

          const ampT = Math.sqrt(1 - st.reflectivity);
          const ampR = Math.sqrt(st.reflectivity);

          if (st.phaseStage === 'collapsed' && p >= 0.92) {
            // Collapse! Non-detected branch vanishes, detected branch flashes
            if (st.lastDetector === 0) {
              drawWavePacket(det0X - 10, det0Y, 30, 'rgba(16, 185, 129, ALPHA)', 1, 'CLICK! 0');
            } else {
              drawWavePacket(det1X, det1Y + 8, 30, 'rgba(244, 63, 94, ALPHA)', 1, 'CLICK! 1');
            }
          } else {
            drawWavePacket(
              x0,
              bsY,
              20,
              'rgba(34, 211, 238, ALPHA)',
              Math.max(0.25, ampT),
              `√T |T⟩`
            );
            drawWavePacket(
              bsX,
              y1,
              20,
              'rgba(167, 139, 250, ALPHA)',
              Math.max(0.25, ampR),
              `i√R |R⟩`
            );
          }
        }
      } else {
        ctx.fillStyle = '#94a3b8';
        ctx.font = '500 12px "Inter", sans-serif';
        ctx.fillText('Click "Fire Single Photon" to watch wavepacket superposition & collapse', 18, h - 16);
      }
    };

    render();
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={600}
      height={270}
      style={{
        width: '100%',
        height: '270px',
        borderRadius: '12px',
        border: '1px solid rgba(148, 163, 184, 0.2)',
        background: 'rgba(6, 9, 19, 0.92)',
      }}
    />
  );
}
