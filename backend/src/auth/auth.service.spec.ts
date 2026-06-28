import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { User } from '../users/user.interface';
import * as crypto from 'crypto';

const mockUser = (overrides: Partial<User> = {}): User => ({
  id: 'user-1',
  email: 'test@test.com',
  name: 'Test',
  provider: 'local',
  providerId: 'test@test.com',
  password: crypto.createHmac('sha256', 'pass123').digest('hex'),
  createdAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
});

describe('AuthService', () => {
  let service: AuthService;
  let usersService: jest.Mocked<UsersService>;
  let jwtService: jest.Mocked<JwtService>;

  beforeEach(async () => {
    const usersMock = {
      findAll: jest.fn().mockReturnValue([]),
      findById: jest.fn().mockReturnValue(undefined),
      findByEmail: jest.fn().mockReturnValue(undefined),
      findByProvider: jest.fn(),
      update: jest.fn().mockImplementation((_id, data) => ({ id: _id, ...data })),
      createOrUpdate: jest.fn().mockImplementation((profile) => ({ id: 'new-id', ...profile })),
    };

    const jwtMock = {
      sign: jest.fn().mockReturnValue('fake-jwt-token'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersMock },
        { provide: JwtService, useValue: jwtMock },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersService = module.get(UsersService);
    jwtService = module.get(JwtService);
  });

  describe('login', () => {
    it('returns access_token', async () => {
      const result = await service.login(mockUser());
      expect(result.access_token).toBe('fake-jwt-token');
      expect(jwtService.sign).toHaveBeenCalledWith(
        expect.objectContaining({ sub: 'user-1', email: 'test@test.com' }),
      );
    });
  });

  describe('validateUser', () => {
    it('returns user for valid sub', async () => {
      const user = mockUser();
      usersService.findById.mockReturnValue(user);
      const result = await service.validateUser({ sub: 'user-1' });
      expect(result).toBe(user);
    });

    it('returns undefined for invalid sub', async () => {
      usersService.findById.mockReturnValue(undefined);
      const result = await service.validateUser({ sub: 'missing' });
      expect(result).toBeUndefined();
    });
  });

  describe('validateLocalLogin', () => {
    it('returns user for valid credentials', async () => {
      const user = mockUser();
      usersService.findByEmail.mockReturnValue(user);
      const result = await service.validateLocalLogin('test@test.com', 'pass123');
      expect(result).toBe(user);
    });

    it('throws UnauthorizedException for wrong email', async () => {
      usersService.findByEmail.mockReturnValue(undefined);
      await expect(service.validateLocalLogin('bad@test.com', 'pass')).rejects.toThrow(UnauthorizedException);
    });

    it('throws UnauthorizedException for wrong password', async () => {
      usersService.findByEmail.mockReturnValue(mockUser());
      await expect(service.validateLocalLogin('test@test.com', 'wrongpass')).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('register', () => {
    it('registers new user and returns token', async () => {
      usersService.findByEmail.mockReturnValue(undefined);
      const result = await service.register('New User', 'new@test.com', 'pass123');
      expect(result.access_token).toBe('fake-jwt-token');
      expect(usersService.createOrUpdate).toHaveBeenCalled();
    });

    it('throws BadRequestException if email already registered', async () => {
      usersService.findByEmail.mockReturnValue(mockUser());
      await expect(service.register('Test', 'test@test.com', 'pass')).rejects.toThrow(BadRequestException);
    });
  });

  describe('forgotPassword', () => {
    it('sets reset token for existing user', async () => {
      usersService.findByEmail.mockReturnValue(mockUser());
      const result = await service.forgotPassword('test@test.com');
      expect(result.message).toContain('If the email exists');
      expect(usersService.update).toHaveBeenCalledWith('user-1', expect.objectContaining({ passwordResetToken: expect.any(String) }));
    });

    it('returns same message for non-existent email', async () => {
      usersService.findByEmail.mockReturnValue(undefined);
      const result = await service.forgotPassword('unknown@test.com');
      expect(result.message).toContain('If the email exists');
      expect(usersService.update).not.toHaveBeenCalled();
    });
  });

  describe('resetPassword', () => {
    it('resets password with valid token', async () => {
      usersService.findAll.mockReturnValue([mockUser({ passwordResetToken: 'valid-token' })]);
      const result = await service.resetPassword('valid-token', 'newpass');
      expect(result.message).toContain('successfully');
      expect(usersService.update).toHaveBeenCalled();
    });

    it('throws UnauthorizedException for invalid token', async () => {
      usersService.findAll.mockReturnValue([mockUser()]);
      await expect(service.resetPassword('bad-token', 'newpass')).rejects.toThrow(UnauthorizedException);
    });
  });
});
