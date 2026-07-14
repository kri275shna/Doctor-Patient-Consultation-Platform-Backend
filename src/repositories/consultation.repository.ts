import { prisma } from '../config/database';
import { ConsultationStatus } from '@prisma/client';

export class ConsultationRepository {
  static async create(patientId: string, doctorId: string) {
    return prisma.consultation.create({
      data: {
        patientId,
        doctorId,
        status: ConsultationStatus.PENDING,
      },
    });
  }

  static async findById(id: string) {
    return prisma.consultation.findUnique({
      where: { id },
      include: {
        patient: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        doctor: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });
  }

  static async findAllForUser(
    userId: string,
    role: 'PATIENT' | 'DOCTOR',
    options: { page: number; limit: number; status?: ConsultationStatus }
  ) {
    const { page, limit, status } = options;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (status) {
      where.status = status;
    }

    if (role === 'PATIENT') {
      where.patientId = userId;
    } else {
      where.doctor = {
        userId: userId,
      };
    }

    const [consultations, total] = await Promise.all([
      prisma.consultation.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          patient: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          doctor: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
          },
        },
      }),
      prisma.consultation.count({ where }),
    ]);

    return { consultations, total };
  }

  static async updateStatus(id: string, status: ConsultationStatus) {
    return prisma.consultation.update({
      where: { id },
      data: { status },
    });
  }
}
