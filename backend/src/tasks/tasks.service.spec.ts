import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenException } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { JsonDbService } from '../json-db/json-db.service';
import { Task } from './task.interface';

const mockTask = (overrides: Partial<Task> = {}): Task => ({
  id: 'task-1',
  title: 'Test Task',
  description: '',
  status: 'pending',
  priority: 'medium',
  subtasks: [],
  createdBy: 'user-1',
  assignedTo: 'user-2',
  projectId: 'proj-1',
  dueDate: '2026-12-01',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
});

describe('TasksService', () => {
  let service: TasksService;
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
        TasksService,
        { provide: JsonDbService, useValue: mock },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    jsonDb = module.get(JsonDbService);
  });

  describe('findAll', () => {
    it('returns all tasks when no filters', () => {
      jsonDb.findAll.mockReturnValue([mockTask({ id: '1' }), mockTask({ id: '2' })]);
      const result = service.findAll();
      expect(result).toHaveLength(2);
    });

    it('filters by status', () => {
      jsonDb.findAll.mockReturnValue([
        mockTask({ id: '1', status: 'pending' }),
        mockTask({ id: '2', status: 'completed' }),
      ]);
      const result = service.findAll({ status: 'completed' });
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('2');
    });

    it('filters by assignedTo', () => {
      jsonDb.findAll.mockReturnValue([
        mockTask({ id: '1', assignedTo: 'user-a' }),
        mockTask({ id: '2', assignedTo: 'user-b' }),
      ]);
      const result = service.findAll({ assignedTo: 'user-a' });
      expect(result).toHaveLength(1);
    });

    it('filters by createdBy', () => {
      jsonDb.findAll.mockReturnValue([
        mockTask({ id: '1', createdBy: 'creator-a' }),
        mockTask({ id: '2', createdBy: 'creator-b' }),
      ]);
      const result = service.findAll({ createdBy: 'creator-a' });
      expect(result).toHaveLength(1);
    });

    it('filters by projectId', () => {
      jsonDb.findAll.mockReturnValue([
        mockTask({ id: '1', projectId: 'proj-a' }),
        mockTask({ id: '2', projectId: 'proj-b' }),
      ]);
      const result = service.findAll({ projectId: 'proj-a' });
      expect(result).toHaveLength(1);
    });
  });

  describe('findById', () => {
    it('returns task', () => {
      const task = mockTask();
      jsonDb.findById.mockReturnValue(task);
      expect(service.findById('task-1')).toBe(task);
    });

    it('returns null for missing', () => {
      jsonDb.findById.mockReturnValue(null);
      expect(service.findById('missing')).toBeNull();
    });
  });

  describe('create', () => {
    it('creates task with default status and priority', () => {
      const dto = { title: 'New Task' };
      const result = service.create(dto as any, 'user-1');
      expect(result.status).toBe('pending');
      expect(result.priority).toBe('medium');
      expect(result.createdBy).toBe('user-1');
      expect(result.subtasks).toEqual([]);
    });

    it('uses provided status and priority', () => {
      const dto = { title: 'Urgent', status: 'in_progress', priority: 'high' };
      const result = service.create(dto as any, 'user-1');
      expect(result.status).toBe('in_progress');
      expect(result.priority).toBe('high');
    });
  });

  describe('update', () => {
    it('updates task fields', () => {
      const result = service.update('task-1', { title: 'Updated' } as any);
      expect(result?.title).toBe('Updated');
    });
  });

  describe('delete', () => {
    it('deletes own task', () => {
      jsonDb.findById.mockReturnValue(mockTask({ createdBy: 'user-1' }));
      const result = service.delete('task-1', 'user-1');
      expect(result).toBe(true);
      expect(jsonDb.delete).toHaveBeenCalled();
    });

    it('throws ForbiddenException for non-creator', () => {
      jsonDb.findById.mockReturnValue(mockTask({ createdBy: 'user-1' }));
      expect(() => service.delete('task-1', 'user-2')).toThrow(ForbiddenException);
    });

    it('returns false for non-existent task', () => {
      jsonDb.findById.mockReturnValue(null);
      expect(service.delete('missing', 'user-1')).toBe(false);
    });
  });
});
