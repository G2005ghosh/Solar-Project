export interface Point2D {
  x: number;
  y: number;
}

export interface Obstacle {
  id: string;
  type: 'tank' | 'stairwell' | 'chimney' | 'other';
  points: Point2D[];
  heightMeters: number;
}

export interface SolarPanel {
  id: string;
  x: number;
  y: number;
  orientation: 'portrait' | 'landscape';
  model: string;
  wattage: number; // e.g., 500W
}

export interface RoofDesign {
  points: Point2D[];
  pitch: number;
  azimuth: number;
  obstacles: Obstacle[];
  panels: SolarPanel[];
}

export interface DesignCalculations {
  totalPanels: number;
  systemCapacityKw: number;
  estimatedYearlyGenerationKwh: number;
  estimatedYearlySavings: number;
}
