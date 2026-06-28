import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { TaskService } from './task.service';

describe('TaskService', () => {
  let service: TaskService;
  let httpMock: HttpTestingController;

  const apiUrl = 'http://localhost:3000/api';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TaskService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(TaskService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('getTasks', () => {
    it('fetches tasks without filters', () => {
      const mockTasks = [{ id: '1', title: 'Task 1', status: 'pending' as const, priority: 'medium' as const, description: '', subtasks: [], createdBy: 'u1', createdAt: '', updatedAt: '' }];

      service.getTasks().subscribe(tasks => {
        expect((tasks as any[]).length).toBe(1);
      });

      const req = httpMock.expectOne(`${apiUrl}/tasks`);
      expect(req.request.method).toBe('GET');
      req.flush(mockTasks);
    });

    it('adds query params for filters', () => {
      let received = false;
      service.getTasks({ status: 'completed', projectId: 'p1' }).subscribe(() => { received = true; });

      const req = httpMock.expectOne(r => r.url === `${apiUrl}/tasks` && r.params.get('status') === 'completed' && r.params.get('projectId') === 'p1');
      req.flush([]);
      expect(received).toBe(true);
    });
  });

  describe('getTask', () => {
    it('fetches single task', () => {
      const mock = { id: '1', title: 'Task', status: 'pending' as const, priority: 'medium' as const, description: '', subtasks: [], createdBy: 'u1', createdAt: '', updatedAt: '' };

      service.getTask('1').subscribe(task => {
        expect(task.id).toBe('1');
      });

      const req = httpMock.expectOne(`${apiUrl}/tasks/1`);
      req.flush(mock);
    });
  });

  describe('createTask', () => {
    it('posts new task', () => {
      const dto = { title: 'New' };

      service.createTask(dto).subscribe(task => {
        expect(task.title).toBe('New');
      });

      const req = httpMock.expectOne(`${apiUrl}/tasks`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body.title).toBe('New');
      req.flush({ id: 'new', title: 'New', status: 'pending', priority: 'medium', description: '', subtasks: [], createdBy: 'u1', createdAt: '', updatedAt: '' });
    });
  });

  describe('updateTask', () => {
    it('patches task', () => {
      service.updateTask('1', { title: 'Updated' }).subscribe();

      const req = httpMock.expectOne(`${apiUrl}/tasks/1`);
      expect(req.request.method).toBe('PATCH');
      req.flush({});
    });
  });

  describe('deleteTask', () => {
    it('deletes task', () => {
      service.deleteTask('1').subscribe();

      const req = httpMock.expectOne(`${apiUrl}/tasks/1`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });
  });

  describe('getComments', () => {
    it('fetches comments for task', () => {
      service.getComments('t1').subscribe(comments => {
        expect((comments as any[]).length).toBe(1);
      });

      const req = httpMock.expectOne(`${apiUrl}/tasks/t1/comments`);
      req.flush([{ id: 'c1', taskId: 't1', userId: 'u1', userName: 'A', content: 'Hi', createdAt: '' }]);
    });
  });

  describe('createComment', () => {
    it('posts comment', () => {
      service.createComment('t1', 'Hello').subscribe(c => {
        expect(c.content).toBe('Hello');
      });

      const req = httpMock.expectOne(`${apiUrl}/tasks/t1/comments`);
      expect(req.request.body.content).toBe('Hello');
      req.flush({ id: 'c1', taskId: 't1', userId: 'u1', userName: 'A', content: 'Hello', createdAt: '' });
    });
  });
});
