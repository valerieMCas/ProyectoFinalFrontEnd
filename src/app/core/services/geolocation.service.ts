
import {
  Injectable,
  signal
} from '@angular/core';

import {
  Coordinates,
  UserLocation,
  LocationResult,
  ReferencePoint,
  ReferenceDistance
} from '../models/location.model';

@Injectable({
  providedIn: 'root'
})
export class GeolocationService {

  private readonly locationState =
    signal<UserLocation | null>(null);

  readonly location =
    this.locationState.asReadonly();

  private readonly earthRadius = 6371;

  getCurrentLocation(): Promise<LocationResult> {

    return new Promise<LocationResult>((resolve) => {

      if (
        typeof navigator === 'undefined' ||
        !navigator.geolocation
      ) {

        resolve({
          success: false,
          location: null,
          message:
            'Tu navegador no admite la geolocalización.'
        });

        return;

      }

      navigator.geolocation.getCurrentPosition(

        position => {

          const location: UserLocation = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            source: 'browser'
          };

          this.locationState.set(location);

          resolve({
            success: true,
            location,
            message: 'Ubicación obtenida correctamente.'
          });

        },

        error => {

          resolve({
            success: false,
            location: null,
            message: this.getErrorMessage(error.code)
          });

        },

        {
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 60000
        }

      );

    });

  }

  setManualLocation(
    latitude: number,
    longitude: number
  ): LocationResult {

    if (!this.isValidCoordinates({
      latitude,
      longitude
    })) {

      return {
        success: false,
        location: null,
        message: 'Las coordenadas ingresadas no son válidas.'
      };

    }

    const location: UserLocation = {
      latitude,
      longitude,
      accuracy: null,
      source: 'manual'
    };

    this.locationState.set(location);

    return {
      success: true,
      location,
      message: 'Ubicación manual establecida correctamente.'
    };

  }

  clearLocation(): void {

    this.locationState.set(null);

  }

  isValidCoordinates(
    coordinates: Coordinates
  ): boolean {

    return (
      Number.isFinite(coordinates.latitude) &&
      Number.isFinite(coordinates.longitude) &&
      coordinates.latitude >= -90 &&
      coordinates.latitude <= 90 &&
      coordinates.longitude >= -180 &&
      coordinates.longitude <= 180
    );

  }

  calculateDistance(
    origin: Coordinates,
    destination: Coordinates
  ): number {

    if (
      !this.isValidCoordinates(origin) ||
      !this.isValidCoordinates(destination)
    ) {

      throw new RangeError(
        'Las coordenadas deben ser válidas.'
      );

    }

    const latitudeDifference = this.toRadians(
      destination.latitude - origin.latitude
    );

    const longitudeDifference = this.toRadians(
      destination.longitude - origin.longitude
    );

    const originLatitude =
      this.toRadians(origin.latitude);

    const destinationLatitude =
      this.toRadians(destination.latitude);

    const a =
      Math.sin(latitudeDifference / 2) ** 2 +
      Math.cos(originLatitude) *
      Math.cos(destinationLatitude) *
      Math.sin(longitudeDifference / 2) ** 2;

    const normalizedA = Math.min(
      1,
      Math.max(0, a)
    );

    const c = 2 * Math.atan2(
      Math.sqrt(normalizedA),
      Math.sqrt(1 - normalizedA)
    );

    return this.earthRadius * c;

  }

  getNearestPoint(
    origin: Coordinates,
    points: readonly ReferencePoint[]
  ): ReferenceDistance | null {

    let nearest: ReferenceDistance | null = null;

    for (const point of points) {

      const distance = this.calculateDistance(
        origin,
        point
      );

      if (
        nearest === null ||
        distance < nearest.distance
      ) {

        nearest = {
          point,
          distance
        };

      }

    }

    return nearest;

  }

  private toRadians(degrees: number): number {

    return degrees * Math.PI / 180;

  }

  private getErrorMessage(code: number): string {

    switch (code) {

      case 1:
        return 'No autorizaste el acceso a tu ubicación. Puedes ingresarla manualmente.';

      case 2:
        return 'No fue posible determinar tu ubicación. Intenta nuevamente o ingrésala manualmente.';

      case 3:
        return 'Se agotó el tiempo de espera. Intenta nuevamente.';

      default:
        return 'Ocurrió un error al obtener tu ubicación.';

    }

  }

}
