"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { motion, useScroll, useTransform } from "framer-motion";
import { Zap, Sun, ShieldCheck, ArrowRight, Gauge, Layers } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Solar3DShowcase() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeStep, setActiveStep] = useState(0);

  // Scroll tracking across the sticky pinned section
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Smooth transform values for HUD and text updates
  const progressPercent = useTransform(scrollYProgress, [0, 1], [0, 100]);

  // Keep active step state in sync for UI callouts
  useEffect(() => {
    const unsubscribe = scrollYProgress.on("change", (latest) => {
      if (latest < 0.28) {
        setActiveStep(0);
      } else if (latest < 0.62) {
        setActiveStep(1);
      } else {
        setActiveStep(2);
      }
    });
    return () => unsubscribe();
  }, [scrollYProgress]);

  // Three.js interactive 3D scene driven by scroll
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // 1. Scene & Camera setup
    const scene = new THREE.Scene();
    scene.background = null; // transparent to blend with light background

    const width = canvas.clientWidth || 800;
    const height = canvas.clientHeight || 600;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000);
    camera.position.set(0, 4.5, 12);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    // 2. Lighting (Sunlight simulation)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfffaed, 2.8);
    sunLight.position.set(12, 18, 10);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 40;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    const blueFillLight = new THREE.DirectionalLight(0x60a5fa, 1.2);
    blueFillLight.position.set(-10, 6, -8);
    scene.add(blueFillLight);

    // 3. Construct 3D Rooftop Structure with Solar Array
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Modern architectural house roof section
    const roofBaseGeo = new THREE.BoxGeometry(7.2, 0.4, 5.2);
    const roofBaseMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9, // slate-100
      roughness: 0.8,
      metalness: 0.1,
    });
    const roofBase = new THREE.Mesh(roofBaseGeo, roofBaseMat);
    roofBase.position.y = -0.2;
    roofBase.receiveShadow = true;
    rootGroup.add(roofBase);

    // Pitched Roof Plane
    const pitchGroup = new THREE.Group();
    pitchGroup.rotation.x = THREE.MathUtils.degToRad(22); // 22 deg optimal solar tilt
    rootGroup.add(pitchGroup);

    const roofDeckGeo = new THREE.BoxGeometry(6.8, 0.15, 4.8);
    const roofDeckMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0, // slate-200 tiles
      roughness: 0.5,
      metalness: 0.2,
    });
    const roofDeck = new THREE.Mesh(roofDeckGeo, roofDeckMat);
    roofDeck.receiveShadow = true;
    pitchGroup.add(roofDeck);

    // Aluminum mounting rails
    const railMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8, // silver anodized aluminum
      metalness: 0.9,
      roughness: 0.2,
    });

    [-1.3, 0, 1.3].forEach((zPos) => {
      const railGeo = new THREE.BoxGeometry(6.4, 0.08, 0.06);
      const rail = new THREE.Mesh(railGeo, railMat);
      rail.position.set(0, 0.1, zPos);
      rail.castShadow = true;
      pitchGroup.add(rail);
    });

    // 4. Solar Panels Matrix (4 x 2 = 8 high-efficiency monocrystalline panels)
    const panelsArray: THREE.Group[] = [];
    const panelWidth = 1.35;
    const panelLength = 1.95;
    const panelThickness = 0.04;

    const panelFrameMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a, // dark black anodized frame
      roughness: 0.4,
      metalness: 0.8,
    });

    const solarCellMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f2b59, // deep photovoltaic monocrystalline navy blue
      roughness: 0.12,
      metalness: 0.65,
      reflectivity: 0.9,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });

    const rows = 2;
    const cols = 4;
    const startX = -((cols - 1) * (panelWidth + 0.12)) / 2;
    const startZ = -((rows - 1) * (panelLength + 0.12)) / 2;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const panelGroup = new THREE.Group();

        // Frame
        const frameGeo = new THREE.BoxGeometry(
          panelWidth,
          panelThickness,
          panelLength
        );
        const frame = new THREE.Mesh(frameGeo, panelFrameMat);
        frame.castShadow = true;
        frame.receiveShadow = true;
        panelGroup.add(frame);

        // Glass Photovoltaic Top
        const cellGeo = new THREE.BoxGeometry(
          panelWidth - 0.06,
          0.015,
          panelLength - 0.06
        );
        const cell = new THREE.Mesh(cellGeo, solarCellMat);
        cell.position.y = panelThickness / 2 + 0.005;
        cell.castShadow = true;
        cell.receiveShadow = true;
        panelGroup.add(cell);

        // Grid Busbar lines on solar cells
        const gridGeo = new THREE.PlaneGeometry(
          panelWidth - 0.08,
          panelLength - 0.08
        );
        const gridMat = new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          wireframe: true,
          transparent: true,
          opacity: 0.18,
        });
        const grid = new THREE.Mesh(gridGeo, gridMat);
        grid.rotation.x = -Math.PI / 2;
        grid.position.y = panelThickness / 2 + 0.014;
        panelGroup.add(grid);

        panelGroup.position.set(
          startX + c * (panelWidth + 0.12),
          0.22,
          startZ + r * (panelLength + 0.12)
        );

        pitchGroup.add(panelGroup);
        panelsArray.push(panelGroup);
      }
    }

    // 5. Clean Energy Photon Particles flowing outward
    const particleCount = 140;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleVelocities = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 6;
      particlePositions[i * 3 + 1] = Math.random() * 2 + 0.5;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 5;

      particleVelocities[i * 3] = (Math.random() - 0.5) * 0.005;
      particleVelocities[i * 3 + 1] = Math.random() * 0.015 + 0.008; // float upwards
      particleVelocities[i * 3 + 2] = (Math.random() - 0.5) * 0.005;
    }

    particleGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(particlePositions, 3)
    );

    const particleMat = new THREE.PointsMaterial({
      color: 0x38bdf8, // vibrant cyan photon glow
      size: 0.12,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    pitchGroup.add(particles);

    // 6. Responsive Resize Handler
    const handleResize = () => {
      if (!canvas) return;
      const newWidth = canvas.clientWidth;
      const newHeight = canvas.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };
    window.addEventListener("resize", handleResize);

    // 7. Scroll Animation Loop
    let animationFrameId: number;
    const startTime = performance.now();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = (performance.now() - startTime) / 1000;

      // Read current scroll progress (0 to 1)
      const scrollVal = scrollYProgress.get();

      // Stage 0 -> Overview (Front isometric angle)
      // Stage 1 -> Tilt Angle & AI Roof Inspection (Side close-up angle)
      // Stage 2 -> Peak Generation & Inverter Flow (Top architectural angle)
      const targetRotY = THREE.MathUtils.lerp(
        THREE.MathUtils.degToRad(-25),
        THREE.MathUtils.degToRad(35),
        scrollVal
      );
      const targetRotX = THREE.MathUtils.lerp(
        THREE.MathUtils.degToRad(15),
        THREE.MathUtils.degToRad(30),
        scrollVal
      );
      const targetCamY = THREE.MathUtils.lerp(4.0, 7.5, scrollVal);
      const targetCamZ = THREE.MathUtils.lerp(12.0, 9.5, scrollVal);

      // Smooth camera interpolation
      rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.08;
      rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.08;
      camera.position.y += (targetCamY - camera.position.y) * 0.08;
      camera.position.z += (targetCamZ - camera.position.z) * 0.08;
      camera.lookAt(0, 0.5, 0);

      // Gentle floating breathing motion
      rootGroup.position.y = Math.sin(elapsedTime * 1.5) * 0.08;

      // Sun Orbit motion based on time + scroll
      sunLight.position.x = 12 * Math.cos(elapsedTime * 0.2 + scrollVal * 2);
      sunLight.position.z = 10 * Math.sin(elapsedTime * 0.2 + scrollVal * 2);

      // Animate solar energy photon particles
      const posAttr = particleGeo.attributes.position as THREE.BufferAttribute;
      const positions = posAttr.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3 + 1] += particleVelocities[i * 3 + 1];
        if (positions[i * 3 + 1] > 3.2) {
          positions[i * 3 + 1] = 0.3;
          positions[i * 3] = (Math.random() - 0.5) * 5.8;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 4.2;
        }
      }
      posAttr.needsUpdate = true;

      // Render scene
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
      roofBaseGeo.dispose();
      roofBaseMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
    };
  }, [scrollYProgress]);

  return (
    <section
      ref={containerRef}
      className="relative h-[280vh] bg-gradient-to-b from-white via-slate-50 to-white"
    >
      {/* Sticky Viewport Container */}
      <div className="sticky top-0 h-screen w-full flex flex-col items-center justify-between overflow-hidden px-4 md:px-8 py-12">
        {/* Background Ambient Glows */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-blue-100/40 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute top-2/3 right-10 w-[400px] h-[400px] bg-amber-100/30 rounded-full blur-3xl pointer-events-none -z-10" />

        {/* Section Header Badge */}
        <div className="text-center z-10 max-w-2xl mx-auto pt-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50/90 border border-blue-200/80 shadow-xs mb-3">
            <Layers className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-semibold text-blue-700 tracking-wide uppercase">
              Interactive 3D Engineering
            </span>
          </div>
          <h2 className="text-3xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
            Scroll to Inspect the{" "}
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Solar Architecture
            </span>
          </h2>
          <p className="text-slate-600 text-sm md:text-base mt-2">
            Rotate through 360° irradiance modeling, precision roof racking, and peak photovoltaic yield in real-time.
          </p>
        </div>

        {/* 3D Canvas Rendering Area */}
        <div className="relative w-full h-[52vh] md:h-[58vh] max-w-5xl mx-auto flex items-center justify-center my-auto">
          <canvas
            ref={canvasRef}
            className="w-full h-full cursor-grab active:cursor-grabbing block"
          />

          {/* Interactive HUD Floating Cards (Dynamic on Scroll) */}
          <div className="absolute bottom-4 left-4 md:left-6 z-20 pointer-events-none">
            <motion.div
              key={activeStep}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="bg-white/90 backdrop-blur-md border border-slate-200/90 p-4 md:p-5 rounded-2xl shadow-lg max-w-xs md:max-w-sm pointer-events-auto"
            >
              {activeStep === 0 && (
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1">
                    <Sun className="w-4 h-4 text-amber-500" /> Step 1: Solar Irradiance
                  </div>
                  <h4 className="text-base md:text-lg font-bold text-slate-900">
                    Optimal Azimuth & Tilt
                  </h4>
                  <p className="text-xs md:text-sm text-slate-600 mt-1">
                    Panels oriented at 22° south-facing tilt maximize annual sunlight absorption across all seasons.
                  </p>
                </div>
              )}

              {activeStep === 1 && (
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-1">
                    <ShieldCheck className="w-4 h-4 text-indigo-500" /> Step 2: High-Yield Cells
                  </div>
                  <h4 className="text-base md:text-lg font-bold text-slate-900">
                    Monocrystalline Perc Tech
                  </h4>
                  <p className="text-xs md:text-sm text-slate-600 mt-1">
                    22.4% module efficiency with anti-reflective tempered glass and wind-resistant aluminum rails.
                  </p>
                </div>
              )}

              {activeStep === 2 && (
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-1">
                    <Zap className="w-4 h-4 text-emerald-500" /> Step 3: Clean Power Yield
                  </div>
                  <h4 className="text-base md:text-lg font-bold text-slate-900">
                    Up to 90% Bill Reduction
                  </h4>
                  <p className="text-xs md:text-sm text-slate-600 mt-1">
                    Direct DC to AC grid sync powers your home appliances first and feeds surplus back via net-metering.
                  </p>
                </div>
              )}
            </motion.div>
          </div>

          {/* Floating Metric Pill Right */}
          <div className="absolute top-4 right-4 md:right-6 z-20 hidden sm:block">
            <div className="bg-white/90 backdrop-blur-md border border-slate-200/90 py-2.5 px-4 rounded-xl shadow-md flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs">
                <Gauge className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] text-slate-500 font-medium uppercase">Live Efficiency</p>
                <p className="text-sm font-bold text-slate-900">22.4% Monocrystalline</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Interactive Step Switcher & CTA */}
        <div className="w-full max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 z-20 pb-2">
          {/* Step Indicators */}
          <div className="flex items-center gap-2 md:gap-3">
            {[
              { label: "01", name: "Irradiance" },
              { label: "02", name: "Array Mount" },
              { label: "03", name: "Power Output" },
            ].map((st, idx) => (
              <div
                key={idx}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-300 ${
                  activeStep === idx
                    ? "bg-blue-600 text-white shadow-sm shadow-blue-500/30 scale-105"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/80"
                }`}
              >
                <span className="font-bold">{st.label}</span>
                <span>{st.name}</span>
              </div>
            ))}
          </div>

          {/* Direct CTA Link to calculate rooftop */}
          <div className="flex items-center gap-3">
            <Link href="#calculator">
              <Button
                variant="outline"
                size="sm"
                className="rounded-full border-slate-300 text-slate-700 hover:text-slate-900 hover:bg-white text-xs font-semibold shadow-xs"
              >
                Estimate Savings
              </Button>
            </Link>
            <Link href="/book-survey">
              <Button
                size="sm"
                className="rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-md shadow-blue-500/20 flex items-center gap-1.5"
              >
                Get 3D Roof Survey <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
