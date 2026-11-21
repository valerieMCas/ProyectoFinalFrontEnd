
import { Routes } from '@angular/router';

import {
  authGuard
} from './core/guards/auth.guard';

export const routes: Routes = [

  {
    path: '',
    redirectTo: 'inicio',
    pathMatch: 'full'
  },

  {
    path: 'inicio',
    loadComponent: () =>
      import('./pages/home/home.component')
        .then(m => m.HomeComponent)
  },

  {
    path: 'adoptar',
    loadComponent: () =>
      import('./pages/adoption/adoption.component')
        .then(m => m.AdoptionComponent)
  },

  {
    path: 'registro-mascota',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/pet-register/pet-register.component')
        .then(m => m.PetRegisterComponent)
  },

  {
    path: 'busqueda',
    loadComponent: () =>
      import('./pages/search/search.component')
        .then(m => m.SearchComponent)
  },

  {
    path: 'informacion',
    loadComponent: () =>
      import('./pages/info/info.component')
        .then(m => m.InfoComponent)
  },

  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.component')
        .then(m => m.LoginComponent)
  },

  {
    path: 'registro',
    loadComponent: () =>
      import('./pages/register/register.component')
        .then(m => m.RegisterComponent)
  },

  {
    path: 'perfil',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/profile/profile.component')
        .then(m => m.ProfileComponent)
  },

  {
    path: '**',
    loadComponent: () =>
      import('./pages/not-found/not-found.component')
        .then(m => m.NotFoundComponent)
  }

];
