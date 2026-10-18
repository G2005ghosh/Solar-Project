export class SchedulingService {
  getAvailableSlots(dateStr: string) {
    return [
      { slot: '09:00 AM - 11:00 AM', available: true },
      { slot: '11:30 AM - 01:30 PM', available: true },
      { slot: '02:00 PM - 04:00 PM', available: false },
      { slot: '04:30 PM - 06:30 PM', available: true }
    ];
  }
}
export const schedulingService = new SchedulingService();
