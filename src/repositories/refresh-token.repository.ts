import { prisma } from '../config/database';

export class RefreshTokenRepository {
  static async create(userId: string, token: string, expiresAt: Date) {
    return prisma.refreshToken.create({
      data: {
        userId,
        token,
        expiresAt,
      },
    });
  }

  static async findByToken(token: string) {
    return prisma.refreshToken.findUnique({
      where: { token },
      include: { user: true },
    });
  }

  static async deleteByToken(token: string) {
    return prisma.refreshToken.delete({
      where: { token },
    }).catch(() => null); // Catch if already deleted
  }

  static async deleteByUserId(userId: string) {
    return prisma.refreshToken.deleteMany({
      where: { userId },
    });
  }
}
