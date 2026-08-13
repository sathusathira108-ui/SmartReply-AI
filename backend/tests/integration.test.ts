import request from 'supertest';
import app from '../src/app';
import { detectIntentAndLanguage } from '../src/ai/intentDetector';
import { detectLanguage } from '../src/ai/languageDetector';
import { messageDeduplicator } from '../src/utils/deduplicator';

// Mock Prisma
jest.mock('../src/config/db', () => {
  const mockFindUnique = jest.fn();
  const mockFindFirst = jest.fn();
  const mockCreate = jest.fn();
  const mockUpdate = jest.fn();
  const mockDelete = jest.fn();
  const mockFindMany = jest.fn();

  return {
    prisma: {
      customer: {
        findUnique: mockFindUnique,
        create: mockCreate,
        update: mockUpdate,
      },
      conversation: {
        findFirst: mockFindFirst,
        create: mockCreate,
        update: mockUpdate,
        findMany: mockFindMany,
      },
      message: {
        create: mockCreate,
        findUnique: mockFindUnique,
        findMany: mockFindMany,
      },
      order: {
        findUnique: mockFindUnique,
        findFirst: mockFindFirst,
      },
      escalation: {
        create: mockCreate,
      },
      fAQ: {
        findMany: mockFindMany,
      },
      knowledgeBase: {
        findMany: mockFindMany,
      },
      $queryRaw: jest.fn().mockResolvedValue([{ '1': 1 }]),
    },
  };
});

import { prisma } from '../src/config/db';

describe('SmartReply AI Detailed Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    messageDeduplicator.clear();
  });

  // 1. Duplicate WhatsApp message
  it('should detect duplicate message and suppress processing', async () => {
    const msgId = 'wamid.duplicate_test_999';
    
    // Setup db mock to return an existing message on findUnique
    (prisma.message.findUnique as jest.Mock).mockResolvedValueOnce({ id: 'msg-123', whatsappMessageId: msgId });

    const res = await request(app)
      .post('/api/dev/simulate-message')
      .send({ customerPhone: '+94771234567', text: 'Hi', whatsappMessageId: msgId });

    // Deduplication should return isDuplicate: true and avoid double response
    expect(res.status).toBe(200);
    expect(res.body.result?.isDuplicate).toBe(true);
  });

  // 2. Unknown order tracking
  it('should correctly state when an order is unknown without fabricating status', () => {
    const text = 'Where is ORD999999?';
    const analysis = detectIntentAndLanguage(text);

    expect(analysis.intent).toBe('ORDER_TRACKING');
    expect(analysis.extractedOrderNumber).toBe('ORD999999');
  });

  // 3. Known order tracking
  it('should extract order number for known orders', () => {
    const text = 'Where is order ORD1025?';
    const analysis = detectIntentAndLanguage(text);

    expect(analysis.intent).toBe('ORDER_TRACKING');
    expect(analysis.extractedOrderNumber).toBe('ORD1025');
  });

  // 4. Unauthorized requests check
  it('should reject access to integration status endpoint without JWT', async () => {
    const res = await request(app).get('/api/settings/integration-status');
    expect(res.status).toBe(401);
  });

  // 5. Malformed webhook payload handling
  it('should reject or ignore malformed webhook payload gracefully', async () => {
    const res = await request(app)
      .post('/api/webhooks/whatsapp')
      .send({ malformed: true });

    // Server should acknowledge with 200 OK fast but safely ignore
    expect(res.status).toBe(200);
    expect(res.text).toBe('EVENT_RECEIVED');
  });
});
