
import {
  Component,
  inject,
  input,
  output,
  signal,
  OnDestroy
} from '@angular/core';

import {
  AuthService
} from '../../../core/services/auth.service';

@Component({
  selector: 'app-avatar-editor',
  standalone: true,
  templateUrl: './avatar-editor.component.html',
  styleUrl: './avatar-editor.component.scss'
})
export class AvatarEditorComponent implements OnDestroy {

  private readonly authService = inject(AuthService);

  private readonly maxImageSize = 1024 * 1024;

  private readonly allowedImageTypes = [
    'image/jpeg',
    'image/png',
    'image/webp'
  ];

  private imageRequest = 0;

  readonly currentAvatar = input<string | undefined>();

  readonly closed = output<void>();

  readonly saved = output<string>();

  readonly avatarPreview = signal<string | null>(null);

  readonly avatarError = signal('');

  readonly imageLoading = signal(false);

  // Seleccionar y validar una imagen

  onAvatarSelected(event: Event): void {

    const inputElement = event.target as HTMLInputElement;

    const file = inputElement.files?.[0];

    const request = ++this.imageRequest;

    this.avatarError.set('');
    this.avatarPreview.set(null);
    this.imageLoading.set(false);

    if (!file) {
      return;
    }

    if (!this.allowedImageTypes.includes(file.type)) {

      this.avatarError.set(
        'Selecciona una imagen JPG, PNG o WEBP.'
      );

      inputElement.value = '';

      return;

    }

    if (
      file.size === 0 ||
      file.size > this.maxImageSize
    ) {

      this.avatarError.set(
        'La imagen debe tener un tamaño máximo de 1 MB y no estar vacía.'
      );

      inputElement.value = '';

      return;

    }

    this.imageLoading.set(true);

    const reader = new FileReader();

    reader.onload = () => {

      if (request !== this.imageRequest) {
        return;
      }

      if (typeof reader.result !== 'string') {

        this.avatarError.set(
          'No fue posible procesar la imagen.'
        );

        this.imageLoading.set(false);

        inputElement.value = '';

        return;

      }

      const imageData = reader.result;

      const image = new Image();

      image.onload = () => {

        if (request !== this.imageRequest) {
          return;
        }

        this.avatarPreview.set(imageData);

        this.imageLoading.set(false);

      };

      image.onerror = () => {

        if (request !== this.imageRequest) {
          return;
        }

        this.avatarError.set(
          'El archivo seleccionado no es una imagen válida.'
        );

        this.imageLoading.set(false);

        inputElement.value = '';

      };

      image.src = imageData;

    };

    reader.onerror = () => {

      if (request !== this.imageRequest) {
        return;
      }

      this.avatarError.set(
        'Ocurrió un error al leer la imagen.'
      );

      this.imageLoading.set(false);

      inputElement.value = '';

    };

    reader.readAsDataURL(file);

  }

  // Guardar la fotografía

  saveAvatar(): void {

    const avatar = this.avatarPreview();

    if (!avatar || this.imageLoading()) {
      return;
    }

    const result = this.authService.updateAvatar(avatar);

    if (!result.success) {

      this.avatarError.set(result.message);

      return;

    }

    this.saved.emit(result.message);

  }

  // Eliminar la fotografía actual

  removeAvatar(): void {

    if (this.imageLoading()) {
      return;
    }

    const result = this.authService.updateAvatar(null);

    if (!result.success) {

      this.avatarError.set(result.message);

      return;

    }

    this.saved.emit(result.message);

  }

  // Cancelar la edición

  closeAvatarEditor(): void {

    this.imageRequest++;

    this.closed.emit();

  }

  // Invalidar lecturas pendientes al destruir el componente

  ngOnDestroy(): void {

    this.imageRequest++;

  }

}
