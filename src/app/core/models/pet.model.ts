
export type PetSpecies =
  | 'perro'
  | 'gato'
  | 'ave'
  | 'roedor'
  | 'otro';

export type PetStatus =
  | 'adopcion'
  | 'perdida'
  | 'encontrada';

export type PetSex =
  | 'macho'
  | 'hembra'
  | 'desconocido';

export interface Pet {
  id: string;
  name: string;
  species: PetSpecies;
  breed: string;
  age: string;
  image: string;
  description: string;
  status: PetStatus;
  sex?: PetSex;
  location?: string;
  ownerId?: string;
}
