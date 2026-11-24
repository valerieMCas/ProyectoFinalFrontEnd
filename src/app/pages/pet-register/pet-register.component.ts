
import {
  Component,
  inject,
  signal
} from '@angular/core';

import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';

import { RouterLink } from '@angular/router';

import {
  PetSpecies,
  PetStatus,
  PetSex
} from '../../core/models/pet.model';

import {
  PetService
} from '../../core/services/pet.service';

interface SelectOption<T> {
  value: T;
  label: string;
}

function notBlank(
  control: AbstractControl
): ValidationErrors | null {

  const value: unknown = control.value;

  if (
    typeof value === 'string' &&
    value.length > 0 &&
    value.trim().length === 0
  ) {
    return { blank: true };
  }

  return null;
}

@Component({
  selector: 'app-pet-register',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './pet-register.component.html',
  styleUrl: './pet-register.component.scss'
})
export class PetRegisterComponent {

  private readonly fb = inject(FormBuilder);
  private readonly petService = inject(PetService);

  private readonly maxImageSize = 1024 * 1024;

  private readonly allowedImageTypes = [
    'image/jpeg',
    'image/png',
    'image/webp'
  ];

  private imageRequest = 0;

  readonly imagePreview = signal('');
  readonly imageError = signal('');
  readonly successMessage = signal('');
  readonly formError = signal('');
  readonly imageLoading = signal(false);

  readonly speciesOptions: SelectOption<PetSpecies>[] = [
    { value: 'perro', label: 'Perro' },
    { value: 'gato', label: 'Gato' },
    { value: 'ave', label: 'Ave' },
    { value: 'roedor', label: 'Roedor' },
    { value: 'otro', label: 'Otro' }
  ];

  readonly sexOptions: SelectOption<PetSex>[] = [
    { value: 'macho', label: 'Macho' },
    { value: 'hembra', label: 'Hembra' },
    { value: 'desconocido', label: 'Desconocido' }
  ];

  readonly statusOptions: SelectOption<PetStatus>[] = [
    { value: 'adopcion', label: 'En adopción' },
    { value: 'perdida', label: 'Perdida' },
    { value: 'encontrada', label: 'Encontrada' }
  ];

  readonly petForm = this.fb.nonNullable.group({

    name: [
      '',
      [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(40),
        notBlank
      ]
    ],

    species: this.fb.nonNullable.control<PetSpecies | ''>(
      '',
      Validators.required
    ),

    breed: [
      '',
      [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(60),
        notBlank
      ]
    ],

    age: [
      '',
      [
        Validators.required,
        Validators.maxLength(30),
        notBlank
      ]
    ],

    sex: this.fb.nonNullable.control<PetSex | ''>(
      '',
      Validators.required
    ),

    status: this.fb.nonNullable.control<PetStatus | ''>(
      '',
      Validators.required
    ),

    location: [
      '',
      [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(100),
        notBlank
      ]
    ],

    description: [
      '',
      [
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(500),
        notBlank
      ]
    ],

    image: [
      '',
      Validators.required
    ]

  });

  getError(
    field: keyof typeof this.petForm.controls
  ): string {

    const control = this.petForm.controls[field];

    if (!control.touched && !control.dirty) {
      return '';
    }

    if (control.hasError('required')) {
      return 'Este campo es obligatorio.';
    }

    if (control.hasError('blank')) {
      return 'Ingresa un valor válido.';
    }

    if (control.hasError('minlength')) {
      return 'El texto es demasiado corto.';
    }

    if (control.hasError('maxlength')) {
      return 'Has superado la longitud permitida.';
    }

    return '';
  }

  onImageSelected(event: Event): void {

    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    const request = ++this.imageRequest;

    this.imagePreview.set('');
    this.imageError.set('');
    this.imageLoading.set(false);
    this.successMessage.set('');
    this.formError.set('');

    this.petForm.controls.image.setValue('');

    if (!file) {
      return;
    }

    if (!this.allowedImageTypes.includes(file.type)) {

      this.imageError.set(
        'Selecciona una imagen JPG, PNG o WEBP.'
      );

      input.value = '';
      return;
    }

    if (file.size > this.maxImageSize) {

      this.imageError.set(
        'La fotografía no debe superar 1 MB.'
      );

      input.value = '';
      return;
    }

    this.imageLoading.set(true);

    const reader = new FileReader();

    reader.onload = (): void => {

      if (request !== this.imageRequest) {
        return;
      }

      if (typeof reader.result === 'string') {

        this.imagePreview.set(reader.result);

        this.petForm.controls.image.setValue(
          reader.result
        );

      } else {

        this.imageError.set(
          'No fue posible procesar la fotografía.'
        );

        input.value = '';
      }

      this.imageLoading.set(false);
    };

    reader.onerror = (): void => {

      if (request !== this.imageRequest) {
        return;
      }

      this.imageError.set(
        'Ocurrió un error al leer la fotografía.'
      );

      this.imageLoading.set(false);
      input.value = '';
    };

    reader.readAsDataURL(file);
  }

  removeImage(input: HTMLInputElement): void {

    this.imageRequest++;

    this.imagePreview.set('');
    this.imageError.set('');
    this.imageLoading.set(false);

    this.petForm.controls.image.setValue('');
    this.petForm.controls.image.markAsTouched();

    input.value = '';
  }

  registerPet(input: HTMLInputElement): void {

    this.successMessage.set('');
    this.formError.set('');

    if (this.petForm.invalid || this.imageLoading()) {

      this.petForm.markAllAsTouched();
      return;
    }

    const formValue = this.petForm.getRawValue();

    if (
      !formValue.species ||
      !formValue.sex ||
      !formValue.status
    ) {
      return;
    }

    const name = formValue.name.trim();
    const breed = formValue.breed.trim();
    const location = formValue.location.trim();
    const description = formValue.description.trim();

    if (
      name.length < 2 ||
      breed.length < 2 ||
      location.length < 3 ||
      description.length < 10
    ) {
      this.formError.set(
        'Completa los campos con textos válidos, sin espacios innecesarios.'
      );

      return;
    }

    try {

      const newPet = this.petService.addPet({
        name,
        species: formValue.species,
        breed,
        age: formValue.age.trim(),
        sex: formValue.sex,
        status: formValue.status,
        location,
        description,
        image: formValue.image
      });

      this.resetForm(input);

      this.successMessage.set(
        `${newPet.name} fue registrada correctamente.`
      );

    } catch {

      this.formError.set(
        'No fue posible guardar la mascota. ' +
        'Verifica el espacio de almacenamiento del navegador.'
      );

    }
  }

  resetForm(input: HTMLInputElement): void {

    this.imageRequest++;

    this.petForm.reset();

    this.imagePreview.set('');
    this.imageError.set('');
    this.imageLoading.set(false);
    this.formError.set('');
    this.successMessage.set('');

    input.value = '';
  }

}
