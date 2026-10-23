import app from './app';
// import { initDatabase } from './config/supabase'; 

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Database connection verification could go here
    // await initDatabase();
    
    const server = app.listen(PORT, () => {
      console.log(`=================================`);
      console.log(`🚀 ApnaSolar API Server started!`);
      console.log(`🌍 Port: ${PORT}`);
      console.log(`🔗 Health: http://localhost:${PORT}/health`);
      console.log(`=================================`);
    });

    const shutdown = (signal: string) => {
      console.log(`\n🛑 Received ${signal}. Gracefully shutting down...`);
      server.close(() => {
        console.log('✅ HTTP server closed. Process terminated.');
        process.exit(0);
      });

      // Force shutdown after 10s timeout
      setTimeout(() => {
        console.error('⚠️ Could not close connections in time, forcefully shutting down');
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
