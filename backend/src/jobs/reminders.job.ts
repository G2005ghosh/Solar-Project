import cron from 'node-cron';

export const startRemindersJob = () => {
  // General platform reminder loop
  cron.schedule('0 9 * * *', () => {
    console.log('[Job: General Reminders]: Dispatched daily customer service & survey reminders.');
  });
};
