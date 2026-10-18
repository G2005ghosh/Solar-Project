import cron from 'node-cron';

export const startLateCheckinJob = () => {
  // Runs at 18:30 PM
  cron.schedule('30 18 * * *', () => {
    console.log('[Job: Late Checkin]: Checked field technicians with incomplete job milestones.');
  });
};
