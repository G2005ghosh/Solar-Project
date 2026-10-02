// Subsidy calculations are decoupled from the core application logic 
// so they can be easily updated when government regulations change.

export const SubsidyRules = {
  lastUpdated: '2024-03-01',
  currency: 'INR',
  
  // National Solar Subsidy Scheme Rules (PM Surya Ghar / Example)
  slabs: [
    { minKw: 0, maxKw: 2, subsidyPerKw: 30000 },
    { minKw: 2, maxKw: 3, subsidyPerKw: 18000 },
  ],
  maxSubsidyCap: 78000, // Capped after 3kW

  calculateSubsidy: (systemSizeKw: number): number => {
    if (systemSizeKw <= 0) return 0;
    
    if (systemSizeKw <= 2) {
      return systemSizeKw * 30000;
    }
    
    if (systemSizeKw <= 3) {
      const baseSubsidy = 2 * 30000;
      const extraSubsidy = (systemSizeKw - 2) * 18000;
      return baseSubsidy + extraSubsidy;
    }

    // Anything above 3kW gets the fixed cap
    return 78000;
  }
};
