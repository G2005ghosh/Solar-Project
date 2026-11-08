import { ENV } from './config/env';
import app from './app';
import { closeDb, connectDb } from './config/db';
import { ensureSuperAdmin } from './config/bootstrapAdmin';
import { mailDeliveryMode, mailTransportConfig, verifyMailConnection } from './config/mail';
import { RATE_LIMIT } from './config/rateLimit';

const PORT = ENV.PORT;

const startServer = async () => {
  try {
    if (ENV.isProduction && mailDeliveryMode() === 'none') {
      throw new Error(
        'Refusing to start: email is not configured for production. Set EMAIL_* (Gmail) or SENDGRID_API_KEY in backend/.env.'
      );
    }

    await connectDb();
    const adminBootstrap = await ensureSuperAdmin();
    const mailVerify = await verifyMailConnection();

    const server = app.listen(PORT, () => {
      console.log(`=================================`);
      console.log(`ApnaSolar API Server started`);
      console.log(`Port: ${PORT}`);
      console.log(`Health: http://localhost:${PORT}/health`);
      if (!ENV.isProduction) {
        if (adminBootstrap.applied) {
          const adminEmail = (process.env.SUPER_ADMIN_EMAIL || '').trim();
          console.log(`Administrator: ${adminEmail || '(email not set)'} (SUPER_ADMIN_EMAIL in backend/.env)`);
          console.log(`Password: value of SUPER_ADMIN_PASSWORD in backend/.env (min 8 characters)`);
        } else {
          console.log(`Administrator bootstrap skipped: ${adminBootstrap.reason || 'check SUPER_ADMIN_* in .env'}`);
        }
      }
      const mailCfg = mailTransportConfig();
      const mode = mailDeliveryMode();
      if (mailCfg.configured) {
        const label = mailCfg.provider === 'sendgrid' ? 'SendGrid' : 'Gmail';
        console.log(
          `Email: SMTP ready (${label})${mailVerify.ok ? '' : ` — verify failed: ${mailVerify.error || 'unknown'}`}`
        );
      } else if (mode === 'dev-console') {
        console.log('Email: OTP codes print in this terminal (set EMAIL_* or SENDGRID_API_KEY for live mail)');
      } else {
        console.log('Email: unconfigured (OTP will fail in production)');
      }
      console.log(
        `Rate limits: global ${RATE_LIMIT.globalMax}/${RATE_LIMIT.globalWindowMin}m, auth ${RATE_LIMIT.authMax} fails/${RATE_LIMIT.authWindowMin}m (env AUTH_MAX=${RATE_LIMIT.authMaxConfigured}${ENV.isProduction ? '' : ', dev multiplier applied'})`
      );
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
