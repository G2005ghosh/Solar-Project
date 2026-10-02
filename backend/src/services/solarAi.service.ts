export class SolarAiService {
  async generateEstimate(leadData: any) {
    return {
      suggestedKw: 5.5,
      estimatedPanels: 11,
      estimatedGenerationYearly: 7700,
    };
  }

  async answerQuestion(prompt: string) {
    return `Solar AI response for: ${prompt}`;
  }
}
