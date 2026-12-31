> **Aviso de vigencia (31-12-2026):** este documento se conserva como referencia histórica y puede contener decisiones o contratos desactualizados. Para el programa de transformación, consulta primero [MASTER_TRANSFORMATION_PLAN.md](./MASTER_TRANSFORMATION_PLAN.md), [AUDIT_BASELINE_2026-12-31.md](./AUDIT_BASELINE_2026-12-31.md), [TARGET_ARCHITECTURE.md](./TARGET_ARCHITECTURE.md), [DATA_API_SECURITY_AUDIT.md](./DATA_API_SECURITY_AUDIT.md) y [DESIGN_SYSTEM_DIRECTION.md](./DESIGN_SYSTEM_DIRECTION.md). No implementar cambios basándose únicamente en este documento sin reconciliarlo con el código y las migraciones actuales.

---

# THEME_SYSTEM.md

# BeautyFlow Theme System

Versión: 1.0

Objetivo:

Implementar un sistema inteligente de temas (Light/Dark) que mejore la experiencia visual y reduzca la fatiga ocular.

---

# Temas Disponibles

La aplicación debe soportar dos temas oficiales:

* Light Theme
* Dark Theme

Ambos temas deben estar disponibles en toda la aplicación.

---

# Principios de Diseño

* Interfaz elegante y profesional.
* Estilo moderno inspirado en SaaS premium.
* Diseño mobile-first.
* Transiciones suaves entre temas.
* Consistencia visual en todos los módulos.

---

# Jerarquía de Selección de Tema

El tema activo se determina mediante la siguiente prioridad:

## Prioridad 1: Configuración Manual del Usuario

Si el usuario selecciona manualmente un tema:

```text
LIGHT
DARK
SYSTEM
```

Debe respetarse siempre.

Nunca cambiar automáticamente.

---

## Prioridad 2: Tema del Sistema Operativo

Si el usuario seleccionó:

```text
SYSTEM
```

La aplicación debe detectar:

```text
prefers-color-scheme
```

Ejemplos:

* Android modo oscuro
* iOS modo oscuro
* Windows modo oscuro

Si existe preferencia del sistema:

Usar esa preferencia.

---

## Prioridad 3: Hora Local del Dispositivo

Si no existe configuración manual:

Aplicar tema automático.

---

# Horario Automático

## Modo Claro

Activar entre:

```text
07:00 AM
hasta
08:59 PM
```

---

## Modo Oscuro

Activar entre:

```text
09:00 PM
hasta
06:59 AM
```

Motivo:

Reducir fatiga visual nocturna.

---

# Cambio Automático

Cada vez que el usuario:

* Abre la aplicación.
* Recarga la página.
* Reanuda la PWA.

El sistema debe recalcular el tema.

---

# Cambio en Tiempo Real

Opcional futuro:

Reevaluar cada:

```text
1 minuto
```

para cambiar automáticamente cuando llegue la hora nocturna.

---

# Configuración del Usuario

Agregar sección:

```text
Configuración → Apariencia
```

Opciones:

```text
☀ Claro
🌙 Oscuro
⚙ Sistema
```

Valor por defecto:

```text
SISTEMA
```

---

# Persistencia

Guardar preferencia en:

```text
Base de Datos
```

Campo sugerido:

```text
usuarios.tema_preferido
```

Valores:

```text
LIGHT
DARK
SYSTEM
```

---

# Aplicación Sin Login

Para visitantes no autenticados:

Guardar preferencia temporalmente en:

```text
localStorage
```

Al iniciar sesión:

Sincronizar con la base de datos.

---

# Paleta de Colores Oficial

## Light Theme

Fondo principal:

```text
#FFF8FC
```

Tarjetas:

```text
#FFFFFF
```

Color primario:

```text
#F06292
```

Color secundario:

```text
#FFB6C1
```

Texto principal:

```text
#2D2D2D
```

Texto secundario:

```text
#6B7280
```

Bordes:

```text
#E5E7EB
```

Éxito:

```text
#22C55E
```

Advertencia:

```text
#F59E0B
```

Error:

```text
#EF4444
```

---

## Dark Theme

Fondo principal:

```text
#0F172A
```

Tarjetas:

```text
#1E293B
```

Color primario:

```text
#EC4899
```

Color secundario:

```text
#BE185D
```

Texto principal:

```text
#F8FAFC
```

Texto secundario:

```text
#94A3B8
```

Bordes:

```text
#334155
```

Éxito:

```text
#22C55E
```

Advertencia:

```text
#F59E0B
```

Error:

```text
#EF4444
```

---

# Transiciones

El cambio entre temas debe ser suave.

Duración:

```text
200ms - 300ms
```

Animar:

* Fondo
* Texto
* Tarjetas
* Bordes
* Botones

---

# Componentes que Deben Soportar Temas

Todos los componentes deben ser compatibles:

* Navbar
* Sidebar
* Calendario
* Catálogo
* Perfil profesional
* Dashboard
* Tarjetas
* Formularios
* Toast notifications
* Centro de notificaciones
* Modales
* Tablas
* Botones

---

# Iconografía

Modo claro:

☀

Modo oscuro:

🌙

Sistema:

⚙

---

# Accesibilidad

Mantener contraste mínimo:

```text
WCAG AA
```

Garantizar legibilidad en ambos temas.

---

# Regla de Oro

La preferencia explícita del usuario siempre tiene prioridad sobre cualquier automatización.
