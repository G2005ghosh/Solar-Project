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
    if (obs.type === 'tank') {
      const tankGeo = new THREE.CylinderGeometry(1.4, 1.4, obs.heightMeters, 24);
      const tankMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 });
      const tank = new THREE.Mesh(tankGeo, tankMat);
      tank.position.set(center.x, baseHeight + obs.heightMeters / 2, center.y);
      tank.castShadow = true;
      tank.receiveShadow = true;
      group.add(tank);

      const standGeo = new THREE.CylinderGeometry(1.5, 1.5, 0.4, 24);
      const standMat = new THREE.MeshStandardMaterial({ color: 0x475569 });
      const stand = new THREE.Mesh(standGeo, standMat);
      stand.position.set(center.x, baseHeight + 0.2, center.y);
      stand.castShadow = true;
      group.add(stand);
    } else {
      const cabinGeo = new THREE.BoxGeometry(4.2, obs.heightMeters, 3.6);
      const cabinMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 });
      const cabin = new THREE.Mesh(cabinGeo, cabinMat);
      cabin.position.set(center.x, baseHeight + obs.heightMeters / 2, center.y);
      cabin.castShadow = true;
      cabin.receiveShadow = true;
      group.add(cabin);

      const doorGeo = new THREE.PlaneGeometry(1.2, 2.0);
      const doorMat = new THREE.MeshBasicMaterial({ color: 0x334155 });
      const door = new THREE.Mesh(doorGeo, doorMat);
      door.position.set(center.x, baseHeight + 1.0, center.y + 1.81);
      group.add(door);
    }
  });

  return group;
};

export const Obstacles3D: React.FC = () => {
  return null;
};

export default Obstacles3D;
