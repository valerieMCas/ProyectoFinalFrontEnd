
export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface UserLocation extends Coordinates {
  accuracy: number | null;
  source: 'browser' | 'manual';
}

export interface LocationResult {
  success: boolean;
  location: UserLocation | null;
  message: string;
}

export interface ReferencePoint extends Coordinates {
  id: string;
  name: string;
}

export interface ReferenceDistance {
  point: ReferencePoint;
  distance: number;
}
