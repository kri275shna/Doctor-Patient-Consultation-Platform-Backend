import { prisma } from '../config/database';

export class DoctorRepository {
  static async findAll(options: {
    page: number;
    limit: number;
    specialization?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const { page, limit, specialization, sortBy = 'yearsOfExperience', sortOrder = 'desc' } = options;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (specialization) {
      where.specialization = {
        contains: specialization,
        mode: 'insensitive',
      };
    }

    let orderBy: any = {};
    if (sortBy === 'name') {
      orderBy = {
        user: {
          name: sortOrder,
        },
      };
    } else {
      orderBy = {
        [sortBy]: sortOrder,
      };
    }

    const [doctors, total] = await Promise.all([
      prisma.doctorProfile.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          user: {
            select: {
              name: true,
              email: true,
            },
          },
        },
      }),
      prisma.doctorProfile.count({ where }),
    ]);

    return { doctors, total };
  }

  static async findById(id: string) {
    return prisma.doctorProfile.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });
  }

  static async findByUserId(userId: string) {
    return prisma.doctorProfile.findUnique({
      where: { userId },
    });
  }
}
