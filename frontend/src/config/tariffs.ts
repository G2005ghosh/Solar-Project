// State-wise or DISCOM-wise tariff configurations
// Extracted out of code to allow for easy updates when rules change.

export const ElectricityTariffs = {
  lastUpdated: '2024-03-01',
  currency: 'INR',
  
  defaultSlabs: [
    { minUnits: 0, maxUnits: 100, pricePerUnit: 3.5 },
    { minUnits: 101, maxUnits: 300, pricePerUnit: 5.5 },
    { minUnits: 301, maxUnits: 500, pricePerUnit: 7.5 },
    { minUnits: 501, maxUnits: Infinity, pricePerUnit: 8.5 }
  ],
  
  calculateMonthlyBill: (units: number, state?: string): number => {
    // In a full implementation, you'd select the state/DISCOM slabs based on state.
    if (state) {
      // Reserved for state-specific tariff lookup
    }
    const slabs = ElectricityTariffs.defaultSlabs;
    let totalBill = 0;
    let remainingUnits = units;

    for (const slab of slabs) {
      if (remainingUnits <= 0) break;
      const unitsInSlab = Math.min(
        remainingUnits,
        slab.maxUnits - slab.minUnits + (slab.minUnits === 0 ? 1 : 1) // rough slab delta
      );
      totalBill += unitsInSlab * slab.pricePerUnit;
      remainingUnits -= unitsInSlab;
    }

    // Add fixed charges (mocked)
    return totalBill + 150; 
  }
};
