import request from 'supertest';
import app from '../src/app';

// Mock Prisma
jest.mock('../src/config/db', () => ({
  prisma: {
    message: {
      updateMany: jest.fn().mockResolvedValue({ count: 0 }),
      findUnique: jest.fn().mockResolvedValue(null),
    },
  },
}));

describe('WhatsApp Webhook Endpoints', () => {
  it('should verify webhook challenge when verify token matches', async () => {
    const res = await request(app)
      .get('/api/webhooks/whatsapp')
      .query({
        'hub.mode': 'subscribe',
        'hub.verify_token': 'smartreply_verify_token_secret',
        'hub.challenge': 'CHALLENGE_TEST_123',
      });

    expect(res.status).toBe(200);
    expect(res.text).toBe('CHALLENGE_TEST_123');
  });

  it('should reject webhook challenge when verify token mismatches', async () => {
    const res = await request(app)
      .get('/api/webhooks/whatsapp')
      .query({
        'hub.mode': 'subscribe',
        'hub.verify_token': 'WRONG_TOKEN',
        'hub.challenge': 'CHALLENGE_TEST_123',
      });

    expect(res.status).toBe(403);
  });

  it('should respond 200 EVENT_RECEIVED for incoming POST webhook', async () => {
    const res = await request(app)
      .post('/api/webhooks/whatsapp')
      .send({ object: 'whatsapp_business_account', entry: [] });

    expect(res.status).toBe(200);
    expect(res.text).toBe('EVENT_RECEIVED');
  });
});
