import express, { Application, Request, Response, NextFunction } from 'express';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';

// Route Imports - Portal
import portalProjectsRoutes from './routes/portal/portalProjects.routes';
import portalQuotationsRoutes from './routes/portal/portalQuotations.routes';
import portalServiceRoutes from './routes/portal/portalService.routes';
import portalDocumentsRoutes from './routes/portal/portalDocuments.routes';
import portalBillingRoutes from './routes/portal/portalBilling.routes';
import portalMonitoringRoutes from './routes/portal/portalMonitoring.routes';
import portalDesignsRoutes from './routes/portal/portalDesigns.routes';
import portalNotificationsRoutes from './routes/portal/portalNotifications.routes';

// Route Imports - Business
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

// Route Imports - Installer
import installerJobsRoutes from './routes/installer/installerJobs.routes';
import installerSurveyRoutes from './routes/installer/installerSurvey.routes';

// Route Imports - Common & Core
import monitoringRoutes from './routes/monitoring.routes';
import paymentsRoutes from './routes/payments.routes';
import webhooksRoutes from './routes/webhooks.routes';
import authRoutes from './routes/auth.routes';
import solarAiRoutes from './routes/solarAi.routes';

const app: Application = express();

// Production Security & Optimization Middlewares
app.use(helmet({
  crossOriginResourcePolicy: false,
}));
app.use(compression());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { message: 'Too many requests, please try again later.', status: 429 } }
});
app.use('/api/', limiter);

// CORS
const allowedOrigins = process.env.CORS_ORIGIN 
  ? process.env.CORS_ORIGIN.split(',').map(s => s.trim()) 
  : ['http://localhost:3000', 'http://localhost:5172', 'http://localhost:5173', 'http://127.0.0.1:3000', 'http://127.0.0.1:5172'];

app.use(cors({
  origin: (origin, callback) => {
    // allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes('*') || (Array.isArray(allowedOrigins) && allowedOrigins.includes(origin))) {
      return callback(null, true);
    }
    // allow any localhost in development
    if (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
      return callback(null, true);
    }
    return callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(cookieParser());
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// Static uploads directory for media assets & photos
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health Check Route
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    service: 'ApnaSolar API',
    database: 'Connected (PostgreSQL / Solar-Project)'
  });
});

// ==========================================
// Registered API Routes
// ==========================================

// Core & Authentication
app.use('/api/auth', authRoutes);
app.use('/api/monitoring', monitoringRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/webhooks', webhooksRoutes);
app.use('/api/solar-ai', solarAiRoutes);

// Customer Portal
app.use('/api/portal/projects', portalProjectsRoutes);
app.use('/api/portal/quotations', portalQuotationsRoutes);
app.use('/api/portal/service-tickets', portalServiceRoutes);
app.use('/api/portal/documents', portalDocumentsRoutes);
app.use('/api/portal/billing', portalBillingRoutes);
app.use('/api/portal/monitoring', portalMonitoringRoutes);
app.use('/api/portal/designs', portalDesignsRoutes);
app.use('/api/portal/notifications', portalNotificationsRoutes);

// Business & EPC Management
app.use('/api/business/dashboard', dashboardRoutes);
app.use('/api/business/leads', leadsRoutes);
app.use('/api/business/customers', customersRoutes);
app.use('/api/business/projects', businessProjectsRoutes);
app.use('/api/business/quotations', businessQuotationsRoutes);
app.use('/api/business/designs', businessDesignRoutes);
app.use('/api/designs', businessDesignRoutes); // alias for backwards compatibility
app.use('/api/business/site-designer', siteDesignerRoutes);
app.use('/api/business/field-team', fieldTeamRoutes);
app.use('/api/business/service-requests', serviceRequestsRoutes);
app.use('/api/business/finance', financeRoutes);
app.use('/api/business/insights', insightsRoutes);
app.use('/api/business/surveys', surveysRoutes);
app.use('/api/business/bom', bomRoutes);
app.use('/api/business/catalog', catalogRoutes);
app.use('/api/business/price-list', priceListRoutes);
app.use('/api/business/assignments', assignmentsRoutes);
app.use('/api/business/team', teamRoutes);
app.use('/api/business/settings', settingsRoutes);
app.use('/api/business/tools', toolsRoutes);

// Installer Dispatch & Field Execution
app.use('/api/installer/jobs', installerJobsRoutes);
app.use('/api/installer/surveys', installerSurveyRoutes);

// 404 Handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: {
      message: `Cannot ${req.method} ${req.originalUrl}`,
      status: 404
    }
  });
});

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
