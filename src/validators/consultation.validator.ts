import { z } from 'zod';
import { ConsultationStatus } from '@prisma/client';

export const createConsultationSchema = z.object({
  doctorId: z.string().uuid('Invalid doctor profile ID format'),
});

export const getConsultationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  status: z.enum([ConsultationStatus.PENDING, ConsultationStatus.ACTIVE, ConsultationStatus.COMPLETED]).optional(),
});

export const consultationIdParamSchema = z.object({
  id: z.string().uuid('Invalid consultation ID format'),
});

export const updateConsultationStatusSchema = z.object({
  status: z.enum([ConsultationStatus.ACTIVE, ConsultationStatus.COMPLETED]),
});
export type CreateConsultationInput = z.infer<typeof createConsultationSchema>;
export type GetConsultationsQuery = z.infer<typeof getConsultationsQuerySchema>;
export type ConsultationIdParam = z.infer<typeof consultationIdParamSchema>;
export type UpdateConsultationStatusInput = z.infer<typeof updateConsultationStatusSchema>;
