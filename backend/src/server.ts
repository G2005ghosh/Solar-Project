import app from './app';
// import { initDatabase } from './config/supabase'; 

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Database connection verification could go here
    // await initDatabase();
    
    app.listen(PORT, () => {
      console.log(`=================================`);
      console.log(`🚀 SolarX API Server started!`);
      console.log(`🌍 Port: ${PORT}`);
      console.log(`🔗 Health: http://localhost:${PORT}/health`);
      console.log(`=================================`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
