
import {
  Injectable,
  computed,
  signal
} from '@angular/core';

import {
  User,
  StoredUser,
  RegisterData,
  LoginData,
  AuthSession,
  AuthResult
} from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly usersKey = 'webllitas-users';
  private readonly sessionKey = 'webllitas-session';

  private readonly currentUserState =
    signal<User | null>(this.restoreSession());

  readonly currentUser =
    this.currentUserState.asReadonly();

  readonly isAuthenticated = computed(
    () => this.currentUser() !== null
  );

  // Registrar un nuevo usuario

  async register(
    data: RegisterData
  ): Promise<AuthResult> {

    const name = data.name.trim();
    const email = this.normalizeEmail(data.email);
    const password = data.password;

    if (name.length < 3 || name.length > 80) {

      return {
        success: false,
        message:
          'El nombre debe tener entre 3 y 80 caracteres.'
      };

    }

    if (
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {

      return {
        success: false,
        message: 'Ingresa un correo electrónico válido.'
      };

    }

    if (
      password.length < 8 ||
      password.length > 64
    ) {

      return {
        success: false,
        message:
          'La contraseña debe tener entre 8 y 64 caracteres.'
      };

    }

    try {

      const users = this.loadUsers();

      const existingUser = users.find(
        user => user.email === email
      );

      if (existingUser) {

        return {
          success: false,
          message:
            'Ya existe una cuenta con este correo electrónico.'
        };

      }

      const salt = this.generateSalt();

      const passwordHash = await this.hashPassword(
        password,
        salt
      );

      const updatedUsers = this.loadUsers();

      if (
        updatedUsers.some(user => user.email === email)
      ) {

        return {
          success: false,
          message:
            'Ya existe una cuenta con este correo electrónico.'
        };

      }

      const newUser: StoredUser = {
        id: crypto.randomUUID(),
        name,
        email,
        passwordHash,
        salt,
        createdAt: new Date().toISOString()
      };

      updatedUsers.push(newUser);

      localStorage.setItem(
        this.usersKey,
        JSON.stringify(updatedUsers)
      );

      return {
        success: true,
        message: 'Tu cuenta fue creada correctamente.'
      };

    } catch {

      return {
        success: false,
        message:
          'No fue posible crear la cuenta. Intenta nuevamente.'
      };

    }

  }

  // Iniciar sesión

  async login(
    data: LoginData
  ): Promise<AuthResult> {

    const email = this.normalizeEmail(data.email);

    try {

      const users = this.loadUsers();

      const user = users.find(
        item => item.email === email
      );

      if (!user) {

        return {
          success: false,
          message: 'Correo o contraseña incorrectos.'
        };

      }

      const passwordHash = await this.hashPassword(
        data.password,
        user.salt
      );

      if (passwordHash !== user.passwordHash) {

        return {
          success: false,
          message: 'Correo o contraseña incorrectos.'
        };

      }

      const session: AuthSession = {
        userId: user.id,
        loginAt: new Date().toISOString()
      };

      localStorage.setItem(
        this.sessionKey,
        JSON.stringify(session)
      );

      this.currentUserState.set(
        this.toPublicUser(user)
      );

      return {
        success: true,
        message: 'Inicio de sesión exitoso.'
      };

    } catch {

      return {
        success: false,
        message:
          'No fue posible iniciar sesión. Intenta nuevamente.'
      };

    }

  }

  // Cerrar sesión

  logout(): void {

    localStorage.removeItem(this.sessionKey);

    this.currentUserState.set(null);

  }

  // Guardar, cambiar o eliminar el avatar

  updateAvatar(avatar: string | null): AuthResult {

    const currentUser = this.currentUser();

    if (!currentUser) {

      return {
        success: false,
        message: 'Debes iniciar sesión.'
      };

    }

    if (
      avatar !== null &&
      !this.isValidAvatar(avatar)
    ) {

      return {
        success: false,
        message: 'La imagen no tiene un formato o tamaño válido.'
      };

    }

    try {

      const users = this.loadUsers();

      const user = users.find(
        item => item.id === currentUser.id
      );

      if (!user) {

        return {
          success: false,
          message: 'No se encontró el usuario.'
        };

      }

      if (avatar === null) {

        delete user.avatar;

      } else {

        user.avatar = avatar;

      }

      localStorage.setItem(
        this.usersKey,
        JSON.stringify(users)
      );

      this.currentUserState.set(
        this.toPublicUser(user)
      );

      return {
        success: true,
        message: avatar === null
          ? 'Fotografía eliminada correctamente.'
          : 'Fotografía guardada correctamente.'
      };

    } catch {

      return {
        success: false,
        message:
          'No fue posible guardar el cambio. Verifica el espacio de almacenamiento.'
      };

    }

  }

  // Validar el formato y tamaño del avatar

  private isValidAvatar(avatar: string): boolean {

    const validFormat =
      /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

    if (!validFormat.test(avatar)) {
      return false;
    }

    const base64 = avatar.substring(
      avatar.indexOf(',') + 1
    );

    try {

      const size = atob(base64).length;

      return size > 0 && size <= 1024 * 1024;

    } catch {

      return false;

    }

  }

  // Consultar si un correo ya está registrado

  emailExists(email: string): boolean {

    const normalizedEmail = this.normalizeEmail(email);

    return this.loadUsers().some(
      user => user.email === normalizedEmail
    );

  }

  // Recuperar usuarios almacenados

  private loadUsers(): StoredUser[] {

    const storedUsers = localStorage.getItem(
      this.usersKey
    );

    if (!storedUsers) {
      return [];
    }

    const parsed: unknown = JSON.parse(storedUsers);

    if (
      Array.isArray(parsed) &&
      parsed.every(item => this.isStoredUser(item))
    ) {

      return parsed;

    }

    throw new Error('Datos de usuarios inválidos.');

  }

  // Recuperar la sesión al recargar la página

  private restoreSession(): User | null {

    try {

      const storedSession = localStorage.getItem(
        this.sessionKey
      );

      if (!storedSession) {
        return null;
      }

      const parsed: unknown = JSON.parse(
        storedSession
      );

      if (!this.isAuthSession(parsed)) {

        localStorage.removeItem(this.sessionKey);

        return null;

      }

      const user = this.loadUsers().find(
        item => item.id === parsed.userId
      );

      if (!user) {

        localStorage.removeItem(this.sessionKey);

        return null;

      }

      return this.toPublicUser(user);

    } catch {

      return null;

    }

  }

  // Convertir un usuario almacenado en uno público

  private toPublicUser(user: StoredUser): User {

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      ...(user.avatar !== undefined
        ? { avatar: user.avatar }
        : {})
    };

  }

  // Normalizar correo electrónico

  private normalizeEmail(email: string): string {

    return email.trim().toLowerCase();

  }

  // Generar un salt aleatorio

  private generateSalt(): string {

    const bytes = crypto.getRandomValues(
      new Uint8Array(16)
    );

    return Array.from(bytes)
      .map(byte =>
        byte.toString(16).padStart(2, '0')
      )
      .join('');

  }

  // Generar el hash de la contraseña

  private async hashPassword(
    password: string,
    salt: string
  ): Promise<string> {

    const encoder = new TextEncoder();

    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(password),
      'PBKDF2',
      false,
      ['deriveBits']
    );

    const hash = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: encoder.encode(salt),
        iterations: 600000,
        hash: 'SHA-256'
      },
      key,
      256
    );

    return Array.from(new Uint8Array(hash))
      .map(byte =>
        byte.toString(16).padStart(2, '0')
      )
      .join('');

  }

  // Validar la estructura de un usuario almacenado

  private isStoredUser(
    value: unknown
  ): value is StoredUser {

    if (
      typeof value !== 'object' ||
      value === null
    ) {
      return false;
    }

    const user = value as Record<string, unknown>;

    return (
      typeof user['id'] === 'string' &&
      typeof user['name'] === 'string' &&
      typeof user['email'] === 'string' &&
      typeof user['passwordHash'] === 'string' &&
      typeof user['salt'] === 'string' &&
      typeof user['createdAt'] === 'string' &&
      (
        user['avatar'] === undefined ||
        typeof user['avatar'] === 'string'
      )
    );

  }

  // Validar la estructura de la sesión

  private isAuthSession(
    value: unknown
  ): value is AuthSession {

    if (
      typeof value !== 'object' ||
      value === null
    ) {
      return false;
    }

    const session =
      value as Record<string, unknown>;

    return (
      typeof session['userId'] === 'string' &&
      typeof session['loginAt'] === 'string'
    );

  }

}
