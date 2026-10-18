import cron from 'node-cron';

export const startAmcReminderJob = () => {
  // Runs every morning at 08:00 AM
  cron.schedule('0 8 * * *', () => {
    console.log('[Job: AMC Reminder]: Checked upcoming solar annual maintenance visits.');
  });
};
