import { Test, TestingModule } from '@nestjs/testing';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';

describe('TasksController', () => {
  let controller: TasksController;
  let service: jest.Mocked<TasksService>;

  const mockTask = { id: 'task-1', title: 'Test', status: 'pending', priority: 'medium', createdBy: 'user-1' };

  beforeEach(async () => {
    const mock = {
      findAll: jest.fn().mockReturnValue([mockTask]),
      findById: jest.fn().mockReturnValue(mockTask),
      create: jest.fn().mockReturnValue({ id: 'new-task', title: 'New', status: 'pending', priority: 'medium', createdBy: 'user-1' }),
      update: jest.fn().mockReturnValue({ ...mockTask, title: 'Updated' }),
      delete: jest.fn().mockReturnValue(true),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TasksController],
      providers: [{ provide: TasksService, useValue: mock }],
    }).compile();

    controller = module.get<TasksController>(TasksController);
    service = module.get(TasksService);
  });

  describe('findAll', () => {
    it('returns tasks with filters', () => {
      const result = controller.findAll('pending', 'user-2', undefined, undefined);
      expect(result).toHaveLength(1);
      expect(service.findAll).toHaveBeenCalledWith({ status: 'pending', assignedTo: 'user-2', createdBy: undefined, projectId: undefined });
    });
  });

  describe('findOne', () => {
    it('returns task by id', () => {
      expect(controller.findOne('task-1')).toBe(mockTask);
    });
  });

  describe('create', () => {
    it('creates task with user from request', () => {
      const dto = { title: 'New' };
      const req = { user: { id: 'user-1' } };
      const result = controller.create(dto as any, req);
      expect(result.title).toBe('New');
      expect(service.create).toHaveBeenCalledWith(dto, 'user-1');
    });
  });

  describe('update', () => {
    it('updates task', () => {
      const result = controller.update('task-1', { title: 'Updated' } as any);
      expect(result?.title).toBe('Updated');
    });
  });

  describe('remove', () => {
    it('deletes task with user from request', () => {
      const req = { user: { id: 'user-1' } };
      expect(controller.remove('task-1', req)).toBe(true);
      expect(service.delete).toHaveBeenCalledWith('task-1', 'user-1');
    });
  });
});
