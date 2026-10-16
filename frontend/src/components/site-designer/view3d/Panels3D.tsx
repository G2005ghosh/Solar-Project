'use client';

import React from 'react';
import * as THREE from 'three';
import { SolarPanel } from '@/lib/site-designer/types';

export const createPanelsGroup = (
  panels: SolarPanel[],
  baseHeight = 7.5,
  tiltDeg = 18
): THREE.Group => {
  const group = new THREE.Group();
  const panelWidth = 2.1;
  const panelHeight = 1.1;
  const panelThickness = 0.08;
  const tiltAngle = (tiltDeg * Math.PI) / 180;

  panels.forEach((p) => {
    const panelGroup = new THREE.Group();
    panelGroup.name = `panel-${p.id}`;
    panelGroup.userData = { panelId: p.id, panel: p };

    // Monocrystalline blue PV cell surface
    const cellGeo = new THREE.BoxGeometry(panelWidth - 0.06, panelThickness, panelHeight - 0.06);
    const cellMat = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      metalness: 0.85,
      roughness: 0.18
    });
    const cellMesh = new THREE.Mesh(cellGeo, cellMat);
    cellMesh.castShadow = true;
    cellMesh.receiveShadow = true;
    cellMesh.name = `panel-mesh-${p.id}`;
    cellMesh.userData = { panelId: p.id, panel: p };
    panelGroup.add(cellMesh);

    // Silver Aluminum Frame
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

    // Mounting Legs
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

    // Orientation & tilt
    panelGroup.rotation.x = -tiltAngle;
    panelGroup.position.set(p.x, baseHeight + 0.75, p.y);

    group.add(panelGroup);
  });

  return group;
};

export const Panels3D: React.FC = () => {
  return null;
};

export default Panels3D;
