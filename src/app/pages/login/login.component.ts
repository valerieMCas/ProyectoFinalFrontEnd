
import {
  Component,
  effect,
  inject,
  signal
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  Router,
  RouterLink
} from '@angular/router';

import {
  AuthService
} from '../../core/services/auth.service';

import {
  CookieService
} from '../../core/services/cookie.service';

type LoginField = 'email' | 'password';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {

  private readonly fb = inject(FormBuilder);

  private readonly authService = inject(AuthService);

  private readonly cookieService = inject(CookieService);

  private readonly router = inject(Router);

  readonly showPassword = signal(false);

  readonly isSubmitting = signal(false);

  readonly errorMessage = signal('');

  readonly cookiesAllowed =
    this.cookieService.optionalCookiesAllowed;

  readonly rememberedEmail =
    this.cookieService.rememberedEmail;

  readonly loginForm = this.fb.nonNullable.group({

    email: [
      this.rememberedEmail(),
      [
        Validators.required,
        Validators.email,
        Validators.maxLength(254),
        Validators.pattern(
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        )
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

    rememberEmail: [
      Boolean(this.rememberedEmail())
    ]

  });

  constructor() {

    effect(() => {

      const allowed = this.cookiesAllowed();

      const submitting = this.isSubmitting();

      const control =
        this.loginForm.controls.rememberEmail;

      if (!allowed) {

        control.setValue(false, {
          emitEvent: false
        });

        control.disable({
          emitEvent: false
        });

      } else if (!submitting) {

        control.enable({
          emitEvent: false
        });

      }

    });

  }

  togglePassword(): void {

    this.showPassword.update(value => !value);

  }

  clearMessages(): void {

    this.errorMessage.set('');

  }

  getError(field: LoginField): string {

    const control = this.loginForm.controls[field];

    if (
      !control.touched &&
      !control.dirty
    ) {
      return '';
    }

    if (control.hasError('required')) {

      return field === 'email'
        ? 'El correo electrónico es obligatorio.'
        : 'La contraseña es obligatoria.';

    }

    if (
      control.hasError('email') ||
      control.hasError('pattern')
    ) {

      return 'Ingresa un correo electrónico válido.';

    }

    if (control.hasError('minlength')) {

      return 'La contraseña debe tener mínimo 8 caracteres.';

    }

    if (control.hasError('maxlength')) {

      return field === 'email'
        ? 'El correo no puede superar 254 caracteres.'
        : 'La contraseña no puede superar 64 caracteres.';

    }

    return '';

  }

  deleteRememberedEmail(): void {

    const previousEmail = this.rememberedEmail();

    this.cookieService.deleteRememberedEmail();

    this.loginForm.controls.rememberEmail.setValue(false);

    if (
      this.loginForm.controls.email.value === previousEmail
    ) {

      this.loginForm.controls.email.setValue('');

    }

  }

  async login(): Promise<void> {

    if (this.isSubmitting()) {
      return;
    }

    this.errorMessage.set('');

    if (this.loginForm.invalid) {

      this.loginForm.markAllAsTouched();

      return;

    }

    const data = this.loginForm.getRawValue();

    const email = data.email.trim().toLowerCase();

    this.isSubmitting.set(true);

    this.loginForm.disable();

    try {

      const result = await this.authService.login({

        email,

        password: data.password

      });

      if (!result.success) {

        this.errorMessage.set(result.message);

        return;

      }

      if (
        data.rememberEmail &&
        this.cookiesAllowed()
      ) {

        this.cookieService.rememberEmail(email);

      } else {

        this.cookieService.deleteRememberedEmail();

      }

      this.loginForm.reset({

        email: this.rememberedEmail(),

        password: '',

        rememberEmail: Boolean(this.rememberedEmail())

      });

      this.showPassword.set(false);

      const navigated = await this.router.navigate([
        '/perfil'
      ]);

      if (!navigated) {

        this.errorMessage.set(
          'No fue posible abrir el perfil.'
        );

      }

    } catch {

      this.errorMessage.set(
        'Ocurrió un error al iniciar sesión.'
      );

    } finally {

      this.loginForm.enable();

      if (!this.cookiesAllowed()) {

        this.loginForm.controls.rememberEmail.disable();

      }

      this.isSubmitting.set(false);

    }

  }

}
