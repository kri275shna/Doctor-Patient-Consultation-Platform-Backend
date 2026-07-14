import { Router } from 'express';
import { Role } from '@prisma/client';
import { ConsultationController } from '../controllers/consultation.controller';
import { MessageController } from '../controllers/message.controller';
import { requireAuth, requireRole } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createConsultationSchema,
  getConsultationsQuerySchema,
  consultationIdParamSchema,
  updateConsultationStatusSchema,
} from '../validators/consultation.validator';
import { createMessageSchema, getMessagesQuerySchema } from '../validators/message.validator';

const router = Router();

/**
 * @openapi
 * /consultations:
 *   post:
 *     summary: Book a consultation
 *     description: Creates a new consultation booking in the PENDING state. Only accessible by Patients.
 *     tags:
 *       - Consultations
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - doctorId
 *             properties:
 *               doctorId:
 *                 type: string
 *                 format: uuid
 *                 example: 8c35d947-fcf8-4d51-9efb-3375c328dbf6
 *     responses:
 *       201:
 *         description: Consultation booking created successfully
 *       400:
 *         description: Invalid input parameters
 *       403:
 *         description: Access forbidden (e.g. user is a Doctor)
 *       404:
 *         description: Doctor not found
 */
router.post(
  '/',
  requireAuth,
  requireRole([Role.PATIENT]),
  validate('body', createConsultationSchema),
  ConsultationController.createConsultation
);

/**
 * @openapi
 * /consultations:
 *   get:
 *     summary: List consultations
 *     description: Retrieves a paginated list of consultations associated with the authenticated patient or doctor.
 *     tags:
 *       - Consultations
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, ACTIVE, COMPLETED]
 *         description: Filter consultations by status
 *     responses:
 *       200:
 *         description: Consultations list returned
 *       401:
 *         description: Unauthorized
 */
router.get(
  '/',
  requireAuth,
  validate('query', getConsultationsQuerySchema),
  ConsultationController.getConsultations
);

/**
 * @openapi
 * /consultations/{id}:
 *   get:
 *     summary: View consultation detail
 *     description: Retrieves detailed metadata for a specific consultation. Restends to assigned Patient or Doctor.
 *     tags:
 *       - Consultations
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Consultation details returned
 *       403:
 *         description: Forbidden (Not a participant)
 *       404:
 *         description: Consultation not found
 */
router.get(
  '/:id',
  requireAuth,
  validate('params', consultationIdParamSchema),
  ConsultationController.getConsultationById
);

/**
 * @openapi
 * /consultations/{id}/status:
 *   patch:
 *     summary: Update consultation status
 *     description: Changes state of booking. Allowed transitions are PENDING -> ACTIVE, PENDING -> COMPLETED, or ACTIVE -> COMPLETED. Only accessible by the assigned Doctor.
 *     tags:
 *       - Consultations
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [ACTIVE, COMPLETED]
 *                 example: ACTIVE
 *     responses:
 *       200:
 *         description: Consultation status updated successfully
 *       400:
 *         description: Invalid state transition or consultation is already completed
 *       403:
 *         description: Forbidden (Not the assigned doctor)
 *       404:
 *         description: Consultation not found
 */
router.patch(
  '/:id/status',
  requireAuth,
  requireRole([Role.DOCTOR]),
  validate('params', consultationIdParamSchema),
  validate('body', updateConsultationStatusSchema),
  ConsultationController.updateStatus
);

/**
 * @openapi
 * /consultations/{id}/messages:
 *   post:
 *     summary: Send message
 *     description: Sends a chat message. Access is restricted to the associated patient and doctor. Allowed ONLY if consultation status is ACTIVE.
 *     tags:
 *       - Chat
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - message
 *             properties:
 *               message:
 *                 type: string
 *                 example: Hello Doctor, I am experiencing a severe headache.
 *     responses:
 *       201:
 *         description: Message sent successfully
 *       400:
 *         description: Consultation is not in ACTIVE state
 *       403:
 *         description: Forbidden (Not a participant)
 *       404:
 *         description: Consultation not found
 */
router.post(
  '/:id/messages',
  requireAuth,
  validate('params', consultationIdParamSchema),
  validate('body', createMessageSchema),
  MessageController.sendMessage
);

/**
 * @openapi
 * /consultations/{id}/messages:
 *   get:
 *     summary: Fetch message history
 *     description: Returns paginated chat logs in chronological order. Restricted to the associated patient and doctor.
 *     tags:
 *       - Chat
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *     responses:
 *       200:
 *         description: Message history list returned
 *       403:
 *         description: Forbidden (Not a participant)
 *       404:
 *         description: Consultation not found
 */
router.get(
  '/:id/messages',
  requireAuth,
  validate('params', consultationIdParamSchema),
  validate('query', getMessagesQuerySchema),
  MessageController.getMessages
);

export default router;
