import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-screen flex bg-surface">
      <!-- Form panel -->
      <div class="w-[45%] flex flex-col justify-between px-2xl py-xl">
        <div class="flex flex-col max-w-md mx-auto w-full">
          <!-- Brand -->
          <div class="flex items-center gap-sm mb-lg">
            <div class="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <span class="material-symbols-outlined text-on-primary text-2xl">tactic</span>
            </div>
            <span class="font-label-lg text-on-surface">TaskFlow</span>
          </div>

          <!-- Back link -->
          <a routerLink="/login" class="flex items-center gap-xs text-on-surface-variant font-body-md hover:text-primary transition-colors mb-md">
            <span class="material-symbols-outlined text-sm">arrow_back</span>
            Back to Sign In
          </a>

          <!-- Heading -->
          <h1 class="font-headline-xl text-on-surface mb-lg">Create Account</h1>

          <!-- Register form -->
          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="flex flex-col gap-lg">
            <!-- General error message -->
            @if (errorMessage) {
              <div class="rounded-lg bg-surface-container-low border border-error text-error px-md py-sm font-body-sm flex items-center gap-sm">
                <span class="material-symbols-outlined text-sm">error</span>
                {{ errorMessage }}
              </div>
            }

            <!-- Full name -->
            <div class="group relative">
              <span class="material-symbols-outlined absolute left-3 top-4 text-outline group-focus-within:text-primary transition-colors z-10 pointer-events-none">person</span>
              <div class="relative border border-outline-variant rounded-lg bg-surface-container-low group-focus-within:border-primary transition-colors">
                <label class="absolute left-10 -top-2.5 z-10 px-1 text-sm bg-surface-container-low text-on-surface-variant group-focus-within:text-primary transition-colors">
                  Full Name
                </label>
                <input
                  type="text"
                  formControlName="name"
                  placeholder=" "
                  class="peer w-full pl-10 pr-4 pt-4 pb-2 bg-transparent border-none text-on-surface font-body-md focus:outline-none rounded-lg"
                />
              </div>
              @if (registerForm.get('name')?.invalid && registerForm.get('name')?.touched) {
                <p class="text-error text-sm mt-1">Name is required</p>
              }
            </div>

            <!-- Email -->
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
              @if (registerForm.get('email')?.invalid && registerForm.get('email')?.touched) {
                <p class="text-error text-sm mt-1">
                  @if (registerForm.get('email')?.errors?.['required']) {
                    Email is required
                  } @else if (registerForm.get('email')?.errors?.['email']) {
                    Please enter a valid email
                  }
                </p>
              }
            </div>

            <!-- Password -->
            <div class="group relative">
              <span class="material-symbols-outlined absolute left-3 top-4 text-outline group-focus-within:text-primary transition-colors z-10 pointer-events-none">lock</span>
              <div class="relative border border-outline-variant rounded-lg bg-surface-container-low group-focus-within:border-primary transition-colors">
                <label class="absolute left-10 -top-2.5 z-10 px-1 text-sm bg-surface-container-low text-on-surface-variant group-focus-within:text-primary transition-colors">
                  Password
                </label>
                <input
                  [type]="showPassword() ? 'text' : 'password'"
                  formControlName="password"
                  placeholder=" "
                  class="peer w-full pl-10 pr-10 pt-4 pb-2 bg-transparent border-none text-on-surface font-body-md focus:outline-none rounded-lg"
                />
                <button
                  type="button"
                  (click)="togglePassword()"
                  class="absolute right-3 top-4 text-outline hover:text-primary transition-colors"
                >
                  <span class="material-symbols-outlined text-sm">{{ showPassword() ? 'visibility' : 'visibility_off' }}</span>
                </button>
              </div>
              @if (registerForm.get('password')?.invalid && registerForm.get('password')?.touched) {
                <p class="text-error text-sm mt-1">
                  @if (registerForm.get('password')?.errors?.['required']) {
                    Password is required
                  } @else if (registerForm.get('password')?.errors?.['minlength']) {
                    Password must be at least 6 characters
                  }
                </p>
              }
            </div>

            <!-- Confirm Password -->
            <div class="group relative">
              <span class="material-symbols-outlined absolute left-3 top-4 text-outline group-focus-within:text-primary transition-colors z-10 pointer-events-none">lock</span>
              <div class="relative border border-outline-variant rounded-lg bg-surface-container-low group-focus-within:border-primary transition-colors">
                <label class="absolute left-10 -top-2.5 z-10 px-1 text-sm bg-surface-container-low text-on-surface-variant group-focus-within:text-primary transition-colors">
                  Confirm Password
                </label>
                <input
                  [type]="showConfirmPassword() ? 'text' : 'password'"
                  formControlName="confirmPassword"
                  placeholder=" "
                  class="peer w-full pl-10 pr-10 pt-4 pb-2 bg-transparent border-none text-on-surface font-body-md focus:outline-none rounded-lg"
                />
                <button
                  type="button"
                  (click)="toggleConfirmPassword()"
                  class="absolute right-3 top-4 text-outline hover:text-primary transition-colors"
                >
                  <span class="material-symbols-outlined text-sm">{{ showConfirmPassword() ? 'visibility' : 'visibility_off' }}</span>
                </button>
              </div>
              @if (registerForm.get('confirmPassword')?.invalid && registerForm.get('confirmPassword')?.touched) {
                <p class="text-error text-sm mt-1">
                  @if (registerForm.get('confirmPassword')?.errors?.['required']) {
                    Please confirm your password
                  } @else if (registerForm.get('confirmPassword')?.errors?.['mismatch']) {
                    Passwords do not match
                  }
                </p>
              }
            </div>

            <!-- Create Account button -->
            <button
              type="submit"
              [disabled]="registerForm.invalid || isSubmitting"
              class="w-full py-3 rounded-lg bg-primary text-on-primary font-label-md hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-sm"
            >
              @if (isSubmitting) {
                <svg class="animate-spin h-5 w-5 text-on-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Creating Account...
              } @else {
                Create Account
              }
            </button>
          </form>

          <!-- Sign In link -->
          <p class="text-center mt-lg font-body-md text-on-surface-variant">
            Already have an account?
            <a routerLink="/login" class="text-primary font-label-md hover:underline">Sign In</a>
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
export class RegisterComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  errorMessage = '';
  isSubmitting = false;
  showPassword = signal(false);
  showConfirmPassword = signal(false);

  registerForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required, this.passwordMatchValidator.bind(this)]],
  });

  constructor() {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
    }
  }

  passwordMatchValidator(): { mismatch: boolean } | null {
    const password = this.registerForm?.get('password')?.value;
    const confirm = this.registerForm?.get('confirmPassword')?.value;
    if (password && confirm && password !== confirm) {
      return { mismatch: true };
    }
    return null;
  }

  togglePassword(): void {
    this.showPassword.update((v) => !v);
  }

  toggleConfirmPassword(): void {
    this.showConfirmPassword.update((v) => !v);
  }

  onSubmit(): void {
    if (this.registerForm.invalid) return;

    this.isSubmitting = true;
    this.errorMessage = '';

    const { name, email, password } = this.registerForm.value;

    this.authService.register(name!, email!, password!).subscribe({
      next: (res) => {
        localStorage.setItem('auth_token', res.access_token);
        this.authService.loadUser();
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.errorMessage = err.error?.message || 'Registration failed. Please try again.';
      },
    });
  }
}
