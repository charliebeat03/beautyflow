> **Aviso de vigencia (31-12-2026):** este documento se conserva como referencia histórica y puede contener decisiones o contratos desactualizados. Para el programa de transformación, consulta primero [MASTER_TRANSFORMATION_PLAN.md](./MASTER_TRANSFORMATION_PLAN.md), [AUDIT_BASELINE_2026-12-31.md](./AUDIT_BASELINE_2026-12-31.md), [TARGET_ARCHITECTURE.md](./TARGET_ARCHITECTURE.md), [DATA_API_SECURITY_AUDIT.md](./DATA_API_SECURITY_AUDIT.md) y [DESIGN_SYSTEM_DIRECTION.md](./DESIGN_SYSTEM_DIRECTION.md). No implementar cambios basándose únicamente en este documento sin reconciliarlo con el código y las migraciones actuales.

---

# UI_UX.md

# BeautyFlow UI/UX

## Filosofía

La aplicación debe ser:

* Muy simple
* Muy visual
* Fácil para personas no técnicas
* Optimizada para móviles

---

# Página Principal

Elementos:

* Logo
* Buscador
* Categorías
* Profesionales destacados
* Últimos trabajos publicados

---

# Navegación Visitante

```text
Inicio

Buscar Profesionales

Ver Catálogo

Perfil Profesional
```

Sin necesidad de registro.

---

# Navegación Cliente

```text
Inicio

Favoritos

Mis Reservas

Notificaciones

Perfil
```

---

# Navegación Profesional

```text
Dashboard

Calendario

Reservas

Servicios

Catálogo

Clientes

Suscripción

Perfil
```

---

# Dashboard Profesional

Indicadores:

* Reservas de hoy
* Próximas reservas
* Valoración promedio
* Estado de suscripción

---

# Calendario

Vista:

* Día
* Semana
* Mes

Colores:

Verde:

```text
Disponible
```

Rojo:

```text
Reservado
```

Gris:

```text
Bloqueado
```

---

# Catálogo

Formato:

Galería visual.

Cada publicación:

* Imagen
* Nombre
* Precio referencia
* Descripción

---

# Perfil Profesional

Información:

* Foto
* Portada
* Descripción
* Servicios
* Catálogo
* Valoraciones
* Botón WhatsApp
* Reservar cita

---

# Reserva de Cita

Proceso:

1. Elegir servicio.
2. Elegir fecha.
3. Elegir horario.
4. Añadir nota opcional.
5. Añadir foto opcional.
6. Confirmar.

---

# Notificaciones

Dos tipos:

## Toast

Mensajes temporales.

Ejemplos:

* Reserva creada.
* Login exitoso.
* Error.

---

## Centro de Notificaciones

Persistentes.

Ejemplos:

* Nueva reserva.
* Pago aprobado.
* Suscripción próxima a vencer.

---

# Dashboard Superadmin

Módulos:

* Usuarios
* Profesionales
* Pagos
* Suscripciones
* Estadísticas
* Auditoría
* Feature Flags

---

# Diseño Responsive

Obligatorio.

Prioridad:

```text
Mobile First
```

---

# PWA

Preparada para instalación.

Botón:

```text
Instalar BeautyFlow
```

Disponible en futuras fases.
