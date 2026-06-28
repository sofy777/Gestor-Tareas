import { Component, inject } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-screen flex bg-surface">
      <!-- Left panel: brand, OAuth, and email login -->
      <div class="w-[45%] flex flex-col justify-between px-2xl py-xl">
        <!-- Brand + Login form -->
        <div class="flex flex-col max-w-md mx-auto w-full">
          <!-- Brand logo + name -->
          <div class="flex items-center gap-sm mb-lg">
            <div class="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <span class="material-symbols-outlined text-on-primary text-2xl">tactic</span>
            </div>
            <span class="font-label-lg text-on-surface">TaskFlow</span>
          </div>

          <!-- Welcome heading -->
          <h1 class="font-headline-xl text-on-surface mb-lg">Welcome back</h1>

          <!-- OAuth buttons side by side -->
          <div class="flex gap-sm mb-lg">
            <button
              (click)="loginGoogle()"
              class="flex-1 flex items-center justify-center gap-sm px-md py-3 rounded-lg border border-outline-variant bg-surface text-on-surface font-label-md hover:bg-surface-container-low transition-colors"
            >
              <svg class="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Google
            </button>
            <button
              (click)="loginGitHub()"
              class="flex-1 flex items-center justify-center gap-sm px-md py-3 rounded-lg border border-outline-variant bg-surface text-on-surface font-label-md hover:bg-surface-container-low transition-colors"
            >
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
              </svg>
              GitHub
            </button>
          </div>

          <!-- Or email divider with lines -->
          <div class="flex items-center gap-md mb-lg">
            <span class="flex-1 h-px bg-outline-variant"></span>
            <span class="font-body-sm text-on-surface-variant">Or email</span>
            <span class="flex-1 h-px bg-outline-variant"></span>
          </div>

          <!-- Login form -->
          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="flex flex-col gap-lg">
            <!-- General error message -->
            @if (errorMessage) {
              <div class="rounded-lg bg-error-container text-error px-md py-sm font-body-sm">
                <span class="material-symbols-outlined text-sm align-text-bottom mr-xs">error</span>
                {{ errorMessage }}
              </div>
            }

            <!-- Email field -->
            <div class="group relative">
              <span class="material-symbols-outlined absolute left-3 top-4 text-outline group-focus-within:text-primary transition-colors z-10 pointer-events-none">mail</span>
              <div class="relative border border-outline-variant rounded-lg bg-surface-container-low group-focus-within:border-primary transition-colors">
                <label class="absolute left-10 -top-2.5 z-10 px-1 text-sm bg-surface-container-low text-on-surface-variant group-focus-within:text-primary transition-colors">
                  Email
                </label>
                <input
                  type="email"
                  formControlName="email"
                  placeholder=" "
                  class="peer w-full pl-10 pr-4 pt-4 pb-2 bg-transparent border-none text-on-surface font-body-md focus:outline-none rounded-lg"
                />
              </div>
              @if (loginForm.get('email')?.invalid && loginForm.get('email')?.touched) {
                <p class="text-error text-sm mt-1">
                  @if (loginForm.get('email')?.errors?.['required']) {
                    Email is required
                  } @else if (loginForm.get('email')?.errors?.['email']) {
                    Please enter a valid email
                  }
                </p>
              }
            </div>

            <!-- Password field -->
            <div class="group relative">
              <span class="material-symbols-outlined absolute left-3 top-4 text-outline group-focus-within:text-primary transition-colors z-10 pointer-events-none">lock</span>
              <div class="relative border border-outline-variant rounded-lg bg-surface-container-low group-focus-within:border-primary transition-colors">
                <label class="absolute left-10 -top-2.5 z-10 px-1 text-sm bg-surface-container-low text-on-surface-variant group-focus-within:text-primary transition-colors">
                  Password
                </label>
                <input
                  type="password"
                  formControlName="password"
                  placeholder=" "
                  class="peer w-full pl-10 pr-4 pt-4 pb-2 bg-transparent border-none text-on-surface font-body-md focus:outline-none rounded-lg"
                />
              </div>
              <!-- Forgot password link -->
              <div class="text-right mt-xs">
                <a href="#" class="font-body-sm text-primary hover:underline">Forgot password?</a>
              </div>
              @if (loginForm.get('password')?.invalid && loginForm.get('password')?.touched) {
                <p class="text-error text-sm mt-1">Password is required</p>
              }
            </div>

            <!-- Sign In button -->
            <button
              type="submit"
              [disabled]="loginForm.invalid || isSubmitting"
              class="w-full py-3 rounded-lg bg-primary text-on-primary font-label-md hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-sm"
            >
              @if (isSubmitting) {
                <svg class="animate-spin h-5 w-5 text-on-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Signing in...
              } @else {
                Sign In
              }
            </button>
          </form>

          <!-- Register link -->
          <p class="text-center mt-lg font-body-md text-on-surface-variant">
            Don't have an account?
            <a routerLink="/register" class="text-primary font-label-md hover:underline">Create an account</a>
          </p>
        </div>

        <!-- Footer -->
        <div class="flex items-center justify-center gap-md text-on-surface-variant font-body-sm">
          <a href="#" class="hover:text-on-surface transition-colors">Privacy Policy</a>
          <span class="w-px h-4 bg-outline-variant"></span>
          <a href="#" class="hover:text-on-surface transition-colors">Terms of Service</a>
        </div>
      </div>

      <!-- Right panel: brand gradient -->
      <div class="flex-1 bg-gradient-to-br from-primary-fixed to-tertiary-fixed relative overflow-hidden">
        <div class="absolute inset-0 overflow-hidden pointer-events-none">
          <div class="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-white/10 blur-3xl"></div>
          <div class="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-white/5 blur-3xl"></div>
        </div>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  errorMessage = '';
  isSubmitting = false;

  loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  constructor() {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
    }
  }

  loginGoogle(): void {
    this.authService.loginWithGoogle();
  }

  loginGitHub(): void {
    this.authService.loginWithGitHub();
  }

  onSubmit(): void {
    if (this.loginForm.invalid) return;

    this.isSubmitting = true;
    this.errorMessage = '';

    const { email, password } = this.loginForm.value;

    this.authService.login(email!, password!).subscribe({
      next: (res) => {
        localStorage.setItem('auth_token', res.access_token);
        this.authService.loadUser();
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.errorMessage =
          err.error?.message || 'Invalid email or password. Please try again.';
      },
    });
  }

}
