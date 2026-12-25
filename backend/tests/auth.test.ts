import request from 'supertest';
import app from '../src/app';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../src/config/env';
import { prisma } from '../src/config/db';

// Mock Prisma
jest.mock('../src/config/db', () => ({
  prisma: {
    user: {
      findUnique: jest.fn().mockResolvedValue(null),
    },
    $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
  },
}));

describe('Auth Endpoints', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    env.JWT_SECRET = env.JWT_SECRET || 'test-only-jwt-secret';
  });

  it('should return 400 if email or password missing', async () => {
    const res = await request(app).post('/api/auth/login').send({});
    expect(res.status).toBe(400);
  });

  it('should return 400 for an invalid email address', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'invalid-email', password: 'password' });
    expect(res.status).toBe(400);
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });

  it('should return 401 for invalid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nonexistent@smartreply.ai', password: 'wrong' });
    expect(res.status).toBe(401);
  });

  it('should return 401 when an existing user enters the wrong password', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValueOnce({
      id: 'user-id',
      email: 'admin@smartreply.ai',
      password: await bcrypt.hash('correct-password', 10),
      name: 'SmartReply Admin',
      role: 'ADMIN',
    });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@smartreply.ai', password: 'wrong-password' });
    expect(res.status).toBe(401);
  });

  it('should compare the password hash, issue a JWT, and authenticate /me', async () => {
    const password = 'correct-password';
    const user = {
      id: 'user-id',
      email: 'admin@smartreply.ai',
      password: await bcrypt.hash(password, 10),
      name: 'SmartReply Admin',
      role: 'ADMIN',
      createdAt: new Date(),
    };
    (prisma.user.findUnique as jest.Mock)
      .mockResolvedValueOnce(user)
      .mockResolvedValueOnce({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        createdAt: user.createdAt,
      });

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: ' ADMIN@SMARTREPLY.AI ', password });

    expect(login.status).toBe(200);
    expect(login.body.user).toMatchObject({
      id: user.id,
      email: user.email,
      role: user.role,
    });
    expect(typeof login.body.token).toBe('string');
    expect(jwt.verify(login.body.token, env.JWT_SECRET)).toMatchObject({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${login.body.token}`);
    expect(me.status).toBe(200);
    expect(me.body.user).toMatchObject({ id: user.id, email: user.email });
  });

  it('should allow an agent account to authenticate with the AGENT role', async () => {
    const password = 'agent-password';
    (prisma.user.findUnique as jest.Mock).mockResolvedValueOnce({
      id: 'agent-id',
      email: 'agent@smartreply.ai',
      password: await bcrypt.hash(password, 10),
      name: 'SmartReply Agent',
      role: 'AGENT',
    });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'agent@smartreply.ai', password });

    expect(res.status).toBe(200);
    expect(jwt.verify(res.body.token, env.JWT_SECRET)).toMatchObject({
      userId: 'agent-id',
      role: 'AGENT',
    });
  });

  it('should return a server error when the database query fails', async () => {
    (prisma.user.findUnique as jest.Mock).mockRejectedValueOnce(new Error('database offline'));
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@smartreply.ai', password: 'password' });
    expect(res.status).toBe(500);
  });

  it('should return 401 when accessing protected route without token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('should expose an explicit database health check', async () => {
    const res = await request(app).get('/health/db');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'connected', database: 'postgresql' });
  });

  it('should report the database health check as unavailable on query failure', async () => {
    (prisma.$queryRaw as jest.Mock).mockRejectedValueOnce(new Error('database offline'));
    const res = await request(app).get('/health/db');
    expect(res.status).toBe(503);
    expect(res.body.status).toBe('unavailable');
  });
});
