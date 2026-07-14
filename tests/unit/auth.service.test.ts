import { AuthService } from '../../src/services/auth.service';
import { UserRepository } from '../../src/repositories/user.repository';
import { ConflictError } from '../../src/utils/app-error';

jest.mock('../../src/repositories/user.repository');
jest.mock('../../src/repositories/refresh-token.repository');

describe('AuthService - Unit Tests', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should successfully register a patient', async () => {
      (UserRepository.findByEmail as jest.Mock).mockResolvedValue(null);
      const mockPatient = {
        id: 'user-uuid',
        name: 'Patient Test',
        email: 'patient@test.com',
        role: 'PATIENT',
        createdAt: new Date(),
      };
      (UserRepository.createPatient as jest.Mock).mockResolvedValue(mockPatient);

      const result = await AuthService.register({
        name: 'Patient Test',
        email: 'patient@test.com',
        password: 'Password1!',
        role: 'PATIENT',
      });

      expect(UserRepository.findByEmail).toHaveBeenCalledWith('patient@test.com');
      expect(UserRepository.createPatient).toHaveBeenCalled();
      expect(result.id).toBe('user-uuid');
      expect(result.role).toBe('PATIENT');
    });

    it('should throw ConflictError if email is already registered', async () => {
      (UserRepository.findByEmail as jest.Mock).mockResolvedValue({ id: 'existing' });

      await expect(
        AuthService.register({
          name: 'Patient Test',
          email: 'patient@test.com',
          password: 'Password1!',
          role: 'PATIENT',
        })
      ).rejects.toThrow(ConflictError);

      expect(UserRepository.createPatient).not.toHaveBeenCalled();
    });
  });
});
