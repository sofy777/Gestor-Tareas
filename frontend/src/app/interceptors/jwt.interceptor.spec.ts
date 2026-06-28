import { TestBed } from '@angular/core/testing';
import { HttpRequest, HttpInterceptorFn, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { jwtInterceptor } from './jwt.interceptor';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
class TestDataService {
  constructor(private http: HttpClient) {}
  getData() {
    return this.http.get('http://localhost:3000/api/test');
  }
}

describe('jwtInterceptor', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('adds Authorization header when token exists', () => {
    localStorage.setItem('auth_token', 'my-jwt-token');

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([jwtInterceptor])),
        provideHttpClientTesting(),
      ],
    });

    const httpMock = TestBed.inject(HttpTestingController);
    const dataService = TestBed.inject(TestDataService);

    dataService.getData().subscribe();

    const req = httpMock.expectOne('http://localhost:3000/api/test');
    expect(req.request.headers.get('Authorization')).toBe('Bearer my-jwt-token');
    req.flush({});
    httpMock.verify();
  });

  it('does not add Authorization header when no token', () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([jwtInterceptor])),
        provideHttpClientTesting(),
      ],
    });

    const httpMock = TestBed.inject(HttpTestingController);
    const dataService = TestBed.inject(TestDataService);

    dataService.getData().subscribe();

    const req = httpMock.expectOne('http://localhost:3000/api/test');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
    httpMock.verify();
  });
});
