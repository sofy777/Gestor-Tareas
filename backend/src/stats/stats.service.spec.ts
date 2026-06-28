import { Test, TestingModule } from '@nestjs/testing';
import { StatsService } from './stats.service';
import * as fs from 'fs';

jest.mock('fs', () => ({
  existsSync: jest.fn().mockReturnValue(false),
  readFileSync: jest.fn().mockReturnValue('[]'),
}));

describe('StatsService', () => {
  let service: StatsService;

  beforeEach(async () => {
    jest.clearAllMocks();
    (fs.existsSync as jest.Mock).mockReturnValue(false);
    (fs.readFileSync as jest.Mock).mockReturnValue('[]');

    const module: TestingModule = await Test.createTestingModule({
      providers: [StatsService],
    }).compile();

    service = module.get<StatsService>(StatsService);
  });

  describe('getDashboard', () => {
    it('returns zero stats when no tasks exist', () => {
      const stats = service.getDashboard('user-1', 'Test User');
      expect(stats.totalTasks).toBe(0);
      expect(stats.inProgress).toBe(0);
      expect(stats.completed).toBe(0);
      expect(stats.overdue).toBe(0);
      expect(stats.priorityTasks).toEqual([]);
      expect(stats.recentActivity).toEqual([]);
      expect(stats.weeklyCompletion).toHaveLength(7);
      expect(stats.weeklyCompletion.every(v => v === 0)).toBe(true);
    });

    it('returns correct stats structure', () => {
      const stats = service.getDashboard('user-1', 'Test User');
      expect(stats).toHaveProperty('totalTasks');
      expect(stats).toHaveProperty('inProgress');
      expect(stats).toHaveProperty('review');
      expect(stats).toHaveProperty('completed');
      expect(stats).toHaveProperty('overdue');
      expect(stats).toHaveProperty('priorityTasks');
      expect(stats).toHaveProperty('recentActivity');
      expect(stats).toHaveProperty('weeklyCompletion');
    });

    it('counts tasks correctly when data exists', () => {
      (fs.existsSync as jest.Mock).mockReturnValue(true);
      (fs.readFileSync as jest.Mock).mockReturnValue(JSON.stringify([
        {
          id: 't1', title: 'Task 1', status: 'in_progress', priority: 'high',
          createdBy: 'user-1', assignedTo: 'Test User', projectId: 'p1',
          createdAt: '2026-06-27T00:00:00.000Z', updatedAt: '2026-06-27T00:00:00.000Z',
          description: '', subtasks: [],
        },
        {
          id: 't2', title: 'Task 2', status: 'completed', priority: 'medium',
          createdBy: 'user-1', assignedTo: 'Test User', projectId: 'p1',
          createdAt: '2026-06-27T00:00:00.000Z', updatedAt: '2026-06-27T00:00:00.000Z',
          description: '', subtasks: [],
        },
        {
          id: 't3', title: 'Other User Task', status: 'pending', priority: 'low',
          createdBy: 'user-2', assignedTo: 'Other', projectId: 'p2',
          createdAt: '2026-06-27T00:00:00.000Z', updatedAt: '2026-06-27T00:00:00.000Z',
          description: '', subtasks: [],
        },
      ]));

      const stats = service.getDashboard('user-1', 'Test User');
      expect(stats.totalTasks).toBe(2);
      expect(stats.inProgress).toBe(1);
      expect(stats.completed).toBe(1);
      expect(stats.priorityTasks).toHaveLength(1);
      expect(stats.priorityTasks[0].title).toBe('Task 1');
    });

    it('detects overdue tasks', () => {
      (fs.existsSync as jest.Mock).mockReturnValue(true);
      (fs.readFileSync as jest.Mock).mockReturnValue(JSON.stringify([
        {
          id: 't1', title: 'Overdue', status: 'pending', priority: 'medium',
          createdBy: 'user-1', assignedTo: 'Test User',
          dueDate: '2020-01-01', projectId: 'p1',
          createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
          description: '', subtasks: [],
        },
      ]));

      const stats = service.getDashboard('user-1', 'Test User');
      expect(stats.overdue).toBe(1);
    });
  });
});
