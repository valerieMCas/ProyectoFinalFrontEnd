
import {
  Injectable,
  computed,
  inject,
  signal
} from '@angular/core';

import { DOCUMENT } from '@angular/common';

export type CookieConsent = 'accepted' | 'rejected';

@Injectable({
  providedIn: 'root'
})
export class CookieService {

  private readonly document = inject(DOCUMENT);

  private readonly consentKey = 'webllitas-consent';

  private readonly emailKey = 'webllitas-remembered-email';

  private readonly consentState =
    signal<CookieConsent | null>(this.loadConsent());

  readonly consent = this.consentState.asReadonly();

  readonly optionalCookiesAllowed = computed(
    () => this.consent() === 'accepted'
  );

  private readonly rememberedEmailState = signal(
    this.optionalCookiesAllowed()
      ? this.getCookie(this.emailKey) ?? ''
      : ''
  );

  readonly rememberedEmail =
    this.rememberedEmailState.asReadonly();

  // Crear una cookie

  setCookie(
    name: string,
    value: string,
    days: number = 30
  ): void {

    const expires = new Date();

    expires.setTime(
      expires.getTime() + days * 24 * 60 * 60 * 1000
    );

    const secure =
      this.document.location.protocol === 'https:'
        ? '; Secure'
        : '';

    this.document.cookie =
      `${encodeURIComponent(name)}=` +
      `${encodeURIComponent(value)}; ` +
      `Expires=${expires.toUTCString()}; ` +
      `Path=/; SameSite=Lax${secure}`;

  }

  // Consultar una cookie

  getCookie(name: string): string | null {

    const prefix = `${encodeURIComponent(name)}=`;

    const cookies = this.document.cookie.split(';');

    for (const cookie of cookies) {

      const value = cookie.trim();

      if (value.startsWith(prefix)) {

        try {

          return decodeURIComponent(
            value.substring(prefix.length)
          );

        } catch {

          return null;

        }

      }

    }

    return null;

  }

  // Eliminar una cookie

  deleteCookie(name: string): void {

    const secure =
      this.document.location.protocol === 'https:'
        ? '; Secure'
        : '';

    this.document.cookie =
      `${encodeURIComponent(name)}=; ` +
      `Max-Age=0; Path=/; SameSite=Lax${secure}`;

  }

  // Aceptar cookies opcionales

  acceptCookies(): void {

    this.setCookie(
      this.consentKey,
      'accepted',
      365
    );

    this.consentState.set('accepted');

  }

  // Rechazar cookies opcionales

  rejectCookies(): void {

    this.deleteRememberedEmail();

    this.setCookie(
      this.consentKey,
      'rejected',
      365
    );

    this.consentState.set('rejected');

  }

  // Restablecer preferencias

  resetConsent(): void {

    this.deleteRememberedEmail();

    this.deleteCookie(this.consentKey);

    this.consentState.set(null);

  }

  // Recordar correo electrónico

  rememberEmail(email: string): boolean {

    if (!this.optionalCookiesAllowed()) {
      return false;
    }

    const normalizedEmail =
      email.trim().toLowerCase();

    if (
      normalizedEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        normalizedEmail
      )
    ) {
      return false;
    }

    this.setCookie(
      this.emailKey,
      normalizedEmail,
      30
    );

    const savedEmail = this.getCookie(this.emailKey);

    this.rememberedEmailState.set(savedEmail ?? '');

    return savedEmail === normalizedEmail;

  }

  // Eliminar correo recordado

  deleteRememberedEmail(): void {

    this.deleteCookie(this.emailKey);

    this.rememberedEmailState.set('');

  }

  // Recuperar consentimiento almacenado

  private loadConsent(): CookieConsent | null {

    const consent = this.getCookie(this.consentKey);

    if (
      consent === 'accepted' ||
      consent === 'rejected'
    ) {

      return consent;

    }

    return null;

  }

}
