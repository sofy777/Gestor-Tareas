import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtAuthGuard } from './jwt-auth.guard';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: jest.Mocked<AuthService>;
  let usersService: jest.Mocked<UsersService>;

  beforeEach(async () => {
    const authMock = {
      login: jest.fn().mockResolvedValue({ access_token: 'fake-token' }),
      register: jest.fn().mockResolvedValue({ access_token: 'fake-token' }),
      validateLocalLogin: jest.fn().mockResolvedValue({ id: 'user-1', email: 'test@test.com', name: 'Test' }),
      forgotPassword: jest.fn().mockResolvedValue({ message: 'If the email exists, a reset link has been sent.' }),
      resetPassword: jest.fn().mockResolvedValue({ message: 'Password has been reset successfully.' }),
    };

    const usersMock = {
      createOrUpdate: jest.fn().mockReturnValue({ id: 'dev-1', email: 'dev@dev.local', name: 'Developer', provider: 'dev', providerId: 'dev-dev' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: AuthService, useValue: authMock },
        { provide: ConfigService, useValue: { get: jest.fn().mockReturnValue('http://localhost:4200') } },
        { provide: UsersService, useValue: usersMock },
      ],
    })
      .overrideGuard(JwtAuthGuard).useValue({ canActivate: () => true })
      .compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get(AuthService);
    usersService = module.get(UsersService);
  });

  describe('register', () => {
    it('registers user and returns token', async () => {
      const result = await controller.register('Test', 'test@test.com', 'pass123');
      expect(result.access_token).toBe('fake-token');
      expect(authService.register).toHaveBeenCalledWith('Test', 'test@test.com', 'pass123');
    });
  });

  describe('login', () => {
    it('validates and returns token', async () => {
      const result = await controller.login('test@test.com', 'pass123');
      expect(result.access_token).toBe('fake-token');
      expect(authService.validateLocalLogin).toHaveBeenCalledWith('test@test.com', 'pass123');
    });
  });

  describe('getProfile', () => {
    it('returns user without password fields', () => {
      const req = { user: { id: '1', email: 'test@test.com', name: 'Test', password: 'hash', passwordResetToken: null } };
      const result = controller.getProfile(req);
      expect(result).not.toHaveProperty('password');
      expect(result).not.toHaveProperty('passwordResetToken');
      expect(result.email).toBe('test@test.com');
    });
  });

  describe('forgotPassword', () => {
    it('sends reset email message', async () => {
      const result = await controller.forgotPassword('test@test.com');
      expect(result.message).toContain('If the email exists');
    });
  });

  describe('resetPassword', () => {
    it('resets password with token', async () => {
      const result = await controller.resetPassword('valid-token', 'newpass');
      expect(result.message).toContain('successfully');
    });
  });

  describe('devLogin', () => {
    it('creates dev user and returns token', async () => {
      const result = await controller.devLogin('Dev User');
      expect(result.access_token).toBe('fake-token');
      expect(usersService.createOrUpdate).toHaveBeenCalled();
    });

    it('uses default name when empty', async () => {
      await controller.devLogin('');
      expect(usersService.createOrUpdate).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Developer' }),
      );
    });
  });
});
