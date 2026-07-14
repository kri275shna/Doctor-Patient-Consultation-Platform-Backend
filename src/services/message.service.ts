import { MessageRepository } from '../repositories/message.repository';
import { ConsultationRepository } from '../repositories/consultation.repository';
import { ConsultationStatus } from '@prisma/client';
import { NotFoundError, ForbiddenError, BadRequestError } from '../utils/app-error';
import { CONSTANTS } from '../constants';
import { SocketService } from './socket.service';

export class MessageService {
  static async sendMessage(
    consultationId: string,
    senderId: string,
    role: 'PATIENT' | 'DOCTOR',
    messageText: string
  ) {
    const consultation = await ConsultationRepository.findById(consultationId);
    if (!consultation) {
      throw new NotFoundError(CONSTANTS.ERRORS.CONSULTATION_NOT_FOUND);
    }

    if (role === 'PATIENT') {
      if (consultation.patientId !== senderId) {
        throw new ForbiddenError(CONSTANTS.ERRORS.FORBIDDEN);
      }
    } else {
      if (consultation.doctor.userId !== senderId) {
        throw new ForbiddenError(CONSTANTS.ERRORS.FORBIDDEN);
      }
    }

    if (consultation.status !== ConsultationStatus.ACTIVE) {
      throw new BadRequestError(CONSTANTS.ERRORS.CHAT_NOT_ACTIVE);
    }

    const message = await MessageRepository.create(consultationId, senderId, messageText);

    SocketService.sendMessageToRoom(consultationId, {
      id: message.id,
      consultationId: message.consultationId,
      senderId: message.senderId,
      message: message.message,
      timestamp: message.timestamp,
    });

    return message;
  }

  static async getMessages(
    consultationId: string,
    userId: string,
    role: 'PATIENT' | 'DOCTOR',
    options: { page: number; limit: number }
  ) {
    const consultation = await ConsultationRepository.findById(consultationId);
    if (!consultation) {
      throw new NotFoundError(CONSTANTS.ERRORS.CONSULTATION_NOT_FOUND);
    }

    if (role === 'PATIENT') {
      if (consultation.patientId !== userId) {
        throw new ForbiddenError(CONSTANTS.ERRORS.FORBIDDEN);
      }
    } else {
      if (consultation.doctor.userId !== userId) {
        throw new ForbiddenError(CONSTANTS.ERRORS.FORBIDDEN);
      }
    }

    const { messages, total } = await MessageRepository.findMany(consultationId, options);

    return {
      messages,
      meta: {
        total,
        page: options.page,
        limit: options.limit,
        totalPages: Math.ceil(total / options.limit),
      },
    };
  }
}
