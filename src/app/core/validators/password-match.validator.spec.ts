
import {
  FormControl,
  FormGroup
} from '@angular/forms';

import {
  describe,
  expect,
  it
} from 'vitest';

import {
  passwordMatchValidator
} from './password-match.validator';

describe('PasswordMatchValidator', () => {

  function createForm(
    password: string,
    confirmPassword: string
  ) {

    return new FormGroup(
      {
        password: new FormControl(
          password,
          { nonNullable: true }
        ),

        confirmPassword: new FormControl(
          confirmPassword,
          { nonNullable: true }
        )
      },
      {
        validators: passwordMatchValidator
      }
    );

  }

  it('debe aceptar contraseñas iguales', () => {

    const form = createForm(
      'Webllitas2026',
      'Webllitas2026'
    );

    expect(form.errors).toBeNull();

  });

  it('debe rechazar contraseñas diferentes', () => {

    const form = createForm(
      'Webllitas2026',
      'OtraClave2026'
    );

    expect(form.hasError('passwordMismatch'))
      .toBe(true);

  });

  it('debe permitir que required gestione los campos vacíos', () => {

    const form = createForm('', '');

    expect(form.errors).toBeNull();

  });

  it('debe eliminar el error cuando se corrige la contraseña', () => {

    const form = createForm(
      'Webllitas2026',
      'Incorrecta2026'
    );

    expect(form.hasError('passwordMismatch'))
      .toBe(true);

    form.controls.confirmPassword.setValue(
      'Webllitas2026'
    );

    expect(form.hasError('passwordMismatch'))
      .toBe(false);

    expect(form.valid).toBe(true);

  });

});
