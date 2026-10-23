'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useDesignerStore } from '../../store/designerStore';
import ResultsSummary from './ResultsSummary';
import Scene3D from './view3d/Scene3D';
import CaptureButton from './view3d/CaptureButton';
import SunControls from './view3d/SunControls';
import ShadeLegend from './view3d/ShadeLegend';
import KwpCounter from './KwpCounter';
import ObstacleTools from './ObstacleTools';
import PanelCatalogPicker, { PANEL_CATALOG, SolarPanelModel } from './PanelCatalogPicker';
import StructurePicker, { STRUCTURE_OPTIONS, MountingStructure } from './StructurePicker';
import RoofInput from './RoofInput';
import RoofEditor from './RoofEditor';
import PanelEditor from './PanelEditor';
import LayoutPreview from './LayoutPreview';
import { LocationPreset, searchGeocodeLocation, reverseGeocodeLocation, LOCATION_PRESETS } from './locationPresets';
import { Obstacle, SolarPanel } from '../../lib/site-designer/types';
import dynamic from 'next/dynamic';
import { 
  Search, 
  RotateCw, 
  Check, 
  MapPin,
  ArrowRight,
  ArrowLeft,
  ChevronLeft,
  Crosshair,
  Map as MapIcon,
  Box,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { Button } from '@/components/ui/button';

// Dynamic import of MapView to prevent Leaflet SSR issues
const MapView = dynamic(
  () => import('./MapView').then((mod) => mod.MapView),
  { 
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-slate-950 text-slate-400">
        <div className="flex items-center gap-2 text-sm">
          <RotateCw className="w-4 h-4 animate-spin text-blue-500" />
          <span>Loading Map View...</span>
        </div>
      </div>
    )
  }
);

