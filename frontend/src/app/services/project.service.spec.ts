import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { ProjectService } from './project.service';

describe('ProjectService', () => {
  let service: ProjectService;
  let httpMock: HttpTestingController;

  const apiUrl = 'http://localhost:3000/api';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProjectService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(ProjectService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('getProjects fetches project list', () => {
    const mock = [{ id: '1', name: 'P1', ownerId: 'u1', members: [], createdAt: '', updatedAt: '' }];

    service.getProjects().subscribe(p => expect((p as any[]).length).toBe(1));

    const req = httpMock.expectOne(`${apiUrl}/projects`);
    req.flush(mock);
  });

  it('getProject fetches single project', () => {
    service.getProject('1').subscribe(p => expect(p.name).toBe('P1'));

    const req = httpMock.expectOne(`${apiUrl}/projects/1`);
    req.flush({ id: '1', name: 'P1', ownerId: 'u1', members: [], createdAt: '', updatedAt: '' });
  });

  it('createProject posts new project', () => {
    service.createProject({ name: 'New' }).subscribe(p => expect(p.name).toBe('New'));

    const req = httpMock.expectOne(`${apiUrl}/projects`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.name).toBe('New');
    req.flush({ id: 'new', name: 'New', ownerId: 'u1', members: [], createdAt: '', updatedAt: '' });
  });

  it('updateProject patches project', () => {
    service.updateProject('1', { name: 'Updated' }).subscribe();

    const req = httpMock.expectOne(`${apiUrl}/projects/1`);
    expect(req.request.method).toBe('PATCH');
    req.flush({});
  });

  it('deleteProject deletes project', () => {
    service.deleteProject('1').subscribe();

    const req = httpMock.expectOne(`${apiUrl}/projects/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
