export class SolarApiService {
  async getGhiData(lat: number, lng: number) {
    return {
      lat,
      lng,
      annualGhiKwhM2: 1980,
      optimalTiltDeg: 22,
      optimalAzimuthDeg: 180,
      dniKwhM2: 1650
    };
  }
}
export const solarApiService = new SolarApiService();
