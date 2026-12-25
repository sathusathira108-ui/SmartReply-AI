import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import { prisma } from './config/db';
import { errorHandler } from './middleware/errorMiddleware';
import { apiRateLimiter } from './middleware/rateLimiter';

// Route imports
import authRoutes from './routes/authRoutes';
import webhookRoutes from './routes/webhookRoutes';
import devRoutes from './routes/devRoutes';
import conversationRoutes from './routes/conversationRoutes';
import customerRoutes from './routes/customerRoutes';
import faqRoutes from './routes/faqRoutes';
import knowledgeRoutes from './routes/knowledgeRoutes';
import orderRoutes from './routes/orderRoutes';
import escalationRoutes from './routes/escalationRoutes';
import analyticsRoutes from './routes/analyticsRoutes';
import settingsRoutes from './routes/settingsRoutes';

const app = express();

// CRITICAL: Configure Express to trust ngrok reverse proxy
// This allows Express to properly parse X-Forwarded-For header from ngrok
// Must be set BEFORE express-rate-limit middleware
app.set('trust proxy', 1); // Trust the first proxy in the chain (ngrok)

// Security and utility middleware
app.use(helmet());
app.use(
  cors({
    origin: '*', // Allow frontend connection
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Apply rate limiter to general API routes
app.use('/api', apiRateLimiter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'SmartReply AI WhatsApp Platform',
    env: env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

app.get('/health/db', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.json({ status: 'connected', database: 'postgresql' });
  } catch {
    return res.status(503).json({
      status: 'unavailable',
      database: 'postgresql',
      error: 'Database connection failed. Check DATABASE_URL and DIRECT_URL.',
    });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/webhooks', webhookRoutes);

// Dev simulator route (enabled when NODE_ENV === 'development' or 'test')
if (env.NODE_ENV === 'development' || env.NODE_ENV === 'test') {
  app.use('/api/dev', devRoutes);
}

app.use('/api/conversations', conversationRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/faqs', faqRoutes);
app.use('/api/knowledge', knowledgeRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/escalations', escalationRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/settings', settingsRoutes);

// Error handling middleware
app.use(errorHandler);

export default app;
