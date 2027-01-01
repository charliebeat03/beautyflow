# Acceso por rol — BeautyFlow

Este documento describe el flujo actual del código. No uses las credenciales antiguas ni eleves roles manualmente en una base de datos de producción.

## Roles y acceso

### Visitante
- Inicio: `#/`
- Explorar: `#/directory`
- Entrar: `#/login`
- Crear cuenta: `#/register`

### Cliente
1. En Registro, elige **Quiero reservar**.
2. Crea tu cuenta con nombre, correo y contraseña.
3. Puedes explorar profesionales, guardar favoritos, reservar y consultar tus citas.
4. La cuenta incluye ajustes de apariencia y cierre de sesión.

### Solicitud de acceso profesional
1. En Registro, elige **Ofrezco servicios**.
2. Crea la cuenta. Por seguridad, se crea inicialmente como CLIENTE.
3. Completa el formulario de solicitud en `#/professional-request` con nombre del negocio, especialidad, ubicación, descripción y WhatsApp.
4. Un SUPERADMIN revisa y aprueba o rechaza la solicitud.
5. Al aprobarla, el backend asigna el rol PROFESIONAL, crea el perfil y activa el plan gratuito cuando existe.
6. Si una cuenta PROFESIONAL aprobada no tiene perfil asociado, al iniciar sesión se abre `#/onboarding`.

No se permite que el formulario público asigne directamente PROFESIONAL o SUPERADMIN.

### Profesional aprobado
- Panel: `#/`
- Agenda: `#/calendar`
- Servicios: `#/services`
- Portafolio: `#/catalog`
- Reservas: `#/reservations`
- Perfil: `#/profile`
- Editar perfil: `#/profile/edit`
- Notificaciones: `#/notifications`
- Suscripción: `#/subscription`

Las operaciones de servicios, agenda y catálogo se validan en backend por rol, suscripción/beneficio y ownership del perfil. Ocultar un enlace en frontend no concede ni sustituye permisos.

### Superadmin
- Panel: `#/admin/dashboard`
- Operaciones: `#/admin/users`, `#/admin/professionals`, `#/admin/subscriptions`, `#/admin/payments`, `#/admin/plans`, `#/admin/benefits`, `#/admin/features`
- Testers: `#/admin/testers`
- Auditoría: `#/audit`

El backend exige SUPERADMIN en los controladores administrativos. Los beneficios especiales admitidos son TESTER, PROMOCIONAL, INVITADO y EXENTO_PAGO.

### Tester
El acceso de tester es un beneficio adicional sobre la cuenta base, no un rol que conceda permisos de administración. Las funciones beta se habilitan según los flags y el acceso de tester activo.

## Sesión y cookies

- El frontend realiza llamadas con `credentials: 'include'`.
- El backend emite cookies HttpOnly.
- En producción cross-site de Render se requiere `SameSite=None; Secure`.
- No se debe configurar `Domain=.onrender.com`: Render usa subdominios aislados por el public suffix boundary.
- Para mayor compatibilidad con navegadores que bloquean cookies de terceros, la arquitectura final debe usar dominio propio compartido o proxy same-origin.
- El valor de `CLIENT_ORIGIN` debe coincidir exactamente con el origen público del frontend, sin slash final ni comodín.

## Pruebas manuales mínimas

1. Crear una cuenta cliente y entrar.
2. Crear otra cuenta seleccionando “Ofrezco servicios”.
3. Enviar solicitud profesional.
4. Aprobarla desde una sesión SUPERADMIN.
5. Iniciar sesión con la cuenta aprobada y verificar el panel profesional.
6. Recargar una ruta profesional y comprobar que la sesión persiste.
7. Abrir una ruta profesional como cliente y verificar la redirección.
8. Cerrar sesión y comprobar que las rutas protegidas requieren autenticación.

Las pruebas con cuentas reales deben ejecutarse en Chrome Android y Safari iOS; no se consideran verificadas por una compilación o un test estático.
