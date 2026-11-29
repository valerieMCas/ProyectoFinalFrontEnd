
# Webllitas

Proyecto final — Técnicas de Programación Frontend
Universidad Autónoma de Manizales
2026

## Integrantes

- Valerie Moreno Castañeda.
- Martin Taborda Aristizabal.

## 1. Descripción del proyecto

Webllitas es una aplicación web desarrollada en Angular que busca facilitar la adopción responsable de mascotas, la publicación de animales perdidos y encontrados, y la búsqueda de mascotas mediante diferentes criterios de filtrado.

La aplicación permite a los usuarios crear una cuenta, administrar su perfil, registrar mascotas, gestionar sus publicaciones y organizar una lista personalizada de mascotas favoritas.

El proyecto fue desarrollado con un enfoque académico, aplicando conceptos de programación frontend, arquitectura modular, programación reactiva, navegación, persistencia de datos, accesibilidad y diseño responsive.

## 2. Objetivos

### Objetivo general

Desarrollar una aplicación web interactiva y responsive utilizando Angular, que facilite la búsqueda, publicación y adopción responsable de mascotas.

### Objetivos específicos

- Implementar una arquitectura basada en componentes standalone y servicios reutilizables.
- Gestionar la navegación mediante Angular Router y carga diferida.
- Implementar formularios reactivos con validaciones.
- Desarrollar un sistema de autenticación local y protección de rutas.
- Gestionar preferencias mediante cookies.
- Integrar geolocalización y mapas interactivos.
- Implementar Drag and Drop mediante Angular CDK.
- Garantizar la adaptación de la interfaz a diferentes tamaños de pantalla.
- Verificar las funcionalidades principales mediante pruebas unitarias.

## 3. Tecnologías utilizadas

| Tecnología | Aplicación |
|---|---|
| Angular 22 | Framework principal |
| TypeScript 6 | Lenguaje de programación con tipado estricto |
| HTML5 | Estructura de las interfaces |
| SCSS | Estilos y diseño responsive |
| Angular Router | Navegación y protección de rutas |
| Angular Reactive Forms | Formularios y validaciones |
| Angular Signals | Gestión reactiva del estado |
| Angular CDK | Drag and Drop |
| Leaflet | Mapas interactivos |
| OpenStreetMap | Información cartográfica |
| Web Crypto API | Derivación de contraseñas |
| LocalStorage | Persistencia local de información |
| Cookies | Consentimiento y preferencias |
| Geolocation API | Obtención de ubicación |
| Vitest | Pruebas unitarias |
| Git | Control de versiones |
| Figma | Diseño del mockup inicial |

## 4. Requisitos de instalación

El proyecto fue desarrollado utilizando el siguiente entorno:

- Node.js 24.20.0.
- npm 11.19.0.
- Angular CLI 22.3.0.
- TypeScript 6.0.3.
- Vitest 5.1.2.

Las versiones exactas de las dependencias se encuentran registradas en el archivo package-lock.json.

## 5. Instalación y ejecución

Desde la carpeta raíz del proyecto, instalar las dependencias:

```bash
npm ci
```

Iniciar el servidor de desarrollo:

```bash
npm start
```

También se puede ejecutar:

```bash
npx ng serve --open
```

La aplicación estará disponible en:

http://localhost:4200

## 6. Compilación de producción

Para generar la versión de producción:

```bash
npm run build
```

Los archivos generados se almacenan en el directorio dist/.

## 7. Ejecución de pruebas unitarias

Para ejecutar todas las pruebas:

```bash
npm test -- --watch=false
```

Para verificar el tipado de la aplicación:

```bash
npx tsc --noEmit -p tsconfig.app.json
```

Para verificar el tipado de las pruebas:

```bash
npx tsc --noEmit -p tsconfig.spec.json
```

## 8. Arquitectura del proyecto

La aplicación utiliza una arquitectura modular basada en componentes standalone, servicios, modelos, validadores y guards.

