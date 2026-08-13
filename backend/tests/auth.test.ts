import request from 'supertest';
import app from '../src/app';

// Mock Prisma
jest.mock('../src/config/db', () => ({
  prisma: {
    user: {
      findUnique: jest.fn().mockResolvedValue(null),
    },
  },
}));

describe('Auth Endpoints', () => {
  it('should return 400 if email or password missing', async () => {
    const res = await request(app).post('/api/auth/login').send({});
    expect(res.status).toBe(400);
  });

  it('should return 401 for invalid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nonexistent@smartreply.ai', password: 'wrong' });
    expect(res.status).toBe(401);
  });

  it('should return 401 when accessing protected route without token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});
