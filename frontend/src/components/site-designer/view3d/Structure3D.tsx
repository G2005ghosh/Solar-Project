'use client';

import React from 'react';
import * as THREE from 'three';

export const createStructure3D = (
  panelCount: number,
  baseHeight = 7.5
): THREE.Group => {
  const group = new THREE.Group();
  // Strut rails beneath rows
  const railGeo = new THREE.BoxGeometry(16, 0.08, 0.08);
  const railMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 });

  [-3.8, 1.7, 7.2].forEach((zPos) => {
    const rail = new THREE.Mesh(railGeo, railMat);
    rail.position.set(0, baseHeight + 0.35, zPos);
    rail.castShadow = true;
    group.add(rail);
  });

  return group;
};

export const Structure3D: React.FC = () => {
  return null;
};

export default Structure3D;
