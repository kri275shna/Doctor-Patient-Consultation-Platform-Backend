import request from 'supertest';
import app from '../../src/app';
import { prisma } from '../../src/config/database';
import bcrypt from 'bcrypt';

jest.mock('../../src/config/database', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    refreshToken: {
      create: jest.fn(),
    },
  },
}));

describe('Auth API Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/auth/register', () => {
    it('should register a patient successfully', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.user.create as jest.Mock).mockResolvedValue({
        id: 'patient-id',
        name: 'Jane Doe',
        email: 'jane@example.com',
        role: 'PATIENT',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Jane Doe',
          email: 'jane@example.com',
          password: 'Password1!',
          role: 'PATIENT',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe('patient-id');
    });

    it('should return 400 Bad Request when password strength is insufficient', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Jane Doe',
          email: 'jane@example.com',
          password: '123',
          role: 'PATIENT',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Validation Error');
    });
  });

  describe('POST /api/auth/login', () => {
    it('should authenticate user and return accessToken', async () => {
      const hash = await bcrypt.hash('Password1!', 12);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'user-id',
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: hash,
        role: 'PATIENT',
      });
      (prisma.refreshToken.create as jest.Mock).mockResolvedValue({});

      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'jane@example.com',
          password: 'Password1!',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('accessToken');
    });

    it('should fail to login with invalid password', async () => {
      const hash = await bcrypt.hash('Password1!', 12);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'user-id',
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: hash,
        role: 'PATIENT',
      });

      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'jane@example.com',
          password: 'WrongPassword!',
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });
});
