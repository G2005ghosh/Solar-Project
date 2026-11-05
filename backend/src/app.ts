import express, { Application, Request, Response, NextFunction } from 'express';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { connectDb } from './config/db';
import { ENV } from './config/env';
import { requireAuth } from './middleware/auth.middleware';
import { requireRole } from './middleware/role.middleware';

import portalProjectsRoutes from './routes/portal/portalProjects.routes';
import portalQuotationsRoutes from './routes/portal/portalQuotations.routes';
import portalServiceRoutes from './routes/portal/portalService.routes';
import portalDocumentsRoutes from './routes/portal/portalDocuments.routes';
import portalBillingRoutes from './routes/portal/portalBilling.routes';
import portalMonitoringRoutes from './routes/portal/portalMonitoring.routes';
import portalDesignsRoutes from './routes/portal/portalDesigns.routes';
import portalNotificationsRoutes from './routes/portal/portalNotifications.routes';

import leadsRoutes from './routes/business/leads.routes';
import customersRoutes from './routes/business/customers.routes';
import businessProjectsRoutes from './routes/business/projects.routes';
import businessQuotationsRoutes from './routes/business/quotations.routes';
import businessDesignRoutes from './routes/business/designs.routes';
import fieldTeamRoutes from './routes/business/fieldTeam.routes';
import serviceRequestsRoutes from './routes/business/serviceRequests.routes';
import financeRoutes from './routes/business/finance.routes';
import insightsRoutes from './routes/business/insights.routes';
import surveysRoutes from './routes/business/surveys.routes';
import bomRoutes from './routes/business/bom.routes';
import catalogRoutes from './routes/business/catalog.routes';
import priceListRoutes from './routes/business/priceList.routes';
import assignmentsRoutes from './routes/business/assignments.routes';
import teamRoutes from './routes/business/team.routes';
import settingsRoutes from './routes/business/settings.routes';
import dashboardRoutes from './routes/business/dashboard.routes';
import toolsRoutes from './routes/business/tools.routes';
import siteDesignerRoutes from './routes/business/siteDesigner.routes';

import installerJobsRoutes from './routes/installer/installerJobs.routes';
import installerSurveyRoutes from './routes/installer/installerSurvey.routes';

import monitoringRoutes from './routes/monitoring.routes';
import paymentsRoutes from './routes/payments.routes';
import webhooksRoutes from './routes/webhooks.routes';
import authRoutes from './routes/auth.routes';
import solarAiRoutes from './routes/solarAi.routes';

const app: Application = express();

const staffOnly = [requireAuth, requireRole('Admin', 'Business')];
const portalAccess = [requireAuth, requireRole('Customer', 'Citizen', 'Business', 'Installer')];
const installerAccess = [requireAuth, requireRole('Installer', 'Business')];

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'same-origin' },
}));
app.use(compression());
app.use(morgan(ENV.isProduction ? 'combined' : 'dev'));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { message: 'Too many requests, please try again later.', status: 429 } }
});
app.use('/api/', limiter);

const allowedOrigins = ENV.CORS_ORIGIN.split(',').map((s) => s.trim()).filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    if (!ENV.isProduction && (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:'))) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(cookieParser());
app.use(express.json({
  limit: '1mb',
  verify: (req, _res, buf) => {
    const url = (req as Request).originalUrl || req.url || '';
    if (url.startsWith('/api/webhooks')) {
      (req as Request & { rawBody?: Buffer }).rawBody = buf;
    }
  }
}));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

app.use('/uploads', express.static(path.join(__dirname, '../uploads'), {
  setHeaders: (res) => {
    res.setHeader('Content-Disposition', 'attachment');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Type', 'application/octet-stream');
  }
}));

app.get('/health', async (req: Request, res: Response) => {
  let database = 'unavailable';
  try {
    const db = await connectDb();
    await db.command({ ping: 1 });
    database = 'connected';
  } catch (err) {
    console.error('MongoDB health check failed:', err);
  }

  res.status(200).json({
    status: database === 'connected' ? 'ok' : 'degraded',
    timestamp: new Date().toISOString(),
    service: 'ApnaSolar API',
    database
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/webhooks', webhooksRoutes);

app.use('/api/monitoring', requireAuth, monitoringRoutes);
app.use('/api/payments', requireAuth, paymentsRoutes);
app.use('/api/solar-ai', requireAuth, solarAiRoutes);

app.use('/api/portal/projects', ...portalAccess, portalProjectsRoutes);
app.use('/api/portal/quotations', ...portalAccess, portalQuotationsRoutes);
app.use('/api/portal/service-tickets', ...portalAccess, portalServiceRoutes);
app.use('/api/portal/documents', ...portalAccess, portalDocumentsRoutes);
app.use('/api/portal/billing', ...portalAccess, portalBillingRoutes);
app.use('/api/portal/monitoring', ...portalAccess, portalMonitoringRoutes);
app.use('/api/portal/designs', ...portalAccess, portalDesignsRoutes);
app.use('/api/portal/notifications', ...portalAccess, portalNotificationsRoutes);

app.use('/api/business/dashboard', ...staffOnly, dashboardRoutes);
app.use('/api/business/leads', ...staffOnly, leadsRoutes);
app.use('/api/business/customers', ...staffOnly, customersRoutes);
app.use('/api/business/projects', ...staffOnly, businessProjectsRoutes);
app.use('/api/business/quotations', ...staffOnly, businessQuotationsRoutes);
app.use('/api/business/designs', ...staffOnly, businessDesignRoutes);
app.use('/api/designs', ...staffOnly, businessDesignRoutes);
app.use('/api/business/site-designer', ...staffOnly, siteDesignerRoutes);
app.use('/api/business/field-team', ...staffOnly, fieldTeamRoutes);
app.use('/api/business/service-requests', ...staffOnly, serviceRequestsRoutes);
app.use('/api/business/finance', ...staffOnly, financeRoutes);
app.use('/api/business/insights', ...staffOnly, insightsRoutes);
app.use('/api/business/surveys', ...staffOnly, surveysRoutes);
app.use('/api/business/bom', ...staffOnly, bomRoutes);
app.use('/api/business/catalog', ...staffOnly, catalogRoutes);
app.use('/api/business/price-list', ...staffOnly, priceListRoutes);
app.use('/api/business/assignments', ...staffOnly, assignmentsRoutes);
app.use('/api/business/team', ...staffOnly, teamRoutes);
app.use('/api/business/settings', ...staffOnly, settingsRoutes);
app.use('/api/business/tools', ...staffOnly, toolsRoutes);

app.use('/api/installer/jobs', ...installerAccess, installerJobsRoutes);
app.use('/api/installer/surveys', ...installerAccess, installerSurveyRoutes);

app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: {
      message: `Cannot ${req.method} ${req.originalUrl}`,
      status: 404
    }
  });
});

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('[Error]:', err.stack || err.message);
  const corsDenied = err?.message === 'Not allowed by CORS';
  res.status(corsDenied ? 403 : err.status || 500).json({
    error: {
      message: corsDenied
        ? 'Origin not allowed'
        : (ENV.isProduction ? 'Internal Server Error' : (err.message || 'Internal Server Error')),
      status: corsDenied ? 403 : err.status || 500
    }
  });
});

export default app;