```text
src/
├── app/
│   ├── core/
│   │   ├── guards/
│   │   ├── models/
│   │   ├── services/
│   │   └── validators/
│   ├── pages/
│   │   ├── adoption/
│   │   ├── home/
│   │   ├── info/
│   │   ├── login/
│   │   ├── not-found/
│   │   ├── pet-register/
│   │   ├── profile/
│   │   ├── register/
│   │   └── search/
│   ├── shared/
│   │   └── components/
│   │       ├── avatar-editor/
│   │       ├── cookie-banner/
│   │       ├── favorites/
│   │       ├── footer/
│   │       ├── location/
│   │       ├── my-publications/
│   │       ├── navbar/
│   │       └── pet-card/
│   ├── app.component.ts
│   ├── app.component.html
│   ├── app.component.scss
│   └── app.routes.ts
├── styles/
├── styles.scss
└── main.ts
```

### Core

Contiene los servicios, modelos, validadores y mecanismos de protección de rutas utilizados por la aplicación.

### Pages

Contiene las vistas principales asociadas a las rutas de navegación.

### Shared

Contiene componentes reutilizables que pueden ser utilizados desde diferentes vistas.

### Services

Centralizan la lógica de negocio, el almacenamiento de datos y la gestión del estado reactivo.

## 9. Rutas de navegación

| Ruta | Componente | Acceso |
|---|---|---|
| / | Redirección a inicio | Público |
| /inicio | HomeComponent | Público |
| /adoptar | AdoptionComponent | Público |
| /registro-mascota | PetRegisterComponent | Protegido |
| /busqueda | SearchComponent | Público |
| /informacion | InfoComponent | Público |
| /login | LoginComponent | Público |
| /registro | RegisterComponent | Público |
| /perfil | ProfileComponent | Protegido |
| ** | NotFoundComponent | Público |

Las vistas utilizan Lazy Loading mediante loadComponent.

Las rutas protegidas utilizan un AuthGuard funcional que verifica la existencia de una sesión activa. Si el usuario no está autenticado, se redirige a la página de inicio de sesión.

## 10. Funcionalidades principales

### 10.1. Página de inicio

- Presentación de Webllitas.
- Banner principal.
- Carrusel de mascotas.
- Búsqueda de mascotas.
- Accesos a las funcionalidades principales.

### 10.2. Adopción de mascotas

- Visualización de mascotas disponibles para adopción.
- Filtrado por especie.
- Búsqueda por nombre y características.
- Consulta de información detallada.

### 10.3. Registro de mascotas

Permite publicar mascotas en tres estados:

- En adopción.
- Perdida.
- Encontrada.

El formulario utiliza Reactive Forms y validaciones para controlar los campos obligatorios, las longitudes permitidas y los formatos de imagen.

Cada publicación nueva se asocia al identificador del usuario autenticado.

### 10.4. Búsqueda avanzada

Permite combinar filtros por:

- Nombre.
- Raza.
- Especie.
- Estado.
- Sexo.
- Ubicación registrada.

También permite consultar los detalles de las mascotas y agregarlas a favoritos cuando existe una sesión activa.

### 10.5. Registro de usuarios

El formulario de registro incluye:

- Nombre completo.
- Correo electrónico.
- Contraseña.
- Confirmación de contraseña.

Se implementan validaciones de campos obligatorios, formato de correo electrónico, longitud mínima y máxima, y coincidencia de contraseñas.

La coincidencia de contraseñas se verifica mediante un validador personalizado aplicado al formulario.

### 10.6. Inicio de sesión

Permite autenticar usuarios registrados mediante correo electrónico y contraseña.

La sesión se conserva después de recargar la página utilizando almacenamiento local.

Los formularios presentan mensajes de error específicos y deshabilitan el envío cuando los datos no son válidos.

### 10.7. Perfil de usuario

El usuario puede:

- Consultar su información personal.
- Visualizar la fecha de creación de su cuenta.
- Agregar, cambiar y eliminar su fotografía.
- Consultar sus publicaciones.
- Administrar sus mascotas favoritas.
- Cerrar sesión.

La fotografía de perfil se actualiza de manera reactiva en el menú de navegación.

El editor de fotografía utiliza un componente independiente que se comunica con el perfil mediante input() y output().

### 10.8. Gestión de publicaciones

Los usuarios pueden consultar y eliminar las mascotas que han registrado desde su propia cuenta.

