import { ConsultationService } from '../../src/services/consultation.service';
import { ConsultationRepository } from '../../src/repositories/consultation.repository';
import { ConsultationStatus } from '@prisma/client';
import { ForbiddenError, BadRequestError } from '../../src/utils/app-error';

jest.mock('../../src/repositories/consultation.repository');
jest.mock('../../src/repositories/doctor.repository');

describe('ConsultationService - Unit Tests', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('updateConsultationStatus', () => {
    it('should successfully update status from PENDING to ACTIVE if called by assigned doctor', async () => {
      const mockConsultation = {
        id: 'consult-uuid',
        patientId: 'patient-uuid',
        doctorId: 'doctor-profile-uuid',
        status: ConsultationStatus.PENDING,
        doctor: {
          userId: 'doctor-user-uuid',
        },
      };

      (ConsultationRepository.findById as jest.Mock).mockResolvedValue(mockConsultation);
      (ConsultationRepository.updateStatus as jest.Mock).mockResolvedValue({
        ...mockConsultation,
        status: ConsultationStatus.ACTIVE,
      });

      const result = await ConsultationService.updateConsultationStatus(
        'consult-uuid',
        'doctor-user-uuid',
        ConsultationStatus.ACTIVE
      );

      expect(ConsultationRepository.updateStatus).toHaveBeenCalledWith('consult-uuid', ConsultationStatus.ACTIVE);
      expect(result.status).toBe(ConsultationStatus.ACTIVE);
    });

    it('should throw ForbiddenError if status change is attempted by a different user', async () => {
      const mockConsultation = {
        id: 'consult-uuid',
        patientId: 'patient-uuid',
        doctorId: 'doctor-profile-uuid',
        status: ConsultationStatus.PENDING,
        doctor: {
          userId: 'doctor-user-uuid',
        },
      };

      (ConsultationRepository.findById as jest.Mock).mockResolvedValue(mockConsultation);

      await expect(
        ConsultationService.updateConsultationStatus(
          'consult-uuid',
          'other-doctor-uuid',
          ConsultationStatus.ACTIVE
        )
      ).rejects.toThrow(ForbiddenError);

      expect(ConsultationRepository.updateStatus).not.toHaveBeenCalled();
    });

    it('should throw BadRequestError if current status is COMPLETED', async () => {
      const mockConsultation = {
        id: 'consult-uuid',
        patientId: 'patient-uuid',
        doctorId: 'doctor-profile-uuid',
        status: ConsultationStatus.COMPLETED,
        doctor: {
          userId: 'doctor-user-uuid',
        },
      };

      (ConsultationRepository.findById as jest.Mock).mockResolvedValue(mockConsultation);

      await expect(
        ConsultationService.updateConsultationStatus(
          'consult-uuid',
          'doctor-user-uuid',
          ConsultationStatus.ACTIVE
        )
      ).rejects.toThrow(BadRequestError);
    });
  });
});
