# Guía de Testing para Testers - BeautyFlow

Esta guía está diseñada para **testers** que evalúan la plataforma. Incluye aspectos visuales, funcionales y de experiencia del usuario.

---

## 📋 Checklist de Testing Visual

### 1. Temas (Light / Dark Mode)

#### Modo Claro (Light Theme)
- [ ] Fondo: `#FFF8FC` (Rosa muy claro)
- [ ] Cards: `#FFFFFF` (Blanco puro)
- [ ] Texto principal: `#2D2D2D` (Gris oscuro)
- [ ] Texto secundario: `#6B7280` (Gris medio)
- [ ] Bordes: `#E5E7EB` (Gris claro)
- [ ] Color primario: `#F06292` (Rosa)
- [ ] Botones visibles y legibles
- [ ] Suficiente contraste en texto

#### Modo Oscuro (Dark Theme)
- [ ] Fondo: `#0F172A` (Azul noche muy oscuro)
- [ ] Cards: `#1E293B` (Azul noche gris)
- [ ] Texto principal: `#F8FAFC` (Blanco casi puro)
- [ ] Texto secundario: `#94A3B8` (Gris claro)
- [ ] Bordes: `#334155` (Gris azulado)
- [ ] Color primario: `#EC4899` (Rosa magenta)
- [ ] Botones visibles y contrastantes
- [ ] No hay reflejos excesivos

#### Transiciones de Tema
- [ ] Al cambiar de tema, todas las páginas se actualizan
- [ ] Transición suave (200ms)
- [ ] Sin parpadeos
- [ ] Tema persiste en recarga de página

### 2. Componentes Principales

#### Header
- [ ] Título visible y legible
- [ ] Subtítulo (si aplica) en color secundario
- [ ] Botón atrás funcional
- [ ] Avatar del usuario visible (si está logueado)
- [ ] Espaciado uniforme
- [ ] Bordes inferiores visible

#### Navigation (Nav)
- [ ] Todos los enlaces son clickeables
- [ ] Colores contrastan con fondo
- [ ] Hover effects visibles
- [ ] Active state claro (página actual resaltada)

#### Cards
- [ ] Bordes redondeados (12px)
- [ ] Sombras suaves visibles
- [ ] Espaciado interno consistente (16px)
- [ ] Cursor cambia al pasar mouse
- [ ] Variantes (elevated, outlined, filled) distinguibles

#### Formularios
- [ ] Inputs con borde visible
- [ ] Texto legible (contraste suficiente)
- [ ] Labels claros
- [ ] Placeholder text visible pero distinguible
- [ ] Botones submitvisibles y clickeables
- [ ] Estados (focus, disabled) claros

#### Avatar
- [ ] Imagen se carga correctamente
- [ ] Iniciales se muestran si no hay imagen
- [ ] Tamaños correctos (xs, sm, md, lg)
- [ ] Bordes redondeados

### 3. Responsive Design (Mobile First)

#### Resolución 360px (Móvil mínimo)
- [ ] Todos los elementos caben sin scrolling horizontal
- [ ] Texto legible (mínimo 14px)
- [ ] Botones tocables (mínimo 44x44px)
- [ ] Espaciado apropiado
- [ ] Imágenes escalan correctamente

#### Tablet (768px)
- [ ] Layout apropia para ancho
- [ ] Grillas se ven balanceadas
- [ ] Navegación sigue siendo accesible

#### Desktop (1024px+)
- [ ] Diseño completo visible
- [ ] Grillas de 2-3 columnas
- [ ] Espaciado generoso

---

## 🎯 Testing Funcional

### Autenticación
- [ ] Registro funciona correctamente
- [ ] Login funciona correctamente
- [ ] Logout limpia sesión
- [ ] Token refrescado automáticamente
- [ ] Protección de rutas (no puedo acceder a /profile sin login)

### Favoritos
- [ ] Puedo agregar a favoritos
- [ ] Se muestra estrella/corazón cuando es favorito
- [ ] Puedo remover de favoritos
- [ ] Lista de favoritos se actualiza en tiempo real

