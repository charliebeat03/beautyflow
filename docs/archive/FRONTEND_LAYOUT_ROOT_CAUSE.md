# BeautyFlow · Hallazgo crítico del layout responsive

Fecha: 2026-12-02  
Rama: `redesign/ui-reconstruction`

## Causa confirmada de la pantalla negra en móvil

En `frontend/src/App.tsx`, `AppContent` coloca todas las páginas no simples dentro de:

```tsx
<div className="desktop-layout">
  <aside className="sidebar"><Nav desktop /></aside>
  <main className="main-panel">{page}</main>
  <aside className="right-panel"><Home profileOnly /></aside>
</div>
```

En `frontend/src/styles.css`, el breakpoint móvil aplica:

```css
@media(max-width:760px) {
  .desktop-layout { display:none }
}
```

Por tanto, se oculta el contenedor que contiene la página completa. Aunque Home renderice internamente `.mobile-public` o `.mobile-pro-dashboard`, esas vistas siguen descendiendo del elemento oculto y no pueden aparecer. El modo escritorio hace que el viewport deje de cumplir ese breakpoint, por lo que la aplicación vuelve a mostrarse.

## Por qué no se debe corregir con un parche

El contenedor no solo oculta la navegación de escritorio: también oculta el contenido de todas las rutas que AppContent inserta en `.main-panel`. La nueva arquitectura debe elegir un layout completo por contexto y rol:

- `PublicLayout`: navegación pública y contenido público, con variantes móvil/escritorio.
- `ClientLayout`: navegación de cliente adaptada al dispositivo.
- `ProfessionalLayout`: sidebar/topbar en escritorio y navegación móvil propia.
- `AdminLayout`: navegación administrativa diferenciada y responsive.
- `AuthLayout`: acceso y registro.

La página se renderiza dentro de un layout activo, nunca dentro de un wrapper que se apaga por breakpoint sin alternativa exterior.

## Pruebas de regresión obligatorias

Probar cada ruta crítica con viewport real, sin emulación de modo escritorio:
- 360 × 800
- 390 × 844
- 430 × 932
- 768 × 1024
- 1024 × 768
- 1280 × 800
- 1440 × 900

Comprobar que `#root` y el layout activo tienen dimensiones visibles, que el contenido no desaparece, que no existe scroll horizontal involuntario y que navegación y controles siguen accesibles.

## Restricción

Este hallazgo no requiere cambios de backend, base de datos, migraciones ni configuración de Supabase. Se resuelve en la arquitectura del frontend y en su CSS responsive.


## Estado de la corrección (2 de diciembre de 2026)

Se confirmó que el CSS previo seguía aplicando .desktop-layout { display:none } bajo 760 px. Se corrigió el shell responsive en frontend/src/styles.css para:

- Mantener .desktop-layout y .main-panel visibles en móvil.
- Ocultar únicamente la sidebar de escritorio.
- Mostrar .route-bottom-nav en rutas internas.
- Mantener las vistas móviles propias de Inicio (pública y profesional).
- Evitar una segunda cabecera móvil en Inicio.

También se ajustó App.tsx para que las rutas internas tengan cabecera móvil, mientras Inicio conserva su cabecera específica.

**Límite actual:** se mantiene un AppShell compartido con variantes CSS responsive. No se ha separado todavía el árbol en componentes independientes PublicLayout, ClientLayout, ProfessionalLayout y AdminLayout. La pantalla ya no depende de un wrapper oculto en móvil, pero la validación E2E visual en dispositivos reales/emulados sigue pendiente.

## Estado de verificación

- El frontend CI pasó typecheck y build en el commit 58667b8.
- La comprobación integral de backend, tests, build y migraciones también pasó en un commit anterior.
- Los últimos cambios posteriores al commit 58667b8 deben volver a pasar por CI.
- No se declara certificación visual final hasta completar QA en los tamaños indicados.
