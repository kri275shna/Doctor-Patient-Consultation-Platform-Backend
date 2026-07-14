import { Request, Response, NextFunction } from 'express';
import { ConsultationService } from '../services/consultation.service';
import { ConsultationStatus } from '@prisma/client';

export class ConsultationController {
  static async createConsultation(req: Request, res: Response, next: NextFunction) {
    try {
      const patientId = req.user!.userId;
      const { doctorId } = req.body;
      const consultation = await ConsultationService.createConsultation(patientId, doctorId);
      res.status(201).json({
        success: true,
        statusCode: 201,
        message: 'Consultation booking created successfully',
        data: consultation,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getConsultations(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const role = req.user!.role;
      const query = req.query as any;

      const result = await ConsultationService.getConsultationsForUser(userId, role, query);
      res.status(200).json({
        success: true,
        statusCode: 200,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getConsultationById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const userId = req.user!.userId;
      const role = req.user!.role;

      const consultation = await ConsultationService.getConsultationById(id, userId, role);
      res.status(200).json({
        success: true,
        statusCode: 200,
        data: consultation,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const userId = req.user!.userId;

      const consultation = await ConsultationService.updateConsultationStatus(
        id,
        userId,
        status as ConsultationStatus
      );

      res.status(200).json({
        success: true,
        statusCode: 200,
        message: `Consultation status updated to ${status}`,
        data: consultation,
      });
    } catch (error) {
      next(error);
    }
  }
}