### Valoraciones
- [ ] Puedo crear una valoración (1-5 estrellas)
- [ ] Comentarios son opcionales
- [ ] Validación de campos
- [ ] Éxito/error messages claros

### Notificaciones
- [ ] Recibo notificaciones push
- [ ] Centro de notificaciones muestra historial
- [ ] Puedo marcar como leída
- [ ] Puedo eliminar notificaciones

### Reservas
- [ ] Puedo crear una reserva
- [ ] No puedo crear reservas duplicadas
- [ ] Calendario muestra disponibilidad correcta
- [ ] Puedo cancelar reservas

### Perfil
- [ ] Datos del perfil cargan correctamente
- [ ] Puedo editar información
- [ ] Avatar se carga/actualiza
- [ ] Datos persisten después de recarga

---

## 🎨 Testing de Diseño

### Soft UI + Minimalismo Moderno
- [ ] Bordes redondeados en todos lados (12px mínimo)
- [ ] Sombras suaves (no sombras duras)
- [ ] Mucho espacio visual (padding/margin generoso)
- [ ] Animaciones sutiles (200ms transiciones)
- [ ] Consistencia visual en toda la app

### Inspiración (Airbnb, Booking, Instagram, Notion)
- [ ] Diseño limpio y profesional
- [ ] Jerarquía visual clara
- [ ] Espacios en blanco generosos
- [ ] Tipografía clara y legible

---

## 🔍 Testing de Accesibilidad

- [ ] Contraste suficiente en Light mode (WCAG AA)
- [ ] Contraste suficiente en Dark mode (WCAG AA)
- [ ] Elementos interactivos tienen tamaño mínimo (44x44px)
- [ ] Focus visible en navegación por teclado
- [ ] Labels asociados a inputs
- [ ] Imágenes tienen alt text

---

## 🌐 Testing Cross-Browser

**Navegadores a probar:**
- [ ] Chrome/Chromium
- [ ] Firefox
- [ ] Safari
- [ ] Edge

**Dispositivos a probar:**
- [ ] iPhone SE (360px)
- [ ] iPhone Pro (390px)
- [ ] Android (360-480px)
- [ ] iPad (768px)
- [ ] Desktop (1920x1080px)

---

## 📱 Testing de Performance

- [ ] Página home carga en < 2s
- [ ] Cambios de página son fluidos
- [ ] Sin lag al cambiar de tema
- [ ] Imágenes se cargan rápido
- [ ] Notificaciones push sin delay

---

## 🐛 Reporte de Bugs

Cuando encuentres un problema, documenta:

1. **Descripción**: Qué sucedió
2. **Pasos para reproducir**: Cómo hacerlo de nuevo
3. **Resultado esperado**: Qué debería pasar
4. **Resultado actual**: Qué pasó realmente
5. **Capturas/Video**: Evidencia visual
6. **Dispositivo/Browser**: Dónde ocurrió
7. **Tema**: Light, Dark o ambos

### Ejemplo:
```
Título: Avatar no muestra iniciales en dark mode
Pasos: 1. Cambiar a dark mode 2. Ir a perfil
Esperado: Iniciales visibles
Actual: Iniciales no se ven (negro sobre fondo oscuro)
Dispositivo: iPhone 12, Safari
```

---

## ✅ Casos de Éxito

- ✅ Puedo cambiar entre light y dark mode sin problemas
- ✅ Todos los botones responden inmediatamente
- ✅ El diseño es consistente en todas las páginas
- ✅ Textos son legibles en ambos temas
- ✅ Transiciones son suaves
- ✅ Mobile funciona en 360px sin escroller horizontal
- ✅ No hay errores en consola

---

## 📞 Contacto

Si encuentras bugs, reporta a través de:
- Issues en GitHub
- Email al equipo
- Slack #testing-channel

¡Gracias por ayudar a mejorar BeautyFlow! 🚀
