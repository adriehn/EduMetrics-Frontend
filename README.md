<div align="center">
  <img src="public/logo.png" alt="EduMetrics Logo" width="88" />
  <h1>EduMetrics</h1>
  <p><strong>Tu gestión académica, en un solo lugar.</strong></p>
  <p>
    Plataforma web para instituciones educativas orientada a la gestión integral de carreras, seguimiento de consultas de interesados y analítica de métricas institucionales.
  </p>

  <p>
    <a href="https://www.edumetrics.com.ar/" target="_blank">
      <img src="https://img.shields.io/badge/Producción-edumetrics.com.ar-0f766e?style=for-the-badge&logo=vercel&logoColor=white" alt="Producción" />
    </a>
    <img src="https://img.shields.io/badge/Angular-22.2-dd0031?style=for-the-badge&logo=angular&logoColor=white" alt="Angular 22" />
    <img src="https://img.shields.io/badge/Angular_Material-22.2-3f51b5?style=for-the-badge&logo=angular&logoColor=white" alt="Angular Material" />
    <img src="https://img.shields.io/badge/TypeScript-6.0-3178c6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/SSR-Angular_SSR-0f172a?style=for-the-badge&logo=express&logoColor=white" alt="Angular SSR" />
  </p>
</div>

---

## Acerca del proyecto

**EduMetrics** es una aplicación web diseñada para centralizar la operación administrativa y comercial de instituciones educativas. Permite administrar la oferta académica, registrar y dar seguimiento a consultas de futuros ingresantes desde múltiples canales (WhatsApp, Web, Presencial, Correo), coordinar pendientes entre turnos de guardia, reutilizar respuestas rápidas y analizar la demanda académica mediante reportes exportables a Excel.

El frontend está construido con **Angular 22**, **Angular Material**, **Angular SSR**, **Lucide Icons** y **ExcelJS**, e incluye soporte para **modo claro y modo oscuro** mediante `ThemeService`.

![Landing de EduMetrics](docs/screenshot/home.png)

---

## Funcionalidades principales

### Oferta académica (Carreras)
* Administración de programas académicos **activos** y **dados de baja** con búsqueda en tiempo real.
* Gestión de código de carrera, nombre, duración, información detallada, edición y baja lógica.

![Oferta académica en EduMetrics](docs/screenshot/Carreras.png)

---

### Consultas e interesados
* Registro centralizado de postulantes con generación automática de **Ticket** (`EDM-XXXX`), canal de ingreso (*WhatsApp, Web, Presencial, Correo*), datos de contacto, observaciones y estado (*Pendiente, Contactado, Inscripto*).
* Filtros combinados por ticket, nombre y rango de fechas, junto con un modal ágil para la carga de nuevas consultas.

| Listado y seguimiento de consultas | Registro de nueva consulta |
| :---: | :---: |
| ![Consultas e interesados](docs/screenshot/consultas.png) | ![Modal de registro de consulta](docs/screenshot/registrarconsulta.png) |

---

### Notas de guardia (Consultas pendientes)
* Bitácora operativa diseñada para coordinar dudas y temas a resolver entre turnos de guardia.
* Acceso rápido a los datos de contacto del interesado, carrera consultada, asunto pendiente y acción directa para marcar cada ticket como **Resuelto**.

![Planilla de consultas pendientes](docs/screenshot/HistorialConsultas.png)

---

### Estadísticas y exportación a Excel
* Panel analítico procesado desde el servidor con filtros por **Canal, Género, Edad, Programa** y rango de fechas.
* Visualización de **distribución por carrera**, total de consultas del período, carrera más consultada y desglose por canales de comunicación.
* **Exportación directa a Excel (`.xlsx`)** integrada con `ExcelJS`.

![Panel de estadísticas](docs/screenshot/Estadisticas.png)

---

### Respuestas rápidas (Plantillas)
* Biblioteca de mensajes institucionales organizada en carpetas personales y plantillas predeterminadas.
* Buscador instantáneo, vista previa con contador de caracteres y botón de **copiado rápido al portapapeles** para agilizar la atención por WhatsApp o correo.

![Biblioteca de respuestas rápidas](docs/screenshot/RespuestasRapidas.png)

---

## Stack tecnológico

