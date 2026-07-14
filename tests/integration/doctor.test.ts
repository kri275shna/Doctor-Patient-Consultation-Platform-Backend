import request from 'supertest';
import app from '../../src/app';
import { prisma } from '../../src/config/database';

jest.mock('../../src/config/database', () => ({
  prisma: {
    doctorProfile: {
      findMany: jest.fn(),
      count: jest.fn(),
      findUnique: jest.fn(),
    },
  },
}));

describe('Doctor API Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/doctors', () => {
    it('should return paginated doctors list successfully', async () => {
      (prisma.doctorProfile.findMany as jest.Mock).mockResolvedValue([
        {
          id: 'doc-profile-uuid',
          specialization: 'Pediatrics',
          yearsOfExperience: 5,
          createdAt: new Date(),
          user: {
            name: 'Dr. John',
            email: 'john@doc.com',
          },
        },
      ]);
      (prisma.doctorProfile.count as jest.Mock).mockResolvedValue(1);

      const res = await request(app).get('/api/doctors');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.doctors).toHaveLength(1);
      expect(res.body.data.meta.total).toBe(1);
    });
  });

  describe('GET /api/doctors/:id', () => {
    it('should fail with 400 when ID is not a valid UUID', async () => {
      const res = await request(app).get('/api/doctors/not-a-uuid');
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });
});
