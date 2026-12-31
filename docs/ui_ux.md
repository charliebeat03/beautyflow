> **Aviso de vigencia (31-12-2026):** este documento se conserva como referencia histórica y puede contener decisiones o contratos desactualizados. Para el programa de transformación, consulta primero [MASTER_TRANSFORMATION_PLAN.md](./MASTER_TRANSFORMATION_PLAN.md), [AUDIT_BASELINE_2026-12-31.md](./AUDIT_BASELINE_2026-12-31.md), [TARGET_ARCHITECTURE.md](./TARGET_ARCHITECTURE.md), [DATA_API_SECURITY_AUDIT.md](./DATA_API_SECURITY_AUDIT.md) y [DESIGN_SYSTEM_DIRECTION.md](./DESIGN_SYSTEM_DIRECTION.md). No implementar cambios basándose únicamente en este documento sin reconciliarlo con el código y las migraciones actuales.

---

# UI_UX.md

# BeautyFlow UI/UX Specification

Versión: 2.0

Objetivo:

Diseñar una interfaz moderna, intuitiva y optimizada para móviles.

---

# Filosofía de Diseño

BeautyFlow debe transmitir:

* Profesionalismo
* Elegancia
* Simplicidad
* Confianza
* Modernidad

Inspiración:

* Airbnb
* Booking
* Instagram
* Notion

---

# Diseño General

Estilo:

```text
Soft UI + Minimalismo Moderno
```

Características:

* Bordes redondeados
* Sombras suaves
* Mucho espacio visual
* Animaciones sutiles

---

# Mobile First

La aplicación debe diseñarse primero para móviles.

Resolución mínima objetivo:

```text
360px
```

---

# Navegación Principal

Visitantes:

```text
Inicio
Buscar
Profesionales
Categorías
Perfil
```

Clientes:

```text
Inicio
Favoritos
Reservas
Notificaciones
Perfil
```

Profesionales:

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

Superadmin:

```text
Dashboard
Usuarios
Pagos
Planes
Auditoría
Feature Flags
Estadísticas
```

---

# Pantalla Inicio

Elementos:

* Banner principal
* Profesionales destacados
* Últimos trabajos
* Categorías
* Buscador

---

# Buscador Inteligente

Permite buscar por:

* Nombre
* Municipio
* Provincia
* Categoría

Filtros:

* Mejor valorados
* Más cercanos
* Nuevos

---

# Perfil Profesional

Debe mostrar:

* Foto
* Portada
* Nombre del negocio
* Descripción
* WhatsApp
* Servicios
* Catálogo
* Valoraciones
* Calendario
* Botón reservar

---

# Catálogo

Diseño:

Grid estilo Instagram.

Cada tarjeta:

* Imagen
* Precio referencia
* Descripción breve

Al pulsar:

Abrir modal detallado.

---

# Calendario Profesional

Vista:

* Día
* Semana
* Mes

Estados:

🟢 Disponible

🔴 Reservado

⚫ Bloqueado

---

# Reserva de Cita

Flujo:

1. Elegir servicio.
2. Elegir fecha.
3. Elegir horario.
4. Añadir nota opcional.
5. Subir foto opcional.
6. Confirmar reserva.

---

# Dashboard Profesional

Widgets:

* Reservas hoy
* Próximas reservas
* Ingresos
* Valoración promedio
* Estado de suscripción

---

# Dashboard Superadmin

Métricas:

* Usuarios totales
* Profesionales activos
* Reservas
* Ingresos
* Suscripciones activas

---

# Notificaciones

Tipos:

## Toast

Aparecen y desaparecen.

Ejemplos:

* Login correcto
* Reserva creada
* Error

---

## Centro de Notificaciones

Persistentes.

Icono:

🔔

---

# Modo Claro

Aspecto:

* Limpio
* Luminoso
* Profesional

Paleta principal:

Rosa suave + blanco.

---

# Modo Oscuro

Aspecto:

* Elegante
* Premium
* Descanso visual

Paleta:

Negro azulado + rosa neón suave.

---

# Transiciones

Duración:

```text
200ms - 300ms
```

Animar:

* Botones
* Tarjetas
* Cambio de tema
* Modales

---

# PWA

La aplicación debe ser instalable.

Mostrar botón:

```text
Instalar BeautyFlow
```

---

# Accesibilidad

Cumplir:

```text
WCAG AA
```

---

# Componentes Obligatorios

* Navbar
* Sidebar
* Bottom Navigation móvil
* Cards
* Modales
* Toasts
* Tablas
* Calendario
* Formularios
* Skeleton Loading
* Empty States
* Error States

---

# Librerías UI Recomendadas

Frontend:

```text
TailwindCSS
+
shadcn/ui
+
Lucide Icons
```

Objetivo:

Obtener apariencia SaaS premium desde el primer día.
