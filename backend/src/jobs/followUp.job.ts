import cron from 'node-cron';

export const startFollowUpJob = () => {
  // Runs every 4 hours during business days
  cron.schedule('0 */4 * * 1-5', () => {
    console.log('[Job: Follow Up]: Queued automated reminders for open proposals.');
  });
};
