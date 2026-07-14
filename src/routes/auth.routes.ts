import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { validate } from '../middleware/validate.middleware';
import { registerSchema, loginSchema } from '../validators/auth.validator';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

/**
 * @openapi
 * /auth/register:
 *   post:
 *     summary: Register a new user
 *     description: Registers a new patient or doctor. If doctor, creates the corresponding profile record.
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *               - role
 *             properties:
 *               name:
 *                 type: string
 *                 example: Dr. Elizabeth Blackwell
 *               email:
 *                 type: string
 *                 example: elizabeth.blackwell@clinic.com
 *               password:
 *                 type: string
 *                 example: Password123!
 *               role:
 *                 type: string
 *                 enum: [PATIENT, DOCTOR]
 *                 example: DOCTOR
 *               specialization:
 *                 type: string
 *                 description: Required if role is DOCTOR
 *                 example: Internal Medicine
 *               yearsOfExperience:
 *                 type: integer
 *                 description: Required if role is DOCTOR
 *                 example: 10
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: Validation failure
 *       409:
 *         description: Email is already registered
 */
router.post('/register', validate('body', registerSchema), AuthController.register);

/**
 * @openapi
 * /auth/login:
 *   post:
 *     summary: Authenticate user
 *     description: Checks credentials and sets HttpOnly session cookie.
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: elizabeth.blackwell@clinic.com
 *               password:
 *                 type: string
 *                 example: Password123!
 *     responses:
 *       200:
 *         description: Logged in successfully
 *       401:
 *         description: Invalid credentials
 */
router.post('/login', validate('body', loginSchema), AuthController.login);

/**
 * @openapi
 * /auth/refresh:
 *   post:
 *     summary: Refresh access token
 *     description: Takes the refresh cookie and issues a new access token.
 *     tags:
 *       - Authentication
 *     responses:
 *       200:
 *         description: Token refreshed
 *       401:
 *         description: Expired or missing session
 */
router.post('/refresh', AuthController.refresh);

/**
 * @openapi
 * /auth/logout:
 *   post:
 *     summary: Log out user
 *     description: Clears HttpOnly refresh cookie and deletes session from database.
 *     tags:
 *       - Authentication
 *     responses:
 *       200:
 *         description: Logged out successfully
 */
router.post('/logout', AuthController.logout);

/**
 * @openapi
 * /auth/profile:
 *   get:
 *     summary: Get user profile
 *     description: Retrieves details of currently logged-in user.
 *     tags:
 *       - Authentication
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile details returned
 *       401:
 *         description: Unauthorized
 */
router.get('/profile', requireAuth, AuthController.profile);

export default router;