Antes de eliminar una publicación, la aplicación solicita confirmación.

PetService verifica que el usuario autenticado sea el propietario de la publicación.

Las publicaciones iniciales y aquellas que no tienen un propietario asociado no pueden eliminarse desde esta funcionalidad.

### 10.9. Mascotas favoritas

Los usuarios autenticados pueden agregar y eliminar mascotas de su lista de favoritos.

Cada usuario cuenta con una lista independiente que se conserva mediante almacenamiento local.

La lista permite reorganizar las mascotas utilizando Drag and Drop.

### 10.10. Drag and Drop

Se utiliza Angular CDK para reorganizar las mascotas favoritas mediante arrastre.

Se implementan las siguientes herramientas:

- CdkDropList.
- CdkDrag.
- CdkDragHandle.
- moveItemInArray.

Como alternativa accesible, también se incluyen botones para subir y bajar las mascotas dentro de la lista.

El orden seleccionado se conserva después de recargar la aplicación.

## 11. Gestión del estado

La aplicación utiliza Angular Signals para mantener un estado reactivo y sincronizado entre componentes.

Se emplean:

- signal() para almacenar estados modificables.
- computed() para calcular valores derivados.
- effect() para reaccionar ante cambios de estado.
- asReadonly() para exponer estados de solo lectura.
- input() y output() para la comunicación entre componentes.

Esto permite actualizar automáticamente la interfaz cuando se modifica la sesión, las mascotas, las publicaciones, los favoritos o las preferencias del usuario.

## 12. Servicios implementados

| Servicio | Responsabilidad |
|---|---|
| AuthService | Registro, autenticación, sesión y fotografía |
| PetService | Gestión de mascotas y publicaciones propias |
| CookieService | Creación, lectura y eliminación de cookies |
| GeolocationService | Obtención de ubicación y cálculo de distancias |
| FavoritesService | Gestión y reorganización de favoritos |

## 13. Persistencia de datos

La aplicación utiliza LocalStorage para almacenar información de manera local en el navegador.

| Clave | Información almacenada |
|---|---|
| webllitas-users | Usuarios registrados |
| webllitas-session | Sesión activa |
| webllitas-pets | Mascotas y publicaciones |
| webllitas-favorites | Favoritos organizados por usuario |

Los datos almacenados se recuperan al iniciar la aplicación.

Las fotografías se almacenan mediante Data URLs y tienen un límite de tamaño de 1 MB.

La información no se sincroniza entre dispositivos ni navegadores.

## 14. Autenticación y seguridad

Las contraseñas no se almacenan como texto plano.

Se utiliza Web Crypto API para aplicar PBKDF2 con SHA-256, una sal aleatoria y 600.000 iteraciones.

Durante el inicio de sesión se deriva nuevamente la contraseña ingresada y se compara con el valor almacenado.

La aplicación utiliza:

- Validación de credenciales.
- Protección de rutas mediante AuthGuard.
- Identificación del propietario de las publicaciones.
- Separación de favoritos por usuario.
- Cierre de sesión.
- Validación de los datos recuperados del almacenamiento local.

Este sistema corresponde a una simulación académica de autenticación frontend.

No reemplaza un sistema de autenticación y autorización implementado mediante un servidor seguro. El almacenamiento local puede ser inspeccionado y modificado desde el navegador.

## 15. Cookies y consentimiento

CookieService permite crear, consultar y eliminar cookies.

La aplicación presenta un aviso de consentimiento que permite aceptar o rechazar las cookies opcionales.

| Cookie | Finalidad | Duración |
|---|---|---|
| webllitas-consent | Recordar la decisión de consentimiento | 365 días |
| webllitas-remembered-email | Recordar el correo electrónico | 30 días |

La opción de recordar el correo electrónico solamente se habilita cuando el usuario acepta las cookies opcionales.

El usuario puede eliminar el correo recordado o modificar su consentimiento en cualquier momento.

Al rechazar las cookies opcionales, se elimina el correo previamente recordado.

No se almacenan contraseñas ni credenciales de sesión en cookies.

## 16. Geolocalización

