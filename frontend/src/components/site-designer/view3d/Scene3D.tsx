'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { SolarPanel, Obstacle, Point2D } from '@/lib/site-designer/types';

interface Scene3DProps {
  roofPoints: Point2D[];
  panels: SolarPanel[];
  obstacles: Obstacle[];
  sunAzimuth?: number; // degrees (0 = North, 90 = East, 180 = South, 270 = West)
  sunElevation?: number; // degrees above horizon (10° to 80°)
  showShading?: boolean;
}

export const Scene3D: React.FC<Scene3DProps> = ({
  roofPoints = [],
  panels = [],
  obstacles = [],
  sunAzimuth = 180,
  sunElevation = 52,
  showShading = true
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    // 1. Scene & Camera setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a); // Slate-900 sky background
    scene.fog = new THREE.FogExp2(0x0f172a, 0.015);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 32, 42);

    // 2. Renderer setup with high quality shadow mapping
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    container.appendChild(renderer.domElement);

    // 3. Lighting setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfff6dd, 1.8);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 150;
    const d = 35;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;

    // Convert Azimuth & Elevation to Sun Light Coordinates
    const azRad = (sunAzimuth * Math.PI) / 180;
    const elRad = (sunElevation * Math.PI) / 180;
    const sunDist = 60;
    const sunX = sunDist * Math.cos(elRad) * Math.sin(azRad);
    const sunY = sunDist * Math.sin(elRad);
    const sunZ = sunDist * Math.cos(elRad) * Math.cos(azRad);
    sunLight.position.set(sunX, Math.max(sunY, 15), sunZ);
    scene.add(sunLight);

    // Sun Visual Sphere
    const sunSphereGeo = new THREE.SphereGeometry(1.8, 16, 16);
    const sunSphereMat = new THREE.MeshBasicMaterial({ color: 0xffe066 });
    const sunMesh = new THREE.Mesh(sunSphereGeo, sunSphereMat);
    sunMesh.position.copy(sunLight.position);
    scene.add(sunMesh);

    // 4. Ground Terrain (Satellite style ground)
    const groundGeo = new THREE.PlaneGeometry(160, 160);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.9,
      metalness: 0.1
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.05;
    ground.receiveShadow = true;
    scene.add(ground);

    // Grid helper on ground for CAD precision
    const gridHelper = new THREE.GridHelper(100, 50, 0x3b82f6, 0x334155);
    gridHelper.position.y = 0.01;
    scene.add(gridHelper);

    // 5. Building & Roof Structure
    // Default roof bounds if points aren't specified
    const pts = roofPoints && roofPoints.length >= 3 ? roofPoints : [
      { x: -14, y: -10 },
      { x: 14, y: -10 },
      { x: 14, y: 10 },
      { x: -14, y: 10 }
    ];

    // Building Base
    const buildingHeight = 7.5;
    const shape = new THREE.Shape();
    shape.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      shape.lineTo(pts[i].x, pts[i].y);
    }
    shape.closePath();

    const extrudeSettings = {
      depth: buildingHeight,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.2,
      bevelThickness: 0.2
    };

    const buildingGeo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    // Extrude builds along Z, so rotate to make it vertical along Y
    buildingGeo.rotateX(Math.PI / 2);
    buildingGeo.translate(0, buildingHeight, 0);

    const buildingMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.6,
      metalness: 0.05
    });

    const buildingMesh = new THREE.Mesh(buildingGeo, buildingMat);
    buildingMesh.castShadow = true;
    buildingMesh.receiveShadow = true;
    scene.add(buildingMesh);

    // Roof Parapet / Cap
    const roofTopGeo = new THREE.ShapeGeometry(shape);
    roofTopGeo.rotateX(-Math.PI / 2);
    roofTopGeo.translate(0, buildingHeight + 0.05, 0);
    const roofMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8, // Light concrete / screed rooftop
      roughness: 0.85
    });
    const roofMesh = new THREE.Mesh(roofTopGeo, roofMat);
    roofMesh.receiveShadow = true;
    scene.add(roofMesh);

    // Parapet Wall Border
    const parapetPoints: THREE.Vector3[] = [];
    pts.forEach(p => parapetPoints.push(new THREE.Vector3(p.x, buildingHeight + 0.45, p.y)));
    parapetPoints.push(new THREE.Vector3(pts[0].x, buildingHeight + 0.45, pts[0].y));
    const parapetLineGeo = new THREE.BufferGeometry().setFromPoints(parapetPoints);
    const parapetLineMat = new THREE.LineBasicMaterial({ color: 0x3b82f6, linewidth: 2 });
    const parapetLine = new THREE.Line(parapetLineGeo, parapetLineMat);
    scene.add(parapetLine);

    // 6. Obstacles (Water Tanks, AC units, Stairwell cabins)
    const obsList: Obstacle[] = obstacles && obstacles.length > 0 ? obstacles : [
      { id: 'obs-1', type: 'tank', points: [{ x: 8, y: -4 }], heightMeters: 2.2 },
      { id: 'obs-2', type: 'stairwell', points: [{ x: -9, y: 5 }], heightMeters: 2.8 }
    ];

    obsList.forEach(obs => {
      const center = obs.points[0] || { x: 0, y: 0 };
      if (obs.type === 'tank') {
        // Cylindrical overhead water tank
        const tankGeo = new THREE.CylinderGeometry(1.4, 1.4, obs.heightMeters, 24);
        const tankMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 });
        const tank = new THREE.Mesh(tankGeo, tankMat);
        tank.position.set(center.x, buildingHeight + obs.heightMeters / 2, center.y);
        tank.castShadow = true;
        tank.receiveShadow = true;
        scene.add(tank);

        // Tank base stand
        const standGeo = new THREE.CylinderGeometry(1.5, 1.5, 0.4, 24);
        const standMat = new THREE.MeshStandardMaterial({ color: 0x475569 });
        const stand = new THREE.Mesh(standGeo, standMat);
        stand.position.set(center.x, buildingHeight + 0.2, center.y);
        stand.castShadow = true;
        scene.add(stand);
      } else {
        // Stairwell head cabin / HVAC unit
        const cabinGeo = new THREE.BoxGeometry(4.2, obs.heightMeters, 3.6);
        const cabinMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 });
        const cabin = new THREE.Mesh(cabinGeo, cabinMat);
        cabin.position.set(center.x, buildingHeight + obs.heightMeters / 2, center.y);
        cabin.castShadow = true;
        cabin.receiveShadow = true;
        scene.add(cabin);

        // Door detail
        const doorGeo = new THREE.PlaneGeometry(1.2, 2.0);
        const doorMat = new THREE.MeshBasicMaterial({ color: 0x334155 });
        const door = new THREE.Mesh(doorGeo, doorMat);
        door.position.set(center.x, buildingHeight + 1.0, center.y + 1.81);
        scene.add(door);
      }
    });

    // 7. Solar Panels (High-efficiency Monocrystalline modules with elevated aluminum mounting)
    const panelList = panels && panels.length > 0 ? panels : [
      { id: 'p1', x: -6, y: -4, orientation: 'portrait' as const, model: '540W Mono PERC', wattage: 540 },
      { id: 'p2', x: -3.6, y: -4, orientation: 'portrait' as const, model: '540W Mono PERC', wattage: 540 },
      { id: 'p3', x: -1.2, y: -4, orientation: 'portrait' as const, model: '540W Mono PERC', wattage: 540 },
      { id: 'p4', x: 1.2, y: -4, orientation: 'portrait' as const, model: '540W Mono PERC', wattage: 540 },
      { id: 'p5', x: 3.6, y: -4, orientation: 'portrait' as const, model: '540W Mono PERC', wattage: 540 },
      { id: 'p6', x: -6, y: 1.5, orientation: 'portrait' as const, model: '540W Mono PERC', wattage: 540 },
      { id: 'p7', x: -3.6, y: 1.5, orientation: 'portrait' as const, model: '540W Mono PERC', wattage: 540 },
      { id: 'p8', x: -1.2, y: 1.5, orientation: 'portrait' as const, model: '540W Mono PERC', wattage: 540 },
      { id: 'p9', x: 1.2, y: 1.5, orientation: 'portrait' as const, model: '540W Mono PERC', wattage: 540 },
      { id: 'p10', x: 3.6, y: 1.5, orientation: 'portrait' as const, model: '540W Mono PERC', wattage: 540 },
      { id: 'p11', x: -6, y: 7, orientation: 'portrait' as const, model: '540W Mono PERC', wattage: 540 },
      { id: 'p12', x: -3.6, y: 7, orientation: 'portrait' as const, model: '540W Mono PERC', wattage: 540 },
      { id: 'p13', x: -1.2, y: 7, orientation: 'portrait' as const, model: '540W Mono PERC', wattage: 540 },
      { id: 'p14', x: 1.2, y: 7, orientation: 'portrait' as const, model: '540W Mono PERC', wattage: 540 },
      { id: 'p15', x: 3.6, y: 7, orientation: 'portrait' as const, model: '540W Mono PERC', wattage: 540 }
    ];

    const panelWidth = 2.1;
    const panelHeight = 1.1;
    const panelThickness = 0.08;
    const tiltAngle = (18 * Math.PI) / 180; // 18° optimal South tilt for Indian subcontinent

    panelList.forEach(p => {
      const panelGroup = new THREE.Group();

      // Blue Anti-Reflective PV Cell surface
      const cellGeo = new THREE.BoxGeometry(panelWidth - 0.06, panelThickness, panelHeight - 0.06);
      const cellMat = new THREE.MeshStandardMaterial({
        color: 0x1d4ed8, // Deep monocrystalline navy blue
        metalness: 0.85,
        roughness: 0.18
      });
      const cellMesh = new THREE.Mesh(cellGeo, cellMat);
      cellMesh.castShadow = true;
      cellMesh.receiveShadow = true;
      panelGroup.add(cellMesh);

      // Anodized Silver Aluminum Frame
      const frameGeo = new THREE.BoxGeometry(panelWidth, panelThickness * 0.9, panelHeight);
      const frameMat = new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        metalness: 0.95,
        roughness: 0.3
      });
      const frameMesh = new THREE.Mesh(frameGeo, frameMat);
      frameMesh.position.y = -0.01;
      frameMesh.castShadow = true;
      panelGroup.add(frameMesh);

      // Elevated Leg Mountings (Hot-dip galvanized structure)
      const legGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.8, 8);
      const legMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.8 });

      const frontLeg1 = new THREE.Mesh(legGeo, legMat);
      frontLeg1.position.set(-panelWidth / 2 + 0.15, -0.4, panelHeight / 2 - 0.1);
      frontLeg1.castShadow = true;
      panelGroup.add(frontLeg1);

      const frontLeg2 = new THREE.Mesh(legGeo, legMat);
      frontLeg2.position.set(panelWidth / 2 - 0.15, -0.4, panelHeight / 2 - 0.1);
      frontLeg2.castShadow = true;
      panelGroup.add(frontLeg2);

      const backLeg1 = new THREE.Mesh(legGeo, legMat);
      backLeg1.scale.set(1, 1.6, 1);
      backLeg1.position.set(-panelWidth / 2 + 0.15, -0.2, -panelHeight / 2 + 0.1);
      backLeg1.castShadow = true;
      panelGroup.add(backLeg1);

      const backLeg2 = new THREE.Mesh(legGeo, legMat);
      backLeg2.scale.set(1, 1.6, 1);
      backLeg2.position.set(panelWidth / 2 - 0.15, -0.2, -panelHeight / 2 + 0.1);
      backLeg2.castShadow = true;
      panelGroup.add(backLeg2);

      // South tilt rotation and positioning
      panelGroup.rotation.x = -tiltAngle;
      panelGroup.position.set(p.x, buildingHeight + 0.75, p.y);

      scene.add(panelGroup);
    });

    // 8. Simple Orbit-like mouse interaction
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
    let rotationAngle = -0.55;
    let elevationAngle = 0.65;
    let cameraDistance = 46;

    const updateCamera = () => {
      camera.position.x = cameraDistance * Math.sin(rotationAngle) * Math.cos(elevationAngle);
      camera.position.y = Math.max(10, cameraDistance * Math.sin(elevationAngle) + buildingHeight);
      camera.position.z = cameraDistance * Math.cos(rotationAngle) * Math.cos(elevationAngle);
      camera.lookAt(0, buildingHeight + 1.5, 0);
    };
    updateCamera();

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevMouseX;
      const deltaY = e.clientY - prevMouseY;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;

      rotationAngle += deltaX * 0.008;
      elevationAngle = Math.max(0.15, Math.min(Math.PI / 2 - 0.05, elevationAngle + deltaY * 0.008));
      updateCamera();
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      cameraDistance = Math.max(18, Math.min(85, cameraDistance + e.deltaY * 0.04));
      updateCamera();
    };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    container.addEventListener('wheel', onWheel, { passive: false });

    // 9. Animation render loop
    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    // 10. Resize observer
    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      container.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      container.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', handleResize);
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [roofPoints, panels, obstacles, sunAzimuth, sunElevation, showShading]);

  return (
    <div className="w-full h-full relative cursor-grab active:cursor-grabbing select-none">
      <div ref={mountRef} className="w-full h-full" />
    </div>
  );
};

export default Scene3D;
