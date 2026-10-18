"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { motion, useScroll } from "framer-motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { 
  Sparkles, ChevronDown, Sun, ShieldCheck, Zap, 
  ArrowRight, Gauge, Layers, BatteryCharging, CheckCircle2 
} from "lucide-react";

export default function CombinedHeroSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeStep, setActiveStep] = useState(0);

  // Scroll tracking across pinned sticky experience
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Step sync for HUD
  useEffect(() => {
    const unsubscribe = scrollYProgress.on("change", (latest) => {
      if (latest < 0.3) {
        setActiveStep(0);
      } else if (latest < 0.65) {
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
    scene.background = null;

    const width = canvas.clientWidth || 600;
    const height = canvas.clientHeight || 550;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 1000);
    camera.position.set(0, 4.2, 11);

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
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfffbeb, 3.2);
    sunLight.position.set(10, 16, 9);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    const blueFillLight = new THREE.DirectionalLight(0x60a5fa, 1.2);
    blueFillLight.position.set(-10, 6, -8);
    scene.add(blueFillLight);

    // 3. Root 3D Structure
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Roof Base (Modern Light Architecture)
    const roofBaseGeo = new THREE.BoxGeometry(6.6, 0.35, 4.8);
    const roofBaseMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.85,
      metalness: 0.1,
    });
    const roofBase = new THREE.Mesh(roofBaseGeo, roofBaseMat);
    roofBase.position.y = -0.2;
    roofBase.receiveShadow = true;
    rootGroup.add(roofBase);

    // Pitched Roof Group (22 deg optimal angle)
    const pitchGroup = new THREE.Group();
    pitchGroup.rotation.x = THREE.MathUtils.degToRad(22);
    rootGroup.add(pitchGroup);

    const roofDeckGeo = new THREE.BoxGeometry(6.3, 0.12, 4.4);
    const roofDeckMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.5,
      metalness: 0.2,
    });
    const roofDeck = new THREE.Mesh(roofDeckGeo, roofDeckMat);
    roofDeck.receiveShadow = true;
    pitchGroup.add(roofDeck);

    // Mounting Rails
    const railMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.85,
      roughness: 0.25,
    });

    [-1.2, 0, 1.2].forEach((zPos) => {
      const railGeo = new THREE.BoxGeometry(5.9, 0.07, 0.05);
      const rail = new THREE.Mesh(railGeo, railMat);
      rail.position.set(0, 0.09, zPos);
      rail.castShadow = true;
      pitchGroup.add(rail);
    });

    // 4. Solar Panels (4 x 2 Matrix) with Dynamic Charging Glow Shader
    const panelWidth = 1.25;
    const panelLength = 1.8;
    const panelThickness = 0.04;

    const panelFrameMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.4,
      metalness: 0.8,
    });

    // Monocrystalline PV Cells with glowing irradiance absorption
    const solarCellMat = new THREE.MeshPhysicalMaterial({
      color: 0x0a1e3f,
      roughness: 0.1,
      metalness: 0.65,
      reflectivity: 0.95,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      emissive: new THREE.Color(0x0284c7),
      emissiveIntensity: 0.25, // animated dynamically in render loop
    });

    const panelMeshList: THREE.Mesh[] = [];
    const rows = 2;
    const cols = 4;
    const startX = -((cols - 1) * (panelWidth + 0.1)) / 2;
    const startZ = -((rows - 1) * (panelLength + 0.1)) / 2;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const panelGroup = new THREE.Group();

        // Aluminum frame
        const frameGeo = new THREE.BoxGeometry(panelWidth, panelThickness, panelLength);
        const frame = new THREE.Mesh(frameGeo, panelFrameMat);
        frame.castShadow = true;
        frame.receiveShadow = true;
        panelGroup.add(frame);

        // Photovoltaic cell
        const cellGeo = new THREE.BoxGeometry(panelWidth - 0.05, 0.015, panelLength - 0.05);
        const cell = new THREE.Mesh(cellGeo, solarCellMat);
        cell.position.y = panelThickness / 2 + 0.005;
        cell.castShadow = true;
        cell.receiveShadow = true;
        panelGroup.add(cell);
        panelMeshList.push(cell);

        // Electric Busbar lines
        const gridGeo = new THREE.PlaneGeometry(panelWidth - 0.07, panelLength - 0.07);
        const gridMat = new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          wireframe: true,
          transparent: true,
          opacity: 0.22,
        });
        const grid = new THREE.Mesh(gridGeo, gridMat);
        grid.rotation.x = -Math.PI / 2;
        grid.position.y = panelThickness / 2 + 0.014;
        panelGroup.add(grid);

        panelGroup.position.set(
          startX + c * (panelWidth + 0.1),
          0.2,
          startZ + r * (panelLength + 0.1)
        );

        pitchGroup.add(panelGroup);
      }
    }

    // 5. NATURAL VOLUMETRIC SUNLIGHT CONE & SHIMMERING SOLAR ENERGY
    const rayGroup = new THREE.Group();
    pitchGroup.add(rayGroup);

    // Broad soft translucent sunlight beam envelope
    const sunBeamGeo = new THREE.CylinderGeometry(0.3, 3.2, 5.0, 32, 1, true);
    const sunBeamMat = new THREE.MeshBasicMaterial({
      color: 0xfffae0, // soft warm solar gold
      transparent: true,
      opacity: 0.12,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const sunBeam = new THREE.Mesh(sunBeamGeo, sunBeamMat);
    sunBeam.position.set(0, 2.6, 0);
    sunBeam.rotation.x = THREE.MathUtils.degToRad(-15);
    rayGroup.add(sunBeam);

    // Sweeping energetic Charging Laser / Wavefront across the solar panels
    const chargeSweepGeo = new THREE.BoxGeometry(6.0, 0.04, 0.12);
    const chargeSweepMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8, // glowing electric cyan laser sweep
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });
    const chargeSweep = new THREE.Mesh(chargeSweepGeo, chargeSweepMat);
    chargeSweep.position.set(0, 0.24, 0);
    pitchGroup.add(chargeSweep);

    // 6. Natural Shimmering Photons (Delicate solar dust flowing smoothly onto the cells)
    const influxCount = 180;
    const influxGeo = new THREE.BufferGeometry();
    const influxPositions = new Float32Array(influxCount * 3);
    const influxVelocities = new Float32Array(influxCount * 3);

    for (let i = 0; i < influxCount; i++) {
      influxPositions[i * 3] = (Math.random() - 0.5) * 5.6;
      influxPositions[i * 3 + 1] = Math.random() * 3.5 + 0.3;
      influxPositions[i * 3 + 2] = (Math.random() - 0.5) * 4.2;

      influxVelocities[i * 3] = (Math.random() - 0.5) * 0.003;
      influxVelocities[i * 3 + 1] = -(Math.random() * 0.02 + 0.012); // smooth downward drift
      influxVelocities[i * 3 + 2] = (Math.random() - 0.5) * 0.003;
    }

    influxGeo.setAttribute("position", new THREE.BufferAttribute(influxPositions, 3));

    const influxMat = new THREE.PointsMaterial({
      color: 0x38bdf8, // high-tech cyan/gold energy spark
      size: 0.05,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
    });

    const influxParticles = new THREE.Points(influxGeo, influxMat);
    pitchGroup.add(influxParticles);

    // 7. Output Energy Field (Soft rising sparkles from the charged surface)
    const outCount = 80;
    const outGeo = new THREE.BufferGeometry();
    const outPositions = new Float32Array(outCount * 3);
    const outVelocities = new Float32Array(outCount * 3);

    for (let i = 0; i < outCount; i++) {
      outPositions[i * 3] = (Math.random() - 0.5) * 5.0;
      outPositions[i * 3 + 1] = Math.random() * 1.5 + 0.25;
      outPositions[i * 3 + 2] = (Math.random() - 0.5) * 3.6;

      outVelocities[i * 3] = (Math.random() - 0.5) * 0.002;
      outVelocities[i * 3 + 1] = Math.random() * 0.012 + 0.006; // gentle upward rise
      outVelocities[i * 3 + 2] = (Math.random() - 0.5) * 0.002;
    }

    outGeo.setAttribute("position", new THREE.BufferAttribute(outPositions, 3));

    const outMat = new THREE.PointsMaterial({
      color: 0x60a5fa,
      size: 0.045,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
    });

    const outParticles = new THREE.Points(outGeo, outMat);
    pitchGroup.add(outParticles);

    // Resize Handler
    const handleResize = () => {
      if (!canvas) return;
      const newWidth = canvas.clientWidth;
      const newHeight = canvas.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };
    window.addEventListener("resize", handleResize);

    // Animation Loop
    let animationFrameId: number;
    const startTime = performance.now();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = (performance.now() - startTime) / 1000;
      const scrollVal = scrollYProgress.get();

      // Scroll-driven rotation interpolation
      const targetRotY = THREE.MathUtils.lerp(
        THREE.MathUtils.degToRad(-22),
        THREE.MathUtils.degToRad(35),
        scrollVal
      );
      const targetRotX = THREE.MathUtils.lerp(
        THREE.MathUtils.degToRad(16),
        THREE.MathUtils.degToRad(28),
        scrollVal
      );
      const targetCamY = THREE.MathUtils.lerp(4.0, 6.8, scrollVal);
      const targetCamZ = THREE.MathUtils.lerp(11.0, 9.2, scrollVal);

      rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.08;
      rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.08;
      camera.position.y += (targetCamY - camera.position.y) * 0.08;
      camera.position.z += (targetCamZ - camera.position.z) * 0.08;
      camera.lookAt(0, 0.4, 0);

      // Gentle floating breathing motion
      rootGroup.position.y = Math.sin(elapsedTime * 1.5) * 0.06;

      // Sun Orbit motion
      sunLight.position.x = 12 * Math.cos(elapsedTime * 0.2 + scrollVal * 2);
      sunLight.position.z = 10 * Math.sin(elapsedTime * 0.2 + scrollVal * 2);

      // SOLAR CHARGING SWEEP & GLOW EFFECT:
      // Animate the laser charge wavefront scanning smoothly across the panels
      chargeSweep.position.z = Math.sin(elapsedTime * 2.2) * 1.8;
      chargeSweepMat.opacity = 0.55 + 0.35 * Math.cos(elapsedTime * 4.4);

      // Animate solar panel emissive pulse as the charging wavefront passes
      const chargeIntensity = 0.22 + 0.18 * Math.sin(elapsedTime * 3.0);
      solarCellMat.emissiveIntensity = chargeIntensity;

      // Soft sun beam pulsation
      sunBeamMat.opacity = 0.10 + 0.05 * Math.sin(elapsedTime * 2.0);

      // Animate Downward Sun Ray Photons
      const inAttr = influxGeo.attributes.position as THREE.BufferAttribute;
      const inPos = inAttr.array as Float32Array;
      for (let i = 0; i < influxCount; i++) {
        inPos[i * 3 + 1] += influxVelocities[i * 3 + 1];
        if (inPos[i * 3 + 1] < 0.22) {
          inPos[i * 3 + 1] = 3.6;
          inPos[i * 3] = (Math.random() - 0.5) * 5.6;
          inPos[i * 3 + 2] = (Math.random() - 0.5) * 4.2;
        }
      }
      inAttr.needsUpdate = true;

      // Animate Upward Electricity Yield Photons
      const outAttr = outGeo.attributes.position as THREE.BufferAttribute;
      const outPos = outAttr.array as Float32Array;
      for (let i = 0; i < outCount; i++) {
        outPos[i * 3 + 1] += outVelocities[i * 3 + 1];
        if (outPos[i * 3 + 1] > 2.2) {
          outPos[i * 3 + 1] = 0.25;
          outPos[i * 3] = (Math.random() - 0.5) * 5.0;
          outPos[i * 3 + 2] = (Math.random() - 0.5) * 3.6;
        }
      }
      outAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
      roofBaseGeo.dispose();
      roofBaseMat.dispose();
      sunBeamGeo.dispose();
      sunBeamMat.dispose();
      chargeSweepGeo.dispose();
      chargeSweepMat.dispose();
      influxGeo.dispose();
      influxMat.dispose();
      outGeo.dispose();
      outMat.dispose();
    };
  }, [scrollYProgress]);

  return (
    <section ref={containerRef} className="relative h-[240vh] bg-gradient-to-b from-white via-slate-50/70 to-white">
      {/* Sticky Pinned Hero Viewport */}
      <div className="sticky top-0 h-screen w-full flex flex-col justify-between overflow-hidden px-4 md:px-10 lg:px-14 pt-24 pb-8">
        {/* Ambient Decorative Backdrops */}
        <div className="absolute top-1/4 right-10 w-[500px] h-[500px] bg-blue-100/40 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute bottom-10 left-10 w-[450px] h-[450px] bg-amber-100/35 rounded-full blur-3xl pointer-events-none -z-10" />

        {/* Top Header Tag */}
        <div className="flex items-center justify-between w-full max-w-7xl mx-auto z-10 mb-2">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-slate-200/90 shadow-xs text-xs font-semibold text-slate-800"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>The Next Generation of Clean Energy</span>
          </motion.div>

          <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-700 text-xs font-semibold">
            <Sun className="w-3.5 h-3.5 text-amber-500 animate-spin" style={{ animationDuration: "12s" }} />
            <span>Active Solar Ray Charging Simulation</span>
          </div>
        </div>

        {/* Split Hero Layout: Left Text & CTA | Right 3D Model */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center max-w-7xl mx-auto w-full z-10 my-auto">
          {/* Left Hero Content */}
          <div className="lg:col-span-6 flex flex-col items-start text-left">
            <motion.h1
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.12] mb-5"
            >
              Power Your Future With <br />
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 bg-clip-text text-transparent">
                Clean Energy
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="text-base sm:text-lg text-slate-600 max-w-xl mb-7 leading-relaxed"
            >
              Smart solar solutions designed to reduce your electricity costs and build a sustainable future. Tesla-level engineering tailored precisely to your rooftop.
            </motion.p>

            {/* CTA Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-3.5 w-full sm:w-auto mb-8"
            >
              <Link href="/book-survey">
                <Button
                  size="lg"
                  className="rounded-full h-12 px-7 text-base font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/25 hover:scale-[1.02] transition-all w-full sm:w-auto flex items-center justify-center gap-2"
                >
                  <span>Get Your Solar Quote</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="#calculator">
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-full h-12 px-7 text-base font-medium bg-white/80 border-slate-200 text-slate-800 hover:bg-slate-100 hover:text-slate-900 transition-all w-full sm:w-auto"
                >
                  Explore Solar
                </Button>
              </Link>
            </motion.div>

            {/* Quick Metrics Trust Bar */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200/80 w-full max-w-lg">
              <div>
                <p className="text-xl font-extrabold text-slate-900">22.4%</p>
                <p className="text-xs text-slate-500 font-medium">Cell Efficiency</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-slate-900">₹78,000</p>
                <p className="text-xs text-slate-500 font-medium">Govt. Subsidy</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-slate-900">25 Years</p>
                <p className="text-xs text-slate-500 font-medium">Performance SLA</p>
              </div>
            </div>
          </div>

          {/* Right 3D Interactive Canvas & Floating HUD */}
          <div className="lg:col-span-6 relative w-full h-[46vh] sm:h-[50vh] lg:h-[58vh] flex items-center justify-center">
            <canvas
              ref={canvasRef}
              className="w-full h-full cursor-grab active:cursor-grabbing block relative z-10"
            />

            {/* Floating Live Solar Ray Efficiency Metric Pill */}
            <div className="absolute top-2 right-2 sm:right-4 z-20">
              <div className="bg-white/95 backdrop-blur-md border border-slate-200/90 py-2 px-3.5 rounded-2xl shadow-md flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                  <BatteryCharging className="w-4 h-4 text-amber-500 animate-pulse" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 uppercase font-semibold">Live Ray Charging</p>
                  <p className="text-xs font-bold text-slate-900">22.4% Monocrystalline</p>
                </div>
              </div>
            </div>

            {/* Dynamic Step Callout Card (Updates on Scroll) */}
            <div className="absolute bottom-2 left-2 sm:left-4 z-20 max-w-xs pointer-events-none">
              <motion.div
                key={activeStep}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="bg-white/95 backdrop-blur-md border border-slate-200/90 p-4 rounded-2xl shadow-lg pointer-events-auto"
              >
                {activeStep === 0 && (
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 uppercase tracking-wider mb-1">
                      <Sun className="w-3.5 h-3.5 text-amber-500" /> Step 1: Solar Ray Absorption
                    </div>
                    <h4 className="text-sm font-bold text-slate-900">Incoming Irradiance Flow</h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Direct solar rays shower the photovoltaic cells, exciting silicon electrons into clean DC current.
                    </p>
                  </div>
                )}
                {activeStep === 1 && (
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" /> Step 2: High-Yield Array
                    </div>
                    <h4 className="text-sm font-bold text-slate-900">Precision Rail Mount</h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Anodized aluminum racking withstands high wind loads with zero roof leakage.
                    </p>
                  </div>
                )}
                {activeStep === 2 && (
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-1">
                      <Zap className="w-3.5 h-3.5 text-emerald-500" /> Step 3: Clean Power
                    </div>
                    <h4 className="text-sm font-bold text-slate-900">Grid Sync & Net Metering</h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Direct DC to AC grid sync powers home loads and sells surplus back to the grid.
                    </p>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </div>

        {/* Bottom Pinned Bar: Scroll to Explore & Interactive Step Switcher */}
        <div className="w-full max-w-7xl mx-auto flex items-center justify-between z-10 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-2">
            {[
              { label: "01", name: "Solar Rays" },
              { label: "02", name: "Mounting" },
              { label: "03", name: "Power Yield" },
            ].map((st, idx) => (
              <div
                key={idx}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all duration-300 ${
                  activeStep === idx
                    ? "bg-blue-600 text-white shadow-xs scale-105"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/80"
                }`}
              >
                <span className="font-bold">{st.label}</span>
                <span className="hidden sm:inline">{st.name}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-slate-400 text-xs font-medium">
            <span>Scroll to rotate 3D model</span>
            <ChevronDown className="w-4 h-4 animate-bounce text-slate-500" />
          </div>
        </div>
      </div>
    </section>
  );
}
