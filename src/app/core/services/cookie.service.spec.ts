
import { TestBed } from '@angular/core/testing';

import {
  beforeEach,
  afterEach,
  describe,
  expect,
  it
} from 'vitest';

import { CookieService } from './cookie.service';

describe('CookieService', () => {

  let service: CookieService;

  const consentKey = 'webllitas-consent';

  const emailKey = 'webllitas-remembered-email';

  const testEmail = 'prueba@webllitas.com';

  function clearCookies(): void {

    for (const name of [
      consentKey,
      emailKey,
      'webllitas-test'
    ]) {

      document.cookie =
        `${name}=; Max-Age=0; Path=/`;

    }

  }

  beforeEach(() => {

    clearCookies();

    TestBed.configureTestingModule({});

    service = TestBed.inject(CookieService);

  });

  afterEach(() => {

    clearCookies();

    TestBed.resetTestingModule();

  });

  it('debe crear el servicio', () => {

    expect(service).toBeTruthy();

  });

  it('debe iniciar sin consentimiento', () => {

    expect(service.consent()).toBeNull();

    expect(service.optionalCookiesAllowed())
      .toBe(false);

  });

  it('debe crear y consultar una cookie', () => {

    service.setCookie(
      'webllitas-test',
      'valor de prueba'
    );

    expect(service.getCookie('webllitas-test'))
      .toBe('valor de prueba');

  });

  it('debe eliminar una cookie', () => {

    service.setCookie(
      'webllitas-test',
      'valor'
    );

    service.deleteCookie('webllitas-test');

    expect(service.getCookie('webllitas-test'))
      .toBeNull();

  });

  it('debe aceptar cookies opcionales', () => {

    service.acceptCookies();

    expect(service.consent()).toBe('accepted');

    expect(service.optionalCookiesAllowed())
      .toBe(true);

    expect(service.getCookie(consentKey))
      .toBe('accepted');

  });

  it('debe rechazar cookies opcionales', () => {

    service.rejectCookies();

    expect(service.consent()).toBe('rejected');

    expect(service.optionalCookiesAllowed())
      .toBe(false);

    expect(service.getCookie(consentKey))
      .toBe('rejected');

  });

  it('no debe recordar el correo sin consentimiento', () => {

    expect(service.rememberEmail(testEmail))
      .toBe(false);

    expect(service.getCookie(emailKey))
      .toBeNull();

  });

  it('debe recordar el correo con consentimiento', () => {

    service.acceptCookies();

    expect(service.rememberEmail(testEmail))
      .toBe(true);

    expect(service.rememberedEmail())
      .toBe(testEmail);

    expect(service.getCookie(emailKey))
      .toBe(testEmail);

  });

  it('debe normalizar el correo recordado', () => {

    service.acceptCookies();

    service.rememberEmail(
      '  PRUEBA@WEBLLITAS.COM  '
    );

    expect(service.rememberedEmail())
      .toBe(testEmail);

  });

  it('debe rechazar correos inválidos', () => {

    service.acceptCookies();

    expect(service.rememberEmail('correo-invalido'))
      .toBe(false);

    expect(service.getCookie(emailKey))
      .toBeNull();

  });

  it('debe eliminar el correo recordado', () => {

    service.acceptCookies();

    service.rememberEmail(testEmail);

    service.deleteRememberedEmail();

    expect(service.rememberedEmail()).toBe('');

    expect(service.getCookie(emailKey))
      .toBeNull();

  });

  it('debe eliminar el correo al rechazar cookies', () => {

    service.acceptCookies();

    service.rememberEmail(testEmail);

    service.rejectCookies();

    expect(service.rememberedEmail()).toBe('');

    expect(service.getCookie(emailKey))
      .toBeNull();

    expect(service.optionalCookiesAllowed())
      .toBe(false);

  });

  it('debe restablecer las preferencias', () => {

    service.acceptCookies();

    service.rememberEmail(testEmail);

    service.resetConsent();

    expect(service.consent()).toBeNull();

    expect(service.getCookie(consentKey))
      .toBeNull();

    expect(service.getCookie(emailKey))
      .toBeNull();

  });

  it('debe recuperar el consentimiento y correo guardados', () => {

    service.acceptCookies();

    service.rememberEmail(testEmail);

    TestBed.resetTestingModule();

    TestBed.configureTestingModule({});

    const restoredService =
      TestBed.inject(CookieService);

    expect(restoredService.consent())
      .toBe('accepted');

    expect(restoredService.rememberedEmail())
      .toBe(testEmail);

  });

});
