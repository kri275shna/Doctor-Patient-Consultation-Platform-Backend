import { Request, Response, NextFunction } from 'express';
import { DoctorService } from '../services/doctor.service';

export class DoctorController {
  static async getDoctors(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await DoctorService.getDoctors(req.query as any);
      res.status(200).json({
        success: true,
        statusCode: 200,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getDoctorById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const result = await DoctorService.getDoctorById(id);
      res.status(200).json({
        success: true,
        statusCode: 200,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}
