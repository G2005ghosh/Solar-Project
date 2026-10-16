'use client';

import React from 'react';
import * as THREE from 'three';
import { Point2D } from '@/lib/site-designer/types';

export const createRoofMesh = (
  points: Point2D[],
  height = 7.5
): { buildingMesh: THREE.Mesh | null; roofMesh: THREE.Mesh | null; parapetLine: THREE.Line | null } => {
  if (!points || points.length < 3) {
    return { buildingMesh: null, roofMesh: null, parapetLine: null };
  }
  const pts = points;

  // Calculate centroid so the building sits nicely centered around its origin
  let sumX = 0;
  let sumY = 0;
  pts.forEach(p => {
    sumX += p.x;
    sumY += p.y;
  });
  const cx = sumX / pts.length;
  const cy = sumY / pts.length;

  // Local points relative to centroid
  const localPts = pts.map(p => ({ x: p.x - cx, y: p.y - cy }));

  const shape = new THREE.Shape();
  shape.moveTo(localPts[0].x, localPts[0].y);
  for (let i = 1; i < localPts.length; i++) {
    shape.lineTo(localPts[i].x, localPts[i].y);
  }
  shape.closePath();

  const extrudeSettings = {
    depth: height,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.2,
    bevelThickness: 0.2
  };

  const buildingGeo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  buildingGeo.rotateX(Math.PI / 2);
  buildingGeo.translate(0, height, 0);

  const buildingMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.6,
    metalness: 0.05
  });

  const buildingMesh = new THREE.Mesh(buildingGeo, buildingMat);
  buildingMesh.position.set(cx, 0, cy);
  buildingMesh.castShadow = true;
  buildingMesh.receiveShadow = true;

  // Roof Surface
  const roofTopGeo = new THREE.ShapeGeometry(shape);
  roofTopGeo.rotateX(-Math.PI / 2);
  roofTopGeo.translate(0, height + 0.05, 0);
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.85
  });
  const roofMesh = new THREE.Mesh(roofTopGeo, roofMat);
  roofMesh.position.set(cx, 0, cy);
  roofMesh.receiveShadow = true;

  // Parapet outline
  const parapetPoints: THREE.Vector3[] = [];
  localPts.forEach(p => parapetPoints.push(new THREE.Vector3(p.x, height + 0.45, p.y)));
  parapetPoints.push(new THREE.Vector3(localPts[0].x, height + 0.45, localPts[0].y));
  const parapetLineGeo = new THREE.BufferGeometry().setFromPoints(parapetPoints);
  const parapetLineMat = new THREE.LineBasicMaterial({ color: 0x3b82f6, linewidth: 2 });
  const parapetLine = new THREE.Line(parapetLineGeo, parapetLineMat);
  parapetLine.position.set(cx, 0, cy);

  return { buildingMesh, roofMesh, parapetLine };
};

export const Roof3D: React.FC = () => {
  return null;
};

export default Roof3D;
