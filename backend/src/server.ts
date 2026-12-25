import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import app from './app';
import { env, validateEnvironment } from './config/env';
import { prisma } from './config/db';
import { logger } from './utils/logger';
import { initSocket } from './services/socketService';

const server = http.createServer(app);

const io = new SocketIOServer(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

initSocket(io);

const PORT = env.PORT;

const startServer = async () => {
  try {
    validateEnvironment();
    await prisma.$connect();
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown database startup error';
    logger.error(`Backend startup failed: ${message}`);
    await prisma.$disconnect();
    process.exitCode = 1;
    return;
  }

  server.listen(PORT, () => {
    logger.info(`SmartReply AI Backend server listening on port ${PORT}`);
    logger.info(`Health check: http://localhost:${PORT}/health`);
    logger.info(`Database health check: http://localhost:${PORT}/health/db`);
    logger.info(`Webhook endpoint: http://localhost:${PORT}/api/webhooks/whatsapp`);
    if (env.NODE_ENV === 'development') {
      logger.info(`Dev Simulator active: http://localhost:${PORT}/api/dev/simulate-message`);
    }
    logger.info(`OPENAI_API_KEY: ${env.OPENAI_API_KEY ? 'configured' : 'not configured'}`);
    logger.info(`WHATSAPP_ACCESS_TOKEN: ${env.WHATSAPP_ACCESS_TOKEN ? 'configured' : 'not configured'}`);
  });
};

const shutdown = () => {
  server.close(async () => {
    await prisma.$disconnect();
    logger.info('Backend server stopped and database connection closed.');
  });
};

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);

void startServer();
