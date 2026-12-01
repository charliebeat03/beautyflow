# XP_BACKLOG.md

# BeautyFlow - XP Backlog

Versión: 1.0

Metodología:

Extreme Programming (XP)

Principio:

Cada iteración debe producir software funcional.

No se trabaja por capas completas.

Se trabaja por funcionalidades completas de principio a fin.

---

# PRIORIDADES

P0 = Crítica

P1 = Alta

P2 = Media

P3 = Baja

---

# ITERACIÓN 1

## Autenticación Base

Prioridad:

P0

Historia 1

Como visitante

Quiero registrarme

Para poder usar la plataforma.

Criterios:

* Registro exitoso.
* Contraseña cifrada.
* Email único.

---

Historia 2

Como usuario

Quiero iniciar sesión

Para acceder a mi cuenta.

Criterios:

* JWT funcional.
* Refresh Token.
* Logout.

---

Historia 3

Como usuario

Quiero recuperar acceso a mi cuenta

Para no perder mi información.

Estado:

Post MVP.

---

# ITERACIÓN 2

## Perfil Profesional

Prioridad:

P0

Historia 4

Como profesional

Quiero crear mi perfil profesional

Para mostrar mi negocio.

Criterios:

* Nombre negocio.
* Descripción.
* WhatsApp.
* Ubicación.
* Foto portada.

---

Historia 5

Como profesional

Quiero editar mi perfil

Para mantenerlo actualizado.

---

Historia 6

Como visitante

Quiero ver un perfil profesional

Para conocer sus servicios.

---

# ITERACIÓN 3

## Servicios

Prioridad:

P0

Historia 7

Como profesional

Quiero crear servicios

Para mostrar lo que ofrezco.

---

Historia 8

Como profesional

Quiero editar servicios

Para actualizar precios.

---

Historia 9

Como profesional

Quiero desactivar servicios

Para ocultarlos temporalmente.

---

# ITERACIÓN 4

## Calendario Profesional

Prioridad:

P0

Historia 10A

Como profesional

Quiero definir mis horarios laborales

Para controlar mi disponibilidad.

---

Historia 10B

Como profesional

Quiero bloquear días completos

Para indicar que no trabajaré.

---

Historia 10C

Como profesional

Quiero bloquear horas específicas

Para gestionar asuntos personales.

---

Historia 10D

Como profesional

Quiero visualizar mi agenda diaria

Para organizar mi trabajo.

---

Historia 10E

Como profesional

Quiero visualizar mi agenda mensual

Para planificar mis reservas.

---

# ITERACIÓN 5

## Catálogo

Prioridad:

P0

Historia 11

Como profesional

Quiero publicar trabajos

Para promocionar mis diseños.

---

Historia 12

Como profesional

Quiero subir varias imágenes

Para mostrar mejor mi trabajo.

---

Historia 13

Como visitante

Quiero ver el catálogo

Para decidir si reservar.

---

# ITERACIÓN 6

## Reservas

Prioridad:

P0

Historia 14

Como cliente

Quiero reservar una cita

Para recibir un servicio.

---

Historia 15

Como profesional

Quiero recibir nuevas reservas

Para gestionar mi agenda.

---

Historia 16

Como cliente

Quiero ver mis reservas

Para conocer mis citas futuras.

---

Historia 17

Como profesional

Quiero ver mis reservas

Para organizar mi día.

---

# ITERACIÓN 7

## Cancelaciones

Prioridad:

P0

Historia 18

Como cliente

Quiero cancelar una cita

Para liberar mi horario.

---

Historia 19

Como profesional

Quiero cancelar una cita

Para liberar el turno.

---

Historia 20

Como sistema

Debo liberar automáticamente el horario

Cuando una reserva sea cancelada.

---

Historia 21

Como sistema

No debo mover automáticamente otras reservas

Para respetar los horarios existentes.

---

# ITERACIÓN 8

## Disponibilidad Dinámica

Prioridad:

P1

Historia 22

Como cliente

Quiero ver horarios actualizados

Para evitar seleccionar turnos ocupados.

---

Historia 23

Como sistema

Debo refrescar disponibilidad automáticamente

Cada 10-15 segundos.

---

Historia 24

Como sistema

Debo impedir reservas duplicadas

Para garantizar integridad.

---

Historia 25

Como cliente

Quiero recibir un mensaje claro

Cuando un horario ya fue reservado.

---

# ITERACIÓN 9

## Favoritos

Prioridad:

P1

Historia 26

Como cliente

Quiero guardar profesionales favoritos

Para encontrarlos rápidamente.

---

Historia 27

Como cliente

Quiero ver mis favoritos

Para acceder fácilmente.

---

# ITERACIÓN 10

## Valoraciones

Prioridad:

P1

Historia 28

Como cliente

Quiero valorar un servicio realizado

Para compartir mi experiencia.

---

Historia 29

Como visitante

Quiero ver valoraciones

Para elegir una profesional.

---

