import { Response } from 'express';
import { prisma } from '../config/db';
import { env } from '../config/env';
import OpenAI from 'openai';
import axios from 'axios';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { logger } from '../utils/logger';
import { getIO } from '../services/socketService';

export const getIntegrationStatus = async (req: AuthenticatedRequest, res: Response) => {
  let dbStatus: 'CONNECTED' | 'ERROR' = 'ERROR';
  let dbDetails = '';
  
  let groqStatus: 'CONNECTED' | 'NOT_CONFIGURED' | 'ERROR' = 'NOT_CONFIGURED';
  let groqDetails = '';
  
  let whatsappStatus: 'CONNECTED' | 'CONFIGURED_NOT_VERIFIED' | 'NOT_CONFIGURED' | 'ERROR' = 'NOT_CONFIGURED';
  let whatsappDetails = '';
  
  let socketStatus: 'CONNECTED' | 'ERROR' = 'ERROR';

  // 1. Database Check
  try {
    await prisma.$queryRaw`SELECT 1`;
    dbStatus = 'CONNECTED';
    dbDetails = 'PostgreSQL connection successful';
  } catch (error: any) {
    logger.debug('Integration check: Database offline', error.message);
    dbStatus = 'ERROR';
    dbDetails = error.message || 'PostgreSQL connection failed';
  }

  // 2. Groq AI Check
  if (env.OPENAI_API_KEY) {
    try {
      const openai = new OpenAI({
        apiKey: env.OPENAI_API_KEY,
        timeout: 3000,
        ...(env.OPENAI_BASE_URL ? { baseURL: env.OPENAI_BASE_URL } : {}),
      });
      // Perform a lightweight check (listing models) to verify api key validity
      await openai.models.list();
      groqStatus = 'CONNECTED';
      groqDetails = `Model: ${env.OPENAI_MODEL}, Endpoint: ${env.OPENAI_BASE_URL || 'https://api.openai.com/v1'}`;
    } catch (error: any) {
      logger.debug('Integration check: Groq connection failed', error.message);
      groqStatus = 'ERROR';
      groqDetails = error.message || 'Groq API connection failed';
    }
  } else {
    groqDetails = 'OPENAI_API_KEY not configured';
  }

  // 3. WhatsApp Check
  const hasAccessToken = !!env.WHATSAPP_ACCESS_TOKEN;
  const hasPhoneId = !!env.WHATSAPP_PHONE_NUMBER_ID;
  const hasBusinessAccountId = !!env.WHATSAPP_BUSINESS_ACCOUNT_ID;
  const hasVerifyToken = !!env.WHATSAPP_VERIFY_TOKEN;

  if (hasAccessToken && hasPhoneId && hasBusinessAccountId) {
    try {
      // Perform an actual Meta API interaction check
      const url = `https://graph.facebook.com/v25.0/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
      await axios.get(url, {
        headers: { Authorization: `Bearer ${env.WHATSAPP_ACCESS_TOKEN}` },
        timeout: 3000,
      });
      whatsappStatus = 'CONNECTED';
      whatsappDetails = `Phone Number ID: ${env.WHATSAPP_PHONE_NUMBER_ID}, Webhook verification: ${hasVerifyToken ? 'configured' : 'missing'}`;
    } catch (error: any) {
      logger.debug('Integration check: WhatsApp configuration exists but Meta API verification failed', error.message);
      whatsappStatus = 'CONFIGURED_NOT_VERIFIED';
      whatsappDetails = `Meta API verification failed: ${error.response?.status || error.message}. Check token validity.`;
    }
  } else {
    if (hasAccessToken || hasPhoneId || hasBusinessAccountId) {
      whatsappStatus = 'CONFIGURED_NOT_VERIFIED';
      whatsappDetails = `Partial configuration. Missing: ${!hasAccessToken ? 'token' : ''} ${!hasPhoneId ? 'phone_id' : ''} ${!hasBusinessAccountId ? 'account_id' : ''}`;
    } else {
      whatsappDetails = 'Environment variables not configured. Set WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID, and WHATSAPP_BUSINESS_ACCOUNT_ID to connect.';
    }
  }

  // 4. Socket.IO status check
  const io = getIO();
  if (io) {
    socketStatus = 'CONNECTED';
  } else {
    socketStatus = 'ERROR';
  }

  return res.json({
    timestamp: new Date().toISOString(),
    environment: env.NODE_ENV,
    services: {
      database: {
        status: dbStatus,
        details: dbDetails,
      },
      groq: {
        status: groqStatus,
        details: groqDetails,
        configured: !!env.OPENAI_API_KEY,
      },
      whatsapp: {
        status: whatsappStatus,
        details: whatsappDetails,
        configured: hasAccessToken && hasPhoneId && hasBusinessAccountId,
        verifyToken: hasVerifyToken,
      },
      socket: {
        status: socketStatus,
      },
    },
    webhook: {
      path: '/api/webhooks/whatsapp',
      callbackUrl: `${env.BACKEND_URL}/api/webhooks/whatsapp`,
      verifyTokenConfigured: hasVerifyToken,
    },
  });
};

