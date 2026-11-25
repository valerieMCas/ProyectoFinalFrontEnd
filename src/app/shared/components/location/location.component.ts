
import {
  Component,
  computed,
  inject,
  signal,
  effect,
  viewChild,
  ElementRef,
  OnDestroy
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import * as L from 'leaflet';

import {
  GeolocationService
} from '../../../core/services/geolocation.service';

import {
  ReferencePoint,
  UserLocation
} from '../../../core/models/location.model';

@Component({
  selector: 'app-location',
  standalone: true,
  imports: [
    ReactiveFormsModule
  ],
  templateUrl: './location.component.html',
  styleUrl: './location.component.scss'
})
export class LocationComponent implements OnDestroy {

  private readonly fb = inject(FormBuilder);

  private readonly geolocationService =
    inject(GeolocationService);

  private readonly mapContainer =
    viewChild<ElementRef<HTMLDivElement>>('mapContainer');

  private map: L.Map | null = null;

  readonly location =
    this.geolocationService.location;

  readonly loading = signal(false);

  readonly showManualForm = signal(false);

  readonly showMap = signal(true);

  readonly errorMessage = signal('');

  readonly successMessage = signal('');

  readonly referencePoints: ReferencePoint[] = [
    {
      id: 'manizales',
      name: 'Manizales',
      latitude: 5.0689,
      longitude: -75.5174
    },
    {
      id: 'villamaria',
      name: 'Villamaría',
      latitude: 5.0449,
      longitude: -75.5146
    },
    {
      id: 'chinchina',
      name: 'Chinchiná',
      latitude: 4.9825,
      longitude: -75.6036
    }
  ];

  readonly nearestPoint = computed(() => {

    const currentLocation = this.location();

    if (!currentLocation) {
      return null;
    }

    return this.geolocationService.getNearestPoint(
      currentLocation,
      this.referencePoints
    );

  });

  readonly nearbyPoints = computed(() => {

    const currentLocation = this.location();

    if (!currentLocation) {
      return [];
    }

    return this.referencePoints
      .map(point => ({
        point,
        distance:
          this.geolocationService.calculateDistance(
            currentLocation,
            point
          )
      }))
      .sort((first, second) =>
        first.distance - second.distance
      );

  });

  readonly manualForm = this.fb.group({

    latitude: this.fb.control<number | null>(
      null,
      [
        Validators.required,
        Validators.min(-90),
        Validators.max(90)
      ]
    ),

    longitude: this.fb.control<number | null>(
      null,
      [
        Validators.required,
        Validators.min(-180),
        Validators.max(180)
      ]
    )

  });

  constructor() {

    effect(() => {

      const currentLocation = this.location();

      const container = this.mapContainer();

      const visible = this.showMap();

      this.destroyMap();

      if (
        currentLocation &&
        container &&
        visible
      ) {

        this.initializeMap(
          container.nativeElement,
          currentLocation
        );

      }

    });

  }

  async requestLocation(): Promise<void> {

    if (this.loading()) {
      return;
    }

    this.loading.set(true);

    this.errorMessage.set('');

    this.successMessage.set('');

    try {

      const result =
        await this.geolocationService.getCurrentLocation();

      if (result.success) {

        this.successMessage.set(result.message);

        this.showManualForm.set(false);

        this.showMap.set(true);

      } else {

        this.errorMessage.set(result.message);

        this.showManualForm.set(true);

      }

    } catch {

      this.errorMessage.set(
        'No fue posible consultar tu ubicación.'
      );

      this.showManualForm.set(true);

    } finally {

      this.loading.set(false);

    }

  }

  toggleManualForm(): void {

    this.showManualForm.update(value => !value);

    this.errorMessage.set('');

    this.successMessage.set('');

  }

  saveManualLocation(): void {

    if (this.loading()) {
      return;
    }

    this.errorMessage.set('');

    this.successMessage.set('');

    if (this.manualForm.invalid) {

      this.manualForm.markAllAsTouched();

      return;

    }

    const {
      latitude,
      longitude
    } = this.manualForm.getRawValue();

    if (
      latitude === null ||
      longitude === null
    ) {
      return;
    }

    const result =
      this.geolocationService.setManualLocation(
        latitude,
        longitude
      );

    if (!result.success) {

      this.errorMessage.set(result.message);

      return;

    }

    this.successMessage.set(result.message);

    this.showManualForm.set(false);

    this.showMap.set(true);

    this.manualForm.reset();

  }

  toggleMap(): void {

    this.showMap.update(value => !value);

  }

  clearLocation(): void {

    this.destroyMap();

    this.geolocationService.clearLocation();

    this.manualForm.reset();

    this.errorMessage.set('');

    this.successMessage.set('');

    this.showManualForm.set(false);

    this.showMap.set(true);

  }

  formatCoordinate(value: number): string {

    return value.toFixed(6);

  }

  formatDistance(value: number): string {

    return value.toFixed(2);

  }

  private initializeMap(
    container: HTMLDivElement,
    currentLocation: UserLocation
  ): void {

    this.map = L.map(container, {
      scrollWheelZoom: false
    }).setView(
      [
        currentLocation.latitude,
        currentLocation.longitude
      ],
      12
    );

    L.tileLayer(
      'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }
    ).addTo(this.map);

    const bounds = L.latLngBounds([
      [
        currentLocation.latitude,
        currentLocation.longitude
      ]
    ]);

    // Marcador de la ubicación del usuario

    L.circleMarker(
      [
        currentLocation.latitude,
        currentLocation.longitude
      ],
      {
        radius: 11,
        color: '#ffffff',
        weight: 3,
        fillColor: '#2563eb',
        fillOpacity: 1
      }
    )
      .addTo(this.map)
      .bindPopup('<strong>Tu ubicación</strong>');

    const nearest = this.nearestPoint();

    // Marcadores de los puntos de referencia

    for (const point of this.referencePoints) {

      const distance =
        this.geolocationService.calculateDistance(
          currentLocation,
          point
        );

      const isNearest =
        nearest?.point.id === point.id;

      L.circleMarker(
        [
          point.latitude,
          point.longitude
        ],
        {
          radius: isNearest ? 10 : 8,
          color: '#ffffff',
          weight: 2,
          fillColor: isNearest
            ? '#d97706'
            : '#209c73',
          fillOpacity: 1
        }
      )
        .addTo(this.map)
        .bindPopup(
          `<strong>${point.name}</strong>
          <br>
          Distancia: ${this.formatDistance(distance)} km
          ${isNearest
            ? '<br>Punto más cercano'
            : ''}`
        );

      bounds.extend([
        point.latitude,
        point.longitude
      ]);

    }

    // Ajustar el mapa para mostrar todos los puntos

    this.map.fitBounds(bounds, {
      padding: [35, 35],
      maxZoom: 15
    });

    this.map.invalidateSize();

  }

  private destroyMap(): void {

    if (this.map) {

      this.map.remove();

      this.map = null;

    }

  }

  ngOnDestroy(): void {

    this.destroyMap();

  }

}
