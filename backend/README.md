# BeautyFlow Backend

Express.js + PostgreSQL + TypeScript API para la plataforma BeautyFlow.

## Estructura de Carpetas

```
backend/src/
├── app.ts                 # Configuración Express
├── index.ts               # Punto de entrada
├── controllers/           # Lógica de endpoints
├── services/              # Lógica de negocio
├── schemas/               # Validaciones Zod
├── middleware/            # CORS, autenticación, rate limit
├── routes/                # Definición de rutas
├── db/                    # Conexión y migraciones
├── lib/                   # Utilidades (JWT, passwords, cookies, etc.)
├── types/                 # Tipos TypeScript
└── data/                  # Datos de configuración (feature flags)
```

## Funcionalidades

### Autenticación
- Registro y login con validación
- Tokens JWT en HttpOnly cookies
- Refresh token mechanism
- Logout y revocación de tokens

### Gestión de Perfiles
- Perfil de usuario
- Perfil de profesional (manicurista)
- Actualización de información

### Servicios y Catálogo
- Gestión de servicios profesionales
- Disponibilidad de horarios
- Catálogo de trabajos completados

### Reservas
- Sistema de reservas con validación
- Cancelación de reservas
- Gestión de estado

### Favoritos y Valoraciones
- Agregar/eliminar favoritos
- Sistema de puntuación (1-5 estrellas)
- Comentarios en valoraciones

### Notificaciones
- Notificaciones push (Web Push)
- Sistema de notificaciones internas
- Suscripciones a notificaciones

### Pagos y Suscripciones
- Integración con pasarela de pagos
- Planes de suscripción
- Facturas

### Directorio
- Búsqueda de profesionales
- Filtrado por provincia/ciudad y categoría
- Perfiles públicos

## Comandos

```bash
# Instalar dependencias
pnpm install

# Desarrollo
pnpm run dev           # ts-node-dev con hot reload

# Compilación
pnpm run build         # TypeScript → JavaScript

# Ejecución
pnpm run start             # Node sobre dist/

# Scripts útiles
pnpm run migrate       # Aplicar migraciones SQL
pnpm run cleanup       # Limpiar refresh tokens expirados

# Testing
pnpm test              # Vitest
```

## Variables de Entorno

```env
# Base
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/beautyflow

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES=7d
REFRESH_TOKEN_EXPIRES=30d

# CORS
CLIENT_ORIGIN=http://localhost:5173

# Web Push
WEBPUSH_VAPID_PUBLIC_KEY=...
WEBPUSH_VAPID_PRIVATE_KEY=...

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## Arquitectura

### Controllers
Manejan las solicitudes HTTP y devuelven respuestas. Validan entrada con Zod schemas.

### Services
Contienen la lógica de negocio y acceso a base de datos.

### Middleware
- `authMiddleware`: Verifica JWT en cookies
- `corsMiddleware`: Habilita CORS desde CLIENT_ORIGIN
- `rateLimitMiddleware`: Protege contra abuso
- `errorHandler`: Manejo centralizado de errores

### Database
PostgreSQL con migraciones SQL. El archivo `db/index.ts` maneja la conexión con el pool.

## Migraciones

Las migraciones se encuentran en `/migrations`. Para aplicarlas:

```bash
pnpm run migrate
```

Cada migración se ejecuta solo una vez. El orden es importante (001, 002, etc).

## Seguridad

- Contraseñas hasheadas con bcrypt
- JWT expiración y refresh token rotation
- CORS restringido a CLIENT_ORIGIN
- Rate limiting en endpoints públicos
- Validación estricta con Zod
- SQL Parameterization para prevenir inyecciones

## Testing

```bash
pnpm test                  # Ejecutar tests
ppnpm test -- --watch       # Watch mode
```

Los tests usan Vitest. Ver `/tests` para ejemplos.
