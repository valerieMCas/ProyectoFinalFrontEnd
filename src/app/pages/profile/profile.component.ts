
import {
  Component,
  computed,
  inject,
  signal
} from '@angular/core';

import {
  Router,
  RouterLink
} from '@angular/router';

import {
  AuthService
} from '../../core/services/auth.service';

import {
  FavoritesComponent
} from '../../shared/components/favorites/favorites.component';

import {
  MyPublicationsComponent
} from '../../shared/components/my-publications/my-publications.component';

import {
  AvatarEditorComponent
} from '../../shared/components/avatar-editor/avatar-editor.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    RouterLink,
    FavoritesComponent,
    MyPublicationsComponent,
    AvatarEditorComponent
  ],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss'
})
export class ProfileComponent {

  private readonly authService = inject(AuthService);

  private readonly router = inject(Router);

  readonly user = this.authService.currentUser;

  readonly isAuthenticated =
    this.authService.isAuthenticated;

  readonly showLogoutConfirmation = signal(false);

  readonly showAvatarEditor = signal(false);

  readonly avatarSuccess = signal('');

  readonly initials = computed(() => {

    const user = this.user();

    if (!user) {
      return 'U';
    }

    return user.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(word => word.charAt(0).toUpperCase())
      .join('') || 'U';

  });

  readonly memberSince = computed(() => {

    const user = this.user();

    if (!user) {
      return 'No disponible';
    }

    const date = new Date(user.createdAt);

    if (Number.isNaN(date.getTime())) {
      return 'No disponible';
    }

    return new Intl.DateTimeFormat('es-CO', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(date);

  });

  // Abrir el editor de fotografía

  openAvatarEditor(): void {

    this.avatarSuccess.set('');

    this.showAvatarEditor.set(true);

  }

  // Cerrar el editor

  closeAvatarEditor(): void {

    this.showAvatarEditor.set(false);

  }

  // Recibir el resultado del componente hijo

  onAvatarSaved(message: string): void {

    this.closeAvatarEditor();

    this.avatarSuccess.set(message);

  }

  // Confirmación de cierre de sesión

  openLogoutConfirmation(): void {

    this.showLogoutConfirmation.set(true);

  }

  cancelLogout(): void {

    this.showLogoutConfirmation.set(false);

  }

  // Cerrar sesión

  async logout(): Promise<void> {

    this.closeAvatarEditor();

    this.avatarSuccess.set('');

    this.authService.logout();

    this.showLogoutConfirmation.set(false);

    await this.router.navigate(
      ['/login'],
      { replaceUrl: true }
    );

  }

}
