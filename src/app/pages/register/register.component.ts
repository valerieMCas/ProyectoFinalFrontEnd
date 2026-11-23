
import {
  Component,
  inject,
  signal
} from '@angular/core';

import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';

import { RouterLink } from '@angular/router';

import {
  AuthService
} from '../../core/services/auth.service';

import {
  passwordMatchValidator
} from '../../core/validators/password-match.validator';

type RegisterField =
  | 'name'
  | 'email'
  | 'password'
  | 'confirmPassword';

function validName(
  control: AbstractControl
): ValidationErrors | null {

  const value: unknown = control.value;

  if (typeof value !== 'string' || !value) {
    return null;
  }

  if (value.trim().length < 3) {
    return { invalidName: true };
  }

  return null;

}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent {

  private readonly fb = inject(FormBuilder);

  private readonly authService = inject(AuthService);

  readonly showPassword = signal(false);

  readonly showConfirmPassword = signal(false);

  readonly isSubmitting = signal(false);

  readonly successMessage = signal('');

  readonly errorMessage = signal('');

  readonly registerForm = this.fb.nonNullable.group(

    {
      name: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(80),
          validName
        ]
      ],

      email: [
        '',
        [
          Validators.required,
          Validators.email,
          Validators.maxLength(254),
          Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
        ]
      ],

      password: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.maxLength(64)
        ]
      ],

      confirmPassword: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.maxLength(64)
        ]
      ]
    },

    {
      validators: passwordMatchValidator
    }

  );

  togglePassword(): void {

    this.showPassword.update(value => !value);

  }

  toggleConfirmPassword(): void {

    this.showConfirmPassword.update(value => !value);

  }

  getError(field: RegisterField): string {

    const control = this.registerForm.controls[field];

    if (!control.touched && !control.dirty) {
      return '';
    }

    if (control.hasError('required')) {

      switch (field) {

        case 'name':
          return 'El nombre completo es obligatorio.';

        case 'email':
          return 'El correo electrónico es obligatorio.';

        case 'password':
          return 'La contraseña es obligatoria.';

        case 'confirmPassword':
          return 'Debes confirmar tu contraseña.';

      }

    }

    if (control.hasError('minlength')) {

      if (field === 'name') {
        return 'El nombre debe tener al menos 3 caracteres.';
      }

      return 'La contraseña debe tener al menos 8 caracteres.';

    }

    if (control.hasError('maxlength')) {

      if (field === 'name') {
        return 'El nombre no puede superar los 80 caracteres.';
      }

      if (field === 'email') {
        return 'El correo no puede superar los 254 caracteres.';
      }

      return 'La contraseña no puede superar los 64 caracteres.';

    }

    if (control.hasError('invalidName')) {

      return 'Ingresa un nombre válido de al menos 3 caracteres.';

    }

    if (
      control.hasError('email') ||
      control.hasError('pattern')
    ) {

      return 'Ingresa un correo electrónico válido.';

    }

    if (
      field === 'confirmPassword' &&
      this.registerForm.hasError('passwordMismatch')
    ) {

      return 'Las contraseñas no coinciden.';

    }

    return '';

  }

  clearMessages(): void {

    this.errorMessage.set('');

  }

  async register(): Promise<void> {

    if (
      this.isSubmitting() ||
      this.successMessage()
    ) {
      return;
    }

    this.errorMessage.set('');

    if (this.registerForm.invalid) {

      this.registerForm.markAllAsTouched();

      return;

    }

    const data = this.registerForm.getRawValue();

    this.isSubmitting.set(true);

    this.registerForm.disable();

    try {

      const result = await this.authService.register({
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        password: data.password
      });

      if (!result.success) {

        this.errorMessage.set(result.message);

        return;

      }

      this.registerForm.reset();

      this.showPassword.set(false);

      this.showConfirmPassword.set(false);

      this.successMessage.set(result.message);

    } catch {

      this.errorMessage.set(
        'Ocurrió un error inesperado. Intenta nuevamente.'
      );

    } finally {

      this.isSubmitting.set(false);

      if (!this.successMessage()) {
        this.registerForm.enable();
      }

    }

  }

}
