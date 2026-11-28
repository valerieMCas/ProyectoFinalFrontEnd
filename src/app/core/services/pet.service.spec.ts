
import { TestBed } from '@angular/core/testing';

import { signal } from '@angular/core';

import { webcrypto } from 'node:crypto';

import {
  beforeEach,
  afterEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import { PetService } from './pet.service';
import { AuthService } from './auth.service';

import { User } from '../models/user.model';
import { Pet } from '../models/pet.model';

describe('PetService', () => {

  let service: PetService;

  const storageKey = 'webllitas-pets';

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

  const currentUser = signal<User | null>(null);

  const newPet: Omit<Pet, 'id' | 'ownerId'> = {
    name: 'Luna',
    species: 'perro',
    breed: 'Mestiza',
    age: '2 años',
    image: 'images/pets/luna.jpg',
    description: 'Mascota registrada para pruebas.',
    status: 'adopcion',
    sex: 'hembra',
    location: 'Manizales, Caldas'
  };

  function configureService(): PetService {

    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthService,
          useValue: {
            currentUser: currentUser.asReadonly()
          }
        }
      ]
    });

    return TestBed.inject(PetService);

  }

  beforeEach(() => {

    vi.stubGlobal('crypto', webcrypto);

    localStorage.removeItem(storageKey);

    currentUser.set(firstUser);

    service = configureService();

  });

  afterEach(() => {

    localStorage.removeItem(storageKey);

    TestBed.resetTestingModule();

    vi.unstubAllGlobals();

  });

  it('debe crear el servicio', () => {

    expect(service).toBeTruthy();

  });

  it('debe cargar las seis mascotas iniciales', () => {

    expect(service.pets().length).toBe(6);

  });

  it('debe iniciar sin publicaciones propias', () => {

    expect(service.myPetsCount()).toBe(0);

  });

  it('debe registrar una mascota', () => {

    const pet = service.addPet(newPet);

    expect(pet.name).toBe('Luna');

    expect(service.pets().length).toBe(7);

  });

  it('debe asignar el propietario automáticamente', () => {

    const pet = service.addPet(newPet);

    expect(pet.ownerId).toBe(firstUser.id);

  });

  it('debe generar un identificador único', () => {

    const firstPet = service.addPet(newPet);

    const secondPet = service.addPet(newPet);

    expect(firstPet.id).not.toBe(secondPet.id);

  });

  it('debe rechazar registros sin sesión', () => {

    currentUser.set(null);

    expect(
      () => service.addPet(newPet)
    ).toThrow();

    expect(service.pets().length).toBe(6);

  });

  it('debe mostrar las publicaciones propias', () => {

    service.addPet(newPet);

    expect(service.myPetsCount()).toBe(1);

    expect(service.myPets()[0]?.name).toBe('Luna');

  });

  it('debe identificar al propietario', () => {

    const pet = service.addPet(newPet);

    expect(service.isOwner(pet.id)).toBe(true);

  });

  it('debe eliminar una publicación propia', () => {

    const pet = service.addPet(newPet);

    expect(service.removePet(pet.id)).toBe(true);

    expect(service.getPetById(pet.id))
      .toBeUndefined();

    expect(service.myPetsCount()).toBe(0);

  });

  it('debe impedir eliminar mascotas iniciales', () => {

    expect(service.removePet('1')).toBe(false);

    expect(service.pets().length).toBe(6);

  });

  it('debe impedir eliminar publicaciones ajenas', () => {

    const pet = service.addPet(newPet);

    currentUser.set(secondUser);

    expect(service.removePet(pet.id)).toBe(false);

    expect(service.getPetById(pet.id))
      .toBeDefined();

  });

  it('debe impedir eliminaciones sin sesión', () => {

    const pet = service.addPet(newPet);

    currentUser.set(null);

    expect(service.removePet(pet.id)).toBe(false);

  });

  it('debe rechazar mascotas inexistentes', () => {

    expect(
      service.removePet('inexistente')
    ).toBe(false);

  });

  it('debe separar las publicaciones por usuario', () => {

    service.addPet(newPet);

    currentUser.set(secondUser);

    expect(service.myPetsCount()).toBe(0);

    service.addPet({
      ...newPet,
      name: 'Max'
    });

    expect(service.myPets()[0]?.name).toBe('Max');

    currentUser.set(firstUser);

    expect(service.myPets()[0]?.name).toBe('Luna');

  });

  it('debe ocultar publicaciones propias al cerrar sesión', () => {

    service.addPet(newPet);

    currentUser.set(null);

    expect(service.myPets()).toEqual([]);

  });

  it('debe permitir eliminar mascotas perdidas propias', () => {

    const pet = service.addPet({
      ...newPet,
      status: 'perdida'
    });

    expect(service.removePet(pet.id)).toBe(true);

  });

  it('debe permitir eliminar mascotas encontradas propias', () => {

    const pet = service.addPet({
      ...newPet,
      status: 'encontrada'
    });

    expect(service.removePet(pet.id)).toBe(true);

  });

  it('debe conservar el propietario al recargar', () => {

    const pet = service.addPet(newPet);

    TestBed.resetTestingModule();

    service = configureService();

    expect(service.getPetById(pet.id)?.ownerId)
      .toBe(firstUser.id);

  });

  it('debe conservar la eliminación al recargar', () => {

    const pet = service.addPet(newPet);

    service.removePet(pet.id);

    TestBed.resetTestingModule();

    service = configureService();

    expect(service.getPetById(pet.id))
      .toBeUndefined();

  });

  it('debe recuperar mascotas iniciales ante datos inválidos', () => {

    localStorage.setItem(
      storageKey,
      'contenido inválido'
    );

    TestBed.resetTestingModule();

    service = configureService();

    expect(service.pets().length).toBe(6);

  });

});
