'use client';

import React from 'react';
import * as THREE from 'three';
import { Point2D } from '@/lib/site-designer/types';

export const createRoofMesh = (
  points: Point2D[],
  height = 7.5,
  satelliteTexture?: THREE.Texture | null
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
    color: 0xe2e8f0,
    roughness: 0.6,
    metalness: 0.05
  });

  const buildingMesh = new THREE.Mesh(buildingGeo, buildingMat);
  buildingMesh.position.set(cx, 0, cy);
  buildingMesh.castShadow = true;
  buildingMesh.receiveShadow = true;

  // Roof Surface with Satellite Map projection so real rooftop features, vents, tanks and texture appear
  const roofTopGeo = new THREE.ShapeGeometry(shape);
  roofTopGeo.rotateX(-Math.PI / 2);
  roofTopGeo.translate(0, height + 0.05, 0);

  // Map UVs of the roof polygon to the 160m x 160m satellite ground plane coordinates
  if (satelliteTexture) {
    const posAttr = roofTopGeo.attributes.position;
    const uvs = new Float32Array(posAttr.count * 2);
    for (let i = 0; i < posAttr.count; i++) {
      // world X and Z coordinates of the rooftop vertex
      const wx = cx + posAttr.getX(i);
      const wz = cy + posAttr.getZ(i);
      // Matching groundGeo (PlaneGeometry rotated -PI/2 around X)
      // PlaneGeometry(160, 160): local x in [-80, 80], local y in [-80, 80]
      // Rotation -PI/2 turns local y into -world Z
      // UV: u = (wx + 80) / 160, v = (80 - wz) / 160
      const u = (wx + 80) / 160;
      const v = (80 - wz) / 160;
      uvs[i * 2] = Math.max(0, Math.min(1, u));
      uvs[i * 2 + 1] = Math.max(0, Math.min(1, v));
    }
    roofTopGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  }

  const roofMat = satelliteTexture
    ? new THREE.MeshStandardMaterial({
        map: satelliteTexture,
        roughness: 0.8,
        metalness: 0.1
      })
    : new THREE.MeshStandardMaterial({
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
