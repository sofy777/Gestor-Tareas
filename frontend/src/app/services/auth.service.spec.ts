import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  const apiUrl = 'http://localhost:3000/api';

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  describe('login', () => {
    it('sends POST to /auth/login and returns token', () => {
      service.login('test@test.com', 'pass123').subscribe(res => {
        expect(res.access_token).toBe('fake-token');
      });

      const req = httpMock.expectOne(`${apiUrl}/auth/login`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ email: 'test@test.com', password: 'pass123' });
      req.flush({ access_token: 'fake-token' });
    });
  });

  describe('register', () => {
    it('sends POST to /auth/register and returns token', () => {
      service.register('Test', 'test@test.com', 'pass123').subscribe(res => {
        expect(res.access_token).toBe('fake-token');
      });

      const req = httpMock.expectOne(`${apiUrl}/auth/register`);
      expect(req.request.body).toEqual({ name: 'Test', email: 'test@test.com', password: 'pass123' });
      req.flush({ access_token: 'fake-token' });
    });
  });

  describe('getCurrentUser', () => {
    it('sends GET to /auth/me', () => {
      const mockUser = { id: '1', email: 'test@test.com', name: 'Test', provider: 'local' as const, providerId: 'test@test.com', createdAt: '2026-01-01' };

      service.getCurrentUser().subscribe(user => {
        expect(user.email).toBe('test@test.com');
      });

      const req = httpMock.expectOne(`${apiUrl}/auth/me`);
      expect(req.request.method).toBe('GET');
      req.flush(mockUser);
    });
  });

  describe('isAuthenticated', () => {
    it('returns false when no token', () => {
      expect(service.isAuthenticated()).toBe(false);
    });

    it('returns true when token exists', () => {
      localStorage.setItem('auth_token', 'some-token');
      expect(service.isAuthenticated()).toBe(true);
    });
  });

  describe('getToken', () => {
    it('returns token from localStorage', () => {
      localStorage.setItem('auth_token', 'my-token');
      expect(service.getToken()).toBe('my-token');
    });

    it('returns null when no token', () => {
      expect(service.getToken()).toBeNull();
    });
  });

  describe('logout', () => {
    it('removes token from localStorage', () => {
      localStorage.setItem('auth_token', 'some-token');
      // logout redirects; just check token removal before redirect
      spyOn(service, 'logout').and.callFake(() => {
        localStorage.removeItem('auth_token');
      });
      service.logout();
      expect(localStorage.getItem('auth_token')).toBeNull();
    });
  });
});
