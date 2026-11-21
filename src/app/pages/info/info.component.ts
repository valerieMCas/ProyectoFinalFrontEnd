
import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

interface PlatformFeature {
  id: string;
  title: string;
  description: string;
  button: string;
  route: string;
  icon: string;
}

interface CareTip {
  id: string;
  title: string;
  description: string;
  icon: string;
}

interface FrequentlyAskedQuestion {
  id: number;
  question: string;
  answer: string;
}

@Component({
  selector: 'app-info',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './info.component.html',
  styleUrl: './info.component.scss'
})
export class InfoComponent {

  readonly features: PlatformFeature[] = [

    {
      id: 'adopt',
      title: 'Adopta',
      description:
        'Encuentra una mascota que necesita un hogar ' +
        'y conoce su historia.',
      button: 'Adoptar',
      route: '/adoptar',
      icon: 'heart'
    },

    {
      id: 'search',
      title: 'Encuentra',
      description:
        'Consulta mascotas perdidas o encontradas ' +
        'mediante nuestros filtros de búsqueda.',
      button: 'Buscar mascotas',
      route: '/busqueda',
      icon: 'search'
    },

    {
      id: 'register',
      title: 'Registra',
      description:
        'Publica una mascota perdida, encontrada ' +
        'o disponible para adopción.',
      button: 'Registrar mascota',
      route: '/registro-mascota',
      icon: 'paw'
    }

  ];

  readonly careTips: CareTip[] = [

    {
      id: 'health',
      title: 'Cuidado veterinario',
      description:
        'Realiza controles periódicos y mantén al día ' +
        'su vacunación y desparasitación, siguiendo ' +
        'las recomendaciones del veterinario.',
      icon: 'health'
    },

    {
      id: 'food',
      title: 'Alimentación adecuada',
      description:
        'Proporciona una alimentación equilibrada ' +
        'según su especie, edad y necesidades. ' +
        'Mantén siempre agua limpia disponible.',
      icon: 'food'
    },

    {
      id: 'home',
      title: 'Un hogar seguro',
      description:
        'Brinda un espacio limpio, cómodo y seguro ' +
        'donde pueda descansar y desarrollarse.',
      icon: 'home'
    },

    {
      id: 'love',
      title: 'Amor y compromiso',
      description:
        'Dedica tiempo a su cuidado, actividad física ' +
        'y bienestar. Una mascota implica una ' +
        'responsabilidad a largo plazo.',
      icon: 'heart'
    }

  ];

  readonly questions: FrequentlyAskedQuestion[] = [

    {
      id: 1,
      question: '¿Cómo puedo adoptar una mascota?',
      answer:
        'Ingresa a la sección Adoptar, consulta las ' +
        'mascotas disponibles y revisa sus características. ' +
        'Webllitas permite conocer las mascotas registradas, ' +
        'pero no gestiona directamente el proceso de adopción.'
    },

    {
      id: 2,
      question: '¿Cómo registro una mascota perdida?',
      answer:
        'Ingresa a Registro de mascotas, completa los datos, ' +
        'selecciona el estado Perdida y agrega una fotografía ' +
        'reciente junto con la ubicación donde fue vista.'
    },

    {
      id: 3,
      question: '¿Qué hago si encuentro una mascota?',
      answer:
        'Si puedes hacerlo de manera segura, protege a la ' +
        'mascota y consulta si tiene identificación. ' +
        'También puedes registrarla con el estado Encontrada ' +
        'y describir el lugar donde la encontraste.'
    },

    {
      id: 4,
      question: '¿Dónde se almacena mi información?',
      answer:
        'Actualmente, Webllitas es un proyecto académico. ' +
        'Los registros de mascotas se almacenan localmente ' +
        'en el navegador mediante localStorage. ' +
        'La información no se comparte automáticamente ' +
        'con otros dispositivos o usuarios.'
    },

    {
      id: 5,
      question: '¿Cómo puedo buscar una mascota específica?',
      answer:
        'Utiliza la sección Búsqueda avanzada. Allí puedes ' +
        'combinar filtros por nombre, raza, especie, estado, ' +
        'sexo y ubicación para encontrar las mascotas que ' +
        'coincidan con tus criterios.'
    },

    {
      id: 6,
      question: '¿Por qué es importante la adopción responsable?',
      answer:
        'Adoptar implica asumir el compromiso de garantizar ' +
        'alimentación, atención veterinaria, protección, ' +
        'tiempo y bienestar durante toda la vida de la mascota.'
    }

  ];

  readonly expandedQuestion = signal<number | null>(null);

  toggleQuestion(id: number): void {

    this.expandedQuestion.update(
      current => current === id ? null : id
    );

  }

}
