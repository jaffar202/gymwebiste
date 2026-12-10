import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Subtle Three.js WebGL 3D depth layer for the Hero section.
 * Positioned along the right/outer perimeter so the hero video athlete stays crisp & unobstructed.
 * Automatically pauses when scrolled out of view or when prefers-reduced-motion is active.
 */
export default function HeroScene3D() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const isMobile = window.innerWidth < 768;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 12);

    // Studio & Crimson Rim Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(6, 7, 8);
    scene.add(keyLight);

    const crimsonRim = new THREE.PointLight(0xff2028, 18, 26);
    crimsonRim.position.set(5.5, -2.5, 4);
    scene.add(crimsonRim);

    const silverFill = new THREE.PointLight(0xc9c9c9, 6, 22);
    silverFill.position.set(-6, 4, 5);
    scene.add(silverFill);

    // Subtle 3D Metallic Orbital Telemetry Group anchored to the far right edge
    const cluster = new THREE.Group();
    cluster.position.set(isMobile ? 2.4 : 4.8, isMobile ? 1.8 : 0.35, -1.5);
    scene.add(cluster);

    const graphiteMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a1d,
      metalness: 0.88,
      roughness: 0.25,
    });

    const silverMat = new THREE.MeshStandardMaterial({
      color: 0xc9c9c9,
      metalness: 0.94,
      roughness: 0.18,
    });

    const crimsonMat = new THREE.MeshStandardMaterial({
      color: 0xff2028,
      emissive: 0x6e000e,
      emissiveIntensity: 0.65,
      metalness: 0.8,
      roughness: 0.22,
    });

    // Rings removed per user request

    // Floating Beveled Weight Disc Accent
    const discGroup = new THREE.Group();
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.95, 0.16, 36),
      graphiteMat
    );
    plate.rotation.x = Math.PI / 2;
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.04, 14, 48),
      crimsonMat
    );
    collar.position.z = 0.09;
    discGroup.add(plate, collar);
    discGroup.position.set(0.3, -0.2, 0.4);
    if (!isMobile) {
      cluster.add(discGroup);
    }

    // Precision Ambient Metallic & Crimson Dust Particles
    const particleCount = isMobile ? 28 : 64;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const silverColor = new THREE.Color(0xc9c9c9);
    const crimsonColor = new THREE.Color(0xff2028);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.3) * 14;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1;
      const c = i % 4 === 0 ? crimsonColor : silverColor;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particlesGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particlesMat = new THREE.PointsMaterial({
      size: isMobile ? 0.045 : 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.55,
    });

    const particles = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particles);

    // Mouse & Scroll Parallax State
    let targetX = 0;
    let targetY = 0;
    let scrollFactor = 0;
    let isVisible = true;
    let rafId = 0;

    const onPointerMove = (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 0.7;
      targetY = -(e.clientY / window.innerHeight - 0.5) * 0.5;
    };

    const onScroll = () => {
      scrollFactor = Math.min(1, window.scrollY / Math.max(window.innerHeight, 1));
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.02 }
    );
    observer.observe(container);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const t = clock.getElapsedTime();

      // rings removed

      discGroup.rotation.y = Math.sin(t * 0.45) * 0.4;
      discGroup.rotation.x = Math.cos(t * 0.35) * 0.2;
      discGroup.position.y = -0.2 + Math.sin(t * 0.9) * 0.14;

      particles.rotation.y = t * 0.03;

      camera.position.x += (targetX - camera.position.x) * 0.04;
      camera.position.y += (targetY - scrollFactor * 1.4 - camera.position.y) * 0.04;
      camera.lookAt(0, -scrollFactor * 0.5, 0);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);

      // ring geometries removed
      plate.geometry.dispose();
      collar.geometry.dispose();
      particlesGeo.dispose();
      graphiteMat.dispose();
      // silverMat unused after ring removal
      crimsonMat.dispose();
      particlesMat.dispose();
      renderer.dispose();

      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] overflow-hidden opacity-85"
    />
  );
}
