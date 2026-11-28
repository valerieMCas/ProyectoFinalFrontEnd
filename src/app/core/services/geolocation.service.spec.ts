
import { TestBed } from '@angular/core/testing';

import {
  beforeEach,
  afterEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import {
  GeolocationService
} from './geolocation.service';

import {
  ReferencePoint
} from '../models/location.model';

describe('GeolocationService', () => {

  let service: GeolocationService;

  const manizales = {
    latitude: 5.0689,
    longitude: -75.5174
  };

  const chinchina = {
    latitude: 4.9825,
    longitude: -75.6036
  };

  beforeEach(() => {

    TestBed.configureTestingModule({});

    service = TestBed.inject(GeolocationService);

  });

  afterEach(() => {

    vi.unstubAllGlobals();

    TestBed.resetTestingModule();

  });

  it('debe crear el servicio', () => {

    expect(service).toBeTruthy();

  });

  it('debe iniciar sin ubicación', () => {

    expect(service.location()).toBeNull();

  });

  it('debe aceptar coordenadas válidas', () => {

    expect(
      service.isValidCoordinates(manizales)
    ).toBe(true);

  });

  it('debe rechazar una latitud inválida', () => {

    expect(
      service.isValidCoordinates({
        latitude: 91,
        longitude: 0
      })
    ).toBe(false);

  });

  it('debe rechazar una longitud inválida', () => {

    expect(
      service.isValidCoordinates({
        latitude: 0,
        longitude: 181
      })
    ).toBe(false);

  });

  it('debe rechazar valores no numéricos', () => {

    expect(
      service.isValidCoordinates({
        latitude: NaN,
        longitude: 0
      })
    ).toBe(false);

  });

  it('debe establecer una ubicación manual', () => {

    const result = service.setManualLocation(
      manizales.latitude,
      manizales.longitude
    );

    expect(result.success).toBe(true);

    expect(service.location()?.source)
      .toBe('manual');

  });

  it('debe rechazar una ubicación manual inválida', () => {

    const result = service.setManualLocation(
      100,
      200
    );

    expect(result.success).toBe(false);

    expect(service.location()).toBeNull();

  });

  it('debe eliminar la ubicación', () => {

    service.setManualLocation(
      manizales.latitude,
      manizales.longitude
    );

    service.clearLocation();

    expect(service.location()).toBeNull();

  });

  it('debe calcular distancia cero entre puntos iguales', () => {

    expect(
      service.calculateDistance(
        manizales,
        manizales
      )
    ).toBe(0);

  });

  it('debe calcular la distancia entre dos puntos', () => {

    const distance = service.calculateDistance(
      manizales,
      chinchina
    );

    expect(distance).toBeGreaterThan(13);

    expect(distance).toBeLessThan(14);

  });

  it('debe calcular una distancia simétrica', () => {

    const first = service.calculateDistance(
      manizales,
      chinchina
    );

    const second = service.calculateDistance(
      chinchina,
      manizales
    );

    expect(first).toBeCloseTo(second, 6);

  });

  it('debe encontrar el punto más cercano', () => {

    const points: ReferencePoint[] = [
      {
        id: 'chinchina',
        name: 'Chinchiná',
        ...chinchina
      },
      {
        id: 'manizales',
        name: 'Manizales',
        ...manizales
      }
    ];

    const result = service.getNearestPoint(
      manizales,
      points
    );

    expect(result?.point.id).toBe('manizales');

    expect(result?.distance).toBe(0);

  });

  it('debe retornar null si no existen puntos', () => {

    expect(
      service.getNearestPoint(manizales, [])
    ).toBeNull();

  });

  it('debe obtener la ubicación del navegador', async () => {

    const position: GeolocationPosition = {
      coords: {
        latitude: manizales.latitude,
        longitude: manizales.longitude,
        accuracy: 20,
        altitude: null,
        altitudeAccuracy: null,
        heading: null,
        speed: null,
        toJSON: () => ({})
      },
      timestamp: Date.now(),
      toJSON: () => ({})
    };

    vi.stubGlobal('navigator', {
      geolocation: {
        getCurrentPosition: (
          success: PositionCallback
        ) => {
          success(position);
        }
      }
    });

    const result =
      await service.getCurrentLocation();

    expect(result.success).toBe(true);

    expect(service.location()?.source)
      .toBe('browser');

    expect(service.location()?.accuracy)
      .toBe(20);

  });

  it('debe manejar la denegación del permiso', async () => {

    vi.stubGlobal('navigator', {
      geolocation: {
        getCurrentPosition: (
          _success: PositionCallback,
          error: PositionErrorCallback
        ) => {

          error({
            code: 1,
            message: 'Permiso denegado',
            PERMISSION_DENIED: 1,
            POSITION_UNAVAILABLE: 2,
            TIMEOUT: 3
          });

        }
      }
    });

    const result =
      await service.getCurrentLocation();

    expect(result.success).toBe(false);

    expect(result.message).toContain('No autorizaste');

  });

  it('debe manejar una ubicación no disponible', async () => {

    vi.stubGlobal('navigator', {
      geolocation: {
        getCurrentPosition: (
          _success: PositionCallback,
          error: PositionErrorCallback
        ) => {

          error({
            code: 2,
            message: 'Ubicación no disponible',
            PERMISSION_DENIED: 1,
            POSITION_UNAVAILABLE: 2,
            TIMEOUT: 3
          });

        }
      }
    });

    const result =
      await service.getCurrentLocation();

    expect(result.success).toBe(false);

    expect(result.message).toContain(
      'No fue posible determinar'
    );

  });

  it('debe manejar el tiempo de espera agotado', async () => {

    vi.stubGlobal('navigator', {
      geolocation: {
        getCurrentPosition: (
          _success: PositionCallback,
          error: PositionErrorCallback
        ) => {

          error({
            code: 3,
            message: 'Tiempo agotado',
            PERMISSION_DENIED: 1,
            POSITION_UNAVAILABLE: 2,
            TIMEOUT: 3
          });

        }
      }
    });

    const result =
      await service.getCurrentLocation();

    expect(result.success).toBe(false);

    expect(result.message).toContain(
      'tiempo de espera'
    );

  });

  it('debe manejar navegadores sin geolocalización', async () => {

    vi.stubGlobal('navigator', {});

    const result =
      await service.getCurrentLocation();

    expect(result.success).toBe(false);

    expect(result.message).toContain(
      'no admite la geolocalización'
    );

  });

});
