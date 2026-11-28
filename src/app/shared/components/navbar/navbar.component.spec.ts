
import {
  Component,
  computed,
  signal
} from '@angular/core';

import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  Router,
  provideRouter
} from '@angular/router';

import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import { NavbarComponent } from './navbar.component';

import {
  AuthService
} from '../../../core/services/auth.service';

import {
  User
} from '../../../core/models/user.model';

@Component({
  standalone: true,
  template: ''
})
class TestPageComponent {}

describe('NavbarComponent', () => {

  let fixture: ComponentFixture<NavbarComponent>;

  let component: NavbarComponent;

  let router: Router;

  const currentUser = signal<User | null>(null);

  const isAuthenticated = computed(
    () => currentUser() !== null
  );

  const testUser: User = {
    id: 'usuario-prueba',
    name: 'Usuario Prueba',
    email: 'prueba@webllitas.com',
    createdAt: '2026-11-29T10:00:00.000Z'
  };

  const testAvatar =
    'data:image/png;base64,' +
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR1sAAAAASUVORK5CYII=';

  const logoutMock = vi.fn(() => {

    currentUser.set(null);

  });

  beforeEach(async () => {

    currentUser.set(null);

    logoutMock.mockClear();

    await TestBed.configureTestingModule({
      imports: [NavbarComponent],
      providers: [
        provideRouter([
          {
            path: 'inicio',
            component: TestPageComponent
          },
          {
            path: 'adoptar',
            component: TestPageComponent
          },
          {
            path: 'registro-mascota',
            component: TestPageComponent
          },
          {
            path: 'busqueda',
            component: TestPageComponent
          },
          {
            path: 'informacion',
            component: TestPageComponent
          },
          {
            path: 'login',
            component: TestPageComponent
          },
          {
            path: 'perfil',
            component: TestPageComponent
          }
        ]),
        {
          provide: AuthService,
          useValue: {
            currentUser: currentUser.asReadonly(),
            isAuthenticated,
            logout: logoutMock
          }
        }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);

    fixture = TestBed.createComponent(
      NavbarComponent
    );

    component = fixture.componentInstance;

    fixture.detectChanges();

  });

  function getElement(): HTMLElement {

    return fixture.nativeElement as HTMLElement;

  }

  it('debe crear el componente', () => {

    expect(component).toBeTruthy();

  });

  it('debe mostrar las cinco opciones principales', () => {

    const links = getElement().querySelectorAll(
      '.navigation-list .navigation-link'
    );

    expect(links.length).toBe(5);

  });

  it('debe mostrar el acceso al login sin sesión', () => {

    const link = getElement().querySelector(
      '.user-navigation a'
    );

    expect(link?.getAttribute('href'))
      .toBe('/login');

    expect(link?.textContent)
      .toContain('Iniciar sesión');

  });

  it('debe mostrar el nombre del usuario autenticado', () => {

    currentUser.set(testUser);

    fixture.detectChanges();

    const name = getElement().querySelector(
      '.user-name'
    );

    expect(name?.textContent?.trim())
      .toBe(testUser.name);

  });

  it('debe mostrar las iniciales cuando no hay fotografía', () => {

    currentUser.set(testUser);

    fixture.detectChanges();

    const avatar = getElement().querySelector(
      '.user-avatar'
    );

    expect(avatar?.textContent?.trim())
      .toBe('UP');

  });

  it('debe mostrar la fotografía del usuario', () => {

    currentUser.set({
      ...testUser,
      avatar: testAvatar
    });

    fixture.detectChanges();

    const image = getElement().querySelector(
      '.user-avatar-image'
    );

    expect(image?.getAttribute('src'))
      .toBe(testAvatar);

  });

  it('debe actualizar el avatar cuando cambia el usuario', () => {

    currentUser.set(testUser);

    fixture.detectChanges();

    expect(
      getElement().querySelector('.user-avatar-image')
    ).toBeNull();

    currentUser.set({
      ...testUser,
      avatar: testAvatar
    });

    fixture.detectChanges();

    expect(
      getElement().querySelector('.user-avatar-image')
    ).not.toBeNull();

  });

  it('debe abrir y cerrar el menú móvil', () => {

    expect(component.menuOpen()).toBe(false);

    component.toggleMenu();

    expect(component.menuOpen()).toBe(true);

    component.toggleMenu();

    expect(component.menuOpen()).toBe(false);

  });

  it('debe mostrar la confirmación de cierre de sesión', () => {

    currentUser.set(testUser);

    component.openLogoutConfirmation();

    fixture.detectChanges();

    expect(
      getElement().querySelector('.logout-confirmation')
    ).not.toBeNull();

  });

  it('debe cancelar el cierre de sesión', () => {

    currentUser.set(testUser);

    component.openLogoutConfirmation();

    component.cancelLogout();

    expect(component.showLogoutConfirmation())
      .toBe(false);

    expect(isAuthenticated()).toBe(true);

    expect(logoutMock).not.toHaveBeenCalled();

  });

  it('debe cerrar sesión y redireccionar al login', async () => {

    currentUser.set(testUser);

    component.menuOpen.set(true);

    component.openLogoutConfirmation();

    const navigateSpy = vi
      .spyOn(router, 'navigate')
      .mockResolvedValue(true);

    await component.logout();

    fixture.detectChanges();

    expect(logoutMock).toHaveBeenCalledTimes(1);

    expect(currentUser()).toBeNull();

    expect(component.menuOpen()).toBe(false);

    expect(component.showLogoutConfirmation())
      .toBe(false);

    expect(navigateSpy).toHaveBeenCalledWith(
      ['/login'],
      { replaceUrl: true }
    );

    navigateSpy.mockRestore();

  });

});
