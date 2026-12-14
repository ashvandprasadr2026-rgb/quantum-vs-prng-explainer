import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Interactive 3D Bloch Sphere built with Three.js.
 * Maps quantum Bloch coordinates (x, y, z) where +z is |0⟩ (North Pole)
 * onto Three.js Y-up coordinates (x, z, -y), with smooth vector animation
 * and drag-to-orbit camera controls.
 */
export default function BlochSphere3D({ bloch, stage, lastOutcome }) {
  const mountRef = useRef(null);
  const targetVecRef = useRef(new THREE.Vector3(0, 1, 0));
  const currentVecRef = useRef(new THREE.Vector3(0, 1, 0));
  const stateRef = useRef({ stage, lastOutcome });

  useEffect(() => {
    // Convert Bloch (x, y, z) -> Three.js (x, z, -y) so |0⟩ (+z) points straight up (+Y)
    targetVecRef.current.set(bloch.x, bloch.z, -bloch.y);
    if (targetVecRef.current.lengthSq() > 0.0001) {
      targetVecRef.current.normalize();
    }
    stateRef.current = { stage, lastOutcome };
  }, [bloch.x, bloch.y, bloch.z, stage, lastOutcome]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 290;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(2.25, 1.55, 2.55);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const sphereGroup = new THREE.Group();
    scene.add(sphereGroup);

    // Translucent outer sphere + subtle wireframe
    const sphereGeo = new THREE.SphereGeometry(1, 32, 24);
    const sphereMat = new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.35,
    });
    sphereGroup.add(new THREE.Mesh(sphereGeo, sphereMat));

    const wireGeo = new THREE.SphereGeometry(1.002, 18, 12);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x334155,
      wireframe: true,
      transparent: true,
      opacity: 0.32,
    });
    sphereGroup.add(new THREE.Mesh(wireGeo, wireMat));

    // Equator ring (superposition plane)
    const eqCurve = new THREE.EllipseCurve(0, 0, 1.006, 1.006, 0, 2 * Math.PI, false, 0);
    const eqPoints = eqCurve.getPoints(72).map((p) => new THREE.Vector3(p.x, 0, p.y));
    const eqGeo = new THREE.BufferGeometry().setFromPoints(eqPoints);
    const eqMat = new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.65 });
    sphereGroup.add(new THREE.LineLoop(eqGeo, eqMat));

    // Z-axis (|0⟩ to |1⟩)
    const zAxisGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, -1.25, 0),
      new THREE.Vector3(0, 1.25, 0),
    ]);
    const zAxisMat = new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.7 });
    sphereGroup.add(new THREE.Line(zAxisGeo, zAxisMat));

    // X-axis (|+⟩ to |-⟩)
    const xAxisGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-1.22, 0, 0),
      new THREE.Vector3(1.22, 0, 0),
    ]);
    const xAxisMat = new THREE.LineBasicMaterial({ color: 0x475569, transparent: true, opacity: 0.55 });
    sphereGroup.add(new THREE.Line(xAxisGeo, xAxisMat));

    // Pole markers: |0⟩ (north) and |1⟩ (south)
    const northMarker = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee })
    );
    northMarker.position.set(0, 1, 0);
    sphereGroup.add(northMarker);

    const southMarker = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e })
    );
    southMarker.position.set(0, -1, 0);
    sphereGroup.add(southMarker);

    const plusMarker = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 14, 14),
      new THREE.MeshBasicMaterial({ color: 0xa78bfa })
    );
    plusMarker.position.set(1, 0, 0);
    sphereGroup.add(plusMarker);

    // State vector arrow
    const arrowColor = 0x22d3ee;
    const arrowHelper = new THREE.ArrowHelper(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0, 0, 0),
      1.0,
      arrowColor,
      0.18,
      0.09
    );
    sphereGroup.add(arrowHelper);

    // Superposition halo ring at tip
    const tipGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.85 })
    );
    sphereGroup.add(tipGlow);

    // Simple drag-to-orbit interaction
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let rotY = 0.45;
    let rotX = 0.22;

    const onPointerDown = (e) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      rotY += dx * 0.01;
      rotX = Math.max(-1.1, Math.min(1.1, rotX + dy * 0.01));
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    const domEl = renderer.domElement;
    domEl.style.cursor = 'grab';
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 290;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!isDragging) {
        rotY += 0.0025;
      }
      sphereGroup.rotation.y = rotY;
      sphereGroup.rotation.x = rotX;

      // Smoothly interpolate current state vector toward target
      const lerpSpeed = stateRef.current.stage === 'collapsed' ? 0.35 : 0.14;
      currentVecRef.current.lerp(targetVecRef.current, lerpSpeed);
      if (currentVecRef.current.lengthSq() > 0.0001) {
        currentVecRef.current.normalize();
      }

      arrowHelper.setDirection(currentVecRef.current);
      tipGlow.position.copy(currentVecRef.current);

      // Color feedback by state stage
      if (stateRef.current.stage === 'collapsed') {
        const col = stateRef.current.lastOutcome === 1 ? 0xf43f5e : 0x10b981;
        arrowHelper.setColor(col);
        tipGlow.material.color.setHex(col);
        tipGlow.scale.setScalar(1.0 + 0.12 * Math.sin(t * 6));
      } else if (stateRef.current.stage === 'superposition') {
        arrowHelper.setColor(0xa78bfa);
        tipGlow.material.color.setHex(0xc4b5fd);
        tipGlow.scale.setScalar(1.0 + 0.22 * Math.sin(t * 5));
      } else {
        arrowHelper.setColor(0x22d3ee);
        tipGlow.material.color.setHex(0x67e8f9);
        tipGlow.scale.setScalar(1.0);
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, []);

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <div
        ref={mountRef}
        style={{
          width: '100%',
          height: '280px',
          borderRadius: '12px',
          background: 'radial-gradient(circle at center, rgba(34,211,238,0.08), rgba(6,9,19,0.92))',
          border: '1px solid rgba(148,163,184,0.18)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: '10px',
          left: '12px',
          fontSize: '0.72rem',
          fontFamily: 'var(--font-mono)',
          color: '#94a3b8',
          pointerEvents: 'none',
        }}
      >
        3D Bloch Sphere (drag to orbit)
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: '10px',
          left: '12px',
          right: '12px',
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '0.72rem',
          fontFamily: 'var(--font-mono)',
          pointerEvents: 'none',
        }}
      >
        <span style={{ color: '#22d3ee' }}>North: |0⟩</span>
        <span style={{ color: '#c4b5fd' }}>Equator: |+⟩ = (|0⟩+|1⟩)/√2</span>
        <span style={{ color: '#fda4af' }}>South: |1⟩</span>
      </div>
    </div>
  );
}
