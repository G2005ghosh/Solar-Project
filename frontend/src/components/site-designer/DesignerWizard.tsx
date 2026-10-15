'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDesignerStore } from '../../store/designerStore';
import ResultsSummary from './ResultsSummary';
import Scene3D from './view3d/Scene3D';
import MapView from './MapView';
import { 
  Search, 
  Sun, 
  SquareDashedBottomCode, 
  Plus, 
  ZoomIn, 
  ZoomOut, 
  RotateCw, 
  Check, 
  MapPin,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const POPULAR_ADDRESSES = [
  "Indiranagar, 100ft Road, Bengaluru, Karnataka",
  "Sector 62, Electronic City, Noida, Uttar Pradesh",
  "Bandra Kurla Complex, Mumbai, Maharashtra",
  "Salt Lake Sector V, Kolkata, West Bengal"
];

export const DesignerWizard = () => {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [viewMode, setViewMode] = useState<'2D' | '3D'>('3D');
  const [searchQuery, setSearchQuery] = useState('Indiranagar, 100ft Road, Bengaluru');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeDrawMode, setActiveDrawMode] = useState<'view' | 'draw-roof' | 'add-obstacle' | 'add-panels'>('view');
  const [zoomLevel, setZoomLevel] = useState(19);

  // Sun simulation controls for 3D
  const [sunAzimuth, setSunAzimuth] = useState(180); // 180° = South
  const [sunElevation, setSunElevation] = useState(52); // degrees

  const {
    isEngineerMode,
    calculateResults,
    design,
    calculations,
    addPanel,
    addObstacle,
    updateRoofPoints
  } = useDesignerStore();

  const handleNext = () => {
    if (step === 1) {
      // Initialize default realistic roof boundaries
      if (!design.points || design.points.length === 0) {
        updateRoofPoints([
          { x: -14, y: -10 },
          { x: 14, y: -10 },
          { x: 14, y: 10 },
          { x: -14, y: 10 }
        ]);
      }
    }
    if (step === 2) {
      // Auto-fit 15 Tier-1 monocrystalline panels
      if (design.panels.length === 0) {
        const rows = [-4, 1.5, 7];
        const cols = [-6, -3.6, -1.2, 1.2, 3.6];
        rows.forEach((r, rIdx) => {
          cols.forEach((c, cIdx) => {
            addPanel({
              id: `p-${rIdx}-${cIdx}`,
              x: c,
              y: r,
              orientation: 'portrait',
              model: '540W Mono PERC',
              wattage: 540
            });
          });
        });
      }
    }
    if (step === 3) {
      calculateResults();
    }
    setStep(s => Math.min(s + 1, 4));
  };

  const handleAutoPopulatePanels = () => {
    const rows = [-5, 0, 5];
    const cols = [-7, -4.5, -2, 0.5, 3, 5.5];
    rows.forEach((r, rIdx) => {
      cols.forEach((c, cIdx) => {
        addPanel({
          id: `p-auto-${rIdx}-${cIdx}-${Date.now()}`,
          x: c,
          y: r,
          orientation: 'portrait',
          model: '540W Mono PERC',
          wattage: 540
        });
      });
    });
    calculateResults();
  };

  const handleSubmitDesign = async () => {
    setIsSubmitting(true);
    try {
      // 1. Calculate values
      const capacity = calculations.systemCapacityKw || 7.5;
      const totalAmount = Math.round(capacity * 1000 * 54);
      const subsidy = capacity >= 3 ? 78000 : capacity * 26000;
      const netPayable = Math.max(0, totalAmount - subsidy);

      const quoteId = `QTN-2026-${Math.floor(100 + Math.random() * 900)}`;

      const newQuotePayload = {
        id: quoteId,
        project: `Rooftop Solar Array • ${capacity.toFixed(1)} kWp (${searchQuery.split(",")[0] || "Custom Site"})`,
        date: "Oct 15, 2026",
        validUntil: "Nov 15, 2026",
        totalAmount: `₹${totalAmount.toLocaleString("en-IN")}`,
        subsidyDeduction: `- ₹${subsidy.toLocaleString("en-IN")}`,
        netPayable: `₹${netPayable.toLocaleString("en-IN")}`,
        bomSummary: `${design.panels.length || 15}x 540W Tier-1 Panels • ${capacity.toFixed(1)} kW Hybrid Inverter • HDG Mounting Structure`,
        warranty: "25-Year Performance Warranty & DISCOM Net-Metering",
        status: "SENT",
        advancePaid: false
      };

      // 2. Persist in localStorage
      const raw = localStorage.getItem("solarx_quotations");
      const list = raw ? JSON.parse(raw) : [];
      localStorage.setItem("solarx_quotations", JSON.stringify([newQuotePayload, ...list]));

      // 3. Post to backend DB
      await fetch("http://localhost:5000/api/portal/quotations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: quoteId,
          title: newQuotePayload.project,
          system_size: `${capacity.toFixed(1)} kWp`,
          panel_type: "540W Mono PERC",
          inverter_type: `${capacity.toFixed(1)} kW Hybrid Inverter`,
          panel_count: design.panels.length || 15,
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
      alert("Design & Quotation created successfully! Redirecting to Quotations & Pricing...");
      router.push("/portal/quotations");
    } catch (error: unknown) {
      console.warn("Submit design error:", error);
      alert("Design saved to your local draft session!");
      router.push("/portal/quotations");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex h-screen bg-slate-900 font-sans overflow-hidden text-slate-100">
      {/* Sidebar Controls */}
      <div className="w-[400px] bg-white text-slate-800 border-r border-slate-200 flex flex-col shadow-xl z-20 shrink-0">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              {isEngineerMode ? 'Engineer CAD Review' : 'Site Designer'}
            </h2>
            <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
              {viewMode} Mode
            </span>
          </div>
          <div className="text-xs text-slate-500 font-semibold mt-1">
            Step {step} of 4 • {step === 1 ? 'Locate Property' : step === 2 ? 'Draw & Obstacles' : step === 3 ? 'Place Solar Modules' : 'Review & Generate Quote'}
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-200 h-1.5 rounded-full mt-3 overflow-hidden">
            <div 
              className="bg-blue-600 h-full rounded-full transition-all duration-300"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
        </div>
        
        {/* Step Body */}
        <div className="flex-1 p-6 overflow-y-auto space-y-5">
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-base text-slate-900">1. Locate Your Roof</h3>
                <p className="text-xs text-slate-500 mt-0.5">Enter your site address or select from nearby indexed properties to pull satellite imagery.</p>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Enter address, city or pin code..." 
                  className="w-full border border-slate-200 pl-10 pr-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-800 bg-slate-50/70 focus:bg-white focus:ring-2 focus:ring-blue-500/40 focus:border-blue-400 outline-none transition-all" 
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Suggested Locations
                </label>
                <div className="space-y-1.5">
                  {POPULAR_ADDRESSES.map((addr) => (
                    <button
                      key={addr}
                      onClick={() => setSearchQuery(addr)}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-700 transition-colors flex items-center gap-2 border border-slate-100 hover:border-blue-200"
                    >
                      <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      <span className="truncate">{addr}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-blue-50/60 border border-blue-200 rounded-xl p-3.5 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div className="text-xs text-blue-800 leading-relaxed">
                  <strong>3D Satellite Mesh Ready:</strong> High-resolution elevation coordinates are loaded for this location. Click <strong>Next Step</strong> to draw or trace boundaries.
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-base text-slate-900">2. Draw Boundaries & Obstacles</h3>
                <p className="text-xs text-slate-500 mt-0.5">Trace the parapet perimeter of your roof and highlight obstacles like overhead water tanks.</p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  variant={activeDrawMode === 'draw-roof' ? 'default' : 'outline'}
                  onClick={() => setActiveDrawMode(activeDrawMode === 'draw-roof' ? 'view' : 'draw-roof')}
                  className={`rounded-xl text-xs font-bold gap-2 ${
                    activeDrawMode === 'draw-roof' ? 'bg-blue-600 text-white' : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <SquareDashedBottomCode className="w-4 h-4" /> Draw Perimeter
                </Button>

                <Button
                  variant={activeDrawMode === 'add-obstacle' ? 'default' : 'outline'}
                  onClick={() => setActiveDrawMode(activeDrawMode === 'add-obstacle' ? 'view' : 'add-obstacle')}
                  className={`rounded-xl text-xs font-bold gap-2 ${
                    activeDrawMode === 'add-obstacle' ? 'bg-blue-600 text-white' : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Plus className="w-4 h-4" /> Add Water Tank
                </Button>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Usable Roof Area:</span>
                  <span className="font-bold text-slate-800">560 sq. ft (~52 m²)</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Obstacle Shading Buffer:</span>
                  <span className="font-bold text-amber-600">1.5m radial setback</span>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-base text-slate-900">3. Solar Panel Placement</h3>
                <p className="text-xs text-slate-500 mt-0.5">Panels are oriented South at 18° optimal tilt for maximum annual irradiance.</p>
              </div>

              <div className="bg-blue-50 border border-blue-200 text-blue-900 p-4 rounded-xl flex items-center justify-between">
                <div>
                  <div className="text-xs uppercase tracking-wider font-bold text-blue-600">Array Capacity</div>
                  <div className="text-2xl font-black text-blue-900 mt-0.5">
                    {((design.panels.length || 15) * 0.54).toFixed(1)} kWp
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-bold shadow-sm">
                  {design.panels.length || 15} Modules
                </span>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={handleAutoPopulatePanels}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold gap-2"
                >
                  <Sparkles className="w-4 h-4" /> Auto-Fill Roof Capacity
                </Button>
              </div>

              {/* Sun Position Simulation Sliders for 3D */}
              {viewMode === '3D' && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Sun className="w-3.5 h-3.5 text-amber-500" /> Sun Shadow Simulation
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">12:30 PM Solar Noon</span>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-slate-500 font-semibold mb-1">
                      <span>Sun Elevation:</span>
                      <span>{sunElevation}°</span>
                    </div>
                    <input 
                      type="range" 
                      min="15" 
                      max="75" 
                      value={sunElevation} 
                      onChange={(e) => setSunElevation(Number(e.target.value))}
                      className="w-full accent-blue-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-slate-500 font-semibold mb-1">
                      <span>Azimuth (Direction):</span>
                      <span>{sunAzimuth}° ({sunAzimuth === 180 ? 'South' : sunAzimuth < 180 ? 'South-East' : 'South-West'})</span>
                    </div>
                    <input 
                      type="range" 
                      min="90" 
                      max="270" 
                      value={sunAzimuth} 
                      onChange={(e) => setSunAzimuth(Number(e.target.value))}
                      className="w-full accent-blue-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-base text-slate-900">4. Review &amp; Financial Summary</h3>
                <p className="text-xs text-slate-500 mt-0.5">Calculated generation output, DISCOM net-meter offsets, and estimated return on investment.</p>
              </div>
              <ResultsSummary />
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="p-5 border-t border-slate-200 bg-slate-50/70 flex justify-between items-center">
          <Button 
            variant="ghost"
            disabled={step === 1 || isSubmitting} 
            onClick={() => setStep(s => s - 1)} 
            className="text-slate-600 font-bold text-xs rounded-xl"
          >
            Back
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
          {/* 2D / 3D Switcher */}
          <div className="bg-slate-900/90 backdrop-blur-md p-1 rounded-xl border border-slate-700 shadow-xl flex gap-1">
            <button 
              onClick={() => setViewMode('2D')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === '2D' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:text-white'
              }`}
            >
              2D Blueprint
            </button>
            <button 
              onClick={() => setViewMode('3D')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === '3D' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:text-white'
              }`}
            >
              3D Solar View
            </button>
          </div>

          {/* Quick Zoom Buttons */}
          <div className="bg-slate-900/90 backdrop-blur-md p-1 rounded-xl border border-slate-700 shadow-xl flex items-center gap-1">
            <button
              onClick={() => setZoomLevel(z => Math.min(z + 1, 21))}
              className="p-1.5 text-slate-300 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => setZoomLevel(z => Math.max(z - 1, 16))}
              className="p-1.5 text-slate-300 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Viewport Content */}
        <div className="w-full h-full relative">
          {viewMode === '3D' ? (
            <div className="w-full h-full relative">
              <Scene3D
                roofPoints={design.points}
                panels={design.panels}
                obstacles={design.obstacles}
                sunAzimuth={sunAzimuth}
                sunElevation={sunElevation}
              />
              {/* 3D Interaction Hint overlay */}
              <div className="absolute top-4 left-4 z-20 bg-slate-900/80 backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-700 text-[11px] text-slate-300 pointer-events-none flex items-center gap-2">
                <RotateCw className="w-3.5 h-3.5 text-blue-400 animate-spin" style={{ animationDuration: '6s' }} />
                <span>Drag mouse to orbit 3D model • Scroll to zoom</span>
              </div>
            </div>
          ) : (
            <MapView
              address={searchQuery}
              roofPoints={design.points}
              panels={design.panels}
              obstacles={design.obstacles}
              onRoofPointsChange={updateRoofPoints}
              onAddObstacle={addObstacle}
              onAddPanel={addPanel}
              activeMode={activeDrawMode}
              zoomLevel={zoomLevel}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default DesignerWizard;
