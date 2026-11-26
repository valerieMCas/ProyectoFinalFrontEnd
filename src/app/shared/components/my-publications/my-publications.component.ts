
import {
  Component,
  inject,
  signal
} from '@angular/core';

import { RouterLink } from '@angular/router';

import {
  Pet,
  PetStatus
} from '../../../core/models/pet.model';

import {
  PetService
} from '../../../core/services/pet.service';

@Component({
  selector: 'app-my-publications',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './my-publications.component.html',
  styleUrl: './my-publications.component.scss'
})
export class MyPublicationsComponent {

  private readonly petService = inject(PetService);

  readonly publications = this.petService.myPets;

  readonly publicationCount =
    this.petService.myPetsCount;

  readonly selectedPet = signal<Pet | null>(null);

  readonly successMessage = signal('');

  readonly errorMessage = signal('');

  // Solicitar confirmación

  confirmDelete(pet: Pet): void {

    this.successMessage.set('');

    this.errorMessage.set('');

    if (!this.petService.isOwner(pet.id)) {

      this.errorMessage.set(
        'No tienes permiso para eliminar esta publicación.'
      );

      return;

    }

    this.selectedPet.set(pet);

  }

  // Cancelar eliminación

  cancelDelete(): void {

    this.selectedPet.set(null);

  }

  // Eliminar publicación

  deletePublication(): void {

    const pet = this.selectedPet();

    if (!pet) {
      return;
    }

    this.successMessage.set('');

    this.errorMessage.set('');

    const removed = this.petService.removePet(pet.id);

    if (!removed) {

      this.errorMessage.set(
        'No fue posible eliminar la publicación.'
      );

      this.selectedPet.set(null);

      return;

    }

    this.selectedPet.set(null);

    this.successMessage.set(
      `La publicación de ${pet.name} se eliminó correctamente.`
    );

  }

  getStatusLabel(status: PetStatus): string {

    switch (status) {

      case 'adopcion':
        return 'En adopción';

      case 'perdida':
        return 'Perdida';

      case 'encontrada':
        return 'Encontrada';

    }

  }

}
