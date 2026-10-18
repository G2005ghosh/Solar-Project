import { calculateSolarYield, calculateSubsidy } from '../utils/solar';

export class AiService {
  async analyzeRoof(specs: { areaSqFt: number; roofType: string; monthlyBill: number }) {
    const estimatedCapacityKwp = Number((specs.areaSqFt / 95).toFixed(1));
    const yieldStats = calculateSolarYield(estimatedCapacityKwp);
    const subsidy = calculateSubsidy(estimatedCapacityKwp);
    const yearlySavings = Math.round(specs.monthlyBill * 12 * 0.88);

    return {
      recommendedCapacityKwp: estimatedCapacityKwp,
      roofSuitabilityScore: 94,
      shadingAnalysis: 'Minimal shading, optimal 180° Azimuth South orientation',
      yield: yieldStats,
      subsidy,
      yearlySavings,
      roiYears: Number(( (estimatedCapacityKwp * 55000 - subsidy) / yearlySavings ).toFixed(1))
    };
  }
}
export const aiService = new AiService();
