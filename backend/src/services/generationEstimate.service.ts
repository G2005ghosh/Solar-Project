import { calculateSolarYield } from '../utils/solar';

export class GenerationEstimateService {
  estimate(kwp: number, city = 'Delhi') {
    const sunHours = city.toLowerCase().includes('austin') ? 5.2 : 4.8;
    const stats = calculateSolarYield(kwp, sunHours);
    return {
      kwp,
      city,
      sunHoursAverage: sunHours,
      ...stats
    };
  }
}
export const generationEstimateService = new GenerationEstimateService();
