import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import app from './app';
import { env } from './config/env';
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

server.listen(PORT, () => {
  logger.info(`🚀 SmartReply AI Backend server listening on port ${PORT}`);
  logger.info(`🔗 Health check: http://localhost:${PORT}/health`);
  logger.info(`💬 Webhook endpoint: http://localhost:${PORT}/api/webhooks/whatsapp`);
  if (env.NODE_ENV === 'development') {
    logger.info(`⚡ Dev Simulator active: http://localhost:${PORT}/api/dev/simulate-message`);
  }

  // Log configuration status (without printing secret values)
  logger.info('\n📋 Configuration Status:');
  logger.info(`   NODE_ENV: ${env.NODE_ENV}`);
  logger.info(`   OPENAI_API_KEY: ${env.OPENAI_API_KEY ? '✅ Configured' : '❌ NOT configured'}`);
  logger.info(`   OPENAI_BASE_URL: ${env.OPENAI_BASE_URL || '❌ NOT configured (using default)'}`);
  logger.info(`   OPENAI_MODEL: ${env.OPENAI_MODEL || 'N/A'}`);
  logger.info(`   WHATSAPP_ACCESS_TOKEN: ${env.WHATSAPP_ACCESS_TOKEN ? '✅ Configured' : '❌ NOT configured'}`);
  logger.info(`   WHATSAPP_PHONE_NUMBER_ID: ${env.WHATSAPP_PHONE_NUMBER_ID || '❌ NOT configured'}`);
  logger.info(`   WHATSAPP_BUSINESS_ACCOUNT_ID: ${env.WHATSAPP_BUSINESS_ACCOUNT_ID || '❌ NOT configured'}`);
  logger.info(`   DATABASE_URL: ${env.DATABASE_URL ? '✅ Configured' : '❌ NOT configured'}`);
  logger.info('');
});
