# Entorno de Pruebas — Gestor de Tareas

## Requisitos

- Node.js 22+
- npm 11+
- Navegador Chrome (para pruebas frontend)

## Estructura de Pruebas

```
task/
├── backend/
│   ├── src/
│   │   ├── **/*.spec.ts        ← 14 archivos, 91 tests unitarios
│   │   └── ...
│   ├── test/
│   │   ├── app.e2e-spec.ts     ← 36 tests de integración
│   │   ├── jest-e2e.json
│   │   └── __mocks__/uuid.ts   ← Mock para compatibilidad ESM
│   └── package.json            ← Jest config incluido
├── frontend/
│   ├── karma.conf.js           ← Configuración Karma
│   ├── src/app/
│   │   ├── services/*.spec.ts  ← 4 archivos (auth, task, project, dashboard)
│   │   ├── guards/*.spec.ts    ← 1 archivo (auth.guard)
│   │   ├── interceptors/*.spec.ts ← 1 archivo (jwt.interceptor)
│   │   └── components/**/*.spec.ts ← 1 archivo (login.component)
│   └── package.json
├── playwright/
│   ├── smoke-test.mjs          ← 7 tests smoke
│   └── package.json
└── docs/
    └── informe-pruebas.md      ← Informe completo
```

## Instalación

```bash
# Backend
cd backend
npm install

# Frontend
cd frontend
npm install

# Playwright (para pruebas de interfaz)
cd playwright
npm install
```

## Ejecución de Pruebas

### 1. Pruebas Unitarias Backend (Jest)

```bash
cd backend
npm test                  # 91 tests
npm run test:cov          # con cobertura
npm run test:watch        # modo watch
```

### 2. Pruebas de Integración Backend (Supertest)

```bash
cd backend
npm run test:e2e          # 36 tests
```

### 3. Pruebas Unitarias Frontend (Karma)

```bash
cd frontend
npm test                  # 30 tests
```

### 4. Pruebas de Interfaz (Playwright)

Requiere servidores backend y frontend activos:

```bash
# Terminal 1: Backend
cd backend && npm run start:dev

# Terminal 2: Frontend
cd frontend && npm start

# Terminal 3: Smoke tests
cd playwright && node smoke-test.mjs
```

O usando el script de inicio:

```powershell
.\start.ps1
# En otra terminal:
cd playwright && node smoke-test.mjs
```

## Resumen

| Nivel | Comando | Tests |
|---|---|---|
| Unitarias Backend | `cd backend && npm test` | 91 |
| Integración Backend | `cd backend && npm run test:e2e` | 36 |
| Unitarias Frontend | `cd frontend && npm test` | 30 |
| Interfaz (Playwright) | `cd playwright && node smoke-test.mjs` | 7 |
| **Total** | | **157** |
