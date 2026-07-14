import { Router } from 'express';
import authRouter from './auth.routes';
import doctorRouter from './doctor.routes';
import consultationRouter from './consultation.routes';

const router = Router();

router.use('/auth', authRouter);
router.use('/doctors', doctorRouter);
router.use('/consultations', consultationRouter);

export default router;
