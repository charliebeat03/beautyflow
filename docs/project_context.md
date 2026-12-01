# PROJECT_CONTEXT.md

# BeautyFlow

## Descripción General

BeautyFlow es una plataforma SaaS diseñada inicialmente para manicuristas independientes en Cuba.

El objetivo principal es ayudar a las profesionales a:

* Mostrar su trabajo.
* Organizar citas.
* Gestionar disponibilidad.
* Captar nuevas clientas.
* Centralizar información que actualmente se maneja por WhatsApp.

En futuras versiones la plataforma podrá ampliarse para incluir otros profesionales independientes del sector de belleza:

* Lashistas.
* Especialistas en cejas.
* Pedicuristas.
* Maquillistas.
* Otros servicios similares.

La arquitectura debe diseñarse desde el inicio para soportar esta expansión sin cambios estructurales importantes.

---

# Filosofía del Producto

La aplicación NO intenta reemplazar WhatsApp.

WhatsApp sigue siendo el principal canal de comunicación.

BeautyFlow debe complementar WhatsApp proporcionando:

* Organización.
* Visibilidad profesional.
* Reservas.
* Catálogo.
* Agenda.

---

# Tipos de Usuario

## Visitante

Puede:

* Buscar profesionales.
* Ver perfiles públicos.
* Ver catálogos.
* Ver valoraciones.
* Consultar precios.

No necesita registrarse.

---

## Cliente

Puede:

* Crear cuenta.
* Guardar profesionales favoritos.
* Reservar citas.
* Cancelar citas.
* Recibir notificaciones.
* Valorar servicios completados.

---

## Profesional

Puede:

* Gestionar perfil profesional.
* Gestionar catálogo.
* Gestionar servicios.
* Gestionar disponibilidad.
* Gestionar calendario.
* Confirmar citas.
* Cancelar citas.
* Ver valoraciones.
* Compartir enlace público.

---

## Tester

Tiene acceso a funcionalidades beta.

Puede probar nuevas características antes de su lanzamiento.

No necesariamente tiene acceso administrativo.

---

## Superadmin

Tiene control total del sistema.

Puede:

* Gestionar usuarios.
* Gestionar suscripciones.
* Aprobar pagos.
* Suspender cuentas.
* Activar funciones beta.
* Consultar estadísticas.
* Gestionar planes.

---

# Problema Principal que Resuelve

Actualmente muchas manicuristas trabajan utilizando:

* WhatsApp.
* Facebook.
* Instagram.
* Libretas físicas.

Esto genera problemas:

* Citas desorganizadas.
* Pérdida de información.
* Repetición constante de precios.
* Dificultad para mostrar trabajos.
* Escasa visibilidad.

BeautyFlow centraliza estos procesos.

---

# Perfil Público

Cada profesional tendrá una página propia.

Ejemplo:

```text
beautyflow.app/pro/yeli-nails
```

El enlace puede compartirse por:

* WhatsApp.
* Facebook.
* Instagram.
* Telegram.

---

# Catálogo

Cada profesional podrá publicar:

* Fotos.
* Diseños.
* Precios de referencia.
* Descripciones.

El catálogo debe ser visual y fácil de explorar.

---

# Servicios

Ejemplos:

* Acrílicas Cortas.
* Acrílicas Largas.
* Polygel.
* Gel.
* Relleno.

Cada servicio tendrá:

* Precio base.
* Descripción.
* Duración estimada.

---

# Calendario Profesional Inteligente

Es uno de los módulos más importantes del sistema.

Permite:

* Definir horarios de trabajo.
* Definir disponibilidad semanal.
* Bloquear días completos.
* Bloquear horarios específicos.
* Ver agenda diaria.
* Ver calendario mensual.
* Gestionar reservas.

---

# Cancelaciones

Las cancelaciones pueden ser realizadas por:

* Cliente.
* Profesional.

Cuando una cita se cancela:

* El horario vuelve a quedar disponible.
* No se modifican otras citas.
* No se reorganiza automáticamente la agenda.

---

# Disponibilidad Dinámica

La disponibilidad mostrada al cliente debe mantenerse actualizada.

MVP:

Actualización automática cada 10-15 segundos.

Versiones futuras:

Socket.io para tiempo real.

---

# Reservas Concurrentes

Dos clientes nunca deben poder reservar el mismo horario.

La validación principal ocurre en PostgreSQL.

Si un horario ya fue ocupado:

Mostrar:

"Este horario acaba de ser reservado por otra persona."

---

# Notificaciones

## Toast Notifications

Mensajes temporales:

* Inicio de sesión exitoso.
* Error de autenticación.
* Reserva creada.
* Reserva cancelada.
* Pago registrado.

Desaparecen automáticamente.

---

## Centro de Notificaciones

Icono de campana.

Ejemplos:

* Nueva reserva.
* Reserva cancelada.
* Nueva valoración.
* Suscripción próxima a vencer.

---

# Sistema de Suscripciones

Planes disponibles:

* Mensual.
* Trimestral.
* Semestral.
* Anual.

Cada plan puede tener descuentos progresivos.

---

# Beneficios Especiales

Existen usuarios con acceso gratuito.

Ejemplos:

* Testers.
* Promociones.
* Invitados.
* Primeros usuarios.

Esta información solo es visible para Superadmin.

Nunca debe mostrarse públicamente.

---

# Geolocalización

Los profesionales se muestran según:

* Provincia.
* Municipio.

Objetivo:

Evitar que una clienta de Santiago vea prioritariamente profesionales de Matanzas.

---

# Valoraciones

Solo clientes con reservas completadas pueden valorar.

Cada valoración incluye:

* Puntuación.
* Comentario.

---

# Objetivo Comercial

Crear una herramienta útil para profesionales independientes.

El valor principal debe ser:

* Organización.
* Visibilidad.
* Captación de clientes.

No competir con WhatsApp.

Complementarlo.

---

# Escalabilidad

El sistema debe permitir agregar nuevas categorías de profesionales sin rediseñar la base de datos ni la arquitectura.

La expansión futura es un requisito desde el inicio.
