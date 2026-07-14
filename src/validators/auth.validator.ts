import { z } from 'zod';
import { Role } from '@prisma/client';

export const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(100),
    email: z.string().email('Invalid email format').toLowerCase(),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number')
      .regex(/[^a-zA-Z0-9]/, 'Password must contain at least one special character'),
    role: z.enum([Role.PATIENT, Role.DOCTOR]),
    specialization: z.string().min(2, 'Specialization must be at least 2 characters').optional(),
    yearsOfExperience: z.coerce.number().int().min(0, 'Years of experience cannot be negative').optional(),
  })
  .refine(
    (data) => {
      if (data.role === Role.DOCTOR) {
        return !!data.specialization && data.yearsOfExperience !== undefined;
      }
      return true;
    },
    {
      message: 'Specialization and years of experience are required for doctors',
      path: ['specialization'],
    }
  );

export const loginSchema = z.object({
  email: z.string().email('Invalid email format').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
