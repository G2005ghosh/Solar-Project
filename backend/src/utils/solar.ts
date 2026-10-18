/**
 * Solar Utility Helper Functions
 */

export const calculateSolarYield = (kwp: number, sunHoursPerDay = 4.8) => {
  const dailyKwh = Number((kwp * sunHoursPerDay * 0.82).toFixed(2)); // 82% PR (Performance Ratio)
  const monthlyKwh = Math.round(dailyKwh * 30);
  const annualKwh = Math.round(dailyKwh * 365);
  const co2OffsetTons = Number(((annualKwh * 0.82) / 1000).toFixed(2));
  return { dailyKwh, monthlyKwh, annualKwh, co2OffsetTons };
};

export const calculateSubsidy = (kwp: number): number => {
  if (kwp >= 3) return 78000;
  if (kwp >= 2) return 60000;
  if (kwp >= 1) return 30000;
  return 0;
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};
