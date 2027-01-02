# BeautyFlow: configuración de la etapa final

## Superadmin inicial

En el servicio de backend de Render, añade estas variables (Environment):

- `SUPERADMIN_EMAIL`: correo que utilizará el propietario.
- `SUPERADMIN_PASSWORD`: contraseña aleatoria de al menos 12 caracteres.

El backend las consume después de ejecutar las migraciones. Solo crea la cuenta si no existe ningún Superadmin activo. No cambia ni restablece cuentas administrativas existentes. Si ya existe uno, el bootstrap no hace nada.

Alternativa desde un entorno de confianza con acceso a `DATABASE_URL`:

```bash
pnpm run create-superadmin
```

El script pregunta el correo y la contraseña si no están definidas en el entorno. No existe endpoint público para crear administradores.

## Recuperación de contraseña

Configura en el backend de Render:

- `RESEND_API_KEY`: clave privada de Resend.
- `RESEND_FROM_EMAIL`: remitente verificado en Resend, por ejemplo `BeautyFlow <cuentas@tu-dominio-verificado>`.

Los tokens duran 30 minutos, se almacenan como hash y solo pueden utilizarse una vez. En desarrollo, si no hay proveedor configurado, el enlace se imprime en los logs del backend. En producción no se registra el token: se devuelve un error de configuración.

El proveedor necesita un dominio/remitente verificado. No se debe inventar un remitente con `onrender.com`.

## Datos demo reversibles

Configura antes de ejecutar el seed:

- `SEED_DEMO=true` solo si el backend está en producción. En desarrollo puede omitirse.
- `DEMO_SUPERADMIN_EMAIL`, `DEMO_SUPERADMIN_PASSWORD`
- `DEMO_CLIENT_EMAIL`, `DEMO_CLIENT_PASSWORD`
- `DEMO_PROFESSIONAL_1_EMAIL`, `DEMO_PROFESSIONAL_1_PASSWORD`
- `DEMO_PROFESSIONAL_2_EMAIL`, `DEMO_PROFESSIONAL_2_PASSWORD`
- `DEMO_PROFESSIONAL_3_EMAIL`, `DEMO_PROFESSIONAL_3_PASSWORD`

Ejecutar:

```bash
pnpm run seed:demo
```

Eliminar exclusivamente las cuentas registradas por ese seed:

```bash
pnpm run seed:demo:clear
```

El seed no borra cuentas ajenas. Las imágenes del portafolio demo son ilustrativas y usan URLs públicas externas. No se crean pagos reales.

## Sesión, cookies y proxy de mismo origen

El Blueprint de Render ahora define una regla de rewrite en el Static Site:

- `/api/*` → `https://beautyflow-api.onrender.com/api/*`
- `/*` → `/index.html` (fallback SPA)

La primera regla debe permanecer antes del fallback. Render documenta rewrites a destinos URL públicos completos y los sirve bajo la URL original del sitio, sin redirigir al navegador. El frontend compila con `VITE_API_BASE=""`, por lo que las llamadas API usan rutas relativas `/api/...` del propio origen.

Para el canal realtime, `VITE_SOCKET_URL` conserva el URL externo del backend. El cliente solicita `/api/v1/auth/socket-token` a través del mismo origen y entrega ese token de corta duración en el handshake de Socket.IO. Así el socket no necesita depender de una cookie de terceros.

En el backend, `AUTH_COOKIE_SAMESITE=lax` está configurado para las llamadas API same-origin. Si se retira el rewrite o se vuelve al frontend/API cross-site, cambia esa variable a `none` para conservar la compatibilidad anterior. La cookie continúa siendo `Secure` en producción y siempre `HttpOnly`.

El backend mantiene CORS con el origen exacto de `CLIENT_ORIGIN` y `credentials: true`. No uses comodines. La URL destino del rewrite debe coincidir con el URL público real del servicio `beautyflow-api` de Render; si el nombre de servicio o dominio cambia, actualiza ese destino en `render.yaml` y vuelve a desplegar el frontend.

## Push

Las notificaciones solicitan `silent:false`, vibración y prioridad alta. El sonido final lo decide Android/iOS y el canal de notificaciones del navegador. La web no puede imponer un tono personalizado ni garantizar vibración si el usuario o el sistema la desactivan.
