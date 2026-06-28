import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { authGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';

describe('authGuard', () => {
  let authService: AuthService;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: Router, useValue: { parseUrl: (url: string) => url as any } },
      ],
    });

    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('allows activation when authenticated', () => {
    spyOn(authService, 'isAuthenticated').and.returnValue(true);
    const result = TestBed.runInInjectionContext(() =>
      authGuard(null as any, null as any),
    );
    expect(result).toBe(true);
  });

  it('redirects to /login when not authenticated', () => {
    spyOn(authService, 'isAuthenticated').and.returnValue(false);
    const result = TestBed.runInInjectionContext(() =>
      authGuard(null as any, null as any),
    ) as any;
    expect(result).toBe('/login');
  });

  it('allows activation when token in localStorage', () => {
    localStorage.setItem('auth_token', 'token');
    const result = TestBed.runInInjectionContext(() =>
      authGuard(null as any, null as any),
    );
    expect(result).toBe(true);
  });
});
