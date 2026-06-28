import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenException } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { JsonDbService } from '../json-db/json-db.service';
import { Project } from './project.interface';

const mockProject = (overrides: Partial<Project> = {}): Project => ({
  id: 'proj-1',
  name: 'Test Project',
  description: 'A project',
  ownerId: 'user-1',
  members: ['user-1'],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
});

describe('ProjectsService', () => {
  let service: ProjectsService;
  let jsonDb: jest.Mocked<JsonDbService>;

  beforeEach(async () => {
    const mock = {
      findAll: jest.fn().mockReturnValue([]),
      findById: jest.fn().mockReturnValue(null),
      create: jest.fn().mockImplementation((_path, item) => ({ id: 'new-id', ...item })),
      update: jest.fn().mockImplementation((_path, _id, changes) => ({ id: _id, ...changes })),
      delete: jest.fn().mockReturnValue(true),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectsService,
        { provide: JsonDbService, useValue: mock },
      ],
    }).compile();

    service = module.get<ProjectsService>(ProjectsService);
    jsonDb = module.get(JsonDbService);
  });

  describe('findAll', () => {
    it('returns all projects', () => {
      jsonDb.findAll.mockReturnValue([mockProject({ id: '1' }), mockProject({ id: '2' })]);
      expect(service.findAll()).toHaveLength(2);
    });

    it('returns empty array', () => {
      expect(service.findAll()).toEqual([]);
    });
  });

  describe('findById', () => {
    it('returns project', () => {
      const p = mockProject();
      jsonDb.findById.mockReturnValue(p);
      expect(service.findById('proj-1')).toBe(p);
    });

    it('returns null for missing', () => {
      jsonDb.findById.mockReturnValue(null);
      expect(service.findById('missing')).toBeNull();
    });
  });

  describe('create', () => {
    it('creates project with owner as member', () => {
      const dto = { name: 'New Project' };
      const result = service.create(dto as any, 'user-1');
      expect(result.ownerId).toBe('user-1');
      expect(result.members).toEqual(['user-1']);
    });
  });

  describe('update', () => {
    it('updates own project', () => {
      jsonDb.findById.mockReturnValue(mockProject({ ownerId: 'user-1' }));
      const result = service.update('proj-1', { name: 'Renamed' } as any, 'user-1');
      expect(result?.name).toBe('Renamed');
    });

    it('throws ForbiddenException for non-owner', () => {
      jsonDb.findById.mockReturnValue(mockProject({ ownerId: 'user-1' }));
      expect(() => service.update('proj-1', { name: 'X' } as any, 'user-2')).toThrow(ForbiddenException);
    });

    it('returns null for non-existent project', () => {
      jsonDb.findById.mockReturnValue(null);
      expect(service.update('missing', {} as any, 'user-1')).toBeNull();
    });
  });

  describe('delete', () => {
    it('deletes own project', () => {
      jsonDb.findById.mockReturnValue(mockProject({ ownerId: 'user-1' }));
      expect(service.delete('proj-1', 'user-1')).toBe(true);
    });

    it('throws ForbiddenException for non-owner', () => {
      jsonDb.findById.mockReturnValue(mockProject({ ownerId: 'user-1' }));
      expect(() => service.delete('proj-1', 'user-2')).toThrow(ForbiddenException);
    });

    it('returns false for non-existent', () => {
      jsonDb.findById.mockReturnValue(null);
      expect(service.delete('missing', 'user-1')).toBe(false);
    });
  });
});
