import { ConsultationRepository } from '../repositories/consultation.repository';
import { DoctorRepository } from '../repositories/doctor.repository';
import { ConsultationStatus } from '@prisma/client';
import { NotFoundError, ForbiddenError, BadRequestError } from '../utils/app-error';
import { CONSTANTS } from '../constants';
import { GetConsultationsQuery } from '../validators/consultation.validator';

export class ConsultationService {
  static async createConsultation(patientId: string, doctorId: string) {
    const doctor = await DoctorRepository.findById(doctorId);
    if (!doctor) {
      throw new NotFoundError(CONSTANTS.ERRORS.DOCTOR_NOT_FOUND);
    }

    return ConsultationRepository.create(patientId, doctorId);
  }

  static async getConsultationsForUser(
    userId: string,
    role: 'PATIENT' | 'DOCTOR',
    query: GetConsultationsQuery
  ) {
    const { consultations, total } = await ConsultationRepository.findAllForUser(userId, role, query);
    
    return {
      consultations,
      meta: {
        total,
        page: query.page,
        limit: query.limit,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  }

  static async getConsultationById(id: string, userId: string, role: 'PATIENT' | 'DOCTOR') {
    const consultation = await ConsultationRepository.findById(id);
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

    return consultation;
  }

  static async updateConsultationStatus(id: string, userId: string, status: ConsultationStatus) {
    const consultation = await ConsultationRepository.findById(id);
    if (!consultation) {
      throw new NotFoundError(CONSTANTS.ERRORS.CONSULTATION_NOT_FOUND);
    }

    if (consultation.doctor.userId !== userId) {
      throw new ForbiddenError(CONSTANTS.ERRORS.FORBIDDEN);
    }

    if (consultation.status === ConsultationStatus.COMPLETED) {
      throw new BadRequestError(CONSTANTS.ERRORS.COMPLETED_MODIFICATION);
    }

    const current = consultation.status;
    let isValid = false;

    if (current === ConsultationStatus.PENDING) {
      if (status === ConsultationStatus.ACTIVE || status === ConsultationStatus.COMPLETED) {
        isValid = true;
      }
    } else if (current === ConsultationStatus.ACTIVE) {
      if (status === ConsultationStatus.COMPLETED) {
        isValid = true;
      }
    }

    if (!isValid) {
      throw new BadRequestError(CONSTANTS.ERRORS.INVALID_STATUS);
    }

    return ConsultationRepository.updateStatus(id, status);
  }
}
