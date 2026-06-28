import { Test, TestingModule } from '@nestjs/testing';
import { CommentsController } from './comments.controller';
import { CommentsService } from './comments.service';

describe('CommentsController', () => {
  let controller: CommentsController;
  let service: jest.Mocked<CommentsService>;

  const mockComment = { id: 'c-1', taskId: 'task-1', userId: 'user-1', userName: 'Alice', content: 'Hello' };

  beforeEach(async () => {
    const mock = {
      findByTask: jest.fn().mockReturnValue([mockComment]),
      create: jest.fn().mockReturnValue({ id: 'new-c', taskId: 'task-1', userId: 'user-1', userName: 'Alice', content: 'New comment' }),
      delete: jest.fn().mockReturnValue(true),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CommentsController],
      providers: [{ provide: CommentsService, useValue: mock }],
    }).compile();

    controller = module.get<CommentsController>(CommentsController);
    service = module.get(CommentsService);
  });

  describe('findAll', () => {
    it('returns comments for task', () => {
      const result = controller.findAll('task-1');
      expect(result).toHaveLength(1);
      expect(service.findByTask).toHaveBeenCalledWith('task-1');
    });
  });

  describe('create', () => {
    it('creates comment with task and user info', () => {
      const req = { user: { id: 'user-1', name: 'Alice' } };
      const result = controller.create('task-1', { content: 'New comment' }, req);
      expect(result.content).toBe('New comment');
      expect(service.create).toHaveBeenCalledWith('task-1', 'user-1', 'Alice', 'New comment');
    });
  });

  describe('remove', () => {
    it('deletes comment', () => {
      expect(controller.remove('c-1')).toBe(true);
      expect(service.delete).toHaveBeenCalledWith('c-1');
    });
  });
});
