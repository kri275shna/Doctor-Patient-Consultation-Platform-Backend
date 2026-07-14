import { prisma } from '../config/database';

export class MessageRepository {
  static async create(consultationId: string, senderId: string, message: string) {
    return prisma.message.create({
      data: {
        consultationId,
        senderId,
        message,
      },
    });
  }

  static async findMany(consultationId: string, options: { page: number; limit: number }) {
    const { page, limit } = options;
    const skip = (page - 1) * limit;

    const [messages, total] = await Promise.all([
      prisma.message.findMany({
        where: { consultationId },
        skip,
        take: limit,
        orderBy: { timestamp: 'asc' },
        include: {
          sender: {
            select: {
              id: true,
              name: true,
              role: true,
            },
          },
        },
      }),
      prisma.message.count({
        where: { consultationId },
      }),
    ]);

    return { messages, total };
  }
}
