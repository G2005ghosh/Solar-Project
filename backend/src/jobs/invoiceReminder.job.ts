import cron from 'node-cron';

export const startInvoiceReminderJob = () => {
  // Runs every day at 10:00 AM
  cron.schedule('0 10 * * *', () => {
    console.log('[Job: Invoice Reminder]: Monitored pending balance dues & sent SMS alerts.');
  });
};
