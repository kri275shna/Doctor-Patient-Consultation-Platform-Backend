import { z } from 'zod';

export const getDoctorsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  specialization: z.string().optional(),
  sortBy: z.enum(['yearsOfExperience', 'name', 'createdAt']).default('yearsOfExperience'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export const getDoctorParamsSchema = z.object({
  id: z.string().uuid('Invalid doctor profile ID format'),
});
export type GetDoctorsQuery = z.infer<typeof getDoctorsQuerySchema>;
export type GetDoctorParams = z.infer<typeof getDoctorParamsSchema>;
