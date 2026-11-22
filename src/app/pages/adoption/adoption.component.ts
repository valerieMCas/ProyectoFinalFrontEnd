
import {
  Component,
  computed,
  inject,
  signal
} from '@angular/core';

import { PetService } from '../../core/services/pet.service';
import { Pet, PetSpecies } from '../../core/models/pet.model';
import { PetCardComponent } from '../../shared/components/pet-card/pet-card.component';

type SpeciesFilter = PetSpecies | 'todas';

interface FilterOption {
  label: string;
  value: SpeciesFilter;
}

@Component({
  selector: 'app-adoption',
  standalone: true,
  imports: [PetCardComponent],
  templateUrl: './adoption.component.html',
  styleUrl: './adoption.component.scss'
})
export class AdoptionComponent {

  private readonly petService = inject(PetService);

  readonly searchTerm = signal('');
  readonly selectedSpecies = signal<SpeciesFilter>('todas');
  readonly selectedPet = signal<Pet | null>(null);

  readonly filters: FilterOption[] = [
    { label: 'Todas', value: 'todas' },
    { label: 'Perros', value: 'perro' },
    { label: 'Gatos', value: 'gato' },
    { label: 'Aves', value: 'ave' },
    { label: 'Roedores', value: 'roedor' },
    { label: 'Otros', value: 'otro' }
  ];

  readonly filteredPets = computed(() => {

    const term = this.normalizeText(this.searchTerm());
    const species = this.selectedSpecies();

    return this.petService.pets().filter(pet => {

      const isAvailable = pet.status === 'adopcion';

      const matchesSpecies =
        species === 'todas' || pet.species === species;

      const matchesSearch =
        this.normalizeText(pet.name).includes(term) ||
        this.normalizeText(pet.breed).includes(term) ||
        this.normalizeText(pet.species).includes(term);

      return isAvailable &&
             matchesSpecies &&
             matchesSearch;

    });

  });

  updateSearch(value: string): void {
    this.searchTerm.set(value);
    this.selectedPet.set(null);
  }

  selectSpecies(species: SpeciesFilter): void {
    this.selectedSpecies.set(species);
    this.selectedPet.set(null);
  }

  showDetails(pet: Pet): void {
    this.selectedPet.set(pet);
  }

  closeDetails(): void {
    this.selectedPet.set(null);
  }

  clearFilters(): void {
    this.searchTerm.set('');
    this.selectedSpecies.set('todas');
    this.selectedPet.set(null);
  }

  private normalizeText(value: string): string {
    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

}
