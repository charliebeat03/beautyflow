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

## Sesión y cookies

Variable de compatibilidad del backend: `AUTH_COOKIE_SAMESITE=none` (valor seguro por defecto para la topología actual). Solo después de implantar y comprobar un reverse proxy de mismo origen se podrá cambiar a `AUTH_COOKIE_SAMESITE=lax`.

El despliegue actual utiliza dos servicios de Render en dominios `onrender.com` distintos. El navegador los trata como cross-site. Mientras se mantenga esa topología, la cookie debe seguir siendo `SameSite=None; Secure; HttpOnly` en producción y las llamadas deben utilizar `credentials: 'include'`.

Cambiar a `SameSite=Lax` sin colocar API y frontend bajo el mismo origen rompería el login en navegadores que bloqueen cookies de terceros. La regla rewrite del Static Site de Render solo sirve para SPA y no es un reverse proxy hacia el servicio API. La migración a un gateway web de mismo origen requiere cambiar el tipo de servicio frontend y revisar el proxy de Socket.IO; no se debe aplicar una regla rewrite que simplemente apunte a `/api` dentro del Static Site.

## Push

Las notificaciones solicitan `silent:false`, vibración y prioridad alta. El sonido final lo decide Android/iOS y el canal de notificaciones del navegador. La web no puede imponer un tono personalizado ni garantizar vibración si el usuario o el sistema la desactivan.
