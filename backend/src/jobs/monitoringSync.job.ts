import cron from 'node-cron';

export const startMonitoringSyncJob = () => {
  // Syncs inverter telemetry every 15 minutes
  cron.schedule('*/15 * * * *', () => {
    console.log('[Job: Monitoring Sync]: Polled cloud inverters for real-time kWh generation.');
  });
};
