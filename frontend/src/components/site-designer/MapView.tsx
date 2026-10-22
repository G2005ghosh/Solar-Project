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
  onRemoveObstacle?: (id: string) => void;
  onUpdateObstacle?: (obs: Obstacle) => void;
  selectedObstacleType?: 'tank' | 'stairwell' | 'chimney';
  onAddPanel: (panel: SolarPanel) => void;
  onRemovePanel?: (id: string) => void;
  onUpdatePanel?: (panel: SolarPanel) => void;
  selectedPanelModel?: { model: string; wattage: number };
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
  onRemoveObstacle,
  onUpdateObstacle,
  selectedObstacleType = 'tank',
  onAddPanel,
  onRemovePanel,
  onUpdatePanel,
  selectedPanelModel = { model: '540W Mono PERC', wattage: 540 },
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
  const onRemoveObstacleRef = useRef(onRemoveObstacle);
  const onUpdateObstacleRef = useRef(onUpdateObstacle);
  const selectedObstacleTypeRef = useRef(selectedObstacleType);
  const onAddPanelRef = useRef(onAddPanel);
  const onRemovePanelRef = useRef(onRemovePanel);
  const onUpdatePanelRef = useRef(onUpdatePanel);
  const selectedPanelModelRef = useRef(selectedPanelModel);
  const roofPointsRef = useRef(roofPoints);
  const onZoomChangeRef = useRef(onZoomChange);
  const locationRef = useRef(location);

  useEffect(() => {
    activeModeRef.current = activeMode;
    onRoofPointsChangeRef.current = onRoofPointsChange;
    onAddObstacleRef.current = onAddObstacle;
    onRemoveObstacleRef.current = onRemoveObstacle;
    onUpdateObstacleRef.current = onUpdateObstacle;
    selectedObstacleTypeRef.current = selectedObstacleType;
    onAddPanelRef.current = onAddPanel;
    onRemovePanelRef.current = onRemovePanel;
    onUpdatePanelRef.current = onUpdatePanel;
    selectedPanelModelRef.current = selectedPanelModel;
    roofPointsRef.current = roofPoints;
    onZoomChangeRef.current = onZoomChange;
    locationRef.current = location;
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
        const origin = locationRef.current;
        const dx = (e.latlng.lng - origin.lng) * 40000;
        const dy = (origin.lat - e.latlng.lat) * 40000;

        if (mode === 'draw-roof') {
          onRoofPointsChangeRef.current([...roofPointsRef.current, { x: Number(dx.toFixed(2)), y: Number(dy.toFixed(2)) }]);
        } else if (mode === 'add-obstacle') {
          const obsType = selectedObstacleTypeRef.current || 'tank';
          const h = obsType === 'tank' ? 2.2 : obsType === 'stairwell' ? 2.8 : 1.5;
          onAddObstacleRef.current({
            id: `obs-${Date.now()}`,
            type: obsType === 'chimney' ? 'other' : obsType,
            points: [{ x: Number(dx.toFixed(2)), y: Number(dy.toFixed(2)) }],
            heightMeters: h
          });
        } else if (mode === 'add-panels') {
          const curModel = selectedPanelModelRef.current;
          onAddPanelRef.current({
            id: `p-${Date.now()}`,
            x: Number(dx.toFixed(2)),
            y: Number(dy.toFixed(2)),
            orientation: 'portrait',
            model: curModel?.model || '540W Mono PERC',
            wattage: curModel?.wattage || 540
          });
        }
      });

      mapInstanceRef.current = map;
    } else {
      const map = mapInstanceRef.current;
      // Pan smoothly to updated location or zoom if changed
      const center = map.getCenter();
      const distanceDelta = Math.hypot(center.lat - location.lat, center.lng - location.lng);

      if (distanceDelta > 0.00001 || map.getZoom() !== zoomLevel) {
        map.setView([location.lat, location.lng], zoomLevel, { animate: true });
        // Trigger invalidateSize to ensure tiles render immediately when resizing or switching tabs
        setTimeout(() => {
          map.invalidateSize();
        }, 100);
      }
      if (markerRef.current) {
        markerRef.current.setLatLng([location.lat, location.lng]);
      }
    }
  }, [location, zoomLevel]);

  const polygonRef = useRef<L.Polygon | null>(null);
  const vertexMarkersRef = useRef<L.Marker[]>([]);
  const panelMarkersRef = useRef<L.Layer[]>([]);
  const obstacleMarkersRef = useRef<L.Layer[]>([]);

  // Update real Leaflet polygon and vertex markers on the map
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Convert roofPoints relative offsets back to actual geographic LatLngs anchored to location
    const origin = locationRef.current;
    const latLngs: L.LatLngExpression[] = roofPoints.map(p => {
      const lat = origin.lat - (p.y / 40000);
      const lng = origin.lng + (p.x / 40000);
      return [lat, lng];
    });

    // Remove existing polygon if any
    if (polygonRef.current) {
      map.removeLayer(polygonRef.current);
      polygonRef.current = null;
    }

    // Remove existing vertex markers
    vertexMarkersRef.current.forEach(m => map.removeLayer(m));
    vertexMarkersRef.current = [];

    if (latLngs.length >= 3) {
      // Draw highlighted polygon over the exact rooftop selected
      const polygon = L.polygon(latLngs, {
        color: '#2563eb',
        weight: 3,
        fillColor: '#3b82f6',
        fillOpacity: 0.35,
        dashArray: activeMode === 'draw-roof' ? '6, 6' : undefined
      }).addTo(map);

      polygonRef.current = polygon;

      // Add individual corner vertex pin for each point
      latLngs.forEach((latLng, idx) => {
        const vertexIcon = L.divIcon({
          className: 'roof-vertex-pin',
          html: `<div style="background-color: #2563eb; color: #ffffff; font-size: 10px; font-weight: bold; width: 20px; height: 20px; border-radius: 50%; border: 2px solid #ffffff; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(0,0,0,0.5);">P${idx + 1}</div>`,
          iconSize: [20, 20],
          iconAnchor: [10, 10]
        });
        const vMarker = L.marker(latLng, { icon: vertexIcon }).addTo(map);
        vertexMarkersRef.current.push(vMarker);
      });
    } else if (latLngs.length > 0) {
      // Show points as user is clicking vertices
      latLngs.forEach((latLng, idx) => {
        const vertexIcon = L.divIcon({
          className: 'roof-vertex-pin',
          html: `<div style="background-color: #f59e0b; color: #ffffff; font-size: 10px; font-weight: bold; width: 20px; height: 20px; border-radius: 50%; border: 2px solid #ffffff; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(0,0,0,0.5);">P${idx + 1}</div>`,
          iconSize: [20, 20],
          iconAnchor: [10, 10]
        });
        const vMarker = L.marker(latLng, { icon: vertexIcon }).addTo(map);
        vertexMarkersRef.current.push(vMarker);
      });
    }
  }, [roofPoints, activeMode]);

  // Update panels on real Leaflet map (synchronized to user rooftop coordinates)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clean up old panel layers
    panelMarkersRef.current.forEach(layer => map.removeLayer(layer));
    panelMarkersRef.current = [];

    if (!panels || panels.length === 0) return;

    const origin = locationRef.current;
    panels.forEach(p => {
      const lat = origin.lat - (p.y / 40000);
      const lng = origin.lng + (p.x / 40000);

      const panelIcon = L.divIcon({
        className: 'leaflet-panel-pv',
        html: `<div title="Drag to reposition panel • Click to delete" style="width: 28px; height: 18px; background: #1d4ed8; border: 2px solid #93c5fd; border-radius: 3px; box-shadow: 0 2px 6px rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; cursor: grab; transition: transform 0.15s ease;">
                 <div style="width: 100%; height: 1px; background: rgba(147,197,253,0.7);"></div>
               </div>`,
        iconSize: [28, 18],
        iconAnchor: [14, 9]
      });

      const pMarker = L.marker([lat, lng], {
        icon: panelIcon,
        draggable: true
      }).addTo(map);

      // On drag end, update the panel's coordinates
      pMarker.on('dragend', () => {
        const newPos = pMarker.getLatLng();
        const base = locationRef.current;
        const newX = Number(((newPos.lng - base.lng) * 40000).toFixed(2));
        const newY = Number(((base.lat - newPos.lat) * 40000).toFixed(2));
        if (onUpdatePanelRef.current) {
          onUpdatePanelRef.current({
            ...p,
            x: newX,
            y: newY
          });
        }
      });

      // Bind click popup to manually delete or rotate panel
      const popupContent = document.createElement('div');
      popupContent.className = 'p-1 text-center font-sans';
      popupContent.innerHTML = `
        <div style="font-size: 11px; font-weight: bold; margin-bottom: 4px; color: #0f172a;">Solar Panel</div>
        <div style="font-size: 10px; color: #64748b; margin-bottom: 8px;">Drag to adjust position</div>
        <button id="del-btn-${p.id}" style="background: #ef4444; color: white; border: none; padding: 4px 8px; border-radius: 6px; font-size: 10px; font-weight: bold; cursor: pointer;">
          Remove Panel
        </button>
      `;

      popupContent.querySelector(`#del-btn-${p.id}`)?.addEventListener('click', () => {
        if (onRemovePanelRef.current) {
          onRemovePanelRef.current(p.id);
        }
        map.closePopup();
      });

      pMarker.bindPopup(popupContent);
      panelMarkersRef.current.push(pMarker);
    });
  }, [panels]);

  // Update obstacles on real Leaflet map (synchronized to real satellite coordinates)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clean up old obstacle layers
    obstacleMarkersRef.current.forEach(layer => map.removeLayer(layer));
    obstacleMarkersRef.current = [];

    if (!obstacles || obstacles.length === 0) return;

    const origin = locationRef.current;
    obstacles.forEach(obs => {
      const pt = obs.points[0] || { x: 0, y: 0 };
      const lat = origin.lat - (pt.y / 40000);
      const lng = origin.lng + (pt.x / 40000);

      const isTank = obs.type === 'tank';
      const label = isTank ? 'TANK' : obs.type === 'stairwell' ? 'STAIR' : 'VENT';
      const color = isTank ? '#0284c7' : obs.type === 'stairwell' ? '#6366f1' : '#f59e0b';
      const borderColor = isTank ? '#38bdf8' : obs.type === 'stairwell' ? '#a5b4fc' : '#fcd34d';

      const obsIcon = L.divIcon({
        className: 'leaflet-obstacle-marker',
        html: `<div title="Drag obstacle to position • Click to remove" style="width: 32px; height: 32px; background: ${color}; border: 2.5px solid ${borderColor}; border-radius: ${isTank ? '50%' : '6px'}; box-shadow: 0 4px 10px rgba(0,0,0,0.6); display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: grab; font-size: 8px; font-weight: 800; color: #ffffff;">
                 <span>${label}</span>
                 <span style="font-size: 7px; opacity: 0.9;">${obs.heightMeters}m</span>
               </div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      const oMarker = L.marker([lat, lng], {
        icon: obsIcon,
        draggable: true
      }).addTo(map);

      // On drag end, update obstacle coordinates
      oMarker.on('dragend', () => {
        const newPos = oMarker.getLatLng();
        const base = locationRef.current;
        const newX = Number(((newPos.lng - base.lng) * 40000).toFixed(2));
        const newY = Number(((base.lat - newPos.lat) * 40000).toFixed(2));
        if (onUpdateObstacleRef.current) {
          onUpdateObstacleRef.current({
            ...obs,
            points: [{ x: newX, y: newY }]
          });
        }
      });

      // Bind click popup to remove obstacle
      const popupContent = document.createElement('div');
      popupContent.className = 'p-1 text-center font-sans';
      popupContent.innerHTML = `
        <div style="font-size: 11px; font-weight: bold; margin-bottom: 2px; color: #0f172a; text-transform: capitalize;">${obs.type} Obstacle</div>
        <div style="font-size: 10px; color: #64748b; margin-bottom: 6px;">Height: ${obs.heightMeters}m (1.5m clearance zone)</div>
        <button id="del-obs-${obs.id}" style="background: #ef4444; color: white; border: none; padding: 4px 8px; border-radius: 6px; font-size: 10px; font-weight: bold; cursor: pointer;">
          Remove Obstacle
        </button>
      `;

      popupContent.querySelector(`#del-obs-${obs.id}`)?.addEventListener('click', () => {
        if (onRemoveObstacleRef.current) {
          onRemoveObstacleRef.current(obs.id);
        }
        map.closePopup();
      });

      oMarker.bindPopup(popupContent);
      obstacleMarkersRef.current.push(oMarker);
    });
  }, [obstacles]);

  // Clean up on component unmount
  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  return (
    <div className="w-full h-full relative overflow-hidden bg-slate-950 select-none">
      {/* Real Leaflet Satellite Map Layer */}
      <div ref={mapContainerRef} className="absolute inset-0 z-0 w-full h-full" />

      {/* Blueprint Coordinate CAD Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(59,130,246,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(59,130,246,0.12)_1px,transparent_1px)] bg-[size:28px_28px] pointer-events-none z-10" />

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
