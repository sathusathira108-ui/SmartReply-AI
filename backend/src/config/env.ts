import dotenv from 'dotenv';
import path from 'path';

// Load .env from backend directory
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const env = {
  PORT: parseInt(process.env.PORT || '5000', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  DATABASE_URL: process.env.DATABASE_URL?.trim() || '',
  DIRECT_URL: process.env.DIRECT_URL?.trim() || '',
  JWT_SECRET: process.env.JWT_SECRET || '',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || '',
  OPENAI_MODEL: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  OPENAI_BASE_URL: process.env.OPENAI_BASE_URL || '',
  
  WHATSAPP_ACCESS_TOKEN: (process.env.WHATSAPP_ACCESS_TOKEN || '').trim(),
  WHATSAPP_PHONE_NUMBER_ID: (process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim(),
  WHATSAPP_BUSINESS_ACCOUNT_ID: (process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || '').trim(),
  WHATSAPP_VERIFY_TOKEN: (process.env.WHATSAPP_VERIFY_TOKEN || 'smartreply_verify_token_secret').trim(),
  META_APP_SECRET: (process.env.META_APP_SECRET || '').trim(),
  
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:3000',
  BACKEND_URL: process.env.BACKEND_URL || 'http://localhost:5000',
};

export const validateEnvironment = () => {
  const missing = ['DATABASE_URL', 'DIRECT_URL', 'JWT_SECRET'].filter(
    (name) => !process.env[name]?.trim()
  );

  if (missing.length > 0) {
    throw new Error(`Missing required backend environment variables: ${missing.join(', ')}`);
  }

  for (const name of ['DATABASE_URL', 'DIRECT_URL'] as const) {
    let url: URL;
    try {
      url = new URL(env[name]);
    } catch {
      throw new Error(`${name} must be a valid PostgreSQL connection URL.`);
    }

    if (url.protocol !== 'postgres:' && url.protocol !== 'postgresql:') {
      throw new Error(`${name} must use the PostgreSQL protocol.`);
    }
  }
};
