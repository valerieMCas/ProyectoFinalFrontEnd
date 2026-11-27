
import {
  Injectable,
  computed,
  inject,
  signal
} from '@angular/core';

import { moveItemInArray } from '@angular/cdk/drag-drop';

import { AuthService } from './auth.service';
import { PetService } from './pet.service';
import { Pet } from '../models/pet.model';

type FavoritesStorage = Record<string, string[]>;

@Injectable({
  providedIn: 'root'
})
export class FavoritesService {

  private readonly authService = inject(AuthService);

  private readonly petService = inject(PetService);

  private readonly storageKey = 'webllitas-favorites';

  private readonly favoritesState =
    signal<FavoritesStorage>(this.loadFavorites());

  readonly favoriteIds = computed(() => {

    const user = this.authService.currentUser();

    if (!user) {
      return [];
    }

    return this.favoritesState()[user.id] ?? [];

  });

  readonly favoritePets = computed(() => {

    const pets = this.petService.pets();

    return this.favoriteIds()
      .map(id => pets.find(pet => pet.id === id))
      .filter((pet): pet is Pet => pet !== undefined);

  });

  readonly favoriteCount = computed(() =>
    this.favoritePets().length
  );

  isFavorite(petId: string): boolean {

    return this.favoriteIds().includes(petId);

  }

  addFavorite(petId: string): boolean {

    if (!this.authService.currentUser()) {
      return false;
    }

    if (!this.petService.pets().some(
      pet => pet.id === petId
    )) {
      return false;
    }

    if (this.isFavorite(petId)) {
      return true;
    }

    return this.saveFavorites([
      ...this.favoriteIds(),
      petId
    ]);

  }

  removeFavorite(petId: string): boolean {

    return this.saveFavorites(
      this.favoriteIds().filter(id => id !== petId)
    );

  }

  toggleFavorite(petId: string): boolean {

    if (this.isFavorite(petId)) {
      return this.removeFavorite(petId);
    }

    return this.addFavorite(petId);

  }

  reorderFavorites(
    previousIndex: number,
    currentIndex: number
  ): boolean {

    const ids = this.favoritePets().map(
      pet => pet.id
    );

    if (
      !Number.isInteger(previousIndex) ||
      !Number.isInteger(currentIndex) ||
      previousIndex < 0 ||
      currentIndex < 0 ||
      previousIndex >= ids.length ||
      currentIndex >= ids.length
    ) {
      return false;
    }

    moveItemInArray(
      ids,
      previousIndex,
      currentIndex
    );

    return this.saveFavorites(ids);

  }

  clearFavorites(): boolean {

    return this.saveFavorites([]);

  }

  private saveFavorites(ids: string[]): boolean {

    const user = this.authService.currentUser();

    if (!user) {
      return false;
    }

    const updatedFavorites: FavoritesStorage = {
      ...this.favoritesState(),
      [user.id]: ids
    };

    try {

      localStorage.setItem(
        this.storageKey,
        JSON.stringify(updatedFavorites)
      );

      this.favoritesState.set(updatedFavorites);

      return true;

    } catch {

      return false;

    }

  }

  private loadFavorites(): FavoritesStorage {

    try {

      const stored = localStorage.getItem(
        this.storageKey
      );

      if (!stored) {
        return {};
      }

      const parsed: unknown = JSON.parse(stored);

      if (
        typeof parsed !== 'object' ||
        parsed === null ||
        Array.isArray(parsed)
      ) {
        return {};
      }

      const favorites: FavoritesStorage = {};

      for (const [userId, ids] of Object.entries(parsed)) {

        if (
          Array.isArray(ids) &&
          ids.every(
            (id: unknown) => typeof id === 'string'
          )
        ) {

          Object.defineProperty(favorites, userId, {
            value: [...new Set<string>(ids)],
            enumerable: true,
            writable: true,
            configurable: true
          });

        }

      }

      return favorites;

    } catch {

      return {};

    }

  }

}
