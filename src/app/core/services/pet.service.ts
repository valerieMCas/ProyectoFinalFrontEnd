
import {
  Injectable,
  computed,
  inject,
  signal
} from '@angular/core';

import { Pet } from '../models/pet.model';

import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class PetService {

  private readonly authService = inject(AuthService);

  private readonly storageKey = 'webllitas-pets';

  private readonly initialPets: Pet[] = [
    {
      id: '1',
      name: 'Lucas',
      species: 'perro',
      breed: 'Cocker Spaniel Inglés',
      age: '4 años',
      image: 'images/pets/lucas.jpg',
      description: 'Lucas está buscando un nuevo hogar.',
      status: 'adopcion'
    },
    {
      id: '2',
      name: 'Héctor',
      species: 'roedor',
      breed: 'Hámster sirio',
      age: '6 meses',
      image: 'images/pets/hector.jpg',
      description: 'Héctor está buscando una nueva familia.',
      status: 'adopcion'
    },
    {
      id: '3',
      name: 'Flash',
      species: 'perro',
      breed: 'Golden Retriever',
      age: '2 meses',
      image: 'images/pets/flash.jpg',
      description: 'Flash está buscando un hogar.',
      status: 'adopcion'
    },
    {
      id: '4',
      name: 'Pedro',
      species: 'ave',
      breed: 'Aratinga solstitialis',
      age: '7 años',
      image: 'images/pets/pedro.jpg',
      description: 'Pedro está buscando una nueva familia.',
      status: 'adopcion'
    },
    {
      id: '5',
      name: 'Tuto',
      species: 'perro',
      breed: 'Grifón de Bruselas',
      age: '4 años',
      image: 'images/pets/tuto.jpg',
      description: 'Tuto está buscando un nuevo hogar.',
      status: 'adopcion'
    },
    {
      id: '6',
      name: 'Nala',
      species: 'gato',
      breed: 'Gato Común Europeo',
      age: '7 meses',
      image: 'images/pets/nala.jpg',
      description: 'Nala está buscando una nueva familia.',
      status: 'adopcion'
    }
  ];

  private readonly petsState = signal<Pet[]>(
    this.loadPets()
  );

  readonly pets = this.petsState.asReadonly();

  // Publicaciones del usuario autenticado

  readonly myPets = computed(() => {

    const user = this.authService.currentUser();

    if (!user) {
      return [];
    }

    return this.petsState().filter(
      pet => pet.ownerId === user.id
    );

  });

  readonly myPetsCount = computed(() =>
    this.myPets().length
  );

  private loadPets(): Pet[] {

    try {

      const storedPets = localStorage.getItem(
        this.storageKey
      );

      if (storedPets) {

        const parsed: unknown = JSON.parse(storedPets);

        if (
          Array.isArray(parsed) &&
          parsed.every(
            (item: unknown) => this.isPet(item)
          )
        ) {

          return parsed;

        }

      }

    } catch {

      return [...this.initialPets];

    }

    return [...this.initialPets];

  }

  private isPet(value: unknown): value is Pet {

    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const pet = value as Record<string, unknown>;

    return (
      typeof pet['id'] === 'string' &&
      typeof pet['name'] === 'string' &&
      typeof pet['breed'] === 'string' &&
      typeof pet['age'] === 'string' &&
      typeof pet['image'] === 'string' &&
      typeof pet['description'] === 'string' &&

      (
        pet['species'] === 'perro' ||
        pet['species'] === 'gato' ||
        pet['species'] === 'ave' ||
        pet['species'] === 'roedor' ||
        pet['species'] === 'otro'
      ) &&

      (
        pet['status'] === 'adopcion' ||
        pet['status'] === 'perdida' ||
        pet['status'] === 'encontrada'
      ) &&

      (
        pet['sex'] === undefined ||
        pet['sex'] === 'macho' ||
        pet['sex'] === 'hembra' ||
        pet['sex'] === 'desconocido'
      ) &&

      (
        pet['location'] === undefined ||
        typeof pet['location'] === 'string'
      ) &&

      (
        pet['ownerId'] === undefined ||
        (
          typeof pet['ownerId'] === 'string' &&
          pet['ownerId'].trim().length > 0
        )
      )
    );

  }

  // Registrar una mascota con su propietario

  addPet(pet: Omit<Pet, 'id' | 'ownerId'>): Pet {

    const user = this.authService.currentUser();

    if (!user) {

      throw new Error(
        'Debes iniciar sesión para registrar una mascota.'
      );

    }

    const newPet: Pet = {
      ...pet,
      id: crypto.randomUUID(),
      ownerId: user.id
    };

    const updatedPets = [
      ...this.petsState(),
      newPet
    ];

    this.savePets(updatedPets);

    return newPet;

  }

  getPetById(id: string): Pet | undefined {

    return this.petsState().find(
      pet => pet.id === id
    );

  }

  // Comprobar si una mascota pertenece al usuario

  isOwner(petId: string): boolean {

    const user = this.authService.currentUser();

    const pet = this.getPetById(petId);

    if (!user || !pet) {
      return false;
    }

    return pet.ownerId === user.id;

  }

  // Eliminar únicamente publicaciones propias

  removePet(id: string): boolean {

    if (!this.isOwner(id)) {
      return false;
    }

    const updatedPets = this.petsState().filter(
      pet => pet.id !== id
    );

    try {

      this.savePets(updatedPets);

      return true;

    } catch {

      return false;

    }

  }

  private savePets(pets: Pet[]): void {

    localStorage.setItem(
      this.storageKey,
      JSON.stringify(pets)
    );

    this.petsState.set(pets);

  }

}