| Categoría | Tecnología |
| :--- | :--- |
| **Framework** | Angular `^22.2.0` + Angular SSR (`@angular/ssr ^22.2.3`) |
| **UI & Estilos** | Angular Material `^22.2.5`, Angular CDK `^22.2.5`, Lucide Angular `^1.67.0`, Source Sans 3 |
| **Lenguaje** | TypeScript `~6.0.2` |
| **Programación Reactiva** | RxJS `~7.8.0` |
| **Reportes** | ExcelJS `^4.4.0` |
| **Servidor SSR** | Express `^5.1.0` |
| **Testing & Calidad** | Vitest `^5.0.0`, JSDOM `^30.0.0`, Prettier `^3.8.1` |
| **Despliegue** | Vercel (`vercel.json`) |

---

## Rutas y control de acceso

Las vistas internas de gestión están protegidas mediante `authGuard` e interceptor de autenticación (`auth.interceptor.ts`):

| Ruta | Vista | Acceso |
| :--- | :--- | :--- |
| `/` | Home / Landing institucional | Público |
| `/login` | Inicio de sesión | Público |
| `/registro` | Registro de institución | Público |
| `/verificar/:token` | Verificación de correo electrónico | Público |
| `/carreras` | Gestión de oferta académica | Autenticado (`authGuard`) |
| `/consultas` | Consultas e interesados | Autenticado (`authGuard`) |
| `/notas` | Planilla de notas de guardia | Autenticado (`authGuard`) |
| `/estadisticas` | Analítica institucional y exportación Excel | Autenticado (`authGuard`) |
| `/plantillas` | Biblioteca de respuestas rápidas | Autenticado (`authGuard`) |
| `/perfil` | Perfil institucional | Autenticado (`authGuard`) |

---

## Estructura del proyecto

```text
EduMetrics-Frontend/
├── docs/
│   └── screenshot/               # Capturas utilizadas en la documentación
├── public/                       # Favicon y logotipo institucional
├── src/
│   ├── app/
│   │   ├── auth/
│   │   │   └── verificar-email/  # Confirmación de cuenta por token
│   │   ├── components/
│   │   │   └── navbar/           # Navegación principal y selector de tema
│   │   ├── guards/               # auth-guard.ts
│   │   ├── interceptors/         # auth.interceptor.ts
│   │   ├── models/               # Interfaces (auth, carreras, consultas, notas, plantillas)
│   │   ├── pages/
│   │   │   ├── auth/             # Login y registro
│   │   │   ├── carreras/         # Oferta académica
│   │   │   ├── consultas/        # Seguimiento de interesados
│   │   │   ├── estadisticas/     # Métricas y exportación a Excel
│   │   │   ├── home/             # Landing principal
│   │   │   ├── notas/            # Bitácora de guardia
│   │   │   ├── plantillas/       # Respuestas rápidas y carpetas
│   │   │   └── profile/          # Perfil de la institución
│   │   └── services/             # Servicios HTTP y ThemeService
│   ├── environments/             # Configuración de la API
│   └── material-theme.scss       # Tema personalizado de Angular Material
├── angular.json
├── vercel.json
└── package.json
```

---

## Instalación y ejecución local

### Requisitos previos
* **Node.js** (versión LTS compatible con Angular 22)
* **npm** (`11.x` recomendado)
* API Backend de EduMetrics en ejecución local o remota

### 1. Clonar el repositorio e instalar dependencias
```bash
git clone <URL_DEL_REPOSITORIO>
cd EduMetrics-Frontend
npm install
```

### 2. Configurar variables de entorno
Editá `src/environments/environment.ts` apuntando a la URL de tu API:

```ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api'
};
```

### 3. Levantar el servidor de desarrollo
```bash
npm start
```
La aplicación quedará disponible en `http://localhost:4200`.

---

## Scripts disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm start` | Inicia el servidor de desarrollo de Angular (`ng serve`). |
| `npm run build` | Compila la aplicación para producción con soporte SSR (`ng build`). |
| `npm run watch` | Compila en modo desarrollo observando cambios (`ng build --watch --configuration development`). |
| `npm run serve:ssr:frontend` | Ejecuta el servidor SSR compilado con Express (`node dist/frontend/server/server.mjs`). |
| `npm test` | Ejecuta las pruebas unitarias con Vitest (`ng test`). |

---

<div align="center">
  <sub>Desarrollado en Mar del Plata, Argentina · <a href="https://www.edumetrics.com.ar/">edumetrics.com.ar</a></sub>
</div>