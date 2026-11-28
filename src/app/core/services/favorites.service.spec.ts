
import { TestBed } from '@angular/core/testing';

import { signal } from '@angular/core';

import {
  beforeEach,
  afterEach,
  describe,
  expect,
  it
} from 'vitest';

import { FavoritesService } from './favorites.service';
import { AuthService } from './auth.service';
import { PetService } from './pet.service';

import { User } from '../models/user.model';
import { Pet } from '../models/pet.model';

describe('FavoritesService', () => {

  let service: FavoritesService;

  const storageKey = 'webllitas-favorites';

  const firstUser: User = {
    id: 'user-1',
    name: 'Usuario uno',
    email: 'uno@webllitas.com',
    createdAt: '2026-11-29'
  };

  const secondUser: User = {
    id: 'user-2',
    name: 'Usuario dos',
    email: 'dos@webllitas.com',
    createdAt: '2026-11-29'
  };

  const pets: Pet[] = [
    {
      id: 'pet-1',
      name: 'Lucas',
      species: 'perro',
      breed: 'Cocker Spaniel Inglés',
      age: '4 años',
      image: 'images/pets/lucas.jpg',
      description: 'Mascota de prueba',
      status: 'adopcion'
    },
    {
      id: 'pet-2',
      name: 'Flash',
      species: 'perro',
      breed: 'Golden Retriever',
      age: '2 meses',
      image: 'images/pets/flash.jpg',
      description: 'Mascota de prueba',
      status: 'adopcion'
    },
    {
      id: 'pet-3',
      name: 'Nala',
      species: 'gato',
      breed: 'Gato Común Europeo',
      age: '7 meses',
      image: 'images/pets/nala.jpg',
      description: 'Mascota de prueba',
      status: 'adopcion'
    }
  ];

  const currentUser = signal<User | null>(null);

  const petsState = signal<Pet[]>([]);

  function configureService(): FavoritesService {

    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthService,
          useValue: {
            currentUser: currentUser.asReadonly()
          }
        },
        {
          provide: PetService,
          useValue: {
            pets: petsState.asReadonly()
          }
        }
      ]
    });

    return TestBed.inject(FavoritesService);

  }

  beforeEach(() => {

    localStorage.removeItem(storageKey);

    currentUser.set(firstUser);

    petsState.set([...pets]);

    service = configureService();

  });

  afterEach(() => {

    localStorage.removeItem(storageKey);

    TestBed.resetTestingModule();

  });

  it('debe crear el servicio', () => {

    expect(service).toBeTruthy();

  });

  it('debe iniciar sin favoritos', () => {

    expect(service.favoriteCount()).toBe(0);

  });

  it('debe agregar una mascota favorita', () => {

    expect(service.addFavorite('pet-1')).toBe(true);

    expect(service.isFavorite('pet-1')).toBe(true);

  });

  it('debe evitar favoritos duplicados', () => {

    service.addFavorite('pet-1');

    service.addFavorite('pet-1');

    expect(service.favoriteCount()).toBe(1);

  });

  it('debe rechazar mascotas inexistentes', () => {

    expect(
      service.addFavorite('inexistente')
    ).toBe(false);

  });

  it('debe eliminar una mascota favorita', () => {

    service.addFavorite('pet-1');

    service.removeFavorite('pet-1');

    expect(service.isFavorite('pet-1')).toBe(false);

  });

  it('debe alternar el estado de favorito', () => {

    service.toggleFavorite('pet-1');

    expect(service.isFavorite('pet-1')).toBe(true);

    service.toggleFavorite('pet-1');

    expect(service.isFavorite('pet-1')).toBe(false);

  });

  it('debe obtener la información de las mascotas', () => {

    service.addFavorite('pet-1');

    expect(service.favoritePets()[0]?.name)
      .toBe('Lucas');

  });

  it('debe reorganizar los favoritos', () => {

    service.addFavorite('pet-1');

    service.addFavorite('pet-2');

    service.addFavorite('pet-3');

    expect(
      service.reorderFavorites(0, 2)
    ).toBe(true);

    expect(service.favoriteIds()).toEqual([
      'pet-2',
      'pet-3',
      'pet-1'
    ]);

  });

  it('debe rechazar posiciones negativas', () => {

    service.addFavorite('pet-1');

    expect(
      service.reorderFavorites(-1, 0)
    ).toBe(false);

  });

  it('debe rechazar posiciones fuera del arreglo', () => {

    service.addFavorite('pet-1');

    expect(
      service.reorderFavorites(0, 5)
    ).toBe(false);

  });

  it('debe rechazar posiciones decimales', () => {

    service.addFavorite('pet-1');

    service.addFavorite('pet-2');

    expect(
      service.reorderFavorites(0.5, 1)
    ).toBe(false);

  });

  it('debe eliminar todos los favoritos', () => {

    service.addFavorite('pet-1');

    service.addFavorite('pet-2');

    service.clearFavorites();

    expect(service.favoriteCount()).toBe(0);

  });

  it('debe impedir agregar favoritos sin sesión', () => {

    currentUser.set(null);

    expect(
      service.addFavorite('pet-1')
    ).toBe(false);

  });

  it('debe ocultar favoritos al cerrar sesión', () => {

    service.addFavorite('pet-1');

    currentUser.set(null);

    expect(service.favoritePets()).toEqual([]);

  });

  it('debe mantener favoritos independientes', () => {

    service.addFavorite('pet-1');

    currentUser.set(secondUser);

    expect(service.favoriteCount()).toBe(0);

    service.addFavorite('pet-2');

    currentUser.set(firstUser);

    expect(service.favoriteIds()).toEqual([
      'pet-1'
    ]);

  });

  it('debe restaurar favoritos desde localStorage', () => {

    service.addFavorite('pet-1');

    TestBed.resetTestingModule();

    service = configureService();

    expect(service.isFavorite('pet-1')).toBe(true);

  });

  it('debe conservar el orden después de restaurar', () => {

    service.addFavorite('pet-1');

    service.addFavorite('pet-2');

    service.reorderFavorites(0, 1);

    TestBed.resetTestingModule();

    service = configureService();

    expect(service.favoriteIds()).toEqual([
      'pet-2',
      'pet-1'
    ]);

  });

  it('debe ignorar mascotas que ya no existen', () => {

    service.addFavorite('pet-1');

    petsState.set(
      pets.filter(pet => pet.id !== 'pet-1')
    );

    expect(service.favoritePets()).toEqual([]);

  });

  it('debe manejar almacenamiento inválido', () => {

    localStorage.setItem(
      storageKey,
      'contenido inválido'
    );

    TestBed.resetTestingModule();

    service = configureService();

    expect(service.favoriteCount()).toBe(0);

  });

});
