import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../auth.service';
import { User } from '../../users/entities/user.entity';
import { ActivityLogsService } from '../../activity-logs/activity-logs.service';
import { UserRole } from '../../common/enums';

const mockUser = {
  id: 'user-uuid-1',
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
  password: '$2b$12$hashedpassword',
  role: UserRole.AGENT,
  isActive: true,
  refreshToken: null,
  comparePassword: jest.fn(),
  fullName: 'John Doe',
};

const mockUserRepo = {
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  update: jest.fn(),
};

const mockJwtService = {
  signAsync: jest.fn().mockResolvedValue('mock.jwt.token'),
};

const mockConfigService = {
  get: jest.fn().mockReturnValue('test-secret'),
};

const mockActivityLogs = {
  log: jest.fn().mockResolvedValue({}),
};

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(User), useValue: mockUserRepo },
        { provide: JwtService, useValue: mockJwtService },
        { provide: ConfigService, useValue: mockConfigService },
        { provide: ActivityLogsService, useValue: mockActivityLogs },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should register a new user and return tokens', async () => {
      mockUserRepo.findOne.mockResolvedValue(null);
      mockUserRepo.create.mockReturnValue(mockUser);
      mockUserRepo.save.mockResolvedValue(mockUser);
      mockUserRepo.update.mockResolvedValue({});

      const result = await service.register({
        firstName: 'John', lastName: 'Doe',
        email: 'john@example.com', password: 'StrongPass123!',
      });

      expect(result.user).toBeDefined();
      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
      expect(mockUserRepo.create).toHaveBeenCalled();
    });

    it('should throw ConflictException if email already exists', async () => {
      mockUserRepo.findOne.mockResolvedValue(mockUser);

      await expect(
        service.register({
          firstName: 'John', lastName: 'Doe',
          email: 'john@example.com', password: 'StrongPass123!',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('login', () => {
    it('should login successfully with correct credentials', async () => {
      const userWithCompare = { ...mockUser, comparePassword: jest.fn().mockResolvedValue(true) };
      mockUserRepo.findOne.mockResolvedValue(userWithCompare);
      mockUserRepo.update.mockResolvedValue({});

      const result = await service.login({ email: 'john@example.com', password: 'StrongPass123!' });

      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
    });

    it('should throw UnauthorizedException with wrong password', async () => {
      const userWithCompare = { ...mockUser, comparePassword: jest.fn().mockResolvedValue(false) };
      mockUserRepo.findOne.mockResolvedValue(userWithCompare);

      await expect(
        service.login({ email: 'john@example.com', password: 'WrongPass!' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if user not found', async () => {
      mockUserRepo.findOne.mockResolvedValue(null);

      await expect(
        service.login({ email: 'notfound@example.com', password: 'Pass123!' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if user is inactive', async () => {
      const inactiveUser = { ...mockUser, isActive: false, comparePassword: jest.fn().mockResolvedValue(true) };
      mockUserRepo.findOne.mockResolvedValue(inactiveUser);

      await expect(
        service.login({ email: 'john@example.com', password: 'StrongPass123!' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('logout', () => {
    it('should clear refresh token on logout', async () => {
      mockUserRepo.update.mockResolvedValue({});

      await service.logout('user-uuid-1');

      expect(mockUserRepo.update).toHaveBeenCalledWith('user-uuid-1', { refreshToken: null });
    });
  });
});