export const DesignerWizard = () => {
  const router = useRouter();
  const params = useParams();
  const editDesignId = params?.id as string | undefined;

  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLocatingUser, setIsLocatingUser] = useState(false);
  const [activeDrawMode, setActiveDrawMode] = useState<'view' | 'draw-roof' | 'add-obstacle' | 'add-panels'>('view');

  // Location-based state
  const [selectedLocation, setSelectedLocation] = useState<LocationPreset>(LOCATION_PRESETS[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<LocationPreset[]>(LOCATION_PRESETS);
  const [isSearching, setIsSearching] = useState(false);

  // 3D Sun Simulation state tied to location noon elevation
  const [sunAzimuth, setSunAzimuth] = useState(180);
  const [sunElevation, setSunElevation] = useState(LOCATION_PRESETS[0].sunElevationNoon);
  const [isSunRevolving, setIsSunRevolving] = useState(false);
  const [sunRevolveSpeed, setSunRevolveSpeed] = useState(1);

  // Hardware pickers
  const [selectedPanelModel, setSelectedPanelModel] = useState<SolarPanelModel>(PANEL_CATALOG[0]);
  const [selectedStructure, setSelectedStructure] = useState<MountingStructure>(STRUCTURE_OPTIONS[0]);

  // Roof slope & tilt
  const [roofPitch, setRoofPitch] = useState(0);
  const [roofAzimuth, setRoofAzimuth] = useState(180);

  // View toggle: 2D satellite map by default as requested by user
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('2d');
  const [zoomLevel, setZoomLevel] = useState(18);

  // Handle User Current Location (GPS / Browser Geolocation)
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser. Please search your address manually.");
      return;
    }

    setIsLocatingUser(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        console.log(`[SiteDesigner] Detected GPS: lat=${latitude}, lng=${longitude}, accuracy=±${accuracy}m`);

        const currentLoc = await reverseGeocodeLocation(latitude, longitude);
        setSelectedLocation(currentLoc);
        setSearchQuery(currentLoc.title);
        setSunElevation(currentLoc.sunElevationNoon);
        
        // Auto-switch to high resolution 2D Map view and zoom directly to rooftop level (zoom 19)
        setViewMode('2d');
        setZoomLevel(19);

        // Prepend current detected location to top of search results for easy 1-click re-selection
        setSearchResults(prev => [currentLoc, ...prev.filter(p => p.id !== currentLoc.id)]);

        setIsLocatingUser(false);
      },
      (err) => {
        console.warn("Geolocation lookup denied or failed:", err);
        setIsLocatingUser(false);
        if (err.code === err.PERMISSION_DENIED) {
          alert("Location permission was blocked in your browser. Please enable location permissions in your browser URL bar or search your address manually.");
        } else {
          alert("Unable to acquire high accuracy GPS. Please search your address manually.");
        }
      },
      { timeout: 15000, enableHighAccuracy: true, maximumAge: 0 }
    );
  };

  // Dynamic geocoding search effect
  React.useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      if (!searchQuery.trim()) {
        setSearchResults(LOCATION_PRESETS);
        return;
      }
      setIsSearching(true);
      const results = await searchGeocodeLocation(searchQuery);
      if (active) {
        setSearchResults(results);
        setIsSearching(false);
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchQuery]);

  const {
    isEngineerMode,
    calculateResults,
    design,
    loadDesign,
    addPanel,
    removePanel,
    updatePanels,
    addObstacle,
    updateRoofPoints
  } = useDesignerStore();

  // Load design if editing an existing draft
  useEffect(() => {
    if (!editDesignId) return;

    const loadDraft = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/portal/designs/${editDesignId}`);
        if (res.ok) {
          const data = await res.json();
          if (data && data.design_data) {
            const parsed = typeof data.design_data === 'string' ? JSON.parse(data.design_data) : data.design_data;
            loadDesign(parsed);
          }
          if (data && data.location_title) {
            setSearchQuery(data.location_title);
          }
        } else {
          // Check sessionStorage
          const localRaw = sessionStorage.getItem('apnasolar_saved_designs');
          if (localRaw) {
            const list = JSON.parse(localRaw);
            const found = list.find((d: any) => d.id === editDesignId);
            if (found && found.design_data) {
              loadDesign(found.design_data);
            }
          }
        }
      } catch (err) {
        console.warn('Error loading draft to edit:', err);
      }
    };

    loadDraft();
  }, [editDesignId, loadDesign]);

  const handleSelectLocation = (loc: LocationPreset) => {
    setSelectedLocation(loc);
    setSearchQuery(loc.address);
    setSunElevation(loc.sunElevationNoon);
  };

  const handleNext = () => {
    if (step === 3) {
      calculateResults();
    }
    setStep(s => Math.min(s + 1, 4));
  };

  const handleAutoPopulatePanels = () => {
    if (!design.points || design.points.length < 3) {
      alert("Please outline your rooftop boundary first on the map before adding solar panels.");
      return;
    }
    const pts = design.points;

    // Compute bounding box of user selected roof
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    pts.forEach(p => {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    });

    // Inset margins (setback)
    const margin = 1.2;
    const startX = minX + margin;
    const endX = maxX - margin;
    const startY = minY + margin;
    const endY = maxY - margin;

    const panelSpacingX = 2.4; // 2.1m width + 0.3m spacing
    const panelSpacingY = 2.0; // 1.1m height + 0.9m walk row spacing

    // Helper: Point in polygon check
    const isPointInPoly = (px: number, py: number) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i].x, yi = pts[i].y;
        const xj = pts[j].x, yj = pts[j].y;
        const intersect = ((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi);
        if (intersect) inside = !inside;
      }
      return inside;
    };

    let pIndex = 0;
    for (let y = startY; y <= endY; y += panelSpacingY) {
      for (let x = startX; x <= endX; x += panelSpacingX) {
        if (isPointInPoly(x, y)) {
          addPanel({
            id: `p-${pIndex++}-${Date.now()}`,
            x: Number(x.toFixed(2)),
            y: Number(y.toFixed(2)),
            orientation: 'portrait',
            model: selectedPanelModel.model,
            wattage: selectedPanelModel.wattage
          });
        }
      }
    }
    calculateResults();
  };

  const handleAddSinglePanel = () => {
    if (!design.points || design.points.length < 3) {
      alert("Please outline your rooftop boundary first on the map before adding solar panels.");
      return;
    }
    const pts = design.points;
    let sumX = 0, sumY = 0;
    pts.forEach(p => { sumX += p.x; sumY += p.y; });
    const cx = sumX / pts.length;
    const cy = sumY / pts.length;

    addPanel({
      id: `p-single-${Date.now()}`,
      x: Number((cx + (Math.random() - 0.5) * 4).toFixed(2)),
      y: Number((cy + (Math.random() - 0.5) * 4).toFixed(2)),
      orientation: 'portrait',
      model: selectedPanelModel.model,
      wattage: selectedPanelModel.wattage
    });
    calculateResults();
  };

  const [selectedObstacleType, setSelectedObstacleType] = useState<'tank' | 'stairwell' | 'chimney'>('tank');

  const handleAddObstacleType = (type: 'tank' | 'stairwell' | 'chimney') => {
    setSelectedObstacleType(type);
    setActiveDrawMode('add-obstacle');

    // Place obstacle near the roof centroid if available
    let cx = 0;
    let cy = 0;
    if (design.points && design.points.length >= 3) {
      let sumX = 0;
      let sumY = 0;
      design.points.forEach(p => { sumX += p.x; sumY += p.y; });
      cx = sumX / design.points.length;
      cy = sumY / design.points.length;
    }

    addObstacle({
      id: `obs-${Date.now()}`,
      type: type === 'chimney' ? 'other' : type,
      points: [{ x: Number((cx + (Math.random() - 0.5) * 4).toFixed(2)), y: Number((cy + (Math.random() - 0.5) * 4).toFixed(2)) }],
      heightMeters: type === 'tank' ? 2.2 : type === 'stairwell' ? 2.8 : 1.5
    });
  };

  const handleUpdateObstacle = (updated: Obstacle) => {
    useDesignerStore.setState(s => ({
      design: {
        ...s.design,
        obstacles: s.design.obstacles.map(o => o.id === updated.id ? updated : o)
      }
    }));
  };

  const handleRemoveObstacle = (id: string) => {
    useDesignerStore.setState(s => ({
      design: { ...s.design, obstacles: s.design.obstacles.filter(o => o.id !== id) }
    }));
  };

  const handleRemovePanel = (id: string) => {
    removePanel(id);
    calculateResults();
  };

  const handleUpdatePanel = (updated: SolarPanel) => {
    const newPanels = design.panels.map(p => p.id === updated.id ? updated : p);
    updatePanels(newPanels);
    calculateResults();
  };

  const handleClearPanels = () => {
    useDesignerStore.setState(s => ({
      design: { ...s.design, panels: [] },
      calculations: { ...s.calculations, totalPanels: 0, systemCapacityKw: 0 }
    }));
  };

  const handleSubmitDesign = async () => {
    setIsSubmitting(true);
    try {
      const panelCount = design.panels.length || 15;
      const capacity = (panelCount * selectedPanelModel.wattage) / 1000;
      const totalAmount = Math.round(capacity * 1000 * 54);
      const subsidy = capacity >= 3 ? 78000 : capacity * 26000;
      const netPayable = Math.max(0, totalAmount - subsidy);

      const quoteId = `QTN-2026-${Math.floor(100 + Math.random() * 900)}`;

      // Save/persist the 3D site design to PostgreSQL and local state
      const savedDesignId = editDesignId || `DRAFT-${Date.now().toString().slice(-4)}`;
      const savedDesignName = `${selectedLocation.title || 'Rooftop Array'} (${capacity.toFixed(1)} kWp)`;

      try {
        await fetch("http://localhost:5000/api/portal/designs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: savedDesignId,
            name: savedDesignName,
            location_title: selectedLocation.title,
            address: selectedLocation.address,
            panels_count: panelCount,
            capacity_kw: capacity,
            design_data: design
          })
        });
      } catch (err) {
        console.warn("Error saving design draft to API:", err);
      }

      // Also persist to local draft cache
      try {
        const localRaw = sessionStorage.getItem("apnasolar_saved_designs");
        const localDesigns = localRaw ? JSON.parse(localRaw) : [];
        const filtered = localDesigns.filter((d: any) => d.id !== savedDesignId);
        const newEntry = {
          id: savedDesignId,
          name: savedDesignName,
          location_title: selectedLocation.title,
          address: selectedLocation.address,
          panels_count: panelCount,
          capacity_kw: capacity,
          design_data: design,
          updated_at: new Date().toISOString()
        };
        sessionStorage.setItem("apnasolar_saved_designs", JSON.stringify([newEntry, ...filtered]));
      } catch (e) {
        console.warn("Error saving to local storage:", e);
      }

      const newQuotePayload = {
        id: quoteId,
        project: `${selectedLocation.title} • ${capacity.toFixed(1)} kWp Solar Rooftop`,
        date: "Oct 15, 2026",
        validUntil: "Nov 15, 2026",
        totalAmount: `₹${totalAmount.toLocaleString("en-IN")}`,
        subsidyDeduction: `- ₹${subsidy.toLocaleString("en-IN")}`,
        netPayable: `₹${netPayable.toLocaleString("en-IN")}`,
        bomSummary: `${panelCount}x ${selectedPanelModel.brand} ${selectedPanelModel.wattage}W • ${selectedStructure.name} • ${capacity.toFixed(1)} kW Hybrid Inverter`,
        warranty: `${selectedPanelModel.warranty} • ${selectedLocation.discom} Net-Metering Verified`,
        status: "SENT",
        advancePaid: false
      };

      const raw = sessionStorage.getItem("apnasolar_quotations");
      const list = raw ? JSON.parse(raw) : [];
      sessionStorage.setItem("apnasolar_quotations", JSON.stringify([newQuotePayload, ...list]));

      await fetch("http://localhost:5000/api/portal/quotations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: quoteId,
          title: newQuotePayload.project,
          system_size: `${capacity.toFixed(1)} kWp`,
          panel_type: `${selectedPanelModel.brand} ${selectedPanelModel.wattage}W`,
          inverter_type: `${capacity.toFixed(1)} kW Hybrid Inverter`,
          panel_count: panelCount,
          gross_price: totalAmount,
          subsidy,
          net_payable: netPayable,
          advance_due: Math.round(netPayable * 0.20),
          status: "SENT",
          bom_summary: newQuotePayload.bomSummary,
          warranty: newQuotePayload.warranty
        })
      });

      window.dispatchEvent(new Event("storage"));
      alert("Design & Location Quotation created successfully! Redirecting to Quotations & Pricing...");
      router.push("/portal/quotations");
    } catch (error: unknown) {
      console.warn("Submit design error:", error);
      alert("Design saved to your local draft session!");
      router.push("/portal/quotations");
    } finally {
      setIsSubmitting(false);
    }
  };

  const panelCount = design.panels.length || 15;

  return (
    <div className="flex h-screen bg-slate-900 font-sans overflow-hidden text-slate-100">
      {/* Sidebar Controls */}
      <div className="w-[430px] bg-white text-slate-800 border-r border-slate-200 flex flex-col shadow-xl z-20 shrink-0">
        <div className="p-5 border-b border-slate-100 bg-slate-50/50">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-600 transition-colors mb-3 group"
          >
            <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            <span>Back to Portal</span>
          </button>

          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                {isEngineerMode ? 'Engineer CAD Review' : 'Site Designer 3D'}
              </h2>
              <p className="text-[11px] text-slate-500 font-medium">
                Location: <strong className="text-blue-600">{selectedLocation.title.split(',')[0]}</strong>
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
              3D Solar Engine
            </span>
          </div>

          <div className="text-xs text-slate-500 font-semibold mt-2.5">
            Step {step} of 4 • {step === 1 ? 'Locate Property' : step === 2 ? 'Roof & Obstacles' : step === 3 ? 'Panels & Structure' : 'Review & Submit'}
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2.5 overflow-hidden">
            <div 
              className="bg-blue-600 h-full rounded-full transition-all duration-300"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
        </div>
        
        {/* Step Body */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4">
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-base text-slate-900">1. Locate Your Roof</h3>
                <p className="text-xs text-slate-500 mt-0.5">Select your site address to calibrate satellite imagery, DISCOM tariffs, and solar zenith angles.</p>
              </div>

              <div className="space-y-2">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Enter address, city or pin code (e.g. Kharagpur)..." 
                    className="w-full border border-slate-200 pl-10 pr-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-800 bg-slate-50/70 focus:bg-white focus:ring-2 focus:ring-blue-500/40 focus:border-blue-400 outline-none transition-all" 
                  />
                </div>

                {/* GPS Current Location Button */}
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleUseCurrentLocation}
                  disabled={isLocatingUser}
                  className="w-full rounded-xl border-blue-200 bg-blue-50/60 hover:bg-blue-100/70 text-blue-700 font-bold text-xs gap-2 h-10 shadow-xs"
                >
                  <Crosshair className={`w-4 h-4 text-blue-600 ${isLocatingUser ? 'animate-spin' : ''}`} />
                  <span>{isLocatingUser ? 'Detecting your GPS location...' : 'Use My Current Location'}</span>
                </Button>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    {searchQuery.trim() ? 'Matching Locations' : 'Location-Based Presets'}
                  </label>
                  {isSearching && (
                    <span className="text-[10px] text-blue-600 font-semibold animate-pulse">
                      Searching satellite map...
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  {searchResults.map((loc) => {
                    const isSelected = loc.id === selectedLocation.id;
                    return (
                      <div
                        key={loc.id}
                        onClick={() => handleSelectLocation(loc)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all ${
                          isSelected
                            ? 'border-blue-500 bg-blue-50/60 ring-2 ring-blue-500/20 shadow-xs'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2">
                            <MapPin className={`w-4 h-4 shrink-0 ${isSelected ? 'text-blue-600' : 'text-slate-400'}`} />
                            <div>
                              <p className="text-xs font-bold text-slate-900">{loc.title}</p>
                              <p className="text-[10px] text-slate-500 truncate max-w-[260px]">{loc.address}</p>
                            </div>
                          </div>
                          {isSelected && <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0 mt-1" />}
                        </div>
                        <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                          <span>{loc.discom}</span>
                          <span className="font-bold text-emerald-700">₹{loc.tariffRate}/kWh • {loc.irradiance}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Live Capacity Counter */}
              <KwpCounter panelCount={panelCount} wattagePerPanel={selectedPanelModel.wattage} />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-base text-slate-900">2. Roof &amp; Obstacles</h3>
                <p className="text-xs text-slate-500 mt-0.5">Enclose your rooftop boundaries and mark overhead water tanks or vents.</p>
              </div>

              <RoofEditor
                isDrawing={activeDrawMode === 'draw-roof'}
                onToggleDrawing={() => setActiveDrawMode(m => m === 'draw-roof' ? 'view' : 'draw-roof')}
                onClearPoints={() => updateRoofPoints([])}
                onResetDefault={() => updateRoofPoints([
                  { x: -14, y: -10 },
                  { x: 14, y: -10 },
                  { x: 14, y: 10 },
                  { x: -14, y: 10 }
                ])}
                pointCount={design.points ? design.points.length : 0}
              />

              <RoofInput
                roofPoints={design.points}
                pitch={roofPitch}
                azimuth={roofAzimuth}
                onPitchChange={setRoofPitch}
                onAzimuthChange={setRoofAzimuth}
              />

              <ObstacleTools
                obstacles={design.obstacles}
                onAddObstacle={handleAddObstacleType}
                onRemoveObstacle={handleRemoveObstacle}
              />
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-base text-slate-900">3. Solar Hardware &amp; Arrays</h3>
                <p className="text-xs text-slate-500 mt-0.5">Select high-efficiency modules, mounting sub-structure, and optimize array density.</p>
              </div>

              <PanelCatalogPicker
                selectedId={selectedPanelModel.id}
                onSelect={setSelectedPanelModel}
              />

              <StructurePicker
                selectedId={selectedStructure.id}
                onSelect={setSelectedStructure}
              />

              <PanelEditor
                panels={design.panels}
                onAutoPlace={handleAutoPopulatePanels}
                onClearPanels={handleClearPanels}
                onAddSinglePanel={handleAddSinglePanel}
                isPlacingManually={activeDrawMode === 'add-panels'}
                onToggleManualPlace={() => {
                  setViewMode('2d');
                  setActiveDrawMode(m => m === 'add-panels' ? 'view' : 'add-panels');
                }}
                panelModelName={selectedPanelModel.model}
                wattage={selectedPanelModel.wattage}
              />

              <LayoutPreview
                panels={design.panels}
                obstacles={design.obstacles}
                systemCapacityKw={(panelCount * selectedPanelModel.wattage) / 1000}
              />
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-base text-slate-900">4. Review &amp; Quotation</h3>
                <p className="text-xs text-slate-500 mt-0.5">Calculated generation output, DISCOM net-meter offsets, and estimated return on investment.</p>
              </div>
              <ResultsSummary />
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="p-4 border-t border-slate-200 bg-slate-50/70 flex justify-between items-center">
          <Button 
            variant="ghost"
            disabled={isSubmitting} 
            onClick={() => {
              if (step > 1) {
                setStep(s => s - 1);
              } else {
                router.back();
              }
            }} 
            className="text-slate-600 hover:text-slate-900 font-bold text-xs rounded-xl gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {step === 1 ? 'Back to Portal' : 'Back'}
          </Button>
          
          {step < 4 ? (
            <Button 
              onClick={handleNext} 
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl px-5 gap-1.5 shadow-sm"
            >
              Next Step <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          ) : (
            <Button 
              onClick={handleSubmitDesign} 
              disabled={isSubmitting} 
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl px-5 gap-1.5 shadow-md"
            >
              <Check className="w-4 h-4" /> {isSubmitting ? 'Generating Quote...' : 'Confirm & Save Quotation'}
            </Button>
          )}
        </div>
      </div>
      
      {/* Interactive 2D Map & 3D Canvas Viewport */}
      <div className="flex-1 relative overflow-hidden bg-slate-950 flex flex-col">
        {/* Top Control Bar */}
        <div className="absolute top-4 right-4 z-30 flex items-center gap-2">
          {/* Capture Snapshot Button */}
          <CaptureButton />

          {/* 2D Satellite Map vs 3D Model Toggle */}
          <div className="bg-slate-900/90 backdrop-blur-md p-1 rounded-xl border border-slate-700 shadow-xl flex items-center gap-1">
            <button
              onClick={() => setViewMode('2d')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === '2d'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>2D Map View</span>
            </button>
            <button
              onClick={() => setViewMode('3d')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === '3d'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              <span>3D Model</span>
            </button>
          </div>

          {/* Quick Zoom Buttons (for 2D Map) */}
          {viewMode === '2d' && (
            <div className="bg-slate-900/90 backdrop-blur-md p-1 rounded-xl border border-slate-700 shadow-xl flex items-center gap-1">
              <button
                onClick={() => setZoomLevel(z => Math.min(z + 1, 20))}
                className="p-1.5 text-slate-300 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={() => setZoomLevel(z => Math.max(z - 1, 15))}
                className="p-1.5 text-slate-300 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Viewport Content - 3D Solar Model or 2D Satellite Map */}
        <div className="w-full h-full relative">
          {viewMode === '3d' ? (
            <>
              <Scene3D
                location={selectedLocation}
                roofPoints={design.points}
                panels={design.panels}
                obstacles={design.obstacles}
                onAddPanel={addPanel}
                onUpdatePanel={handleUpdatePanel}
                onRemovePanel={handleRemovePanel}
                isPlacingPanel={activeDrawMode === 'add-panels'}
                selectedPanelModel={selectedPanelModel}
                sunAzimuth={sunAzimuth}
                sunElevation={sunElevation}
                isRevolving={isSunRevolving}
                revolvingSpeed={sunRevolveSpeed}
                onSunChange={(az, el) => {
                  setSunAzimuth(az);
                  setSunElevation(el);
                }}
                tiltAngle={selectedStructure.tiltAngle}
              />

              {/* Floating Sun Controls at Bottom-Right */}
              <div className="absolute bottom-5 right-5 z-20 w-84">
                <SunControls
                  azimuth={sunAzimuth}
                  elevation={sunElevation}
                  onAzimuthChange={setSunAzimuth}
                  onElevationChange={setSunElevation}
                  isRevolving={isSunRevolving}
                  onToggleRevolving={() => setIsSunRevolving(r => !r)}
                  revolvingSpeed={sunRevolveSpeed}
                  onSpeedChange={setSunRevolveSpeed}
                />
              </div>

              {/* Floating Shade Legend at Bottom-Left */}
              <div className="absolute bottom-5 left-5 z-20">
                <ShadeLegend />
              </div>

              {/* 3D Location & Interaction Hint overlay */}
              <div className="absolute top-4 left-4 z-20 bg-slate-900/85 backdrop-blur-md px-3.5 py-2.5 rounded-xl border border-slate-700/80 shadow-2xl flex items-center gap-2.5">
                <RotateCw className="w-4 h-4 text-blue-400 animate-spin" style={{ animationDuration: '6s' }} />
                <div>
                  <p className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>3D Solar Studio</span>
                    <span className="text-[10px] text-emerald-400 font-mono">({selectedLocation.title.split(',')[0]})</span>
                  </p>
                  <p className="text-[10px] text-slate-300">
                    {activeDrawMode === 'add-panels'
                      ? '✏️ Click on rooftop in 3D to place panel • Drag panels to position • Click panel to delete'
                      : 'Drag panel to move • Orbit 360° • Click panel to delete'}
                  </p>
                </div>
              </div>

              {(!design.points || design.points.length < 3) && (
                <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none p-6">
                  <div className="bg-slate-900/95 backdrop-blur-lg border border-slate-700 p-6 rounded-2xl max-w-md text-center shadow-2xl pointer-events-auto space-y-3">
                    <div className="w-12 h-12 bg-blue-600/20 text-blue-400 rounded-full flex items-center justify-center mx-auto">
                      <MapIcon className="w-6 h-6" />
                    </div>
                    <h4 className="text-base font-bold text-white">No Roof Selected Yet</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      To generate your custom 3D building and rooftop, switch to the 2D Map View and outline the corners of your property.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setViewMode('2d');
                        setActiveDrawMode('draw-roof');
                        setStep(2);
                      }}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-2 shadow-lg transition-all"
                    >
                      <MapIcon className="w-4 h-4" /> Go to 2D Map & Outline Roof
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <MapView
                location={selectedLocation}
                roofPoints={design.points}
                panels={design.panels}
                obstacles={design.obstacles}
                onRoofPointsChange={updateRoofPoints}
                onAddObstacle={addObstacle}
                onRemoveObstacle={handleRemoveObstacle}
                onUpdateObstacle={handleUpdateObstacle}
                selectedObstacleType={selectedObstacleType}
                onAddPanel={addPanel}
                onRemovePanel={handleRemovePanel}
                onUpdatePanel={handleUpdatePanel}
                selectedPanelModel={selectedPanelModel}
                activeMode={activeDrawMode}
                zoomLevel={zoomLevel}
                onZoomChange={setZoomLevel}
              />

              {/* 2D Satellite Map Info Badge & Interactive Instructions */}
              <div className="absolute top-4 left-4 z-20 flex flex-col gap-2">
                <div className="bg-slate-900/90 backdrop-blur-md px-3.5 py-2.5 rounded-xl border border-slate-700/80 shadow-2xl flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-emerald-400" />
                  <div>
                    <p className="text-xs font-bold text-white flex items-center gap-1.5">
                      <span>2D Satellite Rooftop Selector</span>
                      <span className="text-[10px] text-blue-400 font-mono">({selectedLocation.title.split(',')[0]})</span>
                    </p>
                    <p className="text-[10px] text-slate-300">
                      {activeDrawMode === 'draw-roof'
                        ? '✏️ Click corners on your rooftop in satellite view to outline solar installation area'
                        : activeDrawMode === 'add-obstacle'
                        ? '⚠️ Click on your roof to place obstacle • Drag to position • Click obstacle to delete'
                        : 'Double-click or scroll wheel to zoom into your property • Click & drag to center'}
                    </p>
                  </div>
                </div>

                {activeDrawMode === 'draw-roof' && (
                  <div className="bg-amber-950/90 backdrop-blur-md border border-amber-600/80 px-3 py-1.5 rounded-lg text-amber-200 text-xs font-medium flex items-center gap-2 animate-pulse">
                    <span>Drawing Mode Active: Click on the roof corners. Vertices: {design.points?.length || 0}</span>
                  </div>
                )}

                {activeDrawMode === 'add-obstacle' && (
                  <div className="bg-sky-950/90 backdrop-blur-md border border-sky-600/80 px-3 py-1.5 rounded-lg text-sky-200 text-xs font-medium flex items-center gap-2 animate-pulse">
                    <span>Obstacle Mode ({selectedObstacleType}): Click anywhere on the roof to place. Drag markers to adjust.</span>
                  </div>
                )}

                {activeDrawMode === 'add-panels' && (
                  <div className="bg-blue-950/90 backdrop-blur-md border border-blue-600/80 px-3 py-1.5 rounded-lg text-blue-200 text-xs font-medium flex items-center gap-2 animate-pulse">
                    <span>Manual Panel Mode: Click anywhere on your roof to place a panel. Drag existing panels to move them.</span>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default DesignerWizard;