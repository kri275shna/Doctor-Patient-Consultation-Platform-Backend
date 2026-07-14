import { Request, Response, NextFunction } from 'express';
import { MessageService } from '../services/message.service';

export class MessageController {
  static async sendMessage(req: Request, res: Response, next: NextFunction) {
    try {
      const consultationId = req.params.id;
      const senderId = req.user!.userId;
      const role = req.user!.role;
      const { message } = req.body;

      const result = await MessageService.sendMessage(consultationId, senderId, role, message);
      res.status(201).json({
        success: true,
        statusCode: 201,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getMessages(req: Request, res: Response, next: NextFunction) {
    try {
      const consultationId = req.params.id;
      const userId = req.user!.userId;
      const role = req.user!.role;
      const { page, limit } = req.query as any;

      const result = await MessageService.getMessages(consultationId, userId, role, {
        page: Number(page),
        limit: Number(limit),
      });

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
