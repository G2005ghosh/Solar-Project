"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { motion, useScroll } from "framer-motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { 
  Sparkles, ChevronDown, Sun, ShieldCheck, Zap, 
  ArrowRight, Layers, BatteryCharging, Compass
} from "lucide-react";

export default function CombinedHeroSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [isExploded, setIsExploded] = useState(false);
  const isExplodedRef = useRef(false);

  useEffect(() => {
    isExplodedRef.current = isExploded;
  }, [isExploded]);

  // Scroll tracking across pinned sticky experience
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Step sync for HUD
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
    scene.background = null;

    const width = canvas.clientWidth || 600;
    const height = canvas.clientHeight || 550;

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 1000);
    camera.position.set(0, 5.0, 11.5);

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
    renderer.toneMappingExposure = 1.25;

    // 2. Cinematic Dynamic Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfffaea, 3.8);
    sunLight.position.set(12, 20, 10);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 40;
    sunLight.shadow.camera.left = -6;
    sunLight.shadow.camera.right = 6;
    sunLight.shadow.camera.top = 6;
    sunLight.shadow.camera.bottom = -6;
    sunLight.shadow.bias = -0.0004;
    scene.add(sunLight);

    const skyFill = new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 1.2);
    scene.add(skyFill);

    const blueRimLight = new THREE.DirectionalLight(0x38bdf8, 1.4);
    blueRimLight.position.set(-10, 8, -8);
    scene.add(blueRimLight);

    // 3. Root 3D Structure & Drag Interaction
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Mouse / Touch orbit drag interaction
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
    let dragRotY = 0;
    let dragRotX = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevMouseX;
      const deltaY = e.clientY - prevMouseY;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
      dragRotY += deltaX * 0.008;
      dragRotX = Math.max(-0.4, Math.min(0.4, dragRotX + deltaY * 0.008));
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    // 4. Photorealistic Modern Villa Roof Architecture
    const roofBaseGeo = new THREE.BoxGeometry(7.2, 0.45, 5.2);
    const roofBaseMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.85,
      metalness: 0.08,
    });
    const roofBase = new THREE.Mesh(roofBaseGeo, roofBaseMat);
    roofBase.position.y = -0.3;
    roofBase.receiveShadow = true;
    rootGroup.add(roofBase);

    // Under-roof subtle ambient shadow plane
    const shadowPlaneGeo = new THREE.PlaneGeometry(10, 8);
    const shadowPlaneMat = new THREE.ShadowMaterial({ opacity: 0.22 });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.55;
    shadowPlane.receiveShadow = true;
    rootGroup.add(shadowPlane);

    // Pitched Roof Group (22° optimal solar orientation)
    const pitchGroup = new THREE.Group();
    pitchGroup.rotation.x = THREE.MathUtils.degToRad(22);
    rootGroup.add(pitchGroup);

    // Roof Deck with modern standing seam architectural texture
    const roofDeckGeo = new THREE.BoxGeometry(6.8, 0.14, 4.8);
    const roofDeckMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.45,
      metalness: 0.25,
    });
    const roofDeck = new THREE.Mesh(roofDeckGeo, roofDeckMat);
    roofDeck.receiveShadow = true;
    pitchGroup.add(roofDeck);

    // Standing seam metal ridges
    const ridgeMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.4,
      metalness: 0.4,
    });
    for (let x = -3.2; x <= 3.2; x += 0.8) {
      const ridgeGeo = new THREE.BoxGeometry(0.04, 0.06, 4.75);
      const ridge = new THREE.Mesh(ridgeGeo, ridgeMat);
      ridge.position.set(x, 0.08, 0);
      roofDeck.add(ridge);
    }

    // Exploded layer groups for interactive architectural inspection
    const railsLayer = new THREE.Group();
    pitchGroup.add(railsLayer);

    const panelsLayer = new THREE.Group();
    pitchGroup.add(panelsLayer);

    // 5. Heavy-Duty Anodized Aluminum Mounting Racking Rails
    const railMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.92,
      roughness: 0.18,
    });

    [-1.25, 0, 1.25].forEach((zPos) => {
      const railGeo = new THREE.BoxGeometry(6.2, 0.08, 0.06);
      const rail = new THREE.Mesh(railGeo, railMat);
      rail.position.set(0, 0.11, zPos);
      rail.castShadow = true;
      rail.receiveShadow = true;
      railsLayer.add(rail);

      // Standoff L-feet brackets to roof
      [-2.6, -1.3, 0, 1.3, 2.6].forEach(xPos => {
        const footGeo = new THREE.BoxGeometry(0.08, 0.12, 0.08);
        const foot = new THREE.Mesh(footGeo, railMat);
        foot.position.set(xPos, -0.05, 0);
        rail.add(foot);
      });
    });

    // 6. Photorealistic Solar Panels (4 x 2 High-Yield Tier-1 Bifacial Array)
    const panelWidth = 1.32;
    const panelLength = 1.88;
    const panelThickness = 0.045;

    // Matte black anodized aluminum panel frame
    const panelFrameMat = new THREE.MeshStandardMaterial({
      color: 0x090d16,
      roughness: 0.35,
      metalness: 0.85,
    });

    // Silicon Monocrystalline Wafer Shader
    const solarCellMat = new THREE.MeshPhysicalMaterial({
      color: 0x051229,
      roughness: 0.08,
      metalness: 0.72,
      reflectivity: 0.98,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      emissive: new THREE.Color(0x0284c7),
      emissiveIntensity: 0.25,
    });

    const panelGroups: THREE.Group[] = [];
    const rows = 2;
    const cols = 4;
    const startX = -((cols - 1) * (panelWidth + 0.08)) / 2;
    const startZ = -((rows - 1) * (panelLength + 0.08)) / 2;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const panelGroup = new THREE.Group();

        // 1. Outer Aluminum Frame with beveled appearance
        const frameGeo = new THREE.BoxGeometry(panelWidth, panelThickness, panelLength);
        const frame = new THREE.Mesh(frameGeo, panelFrameMat);
        frame.castShadow = true;
        frame.receiveShadow = true;
        panelGroup.add(frame);

        // 2. High-Efficiency Photovoltaic Glass Surface
        const cellGeo = new THREE.BoxGeometry(panelWidth - 0.05, 0.018, panelLength - 0.05);
        const cell = new THREE.Mesh(cellGeo, solarCellMat);
        cell.position.y = panelThickness / 2 + 0.005;
        cell.castShadow = true;
        cell.receiveShadow = true;
        panelGroup.add(cell);

        // 3. Multi-Busbar Silver Contact Grid Wires
        const gridGeo = new THREE.PlaneGeometry(panelWidth - 0.07, panelLength - 0.07);
        const gridMat = new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          wireframe: true,
          transparent: true,
          opacity: 0.28,
        });
        const grid = new THREE.Mesh(gridGeo, gridMat);
        grid.rotation.x = -Math.PI / 2;
        grid.position.y = panelThickness / 2 + 0.015;
        panelGroup.add(grid);

        // 4. Module Mid-clamps between panels
        const clampGeo = new THREE.BoxGeometry(0.06, 0.04, 0.08);
        const clamp = new THREE.Mesh(clampGeo, railMat);
        clamp.position.set(panelWidth / 2, panelThickness / 2 + 0.01, 0);
        panelGroup.add(clamp);

        panelGroup.position.set(
          startX + c * (panelWidth + 0.08),
          0.23,
          startZ + r * (panelLength + 0.08)
        );

        panelsLayer.add(panelGroup);
        panelGroups.push(panelGroup);
      }
    }

    // 7. Volumetric Sunlight Ray Cone & Laser Charging Sweep
    const sunBeamGeo = new THREE.CylinderGeometry(0.4, 3.6, 6.0, 32, 1, true);
    const sunBeamMat = new THREE.MeshBasicMaterial({
      color: 0xfffae5,
      transparent: true,
      opacity: 0.14,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const sunBeam = new THREE.Mesh(sunBeamGeo, sunBeamMat);
    sunBeam.position.set(0, 3.2, 0);
    sunBeam.rotation.x = THREE.MathUtils.degToRad(-16);
    pitchGroup.add(sunBeam);

    // Glowing electric photon wavefront scanning the array
    const chargeSweepGeo = new THREE.BoxGeometry(6.4, 0.04, 0.16);
    const chargeSweepMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });
    const chargeSweep = new THREE.Mesh(chargeSweepGeo, chargeSweepMat);
    chargeSweep.position.set(0, 0.26, 0);
    pitchGroup.add(chargeSweep);

    // 8. GPU Particle Flow: Solar Photons Inflow & Current Electrons Outflow
    const photonCount = 240;
    const photonGeo = new THREE.BufferGeometry();
    const photonPositions = new Float32Array(photonCount * 3);
    const photonVelocities = new Float32Array(photonCount * 3);

    for (let i = 0; i < photonCount; i++) {
      photonPositions[i * 3] = (Math.random() - 0.5) * 6.0;
      photonPositions[i * 3 + 1] = Math.random() * 4.2 + 0.3;
      photonPositions[i * 3 + 2] = (Math.random() - 0.5) * 4.5;

      photonVelocities[i * 3] = (Math.random() - 0.5) * 0.004;
      photonVelocities[i * 3 + 1] = -(Math.random() * 0.025 + 0.015);
      photonVelocities[i * 3 + 2] = (Math.random() - 0.5) * 0.004;
    }
    photonGeo.setAttribute("position", new THREE.BufferAttribute(photonPositions, 3));

    const photonMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.055,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
    });
    const photonParticles = new THREE.Points(photonGeo, photonMat);
    pitchGroup.add(photonParticles);

    // Output rising energy particles
    const outCount = 90;
    const outGeo = new THREE.BufferGeometry();
    const outPositions = new Float32Array(outCount * 3);
    const outVelocities = new Float32Array(outCount * 3);

    for (let i = 0; i < outCount; i++) {
      outPositions[i * 3] = (Math.random() - 0.5) * 5.4;
      outPositions[i * 3 + 1] = Math.random() * 1.6 + 0.28;
      outPositions[i * 3 + 2] = (Math.random() - 0.5) * 3.8;

      outVelocities[i * 3] = (Math.random() - 0.5) * 0.003;
      outVelocities[i * 3 + 1] = Math.random() * 0.015 + 0.008;
      outVelocities[i * 3 + 2] = (Math.random() - 0.5) * 0.003;
    }
    outGeo.setAttribute("position", new THREE.BufferAttribute(outPositions, 3));

    const outMat = new THREE.PointsMaterial({
      color: 0x60a5fa,
      size: 0.05,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
    });
    const outParticles = new THREE.Points(outGeo, outMat);
    pitchGroup.add(outParticles);

    // 9. Resize Handler
    const handleResize = () => {
      if (!canvas) return;
      const newWidth = canvas.clientWidth || 300;
      const newHeight = canvas.clientHeight || 300;
      camera.aspect = newWidth / newHeight;
      // Responsive dynamic camera distance & FOV adjustment for smaller mobile screens
      if (newWidth < 640) {
        camera.fov = 44;
      } else if (newWidth < 1024) {
        camera.fov = 40;
      } else {
        camera.fov = 36;
      }
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };
    handleResize();
    window.addEventListener("resize", handleResize);

    // 10. Smooth 60 FPS Render & Animation Loop
    let animationFrameId: number;
    const startTime = performance.now();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = (performance.now() - startTime) / 1000;
      const scrollVal = scrollYProgress.get();

      // Scroll-driven camera and target rotation
      const targetRotY = THREE.MathUtils.lerp(
        THREE.MathUtils.degToRad(-24),
        THREE.MathUtils.degToRad(38),
        scrollVal
      ) + dragRotY;

      const targetRotX = THREE.MathUtils.lerp(
        THREE.MathUtils.degToRad(15),
        THREE.MathUtils.degToRad(28),
        scrollVal
      ) + dragRotX;

      const targetCamY = THREE.MathUtils.lerp(4.6, 7.2, scrollVal);
      const targetCamZ = THREE.MathUtils.lerp(11.5, 9.4, scrollVal);

      // Smooth damping interpolation
      rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.08;
      rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.08;
      camera.position.y += (targetCamY - camera.position.y) * 0.08;
      camera.position.z += (targetCamZ - camera.position.z) * 0.08;
      camera.lookAt(0, 0.45, 0);

      // Weightless breathing float
      rootGroup.position.y = Math.sin(elapsedTime * 1.5) * 0.06;

      // Dynamic Sun Directional Light Path (Scroll + Time of day)
      sunLight.position.x = 14 * Math.cos(elapsedTime * 0.2 + scrollVal * 2.2);
      sunLight.position.z = 11 * Math.sin(elapsedTime * 0.2 + scrollVal * 2.2);

      // Exploded Layer Animation Toggle
      const targetPanelLift = isExplodedRef.current ? 0.95 : 0;
      const targetRailLift = isExplodedRef.current ? 0.45 : 0;
      panelsLayer.position.y += (targetPanelLift - panelsLayer.position.y) * 0.1;
      railsLayer.position.y += (targetRailLift - railsLayer.position.y) * 0.1;

      // Laser charge wavefront sweep
      chargeSweep.position.z = Math.sin(elapsedTime * 2.4) * 1.9;
      chargeSweepMat.opacity = 0.55 + 0.35 * Math.cos(elapsedTime * 4.8);

      // Silicon cell emissive pulse as laser traverses
      solarCellMat.emissiveIntensity = 0.22 + 0.2 * Math.sin(elapsedTime * 3.2);

      // Volumetric sunbeam pulsation
      sunBeamMat.opacity = 0.11 + 0.05 * Math.sin(elapsedTime * 2.0);

      // Photons falling onto solar cells
      const inAttr = photonGeo.attributes.position as THREE.BufferAttribute;
      const inPos = inAttr.array as Float32Array;
      for (let i = 0; i < photonCount; i++) {
        inPos[i * 3 + 1] += photonVelocities[i * 3 + 1];
        if (inPos[i * 3 + 1] < 0.24) {
          inPos[i * 3 + 1] = 3.8;
          inPos[i * 3] = (Math.random() - 0.5) * 6.0;
          inPos[i * 3 + 2] = (Math.random() - 0.5) * 4.5;
        }
      }
      inAttr.needsUpdate = true;

      // Electrons rising into clean electrical yield
      const outAttr = outGeo.attributes.position as THREE.BufferAttribute;
      const outPos = outAttr.array as Float32Array;
      for (let i = 0; i < outCount; i++) {
        outPos[i * 3 + 1] += outVelocities[i * 3 + 1];
        if (outPos[i * 3 + 1] > 2.4) {
          outPos[i * 3 + 1] = 0.28;
          outPos[i * 3] = (Math.random() - 0.5) * 5.4;
          outPos[i * 3 + 2] = (Math.random() - 0.5) * 3.8;
        }
      }
      outAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      renderer.dispose();
      roofBaseGeo.dispose();
      roofBaseMat.dispose();
      roofDeckGeo.dispose();
      roofDeckMat.dispose();
      sunBeamGeo.dispose();
      sunBeamMat.dispose();
      chargeSweepGeo.dispose();
      chargeSweepMat.dispose();
      photonGeo.dispose();
      photonMat.dispose();
      outGeo.dispose();
      outMat.dispose();
    };
  }, [scrollYProgress]);

  return (
    <section ref={containerRef} className="relative min-h-[180vh] md:h-[250vh] bg-gradient-to-b from-white via-slate-50/70 to-white">
      {/* Sticky Pinned Hero Viewport */}
      <div className="sticky top-0 min-h-screen w-full flex flex-col justify-between overflow-hidden px-4 sm:px-6 md:px-10 lg:px-14 pt-20 sm:pt-24 pb-6 sm:pb-8">
        {/* Ambient Decorative Backdrops */}
        <div className="absolute top-1/4 right-10 w-[300px] sm:w-[550px] h-[300px] sm:h-[550px] bg-blue-100/40 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute bottom-10 left-10 w-[260px] sm:w-[480px] h-[260px] sm:h-[480px] bg-amber-100/35 rounded-full blur-3xl pointer-events-none -z-10" />

        {/* Top Header Tag */}
        <div className="flex items-center justify-between w-full max-w-7xl mx-auto z-10 mb-2 sm:mb-3">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-white/90 border border-slate-200/90 shadow-xs text-[11px] sm:text-xs font-semibold text-slate-800"
          >
            <Sparkles className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-blue-600" />
            <span>The Next Generation of Clean Energy</span>
          </motion.div>

          <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-700 text-xs font-semibold">
            <Sun className="w-3.5 h-3.5 text-amber-500 animate-spin" style={{ animationDuration: "12s" }} />
            <span>Active Solar Ray Charging Simulation</span>
          </div>
        </div>

        {/* Split Hero Layout: Left Text & CTA | Right 3D Model */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center max-w-7xl mx-auto w-full z-10 my-auto py-2">
          {/* Left Hero Content */}
          <div className="lg:col-span-6 flex flex-col items-start text-left">
            <motion.h1
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.12] mb-3 sm:mb-5"
            >
              Power Your Future With <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 bg-clip-text text-transparent">
                Clean Energy
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="text-sm sm:text-base md:text-lg text-slate-600 max-w-xl mb-5 sm:mb-7 leading-relaxed"
            >
              Smart solar solutions designed to reduce your electricity costs and build a sustainable future. Tesla-level engineering tailored precisely to your rooftop.
            </motion.p>

            {/* CTA Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto mb-6 sm:mb-8"
            >
              <Link href="/book-survey" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  className="rounded-full h-11 sm:h-12 px-6 sm:px-7 text-sm sm:text-base font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/25 hover:scale-[1.02] transition-all w-full sm:w-auto flex items-center justify-center gap-2"
                >
                  <span>Get Your Solar Quote</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="#calculator" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-full h-11 sm:h-12 px-6 sm:px-7 text-sm sm:text-base font-medium bg-white/80 border-slate-200 text-slate-800 hover:bg-slate-100 hover:text-slate-900 transition-all w-full sm:w-auto"
                >
                  Explore Solar
                </Button>
              </Link>
            </motion.div>

            {/* Quick Metrics Trust Bar */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-3 sm:pt-4 border-t border-slate-200/80 w-full max-w-lg">
              <div>
                <p className="text-base sm:text-xl font-extrabold text-slate-900">22.4%</p>
                <p className="text-[10px] sm:text-xs text-slate-500 font-medium">Cell Efficiency</p>
              </div>
              <div>
                <p className="text-base sm:text-xl font-extrabold text-slate-900">₹78,000</p>
                <p className="text-[10px] sm:text-xs text-slate-500 font-medium">Govt. Subsidy</p>
              </div>
              <div>
                <p className="text-base sm:text-xl font-extrabold text-slate-900">25 Years</p>
                <p className="text-[10px] sm:text-xs text-slate-500 font-medium">Performance SLA</p>
              </div>
            </div>
          </div>

          {/* Right 3D Interactive Canvas & Floating HUD */}
          <div className="lg:col-span-6 relative w-full h-[36vh] sm:h-[46vh] lg:h-[60vh] flex items-center justify-center">
            <canvas
              ref={canvasRef}
              className="w-full h-full cursor-grab active:cursor-grabbing block relative z-10 touch-none"
              title="Click and drag to rotate 360°"
            />

            {/* 360° Orbit Helper Pill Top Left */}
            <div className="absolute top-1 sm:top-2 left-1 sm:left-4 z-20 pointer-events-none">
              <div className="bg-white/90 backdrop-blur-md border border-slate-200/80 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full shadow-xs flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs font-semibold text-slate-700">
                <Compass className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-blue-600 animate-spin" style={{ animationDuration: "10s" }} />
                <span>360° 3D Model</span>
              </div>
            </div>

            {/* Exploded Architecture Toggle Button */}
            <div className="absolute top-1 sm:top-2 right-1 sm:right-4 z-20 flex flex-col items-end gap-1.5 sm:gap-2">
              <div className="hidden sm:flex bg-white/95 backdrop-blur-md border border-slate-200/90 py-1.5 sm:py-2 px-2.5 sm:px-3.5 rounded-2xl shadow-md items-center gap-2 sm:gap-2.5">
                <div className="w-6 sm:w-7 h-6 sm:h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                  <BatteryCharging className="w-3.5 sm:w-4 h-3.5 sm:w-4 text-amber-500 animate-pulse" />
                </div>
                <div>
                  <p className="text-[9px] sm:text-[10px] text-slate-500 uppercase font-semibold">Live Ray Charging</p>
                  <p className="text-[11px] sm:text-xs font-bold text-slate-900">22.4% Monocrystalline</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsExploded(!isExploded)}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition-all shadow-sm ${
                  isExploded
                    ? "bg-blue-600 text-white shadow-blue-500/25 scale-105"
                    : "bg-white/90 text-slate-700 hover:bg-slate-100 border border-slate-200/80"
                }`}
                title="Explode/Assemble architectural layers"
              >
                <Layers className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                <span>{isExploded ? "Assemble Array" : "Explode Layers"}</span>
              </button>
            </div>

            {/* Dynamic Step Callout Card (Updates on Scroll) */}
            <div className="absolute bottom-1 sm:bottom-2 left-1 sm:left-4 z-20 max-w-[240px] sm:max-w-xs pointer-events-none">
              <motion.div
                key={activeStep}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="bg-white/95 backdrop-blur-md border border-slate-200/90 p-2.5 sm:p-4 rounded-xl sm:rounded-2xl shadow-lg pointer-events-auto"
              >
                {activeStep === 0 && (
                  <div>
                    <div className="flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs font-semibold text-amber-600 uppercase tracking-wider mb-0.5 sm:mb-1">
                      <Sun className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-amber-500" /> Step 1: Solar Ray Flow
                    </div>
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900">Incoming Irradiance Flow</h4>
                    <p className="text-[11px] sm:text-xs text-slate-600 mt-0.5 hidden xs:block sm:block line-clamp-2">
                      Direct solar rays shower the photovoltaic cells, exciting silicon electrons into clean DC current.
                    </p>
                  </div>
                )}
                {activeStep === 1 && (
                  <div>
                    <div className="flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-0.5 sm:mb-1">
                      <ShieldCheck className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-indigo-500" /> Step 2: High-Yield Array
                    </div>
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900">Precision Rail Mount</h4>
                    <p className="text-[11px] sm:text-xs text-slate-600 mt-0.5 hidden xs:block sm:block line-clamp-2">
                      Anodized aluminum racking withstands high wind loads with zero roof leakage.
                    </p>
                  </div>
                )}
                {activeStep === 2 && (
                  <div>
                    <div className="flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-0.5 sm:mb-1">
                      <Zap className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-emerald-500" /> Step 3: Clean Power
                    </div>
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900">Grid Sync & Net Metering</h4>
                    <p className="text-[11px] sm:text-xs text-slate-600 mt-0.5 hidden xs:block sm:block line-clamp-2">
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
          <div className="flex items-center gap-1.5 sm:gap-2">
            {[
              { label: "01", name: "Solar Rays" },
              { label: "02", name: "Mounting" },
              { label: "03", name: "Power Yield" },
            ].map((st, idx) => (
              <div
                key={idx}
                className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-medium transition-all duration-300 ${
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

          <div className="flex items-center gap-1 sm:gap-1.5 text-slate-400 text-[11px] sm:text-xs font-medium">
            <span className="hidden xs:inline sm:inline">Scroll or drag 360°</span>
            <span className="xs:hidden sm:hidden">Scroll</span>
            <ChevronDown className="w-3.5 sm:w-4 h-3.5 sm:h-4 animate-bounce text-slate-500" />
          </div>
        </div>
      </div>
    </section>
  );
}
