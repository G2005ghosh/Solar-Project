'use client';

import React from 'react';
import * as THREE from 'three';

import { SolarPanel } from '@/lib/site-designer/types';

export const createStructure3D = (
  panels: SolarPanel[],
  baseHeight = 7.5
): THREE.Group => {
  const group = new THREE.Group();
  if (!panels || panels.length === 0) return group;

  // Group panels by row (similar Y/Z coordinates)
  const rowsMap = new Map<number, { minX: number; maxX: number; y: number }>();
  panels.forEach(p => {
    // Round Y to nearest row band
    const rowKey = Math.round(p.y);
    if (!rowsMap.has(rowKey)) {
      rowsMap.set(rowKey, { minX: p.x, maxX: p.x, y: p.y });
    } else {
      const row = rowsMap.get(rowKey)!;
      if (p.x < row.minX) row.minX = p.x;
      if (p.x > row.maxX) row.maxX = p.x;
    }
  });

  const railMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 });

  rowsMap.forEach(row => {
    const length = Math.max(3.0, (row.maxX - row.minX) + 2.5);
    const midX = (row.minX + row.maxX) / 2;
    const railGeo = new THREE.BoxGeometry(length, 0.08, 0.08);

    // Front rail
    const frontRail = new THREE.Mesh(railGeo, railMat);
    frontRail.position.set(midX, baseHeight + 0.35, row.y + 0.35);
    frontRail.castShadow = true;
    group.add(frontRail);

    // Rear rail
    const rearRail = new THREE.Mesh(railGeo, railMat);
    rearRail.position.set(midX, baseHeight + 0.55, row.y - 0.35);
    rearRail.castShadow = true;
    group.add(rearRail);
  });

  return group;
};

export const Structure3D: React.FC = () => {
  return null;
};

export default Structure3D;
