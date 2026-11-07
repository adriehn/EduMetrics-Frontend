import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import {
  LucideArrowLeft,
  LucideArrowRight,
  LucideEye,
  LucideEyeOff,
  LucideGraduationCap,
  LucideLockKeyhole,
  LucideMail,
  LucideMailCheck,
  LucideRefreshCw
} from '@lucide/angular';

import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    LucideArrowLeft,
    LucideArrowRight,
    LucideEye,
    LucideEyeOff,
    LucideGraduationCap,
    LucideLockKeyhole,
    LucideMail,
    LucideMailCheck,
    LucideRefreshCw
  ],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  currentYear = new Date().getFullYear();

  errorMessage = signal<string | null>(null);
  isLoading = signal(false);
  showPassword = signal(false);

  requiereVerificacion = signal(false);
  enviandoVerificacion = signal(false);
  verificacionEnviada = signal(false);
  errorReenvio = signal<string | null>(null);

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  togglePassword(): void {
    this.showPassword.update(value => !value);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.requiereVerificacion.set(false);
    this.verificacionEnviada.set(false);
    this.errorReenvio.set(null);

    const { email, password } = this.form.getRawValue();

    this.authService.login({
      email: email!,
      password: password!
    }).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.router.navigate(['/carreras']);
      },
      error: (err) => {
        this.isLoading.set(false);

        if (
          err.status === 403 &&
          err.error?.error?.toLowerCase().includes('verificá tu correo')
        ) {
          this.requiereVerificacion.set(true);
          this.errorMessage.set(null);
          return;
        }

        this.errorMessage.set(
          err.error?.error ||
          'No pudimos iniciar sesión. Revisá tus datos e intentá nuevamente.'
        );
      }
    });
  }

  reenviarCorreo(): void {
    const email = this.form.get('email')?.value?.trim();

    if (!email || this.form.get('email')?.invalid || this.enviandoVerificacion()) {
      return;
    }

    this.enviandoVerificacion.set(true);
    this.verificacionEnviada.set(false);
    this.errorReenvio.set(null);

    this.authService.reenviarVerificacion(email).subscribe({
      next: () => {
        this.enviandoVerificacion.set(false);
        this.verificacionEnviada.set(true);
      },
      error: (err) => {
        this.enviandoVerificacion.set(false);

        this.errorReenvio.set(
          err.error?.error ||
          'No pudimos enviar el correo. Intentá nuevamente más tarde.'
        );
      }
    });
  }
}