import { Router, Request, Response } from 'express';

const router = Router();

// In-memory persistent configuration store
let businessSettings = {
  companyName: 'ApnaSolar Energy Platforms Ltd.',
  email: 'enterprise@apnasolar.in',
  address: 'ApnaSolar Innovation Tower, DLF CyberCity, Phase III, Gurugram, Haryana - 122002',
  gstin: '07AAACS1429B1Z2',
  currency: 'INR',
  autoDiscomFiling: true,
  notifications: [
    { id: 'leads', title: 'New Lead Alerts', email: true, push: true },
    { id: 'milestones', title: 'Project Milestones', email: true, push: false },
    { id: 'telemetry', title: 'Field Team Telemetry', email: false, push: true },
    { id: 'billing', title: 'Billing & Invoices', email: true, push: false },
  ]
};

router.get('/', (req: Request, res: Response) => {
  res.json(businessSettings);
});

router.post('/notifications', (req: Request, res: Response) => {
  const { notifications } = req.body;
  if (Array.isArray(notifications)) {
    businessSettings.notifications = notifications;
  }
  return res.json({ success: true, notifications: businessSettings.notifications });
});

export default router;
