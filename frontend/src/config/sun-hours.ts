// Peak Sun Hours (PSH) / Daily Solar Insolation (kWh/m²/day) across Indian States & Regions
// Used by 3D Site Designer, ROI / Load Calculator, and Generation Forecasters

export interface SolarRadiationData {
  state: string;
  code: string;
  peakSunHours: number; // Average daily peak sun hours
  annualGenerationPerKw: number; // kWh per kW per year
  deratingFactor: number; // System performance ratio (default 0.78 - 0.82)
}

export const STATE_SOLAR_INSOLATION: Record<string, SolarRadiationData> = {
  rajasthan: {
    state: "Rajasthan",
    code: "RJ",
    peakSunHours: 5.8,
    annualGenerationPerKw: 1650,
    deratingFactor: 0.80,
  },
  gujarat: {
    state: "Gujarat",
    code: "GJ",
    peakSunHours: 5.6,
    annualGenerationPerKw: 1600,
    deratingFactor: 0.80,
  },
  maharashtra: {
    state: "Maharashtra",
    code: "MH",
    peakSunHours: 5.3,
    annualGenerationPerKw: 1500,
    deratingFactor: 0.78,
  },
  tamil_nadu: {
    state: "Tamil Nadu",
    code: "TN",
    peakSunHours: 5.4,
    annualGenerationPerKw: 1530,
    deratingFactor: 0.79,
  },
  karnataka: {
    state: "Karnataka",
    code: "KA",
    peakSunHours: 5.4,
    annualGenerationPerKw: 1530,
    deratingFactor: 0.79,
  },
  andhra_pradesh: {
    state: "Andhra Pradesh",
    code: "AP",
    peakSunHours: 5.3,
    annualGenerationPerKw: 1500,
    deratingFactor: 0.78,
  },
  telangana: {
    state: "Telangana",
    code: "TS",
    peakSunHours: 5.3,
    annualGenerationPerKw: 1500,
    deratingFactor: 0.78,
  },
  madhya_pradesh: {
    state: "Madhya Pradesh",
    code: "MP",
    peakSunHours: 5.4,
    annualGenerationPerKw: 1540,
    deratingFactor: 0.79,
  },
  delhi: {
    state: "Delhi NCR",
    code: "DL",
    peakSunHours: 4.8,
    annualGenerationPerKw: 1400,
    deratingFactor: 0.77,
  },
  punjab: {
    state: "Punjab",
    code: "PB",
    peakSunHours: 5.0,
    annualGenerationPerKw: 1450,
    deratingFactor: 0.78,
  },
  haryana: {
    state: "Haryana",
    code: "HR",
    peakSunHours: 5.0,
    annualGenerationPerKw: 1450,
    deratingFactor: 0.78,
  },
  uttar_pradesh: {
    state: "Uttar Pradesh",
    code: "UP",
    peakSunHours: 4.9,
    annualGenerationPerKw: 1420,
    deratingFactor: 0.77,
  },
  west_bengal: {
    state: "West Bengal",
    code: "WB",
    peakSunHours: 4.6,
    annualGenerationPerKw: 1350,
    deratingFactor: 0.76,
  },
  kerala: {
    state: "Kerala",
    code: "KL",
    peakSunHours: 4.7,
    annualGenerationPerKw: 1380,
    deratingFactor: 0.76,
  },
  odisha: {
    state: "Odisha",
    code: "OR",
    peakSunHours: 5.0,
    annualGenerationPerKw: 1440,
    deratingFactor: 0.77,
  },
};

// Default fallback for unspecified territories
export const DEFAULT_SOLAR_DATA: SolarRadiationData = {
  state: "National Average",
  code: "IN",
  peakSunHours: 5.0,
  annualGenerationPerKw: 1450,
  deratingFactor: 0.78,
};

/**
 * Normalizes state name input and returns solar radiation data
 */
export function getSolarDataForState(stateName?: string): SolarRadiationData {
  if (!stateName) return DEFAULT_SOLAR_DATA;
  const key = stateName.toLowerCase().replace(/[^a-z]/g, "_");
  for (const [k, v] of Object.entries(STATE_SOLAR_INSOLATION)) {
    if (k === key || v.state.toLowerCase() === stateName.toLowerCase() || v.code.toLowerCase() === stateName.toLowerCase()) {
      return v;
    }
  }
  return DEFAULT_SOLAR_DATA;
}

/**
 * Calculates estimated daily generation in kWh for a given system size
 */
export function calculateDailySolarOutput(systemSizeKw: number, stateName?: string): number {
  const data = getSolarDataForState(stateName);
  return parseFloat((systemSizeKw * data.peakSunHours * data.deratingFactor).toFixed(2));
}

/**
 * Calculates estimated monthly generation in kWh (30 days average)
 */
export function calculateMonthlySolarOutput(systemSizeKw: number, stateName?: string): number {
  return parseFloat((calculateDailySolarOutput(systemSizeKw, stateName) * 30).toFixed(1));
}

/**
 * Calculates estimated annual generation in kWh
 */
export function calculateAnnualSolarOutput(systemSizeKw: number, stateName?: string): number {
  const data = getSolarDataForState(stateName);
  return Math.round(systemSizeKw * data.annualGenerationPerKw);
}
