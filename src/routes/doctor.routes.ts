import { Router } from 'express';
import { DoctorController } from '../controllers/doctor.controller';
import { validate } from '../middleware/validate.middleware';
import { getDoctorsQuerySchema, getDoctorParamsSchema } from '../validators/doctor.validator';

const router = Router();

/**
 * @openapi
 * /doctors:
 *   get:
 *     summary: Browse available doctors
 *     description: Returns a paginated, sorted list of registered doctors. Can filter by specialization.
 *     tags:
 *       - Doctors
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Items per page
 *       - in: query
 *         name: specialization
 *         schema:
 *           type: string
 *         description: Filter doctors by specialization (case-insensitive)
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [yearsOfExperience, name, createdAt]
 *           default: yearsOfExperience
 *         description: Field to sort results by
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Sort order
 *     responses:
 *       200:
 *         description: Successfully fetched doctors list
 *       400:
 *         description: Invalid query parameters
 */
router.get('/', validate('query', getDoctorsQuerySchema), DoctorController.getDoctors);

/**
 * @openapi
 * /doctors/{id}:
 *   get:
 *     summary: Get doctor details
 *     description: Retrieves profile details of a specific doctor by their profile ID.
 *     tags:
 *       - Doctors
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Doctor profile ID
 *     responses:
 *       200:
 *         description: Doctor details retrieved successfully
 *       400:
 *         description: Invalid ID format
 *       404:
 *         description: Doctor profile not found
 */
router.get('/:id', validate('params', getDoctorParamsSchema), DoctorController.getDoctorById);

export default router;
