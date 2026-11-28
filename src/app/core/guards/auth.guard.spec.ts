
import { TestBed } from '@angular/core/testing';

import { signal } from '@angular/core';

import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  Router,
  UrlTree,
  provideRouter
} from '@angular/router';

import {
  beforeEach,
  describe,
  expect,
  it
} from 'vitest';

import { authGuard } from './auth.guard';

import { AuthService } from '../services/auth.service';

describe('AuthGuard', () => {

  const authenticated = signal(false);

  let router: Router;

  beforeEach(() => {

    authenticated.set(false);

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            isAuthenticated:
              authenticated.asReadonly()
          }
        }
      ]
    });

    router = TestBed.inject(Router);

  });

  function executeGuard() {

    return TestBed.runInInjectionContext(() =>

      authGuard(
        new ActivatedRouteSnapshot(),
        {
          url: '/perfil'
        } as RouterStateSnapshot
      )

    );

  }

  it('debe permitir el acceso con sesión activa', () => {

    authenticated.set(true);

    const result = executeGuard();

    expect(result).toBe(true);

  });

  it('debe redireccionar al login cuando no hay sesión', () => {

    authenticated.set(false);

    const result = executeGuard();

    expect(result).toBeInstanceOf(UrlTree);

    if (result instanceof UrlTree) {

      expect(router.serializeUrl(result))
        .toBe('/login');

    }

  });

  it('debe restringir el acceso después de cerrar sesión', () => {

    authenticated.set(true);

    expect(executeGuard()).toBe(true);

    authenticated.set(false);

    const result = executeGuard();

    expect(result).toBeInstanceOf(UrlTree);

    if (result instanceof UrlTree) {

      expect(router.serializeUrl(result))
        .toBe('/login');

    }

  });

});
