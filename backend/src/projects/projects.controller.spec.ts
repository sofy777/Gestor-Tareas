import { Test, TestingModule } from '@nestjs/testing';
import { ProjectsController } from './projects.controller';
import { ProjectsService } from './projects.service';

describe('ProjectsController', () => {
  let controller: ProjectsController;
  let service: jest.Mocked<ProjectsService>;

  const mockProject = { id: 'proj-1', name: 'Test Project', ownerId: 'user-1', members: ['user-1'] };

  beforeEach(async () => {
    const mock = {
      findAll: jest.fn().mockReturnValue([mockProject]),
      findById: jest.fn().mockReturnValue(mockProject),
      create: jest.fn().mockReturnValue({ id: 'new-proj', name: 'New', ownerId: 'user-1', members: ['user-1'] }),
      update: jest.fn().mockReturnValue({ ...mockProject, name: 'Updated' }),
      delete: jest.fn().mockReturnValue(true),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProjectsController],
      providers: [{ provide: ProjectsService, useValue: mock }],
    }).compile();

    controller = module.get<ProjectsController>(ProjectsController);
    service = module.get(ProjectsService);
  });

  describe('findAll', () => {
    it('returns all projects', () => {
      expect(controller.findAll()).toHaveLength(1);
    });
  });

  describe('findOne', () => {
    it('returns project by id', () => {
      expect(controller.findOne('proj-1')).toBe(mockProject);
    });
  });

  describe('create', () => {
    it('creates project with user as owner', () => {
      const dto = { name: 'New' };
      const req = { user: { id: 'user-1' } };
      const result = controller.create(dto as any, req);
      expect(result.name).toBe('New');
      expect(service.create).toHaveBeenCalledWith(dto, 'user-1');
    });
  });

  describe('update', () => {
    it('updates project with ownership check', () => {
      const req = { user: { id: 'user-1' } };
      const result = controller.update('proj-1', { name: 'Updated' } as any, req);
      expect(result?.name).toBe('Updated');
      expect(service.update).toHaveBeenCalledWith('proj-1', { name: 'Updated' }, 'user-1');
    });
  });

  describe('remove', () => {
    it('deletes project', () => {
      const req = { user: { id: 'user-1' } };
      expect(controller.remove('proj-1', req)).toBe(true);
      expect(service.delete).toHaveBeenCalledWith('proj-1', 'user-1');
    });
  });
});
