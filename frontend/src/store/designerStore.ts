import { create } from 'zustand';
import { Point2D, RoofDesign, SolarPanel, Obstacle, DesignCalculations } from '../lib/site-designer/types';
import { ElectricityTariffs } from '../config/tariffs';

interface DesignerState {
  design: RoofDesign;
  calculations: DesignCalculations;
  isEngineerMode: boolean; // True for Stage C (Finalize), False for Stage A (Customer Draft)
  
  // Actions
  loadDesign: (design: Partial<RoofDesign>) => void;
  updateRoofPoints: (points: Point2D[]) => void;
  addObstacle: (obstacle: Obstacle) => void;
  addPanel: (panel: SolarPanel) => void;
  removePanel: (id: string) => void;
  updatePanels: (panels: SolarPanel[]) => void;
  calculateResults: () => void;
  setEngineerMode: (active: boolean) => void;
}

export const useDesignerStore = create<DesignerState>((set, get) => ({
  design: {
    points: [], pitch: 0, azimuth: 180, obstacles: [], panels: []
  },
  calculations: {
    totalPanels: 0, systemCapacityKw: 0, estimatedYearlyGenerationKwh: 0, estimatedYearlySavings: 0
  },
  isEngineerMode: false,
  
  loadDesign: (loadedDesign) => set((state) => {
    const updated = {
      ...state.design,
      ...loadedDesign,
      points: loadedDesign.points || state.design.points || [],
      obstacles: loadedDesign.obstacles || state.design.obstacles || [],
      panels: loadedDesign.panels || state.design.panels || []
    };
    return { design: updated };
  }),

  updateRoofPoints: (points: Point2D[]) => set((state) => ({ design: { ...state.design, points }})),
  
  addObstacle: (obstacle) => set((state) => ({ 
    design: { ...state.design, obstacles: [...state.design.obstacles, obstacle] }
  })),
  
  addPanel: (panel) => set((state) => {
    const newDesign = { ...state.design, panels: [...state.design.panels, panel] };
    return { design: newDesign };
  }),

  removePanel: (id) => set((state) => ({
    design: { ...state.design, panels: state.design.panels.filter(p => p.id !== id) }
  })),

  updatePanels: (panels) => set((state) => ({
    design: { ...state.design, panels }
  })),
  
  calculateResults: () => {
    const { design } = get();
    const totalPanels = design.panels.length;
    
    // Mock Calculation Engine (To be replaced with precise shading/generation algorithms)
    const systemCapacityKw = (totalPanels * 500) / 1000; // Assuming 500Wp panels
    const performanceRatio = 0.75; 
    const hoursOfSunlight = 1400; // Varies by region
    
    const estimatedYearlyGenerationKwh = systemCapacityKw * hoursOfSunlight * performanceRatio;
    
    // Dynamic tariff calculation based on the config file we built
    // For savings, we estimate the bill offset. Mocking an average monthly usage of 500 units.
    const averageMonthlyUsage = 500;
    const billWithoutSolar = ElectricityTariffs.calculateMonthlyBill(averageMonthlyUsage);
    const billWithSolar = Math.max(0, ElectricityTariffs.calculateMonthlyBill(averageMonthlyUsage - (estimatedYearlyGenerationKwh / 12)));
    const estimatedYearlySavings = (billWithoutSolar - billWithSolar) * 12;
    
    set({
      calculations: { totalPanels, systemCapacityKw, estimatedYearlyGenerationKwh, estimatedYearlySavings }
    });
  },
  
  setEngineerMode: (active) => set({ isEngineerMode: active })
}));
