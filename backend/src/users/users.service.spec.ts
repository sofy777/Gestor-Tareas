import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { JsonDbService } from '../json-db/json-db.service';
import { User } from './user.interface';

const mockUser = (overrides: Partial<User> = {}): User => ({
  id: 'user-1',
  email: 'test@test.com',
  name: 'Test User',
  provider: 'local',
  providerId: 'test@test.com',
  createdAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
});

describe('UsersService', () => {
  let service: UsersService;
  let jsonDb: jest.Mocked<JsonDbService>;

  beforeEach(async () => {
    const mock = {
      findAll: jest.fn().mockReturnValue([]),
      findById: jest.fn().mockReturnValue(null),
      create: jest.fn().mockImplementation((_path, item) => ({ id: 'new-id', ...item })),
      update: jest.fn().mockImplementation((_path, _id, changes) => ({ id: _id, ...changes })),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: JsonDbService, useValue: mock },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    jsonDb = module.get(JsonDbService);
  });

  describe('findAll', () => {
    it('returns all users', () => {
      jsonDb.findAll.mockReturnValue([mockUser({ id: '1' }), mockUser({ id: '2' })]);
      expect(service.findAll()).toHaveLength(2);
    });
  });

  describe('findById', () => {
    it('returns user', () => {
      jsonDb.findById.mockReturnValue(mockUser());
      expect(service.findById('user-1')).toBeDefined();
    });

    it('returns undefined for missing', () => {
      jsonDb.findById.mockReturnValue(null);
      expect(service.findById('missing')).toBeUndefined();
    });
  });

  describe('findByProvider', () => {
    it('finds user by provider and providerId', () => {
      jsonDb.findAll.mockReturnValue([
        mockUser({ id: '1', provider: 'google', providerId: 'g-123' }),
        mockUser({ id: '2', provider: 'github', providerId: 'gh-456' }),
      ]);
      const user = service.findByProvider('google', 'g-123');
      expect(user?.id).toBe('1');
    });

    it('returns undefined for unknown provider', () => {
      jsonDb.findAll.mockReturnValue([mockUser()]);
      expect(service.findByProvider('unknown', 'x')).toBeUndefined();
    });
  });

  describe('findByEmail', () => {
    it('finds user by email', () => {
      jsonDb.findAll.mockReturnValue([
        mockUser({ id: '1', email: 'a@b.com' }),
        mockUser({ id: '2', email: 'c@d.com' }),
      ]);
      expect(service.findByEmail('a@b.com')?.id).toBe('1');
    });

    it('returns undefined for unknown email', () => {
      jsonDb.findAll.mockReturnValue([]);
      expect(service.findByEmail('x@x.com')).toBeUndefined();
    });
  });

  describe('update', () => {
    it('updates user fields', () => {
      jsonDb.update.mockReturnValue(mockUser({ name: 'Updated' }));
      const result = service.update('user-1', { name: 'Updated' });
      expect(result?.name).toBe('Updated');
    });

    it('returns undefined for non-existent user', () => {
      jsonDb.update.mockReturnValue(null);
      expect(service.update('missing', { name: 'X' })).toBeUndefined();
    });
  });

  describe('createOrUpdate', () => {
    const profile = {
      provider: 'google',
      providerId: 'g-123',
      email: 'test@test.com',
      name: 'Test',
    };

    it('creates new user if not found', () => {
      jsonDb.findAll.mockReturnValue([]);
      const result = service.createOrUpdate(profile as any);
      expect(result.name).toBe('Test');
      expect(jsonDb.create).toHaveBeenCalled();
    });

    it('updates existing user if found', () => {
      jsonDb.findAll.mockReturnValue([mockUser({ id: 'existing', provider: 'google', providerId: 'g-123' })]);
      jsonDb.update.mockReturnValue(mockUser({ id: 'existing', name: 'Updated Name' }));
      const result = service.createOrUpdate({ ...profile, name: 'Updated Name' } as any);
      expect(result.name).toBe('Updated Name');
      expect(jsonDb.update).toHaveBeenCalled();
    });
  });
});
