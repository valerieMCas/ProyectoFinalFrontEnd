
import {
  Component,
  inject,
  signal
} from '@angular/core';

import { RouterLink } from '@angular/router';

import {
  CdkDrag,
  CdkDragHandle,
  CdkDropList,
  CdkDragDrop
} from '@angular/cdk/drag-drop';

import {
  FavoritesService
} from '../../../core/services/favorites.service';

import {
  Pet
} from '../../../core/models/pet.model';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [
    RouterLink,
    CdkDrag,
    CdkDragHandle,
    CdkDropList
  ],
  templateUrl: './favorites.component.html',
  styleUrl: './favorites.component.scss'
})
export class FavoritesComponent {

  private readonly favoritesService =
    inject(FavoritesService);

  readonly favorites =
    this.favoritesService.favoritePets;

  readonly favoriteCount =
    this.favoritesService.favoriteCount;

  readonly successMessage = signal('');

  readonly errorMessage = signal('');

  readonly showClearConfirmation = signal(false);

  drop(event: CdkDragDrop<Pet[]>): void {

    if (event.previousIndex === event.currentIndex) {
      return;
    }

    this.reorder(
      event.previousIndex,
      event.currentIndex
    );

  }

  moveUp(index: number): void {

    if (index > 0) {

      this.reorder(index, index - 1);

    }

  }

  moveDown(index: number): void {

    if (index < this.favorites().length - 1) {

      this.reorder(index, index + 1);

    }

  }

  removeFavorite(pet: Pet): void {

    this.clearMessages();

    const removed =
      this.favoritesService.removeFavorite(pet.id);

    if (removed) {

      this.successMessage.set(
        `${pet.name} se eliminó de tus favoritos.`
      );

    } else {

      this.errorMessage.set(
        'No fue posible eliminar la mascota.'
      );

    }

  }

  openClearConfirmation(): void {

    this.clearMessages();

    this.showClearConfirmation.set(true);

  }

  cancelClear(): void {

    this.showClearConfirmation.set(false);

  }

  clearFavorites(): void {

    this.clearMessages();

    if (this.favoritesService.clearFavorites()) {

      this.successMessage.set(
        'Tu lista de favoritos se eliminó correctamente.'
      );

      this.showClearConfirmation.set(false);

    } else {

      this.errorMessage.set(
        'No fue posible eliminar los favoritos.'
      );

    }

  }

  private reorder(
    previousIndex: number,
    currentIndex: number
  ): void {

    this.clearMessages();

    const reordered =
      this.favoritesService.reorderFavorites(
        previousIndex,
        currentIndex
      );

    if (reordered) {

      this.successMessage.set(
        'Orden de favoritos actualizado.'
      );

    } else {

      this.errorMessage.set(
        'No fue posible actualizar el orden.'
      );

    }

  }

  private clearMessages(): void {

    this.successMessage.set('');

    this.errorMessage.set('');

  }

}
