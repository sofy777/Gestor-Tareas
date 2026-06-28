import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-password-recovery',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  template: `
    <div class="min-h-screen flex bg-surface">
      <!-- Form panel -->
      <div class="w-[45%] flex flex-col justify-center px-2xl py-xl">
        <div class="flex flex-col max-w-md mx-auto w-full">
          <!-- Brand -->
          <div class="flex items-center gap-sm mb-lg">
            <div class="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <span class="material-symbols-outlined text-on-primary text-2xl">tactic</span>
            </div>
            <span class="font-label-lg text-on-surface">TaskFlow</span>
          </div>

          <!-- Back link -->
          <a routerLink="/login" class="flex items-center gap-xs text-on-surface-variant font-body-md hover:text-primary transition-colors mb-lg">
            <span class="material-symbols-outlined text-sm">arrow_back</span>
            Back to Sign In
          </a>

          @if (!emailSent()) {
            <!-- Step 1: Enter email -->
            <h1 class="font-headline-xl text-on-surface mb-sm">Forgot Password?</h1>
            <p class="font-body-md text-on-surface-variant mb-lg">Enter your email and we'll send you a reset link.</p>

            <!-- Error message -->
            @if (errorMessage) {
              <div class="rounded-lg bg-surface-container-low border border-error text-error px-md py-sm font-body-sm flex items-center gap-sm mb-md">
                <span class="material-symbols-outlined text-sm">error</span>
                {{ errorMessage }}
              </div>
            }

            <form [formGroup]="emailForm" (ngSubmit)="sendResetLink()" class="flex flex-col gap-lg">
              <!-- Email input -->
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
                @if (emailForm.get('email')?.invalid && emailForm.get('email')?.touched) {
                  <p class="text-error text-sm mt-1">
                    @if (emailForm.get('email')?.errors?.['required']) {
                      Email is required
                    } @else if (emailForm.get('email')?.errors?.['email']) {
                      Please enter a valid email
                    }
                  </p>
                }
              </div>

              <button
                type="submit"
                [disabled]="emailForm.invalid || isSending"
                class="w-full py-3 rounded-lg bg-primary text-on-primary font-label-md hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-sm"
              >
                @if (isSending) {
                  <svg class="animate-spin h-5 w-5 text-on-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Sending...
                } @else {
                  Send Reset Link
                }
              </button>
            </form>
          } @else {
            <!-- Step 2: Confirmation -->
            <div class="flex flex-col items-center text-center mb-lg">
              <div class="w-16 h-16 rounded-full bg-primary-container flex items-center justify-center mb-md">
                <span class="material-symbols-outlined text-3xl text-on-primary-container">check_circle</span>
              </div>
              <h1 class="font-headline-xl text-on-surface mb-xs">Check Your Email</h1>
              <p class="font-body-md text-on-surface-variant">
                We've sent a password reset link to <strong>{{ emailForm.get('email')?.value }}</strong>
              </p>
            </div>
          }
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
export class PasswordRecoveryComponent {
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);

  private apiUrl = 'http://localhost:3000/api';

  emailSent = signal(false);

  errorMessage = '';
  isSending = false;

  emailForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  sendResetLink(): void {
    if (this.emailForm.invalid) return;

    this.isSending = true;
    this.errorMessage = '';

    const { email } = this.emailForm.value;

    this.http.post<{ message: string }>(`${this.apiUrl}/auth/forgot-password`, { email }).subscribe({
      next: () => {
        this.isSending = false;
        this.emailSent.set(true);
      },
      error: () => {
        // Always show success — don't reveal if email exists
        this.isSending = false;
        this.emailSent.set(true);
      },
    });
  }

}
