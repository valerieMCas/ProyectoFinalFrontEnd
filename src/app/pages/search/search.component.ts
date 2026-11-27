
import {
  Component,
  computed,
  inject,
  signal
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule
} from '@angular/forms';

import { RouterLink } from '@angular/router';

import {
  Pet,
  PetSpecies,
  PetStatus,
  PetSex
} from '../../core/models/pet.model';

import {
  PetService
} from '../../core/services/pet.service';

import {
  AuthService
} from '../../core/services/auth.service';

import {
  FavoritesService
} from '../../core/services/favorites.service';

import {
  PetCardComponent
} from '../../shared/components/pet-card/pet-card.component';

import {
  LocationComponent
} from '../../shared/components/location/location.component';

interface SelectOption<T> {
  value: T;
  label: string;
}

interface SearchFilters {
  term: string;
  species: PetSpecies | 'todas';
  status: PetStatus | 'todos';
  sex: PetSex | 'todos';
  location: string;
}

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    PetCardComponent,
    LocationComponent,
    RouterLink
  ],
  templateUrl: './search.component.html',
  styleUrl: './search.component.scss'
})
export class SearchComponent {

  private readonly fb = inject(FormBuilder);

  private readonly petService = inject(PetService);

  private readonly authService = inject(AuthService);

  private readonly favoritesService =
    inject(FavoritesService);

  readonly isAuthenticated =
    this.authService.isAuthenticated;

  readonly favoriteCount =
    this.favoritesService.favoriteCount;

  readonly favoriteMessage = signal('');

  readonly favoriteError = signal('');

  private readonly initialFilters: SearchFilters = {
    term: '',
    species: 'todas',
    status: 'todos',
    sex: 'todos',
    location: ''
  };

  readonly selectedPet = signal<Pet | null>(null);

  readonly activeFilters = signal<SearchFilters>({
    ...this.initialFilters
  });

  readonly speciesOptions:
    SelectOption<PetSpecies | 'todas'>[] = [

    { value: 'todas', label: 'Todas las especies' },
    { value: 'perro', label: 'Perros' },
    { value: 'gato', label: 'Gatos' },
    { value: 'ave', label: 'Aves' },
    { value: 'roedor', label: 'Roedores' },
    { value: 'otro', label: 'Otros' }

  ];

  readonly statusOptions:
    SelectOption<PetStatus | 'todos'>[] = [

    { value: 'todos', label: 'Todos los estados' },
    { value: 'adopcion', label: 'En adopción' },
    { value: 'perdida', label: 'Perdida' },
    { value: 'encontrada', label: 'Encontrada' }

  ];

  readonly sexOptions:
    SelectOption<PetSex | 'todos'>[] = [

    { value: 'todos', label: 'Todos' },
    { value: 'macho', label: 'Macho' },
    { value: 'hembra', label: 'Hembra' },
    { value: 'desconocido', label: 'Desconocido' }

  ];

  readonly searchForm = this.fb.nonNullable.group({

    term: this.initialFilters.term,

    species: this.fb.nonNullable.control<
      PetSpecies | 'todas'
    >('todas'),

    status: this.fb.nonNullable.control<
      PetStatus | 'todos'
    >('todos'),

    sex: this.fb.nonNullable.control<
      PetSex | 'todos'
    >('todos'),

    location: this.initialFilters.location

  });

  readonly filteredPets = computed(() => {

    const filters = this.activeFilters();

    const term = this.normalizeText(filters.term);

    const location = this.normalizeText(filters.location);

    return this.petService.pets().filter(pet => {

      const matchesTerm =
        this.normalizeText(pet.name).includes(term) ||
        this.normalizeText(pet.breed).includes(term) ||
        this.normalizeText(pet.species).includes(term);

      const matchesSpecies =
        filters.species === 'todas' ||
        pet.species === filters.species;

      const matchesStatus =
        filters.status === 'todos' ||
        pet.status === filters.status;

      const matchesSex =
        filters.sex === 'todos' ||
        (pet.sex ?? 'desconocido') === filters.sex;

      const matchesLocation =
        this.normalizeText(
          pet.location ?? ''
        ).includes(location);

      return (
        matchesTerm &&
        matchesSpecies &&
        matchesStatus &&
        matchesSex &&
        matchesLocation
      );

    });

  });

  readonly activeFilterCount = computed(() => {

    const filters = this.activeFilters();

    let count = 0;

    if (filters.term.trim()) {
      count++;
    }

    if (filters.species !== 'todas') {
      count++;
    }

    if (filters.status !== 'todos') {
      count++;
    }

    if (filters.sex !== 'todos') {
      count++;
    }

    if (filters.location.trim()) {
      count++;
    }

    return count;

  });

  // Consultar si una mascota es favorita

  isFavorite(petId: string): boolean {

    return this.favoritesService.isFavorite(petId);

  }

  // Agregar o eliminar una mascota favorita

  toggleFavorite(pet: Pet): void {

    this.favoriteMessage.set('');

    this.favoriteError.set('');

    if (!this.isAuthenticated()) {

      this.favoriteError.set(
        'Inicia sesión para guardar tus mascotas favoritas.'
      );

      return;

    }

    const wasFavorite = this.isFavorite(pet.id);

    const updated =
      this.favoritesService.toggleFavorite(pet.id);

    if (!updated) {

      this.favoriteError.set(
        'No fue posible actualizar tus favoritos.'
      );

      return;

    }

    this.favoriteMessage.set(
      wasFavorite
        ? `${pet.name} se eliminó de tus favoritos.`
        : `${pet.name} se agregó a tus favoritos.`
    );

  }

  applyFilters(): void {

    this.activeFilters.set(
      this.searchForm.getRawValue()
    );

    this.selectedPet.set(null);

    this.favoriteMessage.set('');

    this.favoriteError.set('');

  }

  clearFilters(): void {

    this.searchForm.reset({
      ...this.initialFilters
    });

    this.activeFilters.set({
      ...this.initialFilters
    });

    this.selectedPet.set(null);

    this.favoriteMessage.set('');

    this.favoriteError.set('');

  }

  showDetails(pet: Pet): void {

    this.selectedPet.set(pet);

  }

  closeDetails(): void {

    this.selectedPet.set(null);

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

  getSpeciesLabel(species: PetSpecies): string {

    switch (species) {

      case 'perro':
        return 'Perro';

      case 'gato':
        return 'Gato';

      case 'ave':
        return 'Ave';

      case 'roedor':
        return 'Roedor';

      case 'otro':
        return 'Otro';

    }

  }

  getSexLabel(sex?: PetSex): string {

    switch (sex) {

      case 'macho':
        return 'Macho';

      case 'hembra':
        return 'Hembra';

      default:
        return 'Desconocido';

    }

  }

  private normalizeText(value: string): string {

    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();

  }

}
