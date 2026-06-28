import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { DashboardService } from './dashboard.service';

describe('DashboardService', () => {
  let service: DashboardService;
  let httpMock: HttpTestingController;

  const apiUrl = 'http://localhost:3000/api';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DashboardService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(DashboardService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('getDashboard fetches stats', () => {
    const mock = {
      totalTasks: 5,
      inProgress: 2,
      review: 1,
      completed: 2,
      overdue: 0,
      priorityTasks: [],
      recentActivity: [],
      weeklyCompletion: [0, 0, 0, 0, 0, 0, 0],
    };

    service.getDashboard().subscribe(data => {
      expect(data.totalTasks).toBe(5);
      expect((data.weeklyCompletion as any[]).length).toBe(7);
    });

    const req = httpMock.expectOne(`${apiUrl}/stats/dashboard`);
    expect(req.request.method).toBe('GET');
    req.flush(mock);
  });
});
