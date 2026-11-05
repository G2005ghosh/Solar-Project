import { ENV } from './config/env';
import app from './app';
import { closeDb, connectDb } from './config/db';

const PORT = ENV.PORT;

const startServer = async () => {
  try {
    await connectDb();

    const server = app.listen(PORT, () => {
      console.log(`=================================`);
      console.log(`ApnaSolar API Server started`);
      console.log(`Port: ${PORT}`);
      console.log(`Health: http://localhost:${PORT}/health`);
      console.log(`=================================`);
      // #region agent log
      fetch('http://127.0.0.1:7580/ingest/10490f35-be1e-41d5-8a72-d673d710d488',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'e5dfa1'},body:JSON.stringify({sessionId:'e5dfa1',runId:'post-fix',hypothesisId:'A',location:'backend/src/server.ts:listen',message:'API server started',data:{port:String(PORT),nodeEnv:ENV.NODE_ENV,jwtLen:ENV.JWT_SECRET.length,dbHostPresent:Boolean(ENV.DATABASE_URL)},timestamp:Date.now()})}).catch(()=>{});
      // #endregion
    });

    const shutdown = (signal: string) => {
      console.log(`Received ${signal}. Gracefully shutting down...`);
      server.close(() => {
        closeDb()
          .catch(() => undefined)
          .finally(() => {
            process.exit(0);
          });
      });

      setTimeout(() => {
        console.error('Could not close connections in time, forcefully shutting down');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
