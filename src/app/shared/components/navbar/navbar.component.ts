
import {
  Component,
  computed,
  inject,
  signal
} from '@angular/core';

import {
  Router,
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import {
  AuthService
} from '../../../core/services/auth.service';

interface NavigationItem {
  label: string;
  route: string;
  icon: string;
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent {

  private readonly authService = inject(AuthService);

  private readonly router = inject(Router);

  readonly menuOpen = signal(false);

  readonly user = this.authService.currentUser;

  readonly isAuthenticated =
    this.authService.isAuthenticated;

  readonly showLogoutConfirmation = signal(false);

  // Obtener las iniciales del usuario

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

  // Elementos de navegación

  readonly navigationItems: NavigationItem[] = [
    {
      label: 'Inicio',
      route: '/inicio',
      icon: 'home'
    },
    {
      label: 'Adoptar',
      route: '/adoptar',
      icon: 'paw'
    },
    {
      label: 'Registro',
      route: '/registro-mascota',
      icon: 'register'
    },
    {
      label: 'Búsqueda avanzada',
      route: '/busqueda',
      icon: 'search'
    },
    {
      label: 'Info',
      route: '/informacion',
      icon: 'info'
    }
  ];

  // Abrir o cerrar el menú móvil

  toggleMenu(): void {

    if (this.menuOpen()) {

      this.closeMenu();

    } else {

      this.menuOpen.set(true);

    }

  }

  // Cerrar el menú

  closeMenu(): void {

    this.menuOpen.set(false);

    this.showLogoutConfirmation.set(false);

  }

  // Solicitar confirmación de cierre de sesión

  openLogoutConfirmation(): void {

    this.showLogoutConfirmation.set(true);

  }

  // Cancelar el cierre de sesión

  cancelLogout(): void {

    this.showLogoutConfirmation.set(false);

  }

  // Cerrar la sesión del usuario

  async logout(): Promise<void> {

    this.authService.logout();

    this.closeMenu();

    await this.router.navigate(
      ['/login'],
      { replaceUrl: true }
    );

  }

}
