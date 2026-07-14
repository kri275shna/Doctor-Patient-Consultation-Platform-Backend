import { prisma } from '../config/database';
import { Role, User } from '@prisma/client';

export class UserRepository {
  static async findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
      include: { doctorProfile: true },
    });
  }

  static async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      include: { doctorProfile: true },
    });
  }

  static async createPatient(data: { name: string; email: string; passwordHash: string }): Promise<User> {
    return prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: data.passwordHash,
        role: Role.PATIENT,
      },
    });
  }

  static async createDoctor(data: {
    name: string;
    email: string;
    passwordHash: string;
    specialization: string;
    yearsOfExperience: number;
  }): Promise<User> {
    return prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: data.name,
          email: data.email,
          password: data.passwordHash,
          role: Role.DOCTOR,
        },
      });

      await tx.doctorProfile.create({
        data: {
          userId: user.id,
          specialization: data.specialization,
          yearsOfExperience: data.yearsOfExperience,
        },
      });

      return user;
    });
  }
}
