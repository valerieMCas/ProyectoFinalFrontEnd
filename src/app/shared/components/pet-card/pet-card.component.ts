import { Component, input } from '@angular/core';
import { Pet } from '../../../core/models/pet.model';

@Component({
  selector: 'app-pet-card',
  standalone: true,
  imports: [],
  templateUrl: './pet-card.component.html',
  styleUrl: './pet-card.component.scss'
})
export class PetCardComponent {

  readonly pet = input.required<Pet>();

}