La aplicación utiliza la API de geolocalización del navegador para obtener la ubicación del usuario, previa autorización.

GeolocationService permite:

- Obtener coordenadas geográficas.
- Gestionar permisos rechazados.
- Gestionar errores de disponibilidad.
- Gestionar tiempos de espera.
- Registrar coordenadas manualmente.
- Calcular distancias geográficas.
- Identificar el punto de referencia más cercano.

La distancia se calcula mediante la fórmula de Haversine.

Se utiliza Leaflet junto con OpenStreetMap para representar la ubicación del usuario y los puntos de referencia cercanos.

Los puntos utilizados corresponden a ubicaciones geográficas aproximadas de Manizales, Villamaría y Chinchiná. No representan refugios de animales verificados.

Las distancias corresponden a distancias geográficas en línea recta y no a recorridos por carretera.

La ubicación no se conserva en LocalStorage. La visualización del mapa requiere conexión a Internet y genera solicitudes a los servidores cartográficos externos.

## 17. Diseño responsive y accesibilidad

La interfaz fue diseñada siguiendo un enfoque Mobile First.

Se verificaron las siguientes resoluciones:

| Resolución | Dispositivo |
|---|---|
| 360 px | Teléfono móvil |
| 768 px | Tableta |
| 1280 px | Computador |

Se implementaron:

- CSS Grid.
- Flexbox.
- Media queries.
- Menú hamburguesa.
- Imágenes adaptables.
- Formularios responsive.
- Indicadores visibles de foco.
- Etiquetas asociadas a campos.
- Textos alternativos en imágenes.
- Atributos ARIA.
- Mensajes de estado y error.
- Alternativas al arrastre de elementos.
- Preferencias de movimiento reducido.

## 18. Mockup

El diseño inicial de la página de inicio fue elaborado en Figma.

La interfaz utiliza una identidad visual basada en tonos verdes, fondos claros, navegación lateral y elementos relacionados con el cuidado de mascotas.

El mockup original se encuentra en:

docs/mockup/inicio.png

Las demás vistas fueron desarrolladas siguiendo la identidad visual establecida en el diseño inicial.

## 19. Pruebas unitarias

Las pruebas unitarias fueron desarrolladas utilizando Vitest.

| Archivo o funcionalidad | Pruebas aprobadas |
|---|---:|
| AuthService | 20 |
| PetService | 21 |
| CookieService | 14 |
| GeolocationService | 19 |
| FavoritesService | 20 |
| AuthGuard | 3 |
| PasswordMatchValidator | 4 |
| NavbarComponent | 11 |
| AppComponent | 3 |
| Total | 115 |

Resultado de la última ejecución:

- Archivos de pruebas aprobados: 9 de 9.
- Pruebas unitarias aprobadas: 115 de 115.
- Pruebas fallidas: 0.
- Tiempo de ejecución: 6,89 segundos.

Las pruebas verifican funcionalidades de autenticación, almacenamiento, validaciones, geolocalización, favoritos, publicaciones y navegación.

Adicionalmente, se realizaron comprobaciones funcionales manuales de las interfaces.

La aprobación de todas las pruebas no implica una cobertura del 100 % del código.

## 20. Optimización y calidad del código

Durante el desarrollo se implementaron las siguientes prácticas:

- TypeScript estricto.
- Comprobación estricta de plantillas.
- Componentes standalone.
- Carga diferida de vistas.
- Separación de responsabilidades.
- Reutilización de componentes.
- Servicios e interfaces tipadas.
- Eliminación de declaraciones CSS redundantes.
- Variables globales de estilos.
- Modularización del editor de fotografía.
- Ausencia de usos explícitos de any en el código revisado.
- Ausencia de console.log de depuración.
- Pruebas unitarias automatizadas.

Leaflet se encuentra declarado en allowedCommonJsDependencies dentro de angular.json, debido a que la distribución utilizada no es ESM.

Esta configuración reconoce explícitamente la dependencia y evita la advertencia correspondiente, pero no transforma la biblioteca en ESM.

## 21. Resultados de compilación

Última compilación de producción:

