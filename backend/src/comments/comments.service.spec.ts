import { Test, TestingModule } from '@nestjs/testing';
import { CommentsService } from './comments.service';
import { JsonDbService } from '../json-db/json-db.service';
import { Comment } from './comment.interface';

const mockComment = (overrides: Partial<Comment> = {}): Comment => ({
  id: 'c-1',
  taskId: 'task-1',
  userId: 'user-1',
  userName: 'Test User',
  content: 'Nice!',
  createdAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
});

describe('CommentsService', () => {
  let service: CommentsService;
  let jsonDb: jest.Mocked<JsonDbService>;

  beforeEach(async () => {
    const mock = {
      findAll: jest.fn().mockReturnValue([]),
      create: jest.fn().mockImplementation((_path, item) => ({ id: 'new-id', ...item })),
      delete: jest.fn().mockReturnValue(true),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CommentsService,
        { provide: JsonDbService, useValue: mock },
      ],
    }).compile();

    service = module.get<CommentsService>(CommentsService);
    jsonDb = module.get(JsonDbService);
  });

  describe('findByTask', () => {
    it('returns comments for task', () => {
      jsonDb.findAll.mockReturnValue([
        mockComment({ id: '1', taskId: 'task-a' }),
        mockComment({ id: '2', taskId: 'task-b' }),
        mockComment({ id: '3', taskId: 'task-a' }),
      ]);
      const result = service.findByTask('task-a');
      expect(result).toHaveLength(2);
      expect(result[0].taskId).toBe('task-a');
      expect(result[1].taskId).toBe('task-a');
    });

    it('returns empty array for task with no comments', () => {
      jsonDb.findAll.mockReturnValue([mockComment({ taskId: 'other' })]);
      expect(service.findByTask('empty')).toEqual([]);
    });
  });

  describe('create', () => {
    it('creates comment with taskId, userId, userName, content', () => {
      const result = service.create('task-1', 'user-1', 'Alice', 'Great work!');
      expect(result.taskId).toBe('task-1');
      expect(result.userId).toBe('user-1');
      expect(result.userName).toBe('Alice');
      expect(result.content).toBe('Great work!');
    });
  });

  describe('delete', () => {
    it('deletes comment', () => {
      expect(service.delete('c-1')).toBe(true);
      expect(jsonDb.delete).toHaveBeenCalled();
    });

    it('returns false for non-existent', () => {
      jsonDb.delete.mockReturnValue(false);
      expect(service.delete('missing')).toBe(false);
    });
  });
});
