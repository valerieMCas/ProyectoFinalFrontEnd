
import { TestBed } from '@angular/core/testing';

import {
  beforeEach,
  afterEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import { webcrypto } from 'node:crypto';

import { AuthService } from './auth.service';

import { StoredUser } from '../models/user.model';

describe('AuthService', () => {

  let service: AuthService;

  const usersKey = 'webllitas-users';
  const sessionKey = 'webllitas-session';

  const testUser = {
    name: 'Usuario de prueba',
    email: 'prueba@webllitas.com',
    password: 'Webllitas2026'
  };

  const testAvatar =
    'data:image/png;base64,' +
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR1sAAAAASUVORK5CYII=';

  beforeEach(() => {

    localStorage.removeItem(usersKey);
    localStorage.removeItem(sessionKey);

    vi.stubGlobal('crypto', webcrypto);

    TestBed.configureTestingModule({});

    service = TestBed.inject(AuthService);

  });

  afterEach(() => {

    TestBed.resetTestingModule();

    localStorage.removeItem(usersKey);
    localStorage.removeItem(sessionKey);

    vi.unstubAllGlobals();

  });

  // Registrar e iniciar sesión para las pruebas

  async function authenticateUser(): Promise<void> {

    const registration = await service.register(testUser);

    expect(registration.success).toBe(true);

    const login = await service.login({
      email: testUser.email,
      password: testUser.password
    });

    expect(login.success).toBe(true);

  }

  // Consultar usuarios almacenados

  function getStoredUsers(): StoredUser[] {

    const stored = localStorage.getItem(usersKey);

    return stored
      ? JSON.parse(stored) as StoredUser[]
      : [];

  }

  it('debe crear el servicio', () => {

    expect(service).toBeTruthy();

  });

  it('debe iniciar sin una sesión activa', () => {

    expect(service.currentUser()).toBeNull();

    expect(service.isAuthenticated()).toBe(false);

  });

  it('debe registrar un usuario correctamente', async () => {

    const result = await service.register(testUser);

    expect(result.success).toBe(true);

    expect(getStoredUsers()).toHaveLength(1);

    expect(getStoredUsers()[0].email)
      .toBe(testUser.email);

  });

  it('debe almacenar el hash y no la contraseña original', async () => {

    await service.register(testUser);

    const user = getStoredUsers()[0];

    expect(user.passwordHash).toBeTruthy();

    expect(user.passwordHash)
      .not.toBe(testUser.password);

    expect(user.salt).toBeTruthy();

    expect(localStorage.getItem(usersKey))
      .not.toContain(testUser.password);

  });

  it('debe rechazar correos duplicados', async () => {

    await service.register(testUser);

    const result = await service.register({
      ...testUser,
      email: 'PRUEBA@WEBLLITAS.COM'
    });

    expect(result.success).toBe(false);

    expect(getStoredUsers()).toHaveLength(1);

  });

  it('debe rechazar nombres inválidos', async () => {

    const result = await service.register({
      ...testUser,
      name: 'A'
    });

    expect(result.success).toBe(false);

  });

  it('debe rechazar correos inválidos', async () => {

    const result = await service.register({
      ...testUser,
      email: 'correo-invalido'
    });

    expect(result.success).toBe(false);

  });

  it('debe rechazar contraseñas demasiado cortas', async () => {

    const result = await service.register({
      ...testUser,
      password: '123'
    });

    expect(result.success).toBe(false);

  });

  it('debe consultar si un correo está registrado', async () => {

    await service.register(testUser);

    expect(service.emailExists(testUser.email))
      .toBe(true);

    expect(service.emailExists('otro@webllitas.com'))
      .toBe(false);

  });

  it('debe iniciar sesión con credenciales válidas', async () => {

    await authenticateUser();

    expect(service.isAuthenticated()).toBe(true);

    expect(service.currentUser()?.email)
      .toBe(testUser.email);

    expect(localStorage.getItem(sessionKey))
      .not.toBeNull();

  });

  it('debe rechazar una contraseña incorrecta', async () => {

    await service.register(testUser);

    const result = await service.login({
      email: testUser.email,
      password: 'Incorrecta2026'
    });

    expect(result.success).toBe(false);

    expect(service.isAuthenticated()).toBe(false);

    expect(localStorage.getItem(sessionKey))
      .toBeNull();

  });

  it('debe rechazar usuarios inexistentes', async () => {

    const result = await service.login({
      email: 'inexistente@webllitas.com',
      password: 'Webllitas2026'
    });

    expect(result.success).toBe(false);

    expect(service.currentUser()).toBeNull();

  });

  it('no debe exponer el hash ni el salt en el usuario público', async () => {

    await authenticateUser();

    const user = service.currentUser();

    expect(user).not.toHaveProperty('passwordHash');

    expect(user).not.toHaveProperty('salt');

  });

  it('debe recuperar una sesión almacenada', async () => {

    await authenticateUser();

    const restoredService = new AuthService();

    expect(restoredService.isAuthenticated())
      .toBe(true);

    expect(restoredService.currentUser()?.email)
      .toBe(testUser.email);

  });

  it('debe cerrar sesión sin eliminar la cuenta', async () => {

    await authenticateUser();

    service.logout();

    expect(service.isAuthenticated()).toBe(false);

    expect(service.currentUser()).toBeNull();

    expect(localStorage.getItem(sessionKey))
      .toBeNull();

    expect(getStoredUsers()).toHaveLength(1);

  });

  it('debe guardar la fotografía del usuario', async () => {

    await authenticateUser();

    const result = service.updateAvatar(testAvatar);

    expect(result.success).toBe(true);

    expect(service.currentUser()?.avatar)
      .toBe(testAvatar);

    expect(getStoredUsers()[0].avatar)
      .toBe(testAvatar);

  });

  it('debe recuperar la fotografía almacenada', async () => {

    await authenticateUser();

    service.updateAvatar(testAvatar);

    const restoredService = new AuthService();

    expect(restoredService.currentUser()?.avatar)
      .toBe(testAvatar);

  });

  it('debe eliminar la fotografía del usuario', async () => {

    await authenticateUser();

    service.updateAvatar(testAvatar);

    const result = service.updateAvatar(null);

    expect(result.success).toBe(true);

    expect(service.currentUser()?.avatar)
      .toBeUndefined();

    expect(getStoredUsers()[0].avatar)
      .toBeUndefined();

  });

  it('debe rechazar fotografías con formato inválido', async () => {

    await authenticateUser();

    const result = service.updateAvatar(
      'data:application/pdf;base64,SG9sYQ=='
    );

    expect(result.success).toBe(false);

    expect(service.currentUser()?.avatar)
      .toBeUndefined();

  });

  it('debe impedir cambios de fotografía sin sesión', () => {

    const result = service.updateAvatar(testAvatar);

    expect(result.success).toBe(false);

  });

});
