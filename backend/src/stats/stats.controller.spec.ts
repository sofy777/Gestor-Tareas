import { Test, TestingModule } from '@nestjs/testing';
import { StatsController } from './stats.controller';
import { StatsService } from './stats.service';
import { DashboardStats } from './stats.interface';

describe('StatsController', () => {
  let controller: StatsController;
  let service: jest.Mocked<StatsService>;

  const mockStats: DashboardStats = {
    totalTasks: 5,
    inProgress: 2,
    review: 1,
    completed: 2,
    overdue: 0,
    priorityTasks: [],
    recentActivity: [],
    weeklyCompletion: [0, 0, 0, 0, 0, 0, 0],
  };

  beforeEach(async () => {
    const mock = {
      getDashboard: jest.fn().mockReturnValue(mockStats),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [StatsController],
      providers: [{ provide: StatsService, useValue: mock }],
    }).compile();

    controller = module.get<StatsController>(StatsController);
    service = module.get(StatsService);
  });

  describe('getDashboard', () => {
    it('returns dashboard stats with user context', () => {
      const req = { user: { id: 'user-1', name: 'Test User' } };
      const result = controller.getDashboard(req);
      expect(result.totalTasks).toBe(5);
      expect(result.weeklyCompletion).toHaveLength(7);
      expect(service.getDashboard).toHaveBeenCalledWith('user-1', 'Test User');
    });
  });
});
