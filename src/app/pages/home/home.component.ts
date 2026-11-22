import {
  Component,
  computed,
  inject,
  signal
} from '@angular/core';

import { RouterLink } from '@angular/router';
import { PetService } from '../../core/services/pet.service';
import { PetCardComponent } from '../../shared/components/pet-card/pet-card.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    RouterLink,
    PetCardComponent
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {

  private readonly petService = inject(PetService);

  readonly searchTerm = signal('');

  readonly filteredPets = computed(() => {
    const term = this.normalizeText(this.searchTerm());

    return this.petService.pets().filter(pet =>
      pet.status === 'adopcion' &&
      (
        this.normalizeText(pet.name).includes(term) ||
        this.normalizeText(pet.breed).includes(term) ||
        this.normalizeText(pet.species).includes(term)
      )
    );
  });

  updateSearch(value: string): void {
    this.searchTerm.set(value);
  }

  scrollCarousel(
    carousel: HTMLElement,
    direction: 'left' | 'right'
  ): void {
    const distance = carousel.clientWidth;

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    carousel.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: reduceMotion ? 'auto' : 'smooth'
    });
  }

  private normalizeText(value: string): string {
    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }
}