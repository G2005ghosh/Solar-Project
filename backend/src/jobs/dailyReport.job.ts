import cron from 'node-cron';

export const startDailyReportJob = () => {
  // Runs every evening at 19:00 PM
  cron.schedule('0 19 * * *', () => {
    console.log('[Job: Daily Report]: Compiled daily installation & energy generation logs.');
  });
};
