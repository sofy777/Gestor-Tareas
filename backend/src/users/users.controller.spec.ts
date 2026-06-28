import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { User } from './user.interface';

describe('UsersController', () => {
  let controller: UsersController;

  const mockUsers: User[] = [
    { id: '1', email: 'a@b.com', name: 'Alice', provider: 'local', providerId: 'a@b.com', password: 'hash1', createdAt: '2026-01-01' },
    { id: '2', email: 'b@c.com', name: 'Bob', provider: 'google', providerId: 'g-123', passwordResetToken: 'token123', createdAt: '2026-01-02' },
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        { provide: UsersService, useValue: { findAll: jest.fn().mockReturnValue(mockUsers) } },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  describe('findAll', () => {
    it('returns users without password and passwordResetToken', () => {
      const result = controller.findAll();
      expect(result).toHaveLength(2);
      expect(result[0]).not.toHaveProperty('password');
      expect(result[0]).not.toHaveProperty('passwordResetToken');
      expect(result[1]).not.toHaveProperty('password');
      expect(result[1]).not.toHaveProperty('passwordResetToken');
      expect(result[0].email).toBe('a@b.com');
    });
  });
});
