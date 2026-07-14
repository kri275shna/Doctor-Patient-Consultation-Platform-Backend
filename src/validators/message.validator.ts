import { z } from 'zod';

export const createMessageSchema = z.object({
  message: z.string().trim().min(1, 'Message content cannot be empty').max(2000, 'Message content cannot exceed 2000 characters'),
});

export const getMessagesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(200).default(50),
});
export type CreateMessageInput = z.infer<typeof createMessageSchema>;
export type GetMessagesQuery = z.infer<typeof getMessagesQuerySchema>;