| Indicador | Resultado |
|---|---|
| Errores de compilación | 0 |
| Advertencias de compilación | 0 |
| Tamaño inicial | 293,03 kB |
| Transferencia inicial estimada | 77,64 kB |
| Presupuesto inicial de advertencia | 500 kB |
| Presupuesto de advertencia por componente | 6 kB |
| Presupuesto de error por componente | 10 kB |

La aplicación cumple los presupuestos de compilación configurados.

## 22. Cumplimiento de requisitos

| Requisito | Implementación | Estado |
|---|---|---|
| Angular standalone | Componentes independientes | Cumple |
| TypeScript estricto | strict: true | Cumple |
| Navegación | Angular Router | Cumple |
| Mínimo cuatro opciones de menú | Cinco opciones principales | Cumple |
| Lazy Loading | loadComponent | Cumple |
| Componentes reutilizables | Navbar, Footer, PetCard y otros | Cumple |
| Enlaces activos | RouterLinkActive | Cumple |
| Página 404 | Ruta comodín | Cumple |
| Formularios reactivos | Reactive Forms | Cumple |
| Validaciones | Validators y validador personalizado | Cumple |
| Registro de usuarios | AuthService y RegisterComponent | Cumple |
| Inicio de sesión | AuthService y LoginComponent | Cumple |
| Persistencia de sesión | LocalStorage | Cumple |
| Protección de rutas | AuthGuard funcional | Cumple |
| Cierre de sesión | Navbar y perfil | Cumple |
| Servicios tipados | Core Services | Cumple |
| Interfaces | Modelos TypeScript | Cumple |
| Gestión de cookies | CookieService | Cumple |
| Consentimiento | CookieBannerComponent | Cumple |
| Recordar usuario | Cookie de correo electrónico | Cumple |
| Eliminar correo recordado | LoginComponent | Cumple |
| Geolocalización | GeolocationService | Cumple |
| Alternativa manual | Formulario de coordenadas | Cumple |
| Drag and Drop | Angular CDK | Cumple |
| Alternativa accesible al arrastre | Botones de reorganización | Cumple |
| Diseño responsive | 360, 768 y 1280 px | Cumple |
| Menú hamburguesa | NavbarComponent | Cumple |
| Código sin any explícito | Tipado estricto | Cumple |
| Código sin console.log | Revisión del código | Cumple |
| Compilación sin errores | Angular Build | Cumple |
| Pruebas unitarias | Vitest | Cumple |
| Documentación | README.md | Cumple |

## 23. Limitaciones

- La aplicación no cuenta con un backend.
- Los datos se almacenan exclusivamente en el navegador.
- No existe sincronización entre dispositivos.
- La autenticación es una simulación académica.
- LocalStorage tiene una capacidad de almacenamiento limitada.
- Los mapas requieren conexión a Internet.
- Los puntos geográficos son referencias aproximadas.
- Las publicaciones antiguas sin propietario no pueden administrarse como publicaciones propias.
- No todas las interfaces cuentan con pruebas unitarias específicas.

## 24. Mejoras futuras

- Integrar una API REST.
- Implementar una base de datos.
- Desarrollar autenticación y autorización del lado del servidor.
- Incorporar recuperación de contraseñas.
- Implementar almacenamiento externo de fotografías.
- Integrar refugios y centros de adopción verificados.
- Incorporar comunicación entre usuarios.
- Implementar seguimiento de solicitudes de adopción.
- Ampliar las pruebas de integración y de extremo a extremo.
- Incorporar un sistema de notificaciones.

## 25. Conclusiones

Webllitas integra los principales conceptos abordados durante el curso de Técnicas de Programación Frontend.

El proyecto implementa una arquitectura modular, navegación mediante Angular Router, formularios reactivos, autenticación local, gestión de cookies, geolocalización, Drag and Drop y diseño responsive.

La separación de responsabilidades y el uso de servicios permiten mantener una aplicación organizada, reutilizable y preparada para futuras ampliaciones.

Los resultados de compilación y las pruebas unitarias respaldan el funcionamiento de las funcionalidades verificadas durante el desarrollo.

---

Proyecto académico desarrollado por Valerie Moreno Castañeda y Martin Taborda Aristizabal.

Universidad Autónoma de Manizales — 2026.
