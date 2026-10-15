'use client';

import React, { useEffect, useRef } from 'react';
import { Point2D, SolarPanel, Obstacle } from '@/lib/site-designer/types';
import { LocationPreset } from './locationPresets';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

interface MapViewProps {
  location: LocationPreset;
  roofPoints: Point2D[];
  panels: SolarPanel[];
  obstacles: Obstacle[];
  onRoofPointsChange: (points: Point2D[]) => void;
  onAddObstacle: (obs: Obstacle) => void;
  onAddPanel: (panel: SolarPanel) => void;
  activeMode: 'view' | 'draw-roof' | 'add-obstacle' | 'add-panels';
  zoomLevel: number;
  onZoomChange?: (zoom: number) => void;
}

export const MapView: React.FC<MapViewProps> = ({
  location,
  roofPoints = [],
  panels = [],
  obstacles = [],
  onRoofPointsChange,
  onAddObstacle,
  onAddPanel,
  activeMode,
  zoomLevel = 18,
  onZoomChange
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  const activeModeRef = useRef(activeMode);
  const onRoofPointsChangeRef = useRef(onRoofPointsChange);
  const onAddObstacleRef = useRef(onAddObstacle);
  const onAddPanelRef = useRef(onAddPanel);
  const roofPointsRef = useRef(roofPoints);
  const onZoomChangeRef = useRef(onZoomChange);

  useEffect(() => {
    activeModeRef.current = activeMode;
    onRoofPointsChangeRef.current = onRoofPointsChange;
    onAddObstacleRef.current = onAddObstacle;
    onAddPanelRef.current = onAddPanel;
    roofPointsRef.current = roofPoints;
    onZoomChangeRef.current = onZoomChange;
  });

  // Initialize or update real Leaflet interactive map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      // 1. Initialize map with full mouse wheel zoom and scroll control
      const map = L.map(mapContainerRef.current, {
        center: [location.lat, location.lng],
        zoom: zoomLevel,
        minZoom: 4,
        maxZoom: 20,
        zoomControl: false,
        attributionControl: false,
        scrollWheelZoom: true,
        doubleClickZoom: true,
        dragging: true
      });

      // 2. High-Resolution Esri World Imagery Satellite Tile Layer (Real satellite view of anywhere on earth)
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 20,
        maxNativeZoom: 19,
        attribution: 'Esri Satellite'
      }).addTo(map);

      // Add custom center property pin
      const customIcon = L.divIcon({
        className: 'custom-roof-pin',
        html: `<div style="background-color: #2563eb; width: 14px; height: 14px; border-radius: 50%; border: 3px solid #ffffff; box-shadow: 0 0 12px rgba(37,99,235,0.8); animation: pulse 2s infinite;"></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7]
      });

      markerRef.current = L.marker([location.lat, location.lng], { icon: customIcon }).addTo(map);

      // Keep parent zoom state in sync when user zooms via mouse wheel or gesture
      map.on('zoomend', () => {
        const curZoom = map.getZoom();
        if (onZoomChangeRef.current) {
          onZoomChangeRef.current(curZoom);
        }
      });

      // Click to place boundary vertices directly on the real map
      map.on('click', (e: L.LeafletMouseEvent) => {
        const mode = activeModeRef.current;
        const center = map.getCenter();
        const dx = (e.latlng.lng - center.lng) * 40000;
        const dy = (center.lat - e.latlng.lat) * 40000;

        if (mode === 'draw-roof') {
          onRoofPointsChangeRef.current([...roofPointsRef.current, { x: Math.round(dx), y: Math.round(dy) }]);
        } else if (mode === 'add-obstacle') {
          onAddObstacleRef.current({
            id: `obs-${Date.now()}`,
            type: 'tank',
            points: [{ x: Math.round(dx) / 15, y: Math.round(dy) / 15 }],
            heightMeters: 2.2
          });
        } else if (mode === 'add-panels') {
          onAddPanelRef.current({
            id: `p-${Date.now()}`,
            x: Math.round(dx) / 15,
            y: Math.round(dy) / 15,
            orientation: 'portrait',
            model: '540W Mono PERC',
            wattage: 540
          });
        }
      });

      mapInstanceRef.current = map;
    } else {
      const map = mapInstanceRef.current;
      // Pan smoothly to updated location or zoom if changed
      if (map.getZoom() !== zoomLevel) {
        map.setZoom(zoomLevel, { animate: true });
      }
      const center = map.getCenter();
      if (Math.abs(center.lat - location.lat) > 0.0001 || Math.abs(center.lng - location.lng) > 0.0001) {
        map.setView([location.lat, location.lng], zoomLevel, { animate: true });
      }
      if (markerRef.current) {
        markerRef.current.setLatLng([location.lat, location.lng]);
      }
    }
  }, [location, zoomLevel]);

  // Clean up on component unmount
  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // CAD 2D Overlay points - only render when drawn or configured
  const hasRoofPoints = roofPoints && roofPoints.length >= 3;
  const roofPolygonPoints = hasRoofPoints ? roofPoints.map(p => `${p.x},${p.y}`).join(' ') : '';

  return (
    <div className="w-full h-full relative overflow-hidden bg-slate-950 select-none">
      {/* Real Leaflet Satellite Map Layer */}
      <div ref={mapContainerRef} className="absolute inset-0 z-0 w-full h-full" />

      {/* Blueprint Coordinate CAD Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(59,130,246,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(59,130,246,0.12)_1px,transparent_1px)] bg-[size:28px_28px] pointer-events-none z-10" />

      {/* SVG Vector Drawing Layer */}
      <svg
        className="absolute inset-0 w-full h-full cursor-crosshair z-10 pointer-events-none"
        viewBox="0 0 720 520"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="roofGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.48" />
          </linearGradient>
        </defs>

        {/* Roof Outline Polygon (only when user has drawn or configured roof points) */}
        {hasRoofPoints && (
          <>
            <polygon
              points={roofPolygonPoints}
              fill="url(#roofGrad)"
              stroke="#60a5fa"
              strokeWidth="2.5"
              strokeDasharray={activeMode === 'draw-roof' ? '6 4' : 'none'}
              className="transition-all hover:stroke-blue-300"
            />

            {/* Roof Vertex Markers */}
            {roofPoints.map((pt, idx) => (
              <g key={idx}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="6"
                  fill="#ffffff"
                  stroke="#2563eb"
                  strokeWidth="2.5"
                  className="drop-shadow-md"
                />
                <text
                  x={pt.x + 8}
                  y={pt.y - 8}
                  fill="#ffffff"
                  fontSize="10"
                  fontWeight="bold"
                  className="drop-shadow-md"
                >
                  P{idx + 1}
                </text>
              </g>
            ))}
          </>
        )}

        {/* Dimension Lines (only when user has drawn or configured roof points) */}
        {hasRoofPoints && (
          <g className="text-xs font-mono font-bold">
            <line
              x1={roofPoints[0].x}
              y1={roofPoints[0].y - 12}
              x2={roofPoints[1].x}
              y2={roofPoints[1].y - 12}
              stroke="#93c5fd"
              strokeWidth="1.5"
              strokeDasharray="2 2"
            />
            <rect
              x={(roofPoints[0].x + roofPoints[1].x) / 2 - 25}
              y={(roofPoints[0].y + roofPoints[1].y) / 2 - 24}
              width="50"
              height="16"
              rx="4"
              fill="#1e293b"
              stroke="#3b82f6"
              strokeWidth="1"
            />
            <text
              x={(roofPoints[0].x + roofPoints[1].x) / 2}
              y={(roofPoints[0].y + roofPoints[1].y) / 2 - 12}
              fill="#93c5fd"
              fontSize="9"
              textAnchor="middle"
              alignmentBaseline="middle"
            >
              14.2 m
            </text>
          </g>
        )}

        {/* Obstacles (Tanks & Vents) */}
        {obstacles.map(obs => {
          const pt = obs.points[0] || { x: 0, y: 0 };
          const cx = 360 + pt.x * 15;
          const cy = 260 + pt.y * 15;
          return (
            <g key={obs.id}>
              <circle
                cx={cx}
                cy={cy}
                r="18"
                fill="#0284c7"
                fillOpacity="0.85"
                stroke="#38bdf8"
                strokeWidth="2"
              />
              <text
                x={cx}
                y={cy + 3}
                fill="#ffffff"
                fontSize="9"
                fontWeight="bold"
                textAnchor="middle"
              >
                TANK
              </text>
              <ellipse
                cx={cx + 12}
                cy={cy + 14}
                rx="20"
                ry="10"
                fill="#000000"
                fillOpacity="0.35"
              />
            </g>
          );
        })}

        {/* Solar Panels Grid Layout (Only rendered when panels have been placed) */}
        {panels.length > 0 && (
          panels.map(p => {
            const px = 360 + p.x * 15 - 16;
            const py = 260 + p.y * 15 - 12;
            return (
              <g key={p.id}>
                <rect
                  x={px}
                  y={py}
                  width="32"
                  height="22"
                  rx="2"
                  fill="#1d4ed8"
                  stroke="#93c5fd"
                  strokeWidth="1.2"
                />
                <line x1={px + 16} y1={py} x2={px + 16} y2={py + 22} stroke="#60a5fa" strokeWidth="0.8" />
                <line x1={px} y1={py + 11} x2={px + 32} y2={py + 11} stroke="#60a5fa" strokeWidth="0.8" />
              </g>
            );
          })
        )}
      </svg>

      {/* Dynamic Real Location Pin Badge */}
      <div className="absolute bottom-4 left-4 z-20 bg-slate-900/90 backdrop-blur-md px-4 py-3 rounded-2xl border border-slate-700/80 shadow-2xl flex items-center gap-3">
        <div className="w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
        <div>
          <div className="flex items-center gap-2">
            <p className="text-white font-bold text-xs">{location.title}</p>
            <span className="text-[10px] bg-blue-500/20 text-blue-300 px-2 py-0.2 rounded-full border border-blue-500/30 font-semibold">
              {location.discom}
            </span>
          </div>
          <p className="text-[10px] text-slate-400 font-mono mt-0.5">
            Real Coordinates: {location.lat.toFixed(4)}° N, {location.lng.toFixed(4)}° E • Irradiance: {location.irradiance} • Tariff: ₹{location.tariffRate}/kWh
          </p>
        </div>
      </div>
    </div>
  );
};

export default MapView;
