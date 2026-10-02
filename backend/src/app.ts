import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import designRoutes from './routes/business/designs.routes';

const app: Application = express();

// Core Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check Route (Used to ensure the API is running)
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    service: 'SolarX API'
  });
});

// ==========================================
// Registered API Routes
// ==========================================
// Connecting the new design submission route!
app.use('/api/designs', designRoutes);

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
