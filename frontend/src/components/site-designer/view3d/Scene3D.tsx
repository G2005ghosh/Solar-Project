'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { SolarPanel, Obstacle, Point2D } from '@/lib/site-designer/types';
import { LocationPreset } from '../locationPresets';
import { createRoofMesh } from './Roof3D';
import { createObstaclesGroup } from './Obstacles3D';
import { createPanelsGroup } from './Panels3D';
import { createStructure3D } from './Structure3D';

interface Scene3DProps {
  location?: LocationPreset;
  roofPoints: Point2D[];
  panels: SolarPanel[];
  obstacles: Obstacle[];
  onAddPanel?: (panel: SolarPanel) => void;
  onUpdatePanel?: (panel: SolarPanel) => void;
  onRemovePanel?: (id: string) => void;
  isPlacingPanel?: boolean;
  selectedPanelModel?: { model: string; wattage: number };
  sunAzimuth?: number;
  sunElevation?: number;
  showShading?: boolean;
  tiltAngle?: number;
  buildingHeight?: number;
}

export const Scene3D: React.FC<Scene3DProps> = ({
  location,
  roofPoints = [],
  panels = [],
  obstacles = [],
  onAddPanel,
  onUpdatePanel,
  onRemovePanel,
  isPlacingPanel = false,
  selectedPanelModel = { model: '540W Mono PERC', wattage: 540 },
  sunAzimuth = 180,
  sunElevation = 52,
  showShading = true,
  tiltAngle = 18,
  buildingHeight = 7.5
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    // 1. Scene & Camera setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a);
    scene.fog = new THREE.FogExp2(0x0f172a, 0.015);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 32, 42);

    // 2. Renderer setup with high quality shadow mapping
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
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

    // Convert Azimuth & Elevation to Sun Coordinates
    const azRad = (sunAzimuth * Math.PI) / 180;
    const elRad = (sunElevation * Math.PI) / 180;
    const sunDist = 60;
    const sunX = sunDist * Math.cos(elRad) * Math.sin(azRad);
    const sunY = sunDist * Math.sin(elRad);
    const sunZ = sunDist * Math.cos(elRad) * Math.cos(azRad);
    sunLight.position.set(sunX, Math.max(sunY, 15), sunZ);
    scene.add(sunLight);

    // Visual Sun Sphere
    const sunSphereGeo = new THREE.SphereGeometry(1.8, 16, 16);
    const sunSphereMat = new THREE.MeshBasicMaterial({ color: 0xffe066 });
    const sunMesh = new THREE.Mesh(sunSphereGeo, sunSphereMat);
    sunMesh.position.copy(sunLight.position);
    scene.add(sunMesh);

    // 4. Ground Terrain with Satellite Texture & Blueprint Grid
    const groundGeo = new THREE.PlaneGeometry(160, 160);
    const textureLoader = new THREE.TextureLoader();
    
    // Use satellite image or high-res earth terrain texture
    const satelliteTileUrl = location
      ? `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/${Math.floor(((1 - Math.log(Math.tan((location.lat * Math.PI) / 180) + 1 / Math.cos((location.lat * Math.PI) / 180)) / Math.PI) / 2) * Math.pow(2, 17))}/${Math.floor(((location.lng + 180) / 360) * Math.pow(2, 17))}`
      : 'https://images.unsplash.com/photo-1508873696983-2df5293cb325?q=80&w=1600&auto=format&fit=crop';

    const groundTexture = textureLoader.load(satelliteTileUrl);
    groundTexture.wrapS = THREE.ClampToEdgeWrapping;
    groundTexture.wrapT = THREE.ClampToEdgeWrapping;

    const groundMat = new THREE.MeshStandardMaterial({
      map: groundTexture,
      roughness: 0.85,
      metalness: 0.1
    });

    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.05;
    ground.receiveShadow = true;
    scene.add(ground);

    const gridHelper = new THREE.GridHelper(100, 50, 0x3b82f6, 0x334155);
    gridHelper.position.y = 0.01;
    scene.add(gridHelper);

    // 5. Build Roof & Building via Roof3D module (only when user has drawn points)
    const { buildingMesh, roofMesh, parapetLine } = createRoofMesh(roofPoints, buildingHeight);
    if (buildingMesh) scene.add(buildingMesh);
    if (roofMesh) scene.add(roofMesh);
    if (parapetLine) scene.add(parapetLine);

    // 6. Build Obstacles via Obstacles3D module (only if user explicitly added obstacles)
    if (obstacles && obstacles.length > 0) {
      const obstaclesGroup = createObstaclesGroup(obstacles, buildingHeight);
      scene.add(obstaclesGroup);
    }

    // 7. Build Panels via Panels3D module (Only when panels have been laid out by user)
    if (panels.length > 0) {
      const panelsGroup = createPanelsGroup(panels, buildingHeight, tiltAngle);
      scene.add(panelsGroup);

      // 8. Build Structure Rails via Structure3D module
      const structureGroup = createStructure3D(panels, buildingHeight);
      scene.add(structureGroup);
    }

    // Calculate user roof centroid to center 3D camera view perfectly
    let targetX = 0;
    let targetZ = 0;
    if (roofPoints && roofPoints.length >= 3) {
      let sumX = 0;
      let sumY = 0;
      roofPoints.forEach(p => {
        sumX += p.x;
        sumY += p.y;
      });
      targetX = sumX / roofPoints.length;
      targetZ = sumY / roofPoints.length;
    }

    // 9. Raycasting & Manual Panel Fixing in 3D
    const raycaster = new THREE.Raycaster();
    const mousePos = new THREE.Vector2();

    // Plane at rooftop height for dragging calculations
    const roofPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(buildingHeight + 0.75));

    let isDragging = false;
    let isDraggingPanel = false;
    let draggedPanelId: string | null = null;
    let dragPlaneIntersect = new THREE.Vector3();

    let mouseDownX = 0;
    let mouseDownY = 0;
    let prevMouseX = 0;
    let prevMouseY = 0;
    let rotationAngle = -0.55;
    let elevationAngle = 0.65;
    let cameraDistance = 38;

    const updateCamera = () => {
      camera.position.x = targetX + cameraDistance * Math.sin(rotationAngle) * Math.cos(elevationAngle);
      camera.position.y = Math.max(10, cameraDistance * Math.sin(elevationAngle) + buildingHeight);
      camera.position.z = targetZ + cameraDistance * Math.cos(rotationAngle) * Math.cos(elevationAngle);
      camera.lookAt(targetX, buildingHeight + 1.5, targetZ);
    };
    updateCamera();

    const getMouseNDC = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
        y: -((e.clientY - rect.top) / rect.height) * 2 + 1
      };
    };

    const onMouseDown = (e: MouseEvent) => {
      mouseDownX = e.clientX;
      mouseDownY = e.clientY;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;

      const ndc = getMouseNDC(e);
      mousePos.set(ndc.x, ndc.y);
      raycaster.setFromCamera(mousePos, camera);

      // Check if user clicked on an existing panel to drag it
      const intersects = raycaster.intersectObjects(scene.children, true);
      const clickedPanel = intersects.find(hit => hit.object.name?.startsWith('panel-mesh-') || hit.object.parent?.name?.startsWith('panel-'));

      if (clickedPanel) {
        const pId = clickedPanel.object.userData?.panelId || clickedPanel.object.parent?.userData?.panelId;
        if (pId) {
          isDraggingPanel = true;
          draggedPanelId = pId;
          container.style.cursor = 'move';
          return;
        }
      }

      // Otherwise user is orbiting camera
      isDragging = true;
    };

    const onMouseMove = (e: MouseEvent) => {
      const ndc = getMouseNDC(e);
      mousePos.set(ndc.x, ndc.y);

      // Handle dragging existing panel across the 3D roof
      if (isDraggingPanel && draggedPanelId) {
        raycaster.setFromCamera(mousePos, camera);
        if (raycaster.ray.intersectPlane(roofPlane, dragPlaneIntersect)) {
          const newX = Number(dragPlaneIntersect.x.toFixed(2));
          const newY = Number(dragPlaneIntersect.z.toFixed(2));

          // Find existing panel and update visual position in real time
          const pGroup = scene.getObjectByName(`panel-${draggedPanelId}`);
          if (pGroup) {
            pGroup.position.set(newX, buildingHeight + 0.75, newY);
          }
        }
        return;
      }

      // Handle Camera Orbiting
      if (isDragging) {
        const deltaX = e.clientX - prevMouseX;
        const deltaY = e.clientY - prevMouseY;
        prevMouseX = e.clientX;
        prevMouseY = e.clientY;

        rotationAngle += deltaX * 0.008;
        elevationAngle = Math.max(0.15, Math.min(Math.PI / 2 - 0.05, elevationAngle + deltaY * 0.008));
        updateCamera();
        return;
      }

      // Hover feedback when mouse is over panels
      raycaster.setFromCamera(mousePos, camera);
      const intersects = raycaster.intersectObjects(scene.children, true);
      const isHoveringPanel = intersects.some(hit => hit.object.name?.startsWith('panel-mesh-') || hit.object.parent?.name?.startsWith('panel-'));
      const isHoveringRoof = roofMesh && intersects.some(hit => hit.object === roofMesh);

      if (isHoveringPanel) {
        container.style.cursor = 'grab';
      } else if (isPlacingPanel && isHoveringRoof) {
        container.style.cursor = 'crosshair';
      } else {
        container.style.cursor = 'default';
      }
    };

    const onMouseUp = (e: MouseEvent) => {
      const movedDistance = Math.hypot(e.clientX - mouseDownX, e.clientY - mouseDownY);

      // If user was dragging a panel, finalize its coordinates in store
      if (isDraggingPanel && draggedPanelId) {
        const pGroup = scene.getObjectByName(`panel-${draggedPanelId}`);
        if (pGroup && onUpdatePanel) {
          const existing = panels.find(p => p.id === draggedPanelId);
          if (existing) {
            onUpdatePanel({
              ...existing,
              x: Number(pGroup.position.x.toFixed(2)),
              y: Number(pGroup.position.z.toFixed(2))
            });
          }
        }
        isDraggingPanel = false;
        draggedPanelId = null;
        container.style.cursor = 'default';
        return;
      }

      isDragging = false;

      // Handle simple click (no drag)
      if (movedDistance < 4) {
        const ndc = getMouseNDC(e);
        mousePos.set(ndc.x, ndc.y);
        raycaster.setFromCamera(mousePos, camera);

        const intersects = raycaster.intersectObjects(scene.children, true);

        // 1. If clicked on a panel, check for deletion confirmation
        const hitPanel = intersects.find(hit => hit.object.name?.startsWith('panel-mesh-') || hit.object.parent?.name?.startsWith('panel-'));
        if (hitPanel) {
          const pId = hitPanel.object.userData?.panelId || hitPanel.object.parent?.userData?.panelId;
          if (pId && onRemovePanel) {
            if (window.confirm("Remove this solar panel from the 3D model?")) {
              onRemovePanel(pId);
            }
          }
          return;
        }

        // 2. If in manual placement mode and clicked on roof, place new panel directly at 3D point
        if (isPlacingPanel && onAddPanel) {
          const hitRoof = intersects.find(hit => hit.object === roofMesh);
          if (hitRoof && hitRoof.point) {
            onAddPanel({
              id: `p-${Date.now()}`,
              x: Number(hitRoof.point.x.toFixed(2)),
              y: Number(hitRoof.point.z.toFixed(2)),
              orientation: 'portrait',
              model: selectedPanelModel.model,
              wattage: selectedPanelModel.wattage
            });
          }
        }
      }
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

    // 10. Animation Loop
    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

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
  }, [
    location,
    roofPoints,
    panels,
    obstacles,
    isPlacingPanel,
    selectedPanelModel,
    onAddPanel,
    onUpdatePanel,
    onRemovePanel,
    sunAzimuth,
    sunElevation,
    showShading,
    tiltAngle,
    buildingHeight
  ]);

  return (
    <div className="w-full h-full relative cursor-grab active:cursor-grabbing select-none">
      <div ref={mountRef} className="w-full h-full" />
    </div>
  );
};

export default Scene3D;
