"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export default function AuthSuccess3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = 160;
    const height = 160;

    // 1. Three.js Scene Setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0, 4.8);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance"
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // 2. Dynamic Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0x38bdf8, 2.5);
    dirLight.position.set(4, 5, 4);
    scene.add(dirLight);

    const emeraldLight = new THREE.PointLight(0x10b981, 4.5, 10);
    emeraldLight.position.set(0, 0, 2);
    scene.add(emeraldLight);

    // 3. Central 3D Group
    const group = new THREE.Group();
    scene.add(group);

    // Outer Gyroscope Ring (Chrome metallic)
    const torusGeo = new THREE.TorusGeometry(1.2, 0.05, 24, 64);
    const torusMat = new THREE.MeshPhysicalMaterial({
      color: 0x10b981,
      metalness: 0.85,
      roughness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      emissive: 0x059669,
      emissiveIntensity: 0.35
    });
    const outerRing = new THREE.Mesh(torusGeo, torusMat);
    group.add(outerRing);

    // Middle Gyroscope Ring (Electric Blue)
    const midTorusGeo = new THREE.TorusGeometry(0.95, 0.04, 24, 64);
    const midTorusMat = new THREE.MeshPhysicalMaterial({
      color: 0x3b82f6,
      metalness: 0.9,
      roughness: 0.2,
      emissive: 0x2563eb,
      emissiveIntensity: 0.45
    });
    const midRing = new THREE.Mesh(midTorusGeo, midTorusMat);
    group.add(midRing);

    // Inner Glowing Core (Icosahedron faceted jewel)
    const coreGeo = new THREE.IcosahedronGeometry(0.48, 1);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 0.8,
      roughness: 0.1,
      metalness: 0.2,
      transmission: 0.6,
      transparent: true,
      opacity: 0.95
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    group.add(coreMesh);

    // 3D Checkmark Object inside core
    const curve = new THREE.CurvePath<THREE.Vector3>();
    const line1 = new THREE.LineCurve3(new THREE.Vector3(-0.25, 0.0, 0.15), new THREE.Vector3(-0.05, -0.22, 0.15));
    const line2 = new THREE.LineCurve3(new THREE.Vector3(-0.05, -0.22, 0.15), new THREE.Vector3(0.3, 0.25, 0.15));
    curve.add(line1);
    curve.add(line2);

    const tubeGeo = new THREE.TubeGeometry(curve, 32, 0.05, 12, false);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 0.9,
      roughness: 0.2,
      metalness: 0.8
    });
    const checkMesh = new THREE.Mesh(tubeGeo, tubeMat);
    group.add(checkMesh);

    // Orbiting Photon Particles
    const particleCount = 45;
    const particleGeo = new THREE.BufferGeometry();
    const particlePos = new Float32Array(particleCount * 3);
    const angles = new Float32Array(particleCount);
    const radiuses = new Float32Array(particleCount);
    const speeds = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      angles[i] = Math.random() * Math.PI * 2;
      radiuses[i] = 1.35 + Math.random() * 0.45;
      speeds[i] = 0.02 + Math.random() * 0.03;
      particlePos[i * 3] = Math.cos(angles[i]) * radiuses[i];
      particlePos[i * 3 + 1] = Math.sin(angles[i]) * radiuses[i];
      particlePos[i * 3 + 2] = (Math.random() - 0.5) * 0.6;
    }
    particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePos, 3));

    const particleMat = new THREE.PointsMaterial({
      color: 0x6ee7b7,
      size: 0.06,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    group.add(particles);

    // 4. 60FPS Render & Spin Loop
    let animId: number;
    let t = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      t += 0.025;

      // Multi-axis gyroscopic rotation
      outerRing.rotation.x = t * 1.2;
      outerRing.rotation.y = t * 0.8;

      midRing.rotation.x = -t * 0.9;
      midRing.rotation.z = t * 1.4;

      coreMesh.rotation.y = t * 1.8;
      coreMesh.rotation.x = Math.sin(t) * 0.4;
      coreMesh.scale.setScalar(1.0 + Math.sin(t * 3) * 0.06);

      // Checkmark gentle floating breathing
      checkMesh.position.y = Math.sin(t * 2) * 0.04;

      // Update orbiting photons
      const posAttr = particleGeo.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        angles[i] += speeds[i];
        arr[i * 3] = Math.cos(angles[i]) * radiuses[i];
        arr[i * 3 + 1] = Math.sin(angles[i]) * radiuses[i];
      }
      posAttr.needsUpdate = true;

      // Gentle overall float
      group.position.y = Math.sin(t * 1.5) * 0.05;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      renderer.dispose();
      torusGeo.dispose();
      torusMat.dispose();
      midTorusGeo.dispose();
      midTorusMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      tubeGeo.dispose();
      tubeMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
    };
  }, []);

  return (
    <div className="relative flex items-center justify-center w-40 h-40">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}
