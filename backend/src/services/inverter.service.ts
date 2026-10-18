export class InverterService {
  getTelemetry(serialNumber: string) {
    return {
      serialNumber,
      status: 'Normal Operations',
      pac_w: 6850,
      v_grid_v: 231.4,
      f_grid_hz: 50.02,
      today_kwh: 28.6,
      ambient_temp_c: 34.2,
      inverter_temp_c: 46.8,
      last_updated: new Date().toISOString()
    };
  }
}
export const inverterService = new InverterService();