Historia 30

Como sistema

Solo debo permitir valorar reservas completadas.

---

# ITERACIÓN 11

## Notificaciones

Prioridad:

P1

Historia 31

Como usuario

Quiero recibir notificaciones temporales

Para conocer resultados inmediatos.

---

Historia 32

Como usuario

Quiero consultar mi centro de notificaciones

Para revisar eventos importantes.

---

Historia 33

Como profesional

Quiero saber cuando recibo una reserva.

---

Historia 34

Como profesional

Quiero saber cuando una reserva es cancelada.

---

# ITERACIÓN 12

## Directorio

Prioridad:

P1

Historia 35

Como visitante

Quiero buscar profesionales por provincia.

---

Historia 36

Como visitante

Quiero buscar profesionales por municipio.

---

Historia 37

Como visitante

Quiero filtrar profesionales por categoría.

---

# ITERACIÓN 13

## Suscripciones

Prioridad:

P1

Historia 38

Como profesional

Quiero adquirir un plan

Para utilizar la plataforma.

---

Historia 39

Como profesional

Quiero consultar mi suscripción.

---

Historia 40

Como profesional

Quiero conocer cuándo vence mi plan.

---

# ITERACIÓN 14

## Pagos

Prioridad:

P1

Historia 41

Como profesional

Quiero registrar un pago.

---

Historia 42

Como administrador

Quiero aprobar pagos.

---

Historia 43

Como administrador

Quiero rechazar pagos.

---

# ITERACIÓN 15

## Panel Administrativo

Prioridad:

P0

Historia 44

Como superadmin

Quiero ver estadísticas generales.

---

Historia 45

Como superadmin

Quiero administrar usuarios.

---

Historia 46

Como superadmin

Quiero suspender cuentas.

---

Historia 47

Como superadmin

Quiero reactivar cuentas.

---

Historia 48

Como superadmin

Quiero gestionar planes.

---

Historia 49

Como superadmin

Quiero gestionar beneficios especiales.

---

# ITERACIÓN 16

## Testers

Prioridad:

P1

Historia 50

Como tester

Quiero acceder a funciones beta.

---

Historia 51

Como administrador

Quiero habilitar funciones beta.

---

Historia 52

Como administrador

Quiero desactivar funciones beta.


Estado: SCOPED - Backend API (`/api/v1/testers`) y UI (`/pages/Testers/BetaFeatures.tsx`) implementados como scaffolding.

---

# ITERACIÓN 17

## Auditoría

Prioridad:

P1

Historia 53

Como administrador

Quiero consultar eventos del sistema.

---

Historia 54

Como sistema

Debo registrar acciones importantes.


Estado: IMPLEMENTADO - Backend audit service/controllers/routes present; frontend `Admin/AuditLogs.tsx` connected to API (reads `/api/v1/audit`).

---

# ITERACIÓN 18

## Socket.io Real-time

Prioridad:

P2

Historia 55

Como cliente

Quiero ver cambios en tiempo real.

---

Historia 56

Como profesional

Quiero recibir reservas instantáneamente.

---

Estado: IMPLEMENTADO - Backend Socket.io server in `index.ts`; emit `reservation_created`/`reservation_cancelled` from reservationService; frontend socket client in `lib/socket.ts`; App component joins professional room; desktop notifications for events.

---

# ITERACIÓN 19

## PWA & Push Notifications

Prioridad:

P2

Historia 57

Como usuario

Quiero instalar BeautyFlow en mi teléfono.

---

Historia 58

Como usuario

Quiero recibir notificaciones push.

---

Estado: IMPLEMENTADO - Service worker handles caching and push events; backend `/api/v1/push` routes (subscribe/unsubscribe); frontend PushNotificationManager component; migration `008-push-subscriptions.sql` for DB; VAPID key config needed in .env (VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT).

---

# ITERACIÓN FUTURA

## Expansión de Categorías

Prioridad:

P2

Historia 59

Como administrador

Quiero habilitar nuevas categorías profesionales.

---

Historia 60

Como profesional

Quiero registrarme como lashista.

---

Historia 61

Como profesional

Quiero registrarme como especialista en cejas.

---

# ITERACIÓN FUTURA

## Inteligencia Artificial

Prioridad:

P3

Historia 62

Como cliente

Quiero recibir sugerencias de diseños.

---

Historia 63

Como profesional

Quiero generar ideas de diseños mediante IA.

---

# DEUDA TÉCNICA CONTROLADA

* Optimización de consultas.
* Caché.
* Compresión de imágenes.
* Tiempo real.
* Métricas avanzadas.
* Analítica de negocio.

---

# DEFINICIÓN DE TERMINADO

Una historia se considera terminada cuando:

* Funciona correctamente.
* Tiene validaciones.
* Tiene manejo de errores.
* Tiene pruebas básicas.
* Está integrada con backend.
* Está integrada con frontend.
* Está documentada.
* Está desplegada en entorno de pruebas.
