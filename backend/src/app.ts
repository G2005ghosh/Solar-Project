import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';

// Route Imports
import designRoutes from './routes/business/designs.routes';
import portalProjectsRoutes from './routes/portal/portalProjects.routes';
import portalQuotationsRoutes from './routes/portal/portalQuotations.routes';
import portalServiceRoutes from './routes/portal/portalService.routes';
import portalDocumentsRoutes from './routes/portal/portalDocuments.routes';
import portalBillingRoutes from './routes/portal/portalBilling.routes';
import portalMonitoringRoutes from './routes/portal/portalMonitoring.routes';
import portalDesignsRoutes from './routes/portal/portalDesigns.routes';
import portalNotificationsRoutes from './routes/portal/portalNotifications.routes';
import monitoringRoutes from './routes/monitoring.routes';
import paymentsRoutes from './routes/payments.routes';
import webhooksRoutes from './routes/webhooks.routes';
import authRoutes from './routes/auth.routes';
import solarAiRoutes from './routes/solarAi.routes';

const app: Application = express();

// Core Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check Route
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    service: 'SolarX API',
    database: 'Connected (PostgreSQL / Solar-Project)'
  });
});

// ==========================================
// Registered API Routes
// ==========================================
app.use('/api/auth', authRoutes);
app.use('/api/designs', designRoutes);
app.use('/api/monitoring', monitoringRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/webhooks', webhooksRoutes);
app.use('/api/portal/projects', portalProjectsRoutes);
app.use('/api/portal/quotations', portalQuotationsRoutes);
app.use('/api/portal/service-tickets', portalServiceRoutes);
app.use('/api/portal/documents', portalDocumentsRoutes);
app.use('/api/portal/billing', portalBillingRoutes);
app.use('/api/portal/monitoring', portalMonitoringRoutes);
app.use('/api/portal/designs', portalDesignsRoutes);
app.use('/api/portal/notifications', portalNotificationsRoutes);
app.use('/api/solar-ai', solarAiRoutes);

// Global Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('[Error]:', err.stack);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal Server Error',
      status: err.status || 500
    }
  });
});

export default app;
