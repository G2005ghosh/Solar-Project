'use client';

import React, { useRef } from 'react';
import { Point2D, SolarPanel, Obstacle } from '../../lib/site-designer/types';

interface MapViewProps {
  address: string;
  roofPoints: Point2D[];
  panels: SolarPanel[];
  obstacles: Obstacle[];
  onRoofPointsChange: (points: Point2D[]) => void;
  onAddObstacle: (obs: Obstacle) => void;
  onAddPanel: (panel: SolarPanel) => void;
  activeMode: 'view' | 'draw-roof' | 'add-obstacle' | 'add-panels';
  zoomLevel: number;
}

export const MapView: React.FC<MapViewProps> = ({
  address,
  roofPoints = [],
  panels = [],
  obstacles = [],
  onRoofPointsChange,
  onAddObstacle,
  onAddPanel,
  activeMode,
  zoomLevel = 19
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  // Default roof outline if user hasn't finished drawing
  const activePoints = roofPoints.length >= 3 ? roofPoints : [
    { x: 180, y: 140 },
    { x: 540, y: 140 },
    { x: 540, y: 380 },
    { x: 180, y: 380 }
  ];

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const clickX = Math.round(e.clientX - rect.left);
    const clickY = Math.round(e.clientY - rect.top);

    if (activeMode === 'draw-roof') {
      const nextPts = [...roofPoints, { x: clickX, y: clickY }];
      onRoofPointsChange(nextPts);
    } else if (activeMode === 'add-obstacle') {
      const newObs: Obstacle = {
        id: `obs-${Date.now()}`,
        type: 'tank',
        points: [{ x: (clickX - 360) / 15, y: (clickY - 260) / 15 }],
        heightMeters: 2.0
      };
      onAddObstacle(newObs);
    } else if (activeMode === 'add-panels') {
      const newP: SolarPanel = {
        id: `p-${Date.now()}`,
        x: (clickX - 360) / 15,
        y: (clickY - 260) / 15,
        orientation: 'portrait',
        model: '540W Mono PERC',
        wattage: 540
      };
      onAddPanel(newP);
    }
  };

  const roofPolygonPoints = activePoints.map(p => `${p.x},${p.y}`).join(' ');

  return (
    <div className="w-full h-full relative overflow-hidden bg-slate-900 select-none">
      {/* High-Resolution Satellite Imagery Canvas Layer */}
      <div 
        className="absolute inset-0 bg-cover bg-center transition-transform duration-500"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 50%, rgba(15, 23, 42, 0.4) 0%, rgba(15, 23, 42, 0.8) 100%), url('https://images.unsplash.com/photo-1508873696983-2df5293cb325?q=80&w=1600&auto=format&fit=crop')`,
          filter: 'contrast(1.15) saturate(1.1) brightness(0.95)',
          transform: `scale(${1 + (zoomLevel - 18) * 0.15})`
        }}
      />

      {/* Blueprint Coordinate Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(59,130,246,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(59,130,246,0.12)_1px,transparent_1px)] bg-[size:28px_28px] pointer-events-none" />

      {/* SVG Vector Drawing Layer */}
      <svg
        ref={svgRef}
        onClick={handleSvgClick}
        className="absolute inset-0 w-full h-full cursor-crosshair z-10"
        viewBox="0 0 720 520"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="roofGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.45" />
          </linearGradient>
          <pattern id="solarGrid" width="24" height="14" patternUnits="userSpaceOnUse">
            <rect width="22" height="12" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="0.8" rx="1.5" />
            <line x1="11" y1="0" x2="11" y2="12" stroke="#93c5fd" strokeWidth="0.5" />
            <line x1="0" y1="6" x2="22" y2="6" stroke="#93c5fd" strokeWidth="0.5" />
          </pattern>
        </defs>

        {/* Roof Outline Polygon */}
        <polygon
          points={roofPolygonPoints}
          fill="url(#roofGrad)"
          stroke="#60a5fa"
          strokeWidth="2.5"
          strokeDasharray={activeMode === 'draw-roof' ? '6 4' : 'none'}
          className="transition-all hover:stroke-blue-300"
        />

        {/* Roof Vertex Markers */}
        {activePoints.map((pt, idx) => (
          <g key={idx}>
            <circle
              cx={pt.x}
              cy={pt.y}
              r="6"
              fill="#ffffff"
              stroke="#2563eb"
              strokeWidth="2.5"
              className="cursor-pointer hover:scale-125 transition-transform"
            />
            <text
              x={pt.x + 8}
              y={pt.y - 8}
              fill="#ffffff"
              fontSize="10"
              fontWeight="bold"
              className="drop-shadow-md select-none"
            >
              P{idx + 1}
            </text>
          </g>
        ))}

        {/* Dimension Lines along Top Edge */}
        {activePoints.length >= 2 && (
          <g className="text-xs font-mono font-bold select-none">
            <line
              x1={activePoints[0].x}
              y1={activePoints[0].y - 12}
              x2={activePoints[1].x}
              y2={activePoints[1].y - 12}
              stroke="#93c5fd"
              strokeWidth="1.5"
              strokeDasharray="2 2"
            />
            <rect
              x={(activePoints[0].x + activePoints[1].x) / 2 - 25}
              y={activePoints[0].y - 24}
              width="50"
              height="16"
              rx="4"
              fill="#1e293b"
              stroke="#3b82f6"
              strokeWidth="1"
            />
            <text
              x={(activePoints[0].x + activePoints[1].x) / 2}
              y={activePoints[0].y - 12}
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
                fillOpacity="0.8"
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
                className="select-none"
              >
                TANK
              </text>
              {/* Shading cast shadow area */}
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

        {/* Solar Panels Grid Layout */}
        {panels.length > 0 ? (
          panels.map(p => {
            const px = 360 + p.x * 15 - 16;
            const py = 260 + p.y * 15 - 12;
            return (
              <g key={p.id} className="cursor-pointer">
                <rect
                  x={px}
                  y={py}
                  width="32"
                  height="22"
                  rx="2"
                  fill="#1d4ed8"
                  stroke="#93c5fd"
                  strokeWidth="1.2"
                  className="hover:stroke-yellow-400 transition-colors"
                />
                <line x1={px + 16} y1={py} x2={px + 16} y2={py + 22} stroke="#60a5fa" strokeWidth="0.8" />
                <line x1={px} y1={py + 11} x2={px + 32} y2={py + 11} stroke="#60a5fa" strokeWidth="0.8" />
              </g>
            );
          })
        ) : (
          /* Default preview array if none placed */
          <g>
            {Array.from({ length: 18 }).map((_, i) => {
              const col = i % 6;
              const row = Math.floor(i / 6);
              const px = 240 + col * 42;
              const py = 190 + row * 46;
              return (
                <g key={`prev-${i}`}>
                  <rect
                    x={px}
                    y={py}
                    width="36"
                    height="32"
                    rx="3"
                    fill="#1e3a8a"
                    stroke="#60a5fa"
                    strokeWidth="1.2"
                  />
                  <line x1={px + 18} y1={py} x2={px + 18} y2={py + 32} stroke="#93c5fd" strokeWidth="0.8" />
                  <line x1={px} y1={py + 16} x2={px + 36} y2={py + 16} stroke="#93c5fd" strokeWidth="0.8" />
                </g>
              );
            })}
          </g>
        )}
      </svg>

      {/* Address Tag Pill */}
      <div className="absolute bottom-4 left-4 z-20 bg-slate-900/90 backdrop-blur-md px-4 py-2.5 rounded-xl border border-slate-700/80 shadow-xl flex items-center gap-3">
        <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
        <div>
          <p className="text-white font-semibold text-xs truncate max-w-xs">{address || "Rooftop Site Location"}</p>
          <p className="text-[10px] text-slate-400 font-mono">Lat: 28.6139° N • Lon: 77.2090° E • DISCOM Zone: North</p>
        </div>
      </div>
    </div>
  );
};

export default MapView;
