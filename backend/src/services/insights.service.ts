export class InsightsService {
  getOperationalKPIs() {
    return {
      activeFieldSurveys: 8,
      avgCompletionDays: 6.4,
      totalEnergyGeneratedMwh: 142.8,
      co2OffsetMetricTons: 118.2,
      netMeteringPassRatePct: 99.4
    };
  }
}
export const insightsService = new InsightsService();
