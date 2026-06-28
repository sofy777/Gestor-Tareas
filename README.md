# Gestor de Tareas

Aplicación web full-stack multiusuario para gestión de tareas con autenticación OAuth (Google y GitHub) y persistencia en archivos JSON.

## Stack Tecnológico

- **Frontend**: Angular 19 + Tailwind CSS
- **Backend**: NestJS 11 + Passport.js + JWT
- **Persistencia**: Archivos JSON
- **Node.js**: 22 LTS

## Requisitos

- Node.js 22+
- npm 11+

## Configuración

### 1. Clonar el repositorio

```bash
git clone <repo-url>
cd lab1
```

### 2. Configurar variables de entorno

Editar `backend/.env` con tus credenciales de OAuth:

```env
# Google OAuth (https://console.cloud.google.com)
GOOGLE_CLIENT_ID=tu-google-client-id
GOOGLE_CLIENT_SECRET=tu-google-client-secret

# GitHub OAuth (https://github.com/settings/developers)
GITHUB_CLIENT_ID=tu-github-client-id
GITHUB_CLIENT_SECRET=tu-github-client-secret

# JWT
JWT_SECRET=super-secret-key-change-in-production

# Server
PORT=3000
FRONTEND_URL=http://localhost:4200
```

### 3. URLs de callback para OAuth

| Proveedor | Redirect URI |
|-----------|-------------|
| Google | `http://localhost:3000/api/auth/callback/google` |
| GitHub | `http://localhost:3000/api/auth/callback/github` |

## Instalación

```bash
cd backend && npm install
cd ../frontend && npm install
```

## Ejecución

### Rápida (recomendado)

```powershell
.\start.ps1
```
Inicia backend y frontend simultáneamente. Presiona `Ctrl+C` para detener ambos.

Opciones:
```powershell
.\start.ps1 -NoFrontend   # Solo backend
.\start.ps1 -NoBackend    # Solo frontend
```

### Manual

**Backend**
```bash
cd backend
npm run start:dev
```
Servidor en: http://localhost:3000

**Frontend**
```bash
cd frontend
npm run start
```
App en: http://localhost:4200

### Acceso

1. Abrir http://localhost:4200
2. Iniciar sesión con Google, GitHub, o usar el modo desarrollo
3. Crear tareas y asignarlas a otros usuarios

## API Endpoints

### Auth
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /api/auth/google | Iniciar OAuth con Google |
| GET | /api/auth/github | Iniciar OAuth con GitHub |
| GET | /api/auth/me | Obtener usuario autenticado |
| POST | /api/auth/dev-login | Login de desarrollo (body: { name }) |

### Tasks
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /api/tasks | Listar tareas (filtros: status, assignedTo, createdBy) |
| GET | /api/tasks/:id | Obtener tarea |
| POST | /api/tasks | Crear tarea (body: title, description, assignedTo) |
| PATCH | /api/tasks/:id | Actualizar tarea |
| DELETE | /api/tasks/:id | Eliminar tarea (solo creador) |

### Users
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /api/users | Listar usuarios registrados |

## Desarrollo con IA

Este proyecto fue desarrollado íntegramente mediante interacción con Claude Code (asistente de IA). Ver `LOG_INTERACCIONES.md` para la bitácora completa de interacciones.

## Estructura del proyecto

```
lab1/
├── backend/
│   ├── src/
│   │   ├── auth/       # Autenticación OAuth + JWT
│   │   ├── tasks/      # CRUD de tareas
│   │   ├── users/      # Gestión de usuarios
│   │   └── json-db/    # Persistencia en JSON
│   ├── data/           # Archivos JSON
│   └── .env            # Variables de entorno
├── frontend/
│   ├── src/
│   │   └── app/
│   │       ├── components/  # login, task-list, task-form, task-card
│   │       ├── services/    # auth, task
│   │       ├── guards/      # auth.guard
│   │       ├── interceptors/ # jwt.interceptor
│   │       └── models/      # task, user
│   └── ...
├── LOG_INTERACCIONES.md
├── PRODUCT.md
└── README.md
```
