import { DoctorRepository } from '../repositories/doctor.repository';
import { NotFoundError } from '../utils/app-error';
import { CONSTANTS } from '../constants';
import { GetDoctorsQuery } from '../validators/doctor.validator';

export class DoctorService {
  static async getDoctors(query: GetDoctorsQuery) {
    const { doctors, total } = await DoctorRepository.findAll(query);
    
    return {
      doctors: doctors.map(doc => ({
        id: doc.id,
        specialization: doc.specialization,
        yearsOfExperience: doc.yearsOfExperience,
        createdAt: doc.createdAt,
        user: {
          name: doc.user.name,
          email: doc.user.email
        }
      })),
      meta: {
        total,
        page: query.page,
        limit: query.limit,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  }

  static async getDoctorById(id: string) {
    const doctor = await DoctorRepository.findById(id);
    if (!doctor) {
      throw new NotFoundError(CONSTANTS.ERRORS.DOCTOR_NOT_FOUND);
    }

    return {
      id: doctor.id,
      specialization: doctor.specialization,
      yearsOfExperience: doctor.yearsOfExperience,
      createdAt: doctor.createdAt,
      user: {
        name: doctor.user.name,
        email: doctor.user.email,
      },
    };
  }
}
