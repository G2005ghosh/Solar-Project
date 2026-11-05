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
