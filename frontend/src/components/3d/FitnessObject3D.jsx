import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Interactive 3D Metallic Precision Dumbbell + Telemetry Gyroscope
 * Supports smooth pointer drag rotation, gentle idle levitation, studio metallic lighting,
 * IntersectionObserver offscreen pause, and WebGL fallback.
 */
export default function FitnessObject3D({ className = '' }) {
  const mountRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 420;
    const height = container.clientHeight || 360;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0.45, 7.6);
    camera.lookAt(0, 0, 0);

    // Luxury 3-Point Studio Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.55);
    scene.add(ambient);

    const topSpot = new THREE.DirectionalLight(0xffffff, 2.8);
    topSpot.position.set(4, 7, 6);
    scene.add(topSpot);

    const silverRim = new THREE.DirectionalLight(0xc9c9c9, 1.6);
    silverRim.position.set(-6, 3, -4);
    scene.add(silverRim);

    const crimsonGlow = new THREE.PointLight(0xff2028, 16, 18);
    crimsonGlow.position.set(3.2, -1.8, 3.2);
    scene.add(crimsonGlow);

    const crimsonBack = new THREE.PointLight(0xb80016, 10, 14);
    crimsonBack.position.set(-3.5, 1.5, -2.5);
    scene.add(crimsonBack);

    // Materials
    const chromeSteel = new THREE.MeshStandardMaterial({
      color: 0xd4d4d8,
      metalness: 0.95,
      roughness: 0.16,
    });

    const darkGraphite = new THREE.MeshStandardMaterial({
      color: 0x161618,
      metalness: 0.78,
      roughness: 0.34,
    });

    const brushedTitanium = new THREE.MeshStandardMaterial({
      color: 0x2a2a2f,
      metalness: 0.88,
      roughness: 0.24,
    });

    const crimsonAnodized = new THREE.MeshStandardMaterial({
      color: 0xff2028,
      emissive: 0x55000b,
      emissiveIntensity: 0.5,
      metalness: 0.86,
      roughness: 0.2,
    });

    // Main Interactive Assembly
    const rig = new THREE.Group();
    scene.add(rig);

    const dumbbell = new THREE.Group();
    dumbbell.rotation.z = 0.24;
    dumbbell.rotation.y = -0.35;
    rig.add(dumbbell);

    // Knurled Chrome Handle Bar
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 3.4, 32),
      chromeSteel
    );
    handle.rotation.z = Math.PI / 2;
    dumbbell.add(handle);

    // Ergonomic Center Grip Sleeve
    const grip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.175, 0.175, 1.25, 32),
      brushedTitanium
    );
    grip.rotation.z = Math.PI / 2;
    dumbbell.add(grip);

    // Crimson Center Ring Accent
    const centerAccent = new THREE.Mesh(
      new THREE.CylinderGeometry(0.182, 0.182, 0.1, 32),
      crimsonAnodized
    );
    centerAccent.rotation.z = Math.PI / 2;
    dumbbell.add(centerAccent);

    // Helper to build symmetrical dual-plate ends
    const disposables = [
      handle.geometry,
      grip.geometry,
      centerAccent.geometry,
      chromeSteel,
      darkGraphite,
      brushedTitanium,
      crimsonAnodized,
    ];

    const buildEndAssembly = (side) => {
      const endGroup = new THREE.Group();

      // Inner locking collar
      const innerCollar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.12, 24),
        crimsonAnodized
      );
      innerCollar.rotation.z = Math.PI / 2;
      innerCollar.position.x = side * 0.78;
      endGroup.add(innerCollar);
      disposables.push(innerCollar.geometry);

      // Primary heavy 8-sided chamfered weight plate
      const mainPlate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.98, 0.98, 0.34, 8),
        darkGraphite
      );
      mainPlate.rotation.z = Math.PI / 2;
      mainPlate.position.x = side * 1.04;
      endGroup.add(mainPlate);
      disposables.push(mainPlate.geometry);

      // Metallic silver bevel ring on main plate
      const plateRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.74, 0.025, 12, 8),
        chromeSteel
      );
      plateRim.rotation.y = Math.PI / 2;
      plateRim.position.x = side * 1.215;
      endGroup.add(plateRim);
      disposables.push(plateRim.geometry);

      // Secondary outer precision plate
      const outerPlate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.78, 0.78, 0.24, 8),
        brushedTitanium
      );
      outerPlate.rotation.z = Math.PI / 2;
      outerPlate.position.x = side * 1.35;
      endGroup.add(outerPlate);
      disposables.push(outerPlate.geometry);

      // Crimson locknut cap
      const endCap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.26, 0.16, 24),
        crimsonAnodized
      );
      endCap.rotation.z = Math.PI / 2;
      endCap.position.x = side * 1.54;
      endGroup.add(endCap);
      disposables.push(endCap.geometry);

      return endGroup;
    };

    dumbbell.add(buildEndAssembly(-1));
    dumbbell.add(buildEndAssembly(1));

    // Orbital rings removed per user request

    // Interactive Drag & Hover Orbit
    let isDragging = false;
    let prevPointer = { x: 0, y: 0 };
    let targetRotY = -0.25;
    let targetRotX = 0.1;
    let isVisible = true;
    let rafId = 0;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onPointerDown = (e) => {
      isDragging = true;
      prevPointer = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e) => {
      if (isDragging) {
        const dx = e.clientX - prevPointer.x;
        const dy = e.clientY - prevPointer.y;
        targetRotY += dx * 0.01;
        targetRotX = Math.max(-0.85, Math.min(0.85, targetRotX + dy * 0.01));
        prevPointer = { x: e.clientX, y: e.clientY };
      } else {
        const rect = container.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          if (Math.abs(nx) <= 0.6 && Math.abs(ny) <= 0.6) {
            targetRotY = nx * 0.75 - 0.2;
            targetRotX = ny * 0.45 + 0.08;
          }
        }
      }
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 420;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    visibilityObserver.observe(container);

    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);

    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const t = clock.getElapsedTime();

      if (!reducedMotion && !isDragging) {
        rig.position.y = Math.sin(t * 1.4) * 0.1;
        // orbital ring animations removed
      }

      const idleSpin = reducedMotion || isDragging ? 0 : Math.sin(t * 0.45) * 0.25;
      rig.rotation.y += (targetRotY + idleSpin - rig.rotation.y) * 0.07;
      rig.rotation.x += (targetRotX - rig.rotation.x) * 0.07;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);

      disposables.forEach((d) => {
        if (d && typeof d.dispose === 'function') d.dispose();
      });
      renderer.dispose();

      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div className={`flex items-center justify-center bg-[#101010] border border-[#26262A] rounded-2xl ${className}`}>
        <span className="text-xs font-space-grotesk font-bold uppercase tracking-widest text-[#C9C9C9]">
          3D Telemetry Engine
        </span>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      title="Drag to rotate 3D precision dumbbell"
      className={`relative cursor-grab active:cursor-grabbing select-none touch-none ${className}`}
    />
  );
}
