import bcrypt from 'bcrypt';
import { UserRepository } from '../repositories/user.repository';
import { RefreshTokenRepository } from '../repositories/refresh-token.repository';
import { ConflictError, UnauthorizedError } from '../utils/app-error';
import { CONSTANTS } from '../constants';
import { signAccessToken, generateSecureToken } from '../utils/jwt.utils';
import { RegisterInput, LoginInput } from '../validators/auth.validator';

export class AuthService {
  static async register(data: RegisterInput) {
    const existingUser = await UserRepository.findByEmail(data.email);
    if (existingUser) {
      throw new ConflictError(CONSTANTS.ERRORS.EMAIL_EXISTS);
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    if (data.role === 'DOCTOR') {
      const user = await UserRepository.createDoctor({
        name: data.name,
        email: data.email,
        passwordHash,
        specialization: data.specialization!,
        yearsOfExperience: data.yearsOfExperience!,
      });
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      };
    } else {
      const user = await UserRepository.createPatient({
        name: data.name,
        email: data.email,
        passwordHash,
      });
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      };
    }
  }

  static async login(data: LoginInput) {
    const user = await UserRepository.findByEmail(data.email);
    if (!user) {
      throw new UnauthorizedError(CONSTANTS.ERRORS.INVALID_CREDENTIALS);
    }

    const isPasswordValid = await bcrypt.compare(data.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedError(CONSTANTS.ERRORS.INVALID_CREDENTIALS);
    }

    const accessToken = signAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const rawRefreshToken = generateSecureToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 Days expiry

    await RefreshTokenRepository.create(user.id, rawRefreshToken, expiresAt);

    return {
      accessToken,
      refreshToken: rawRefreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }

  static async refresh(token: string) {
    const storedToken = await RefreshTokenRepository.findByToken(token);
    if (!storedToken || storedToken.expiresAt < new Date()) {
      if (storedToken) {
        await RefreshTokenRepository.deleteByToken(token);
      }
      throw new UnauthorizedError(CONSTANTS.ERRORS.INVALID_TOKEN);
    }

    // Revoke old token (Rotation)
    await RefreshTokenRepository.deleteByToken(token);

    // Generate new pair
    const accessToken = signAccessToken({
      userId: storedToken.user.id,
      email: storedToken.user.email,
      role: storedToken.user.role,
    });

    const newRawRefreshToken = generateSecureToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await RefreshTokenRepository.create(storedToken.user.id, newRawRefreshToken, expiresAt);

    return {
      accessToken,
      refreshToken: newRawRefreshToken,
    };
  }

  static async logout(token: string) {
    await RefreshTokenRepository.deleteByToken(token);
  }

  static async getProfile(userId: string) {
    const user = await UserRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedError(CONSTANTS.ERRORS.USER_NOT_FOUND);
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      doctorProfile: user.doctorProfile
        ? {
            id: user.doctorProfile.id,
            specialization: user.doctorProfile.specialization,
            yearsOfExperience: user.doctorProfile.yearsOfExperience,
          }
        : null,
    };
  }
}
