# BeautyFlow - Verificación contra referencia visual

Fecha: 2026-09-11

La imagen de referencia recibida se trata como la especificación visual principal para la interfaz visible de BeautyFlow.

## Elementos implementados

### Vista móvil / cliente
- Logo BeautyFlow en cabecera.
- Campana de notificaciones.
- Buscador de profesionales.
- Bloque Categorías con cinco accesos visuales.
- Bloque "Profesionales cerca de ti" con tarjetas, portada, ubicación y valoración.
- Enlace "Ver todas".
- Bloque "Trabajos destacados" con miniaturas.
- Navegación inferior de cinco elementos: Inicio, Favoritos, Reservas, Mensajes y Perfil.

### Dashboard profesional / escritorio
- Sidebar vertical independiente.
- Logo BeautyFlow.
- Panel, Calendario, Reservas, Servicios, Clientes, Ingresos y Ajustes.
- Cierre de sesión al pie.
- Cabecera con saludo, campana, mensajes y mini perfil.
- Cuatro tarjetas de indicadores.
- Calendario principal con vista Día/Semana/Mes.
- Navegación de fecha.
- Horarios y reservas visuales.
- Mini calendario lateral.
- Lista de próximas reservas.

### Perfil lateral
- Imagen de portada.
- Avatar circular superpuesto.
- Nombre y verificación.
- Categoría y ubicación.
- Valoración.
- Botón Reservar.
- Botón WhatsApp.
- Pestañas Servicios, Trabajos, Valoraciones e Información.
- Lista de servicios con precio y duración.

### Tema
- Tema claro y oscuro.
- Variables visuales consistentes.
- Transiciones suaves.
- Preferencia del sistema.
- Selector manual.

## Regla de datos
La interfaz no debe inventar datos reales. Los datos de ejemplo solo se muestran cuando `VITE_DEMO_MODE=true`. En modo normal los indicadores, reservas, servicios y valoraciones provienen de la API.

## Limitación de esta auditoría
La imagen fue inspeccionada directamente y los elementos fueron contrastados contra el código. En este entorno no existe navegador automatizado ni instalación de dependencias/npm, por lo que la comparación pixel-perfect de un screenshot renderizado queda como prueba manual final en la máquina de desarrollo.
