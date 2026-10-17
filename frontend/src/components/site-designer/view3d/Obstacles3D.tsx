'use client';

import React from 'react';
import * as THREE from 'three';
import { Obstacle } from '@/lib/site-designer/types';

export const createObstaclesGroup = (
  obstacles: Obstacle[],
  baseHeight = 7.5
): THREE.Group => {
  const group = new THREE.Group();

  obstacles.forEach((obs) => {
    const center = obs.points[0] || { x: 0, y: 0 };
    const obsGroup = new THREE.Group();
    obsGroup.name = `obstacle-${obs.id}`;
    obsGroup.userData = { obstacleId: obs.id, obstacle: obs };

    if (obs.type === 'tank') {
      // 1. Water Tank Elevated Steel Staging Stand
      const standHeight = 1.0;
      const standRadius = 1.35;
      const standTopGeo = new THREE.CylinderGeometry(standRadius, standRadius, 0.12, 24);
      const standMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        metalness: 0.8,
        roughness: 0.3
      });
      const standTop = new THREE.Mesh(standTopGeo, standMat);
      standTop.position.set(0, standHeight, 0);
      standTop.castShadow = true;
      obsGroup.add(standTop);

      // Stand 4 Steel Legs
      const legRadius = 0.06;
      const legGeo = new THREE.CylinderGeometry(legRadius, legRadius, standHeight, 8);
      const legPositions = [
        [-standRadius * 0.7, standHeight / 2, -standRadius * 0.7],
        [standRadius * 0.7, standHeight / 2, -standRadius * 0.7],
        [-standRadius * 0.7, standHeight / 2, standRadius * 0.7],
        [standRadius * 0.7, standHeight / 2, standRadius * 0.7]
      ];
      legPositions.forEach(([lx, ly, lz]) => {
        const leg = new THREE.Mesh(legGeo, standMat);
        leg.position.set(lx, ly, lz);
        leg.castShadow = true;
        obsGroup.add(leg);
      });

      // 2. High Density Polyethylene (HDPE) Water Tank Body (Rotomolded Sintex style)
      const tankRadius = 1.25;
      const tankBodyHeight = obs.heightMeters - standHeight - 0.25;
      const tankGeo = new THREE.CylinderGeometry(tankRadius, tankRadius, tankBodyHeight, 32);
      const tankMat = new THREE.MeshStandardMaterial({
        color: 0x0284c7, // Vibrant Sintex Blue or industrial polymer
        roughness: 0.25,
        metalness: 0.15
      });
      const tank = new THREE.Mesh(tankGeo, tankMat);
      tank.position.set(0, standHeight + 0.06 + tankBodyHeight / 2, 0);
      tank.castShadow = true;
      tank.receiveShadow = true;
      obsGroup.add(tank);

      // Tank Strengthening Ring Ribs
      for (let r = 1; r <= 3; r++) {
        const ribGeo = new THREE.TorusGeometry(tankRadius + 0.03, 0.035, 8, 32);
        const rib = new THREE.Mesh(ribGeo, tankMat);
        rib.rotation.x = Math.PI / 2;
        rib.position.set(0, standHeight + 0.06 + (tankBodyHeight * r) / 4, 0);
        rib.castShadow = true;
        obsGroup.add(rib);
      }

      // Tank Top Dome Lid
      const lidGeo = new THREE.SphereGeometry(tankRadius, 24, 16, 0, Math.PI * 2, 0, Math.PI / 3);
      const lid = new THREE.Mesh(lidGeo, tankMat);
      lid.position.set(0, standHeight + 0.06 + tankBodyHeight - 0.35, 0);
      lid.castShadow = true;
      obsGroup.add(lid);

      // Threaded Inspection Cap
      const capGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.15, 16);
      const capMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.3 });
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.set(0, standHeight + 0.06 + tankBodyHeight + 0.25, 0);
      cap.castShadow = true;
      obsGroup.add(cap);

      // Inlet/Outlet PVC Pipe
      const pipeGeo = new THREE.CylinderGeometry(0.04, 0.04, obs.heightMeters, 8);
      const pipeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 });
      const pipe = new THREE.Mesh(pipeGeo, pipeMat);
      pipe.position.set(tankRadius + 0.08, obs.heightMeters / 2, 0);
      pipe.castShadow = true;
      obsGroup.add(pipe);

      obsGroup.position.set(center.x, baseHeight, center.y);
      group.add(obsGroup);
    } else if (obs.type === 'stairwell') {
      // Concrete Stairwell Headroom Cabin / Mumty
      const cabinWidth = 4.2;
      const cabinDepth = 3.6;
      const cabinHeight = obs.heightMeters;

      const cabinGeo = new THREE.BoxGeometry(cabinWidth, cabinHeight, cabinDepth);
      const cabinMat = new THREE.MeshStandardMaterial({
        color: 0xf1f5f9,
        roughness: 0.75,
        metalness: 0.05
      });
      const cabin = new THREE.Mesh(cabinGeo, cabinMat);
      cabin.position.set(0, cabinHeight / 2, 0);
      cabin.castShadow = true;
      cabin.receiveShadow = true;
      obsGroup.add(cabin);

      // Cabin Overhang Slab Roof
      const roofSlabGeo = new THREE.BoxGeometry(cabinWidth + 0.4, 0.2, cabinDepth + 0.4);
      const roofSlabMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 });
      const roofSlab = new THREE.Mesh(roofSlabGeo, roofSlabMat);
      roofSlab.position.set(0, cabinHeight + 0.1, 0);
      roofSlab.castShadow = true;
      obsGroup.add(roofSlab);

      // Steel Access Door
      const doorGeo = new THREE.PlaneGeometry(1.2, 2.1);
      const doorMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.3 });
      const door = new THREE.Mesh(doorGeo, doorMat);
      door.position.set(0, 1.05, cabinDepth / 2 + 0.02);
      obsGroup.add(door);

      // Door Handle
      const handleGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.18, 8);
      const handleMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.1 });
      const handle = new THREE.Mesh(handleGeo, handleMat);
      handle.position.set(0.45, 1.05, cabinDepth / 2 + 0.06);
      obsGroup.add(handle);

      obsGroup.position.set(center.x, baseHeight, center.y);
      group.add(obsGroup);
    } else {
      // HVAC Chiller / Exhaust Vent / AC Condenser Unit
      const hvacWidth = 2.4;
      const hvacDepth = 1.8;
      const hvacHeight = obs.heightMeters;

      const hvacGeo = new THREE.BoxGeometry(hvacWidth, hvacHeight, hvacDepth);
      const hvacMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.7, roughness: 0.3 });
      const hvac = new THREE.Mesh(hvacGeo, hvacMat);
      hvac.position.set(0, hvacHeight / 2, 0);
      hvac.castShadow = true;
      hvac.receiveShadow = true;
      obsGroup.add(hvac);

      // Exhaust Fan Grill Top
      const fanGeo = new THREE.CylinderGeometry(0.65, 0.65, 0.08, 24);
      const fanMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.8 });
      const fan = new THREE.Mesh(fanGeo, fanMat);
      fan.position.set(0, hvacHeight + 0.04, 0);
      obsGroup.add(fan);

      obsGroup.position.set(center.x, baseHeight, center.y);
      group.add(obsGroup);
    }
  });

  return group;
};

export const Obstacles3D: React.FC = () => {
  return null;
};

export default Obstacles3D;
