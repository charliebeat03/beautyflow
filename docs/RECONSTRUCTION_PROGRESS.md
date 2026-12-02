# BeautyFlow · Informe de avance de reconstrucción

Fecha: 2 de diciembre de 2026  
Rama: `redesign/ui-reconstruction`  
PR borrador: https://github.com/charliebeat03/beautyflow/pull/1

## Trabajo realizado

### Diagnóstico y arquitectura
- Causa de la pantalla negra móvil documentada: `.desktop-layout` contenía la página completa y se ocultaba por CSS en viewports <=760 px.
- AppShell reconstruido para mantener el contenido visible en móvil y escritorio.
- Navegación de escritorio por rol y navegación inferior móvil para cliente, profesional y superadmin.
- Separación de rutas de gestión de servicios y detalle de servicio.
- Nuevas rutas de catálogo y operaciones administrativas.

### Identidad y diseño
- Nuevo símbolo vectorial BeautyFlow.
- Nuevo wordmark vectorial.
- Favicon actualizado.
- Manifest PWA alineado con la nueva marca.
- Tokens Light/Dark actualizados.
- Sistema visual responsive con tipografía Inter, superficies cálidas, rosa/plum y componentes reutilizables.
- Hero editorial mejorado en escritorio y móvil, usando por ahora el recurso de Hero que ya existe en el repositorio.
- Se generó una propuesta fotográfica editorial nueva, pero no se ha integrado al repo porque el conector GitHub disponible no permite subir el binario desde este flujo.

### Pantallas y módulos implementados/reconstruidos
- Inicio público móvil con Hero, categorías y estados honestos sin datos ficticios.
- Landing pública desktop.
- Directorio responsive con filtros de provincia, municipio y categoría, skeletons, errores, vacíos y favoritos.
- Perfil profesional público con tabs funcionales: servicios, trabajos, valoraciones e información.
- Reservas con tabs próximas, historial y canceladas; cancelación mediante API.
- Gestión de servicios profesional.
- Gestión de catálogo con publicación y subida de imagen mediante API.
- Listas superadmin para usuarios, profesionales, suscripciones y pagos.
- Login y registro con presentación responsive actualizada.
- Componentes comunes PageHeader, StatePanel y Surface.

### Corrección estructural adicional (2 de diciembre)
- La inspección directa de App.tsx y styles.css detectó que la corrección móvil anterior estaba incompleta: aunque existían pantallas móviles específicas, el contenedor padre `.desktop-layout` seguía ocultándose bajo 760 px. Por tanto, las rutas internas continuaban desapareciendo en móvil.
- Corregido el shell móvil para mantener visible el contenido de todas las rutas, ocultar únicamente la barra lateral de escritorio y mostrar navegación inferior en rutas internas.
- Eliminado el encabezado móvil duplicado en Inicio, que ya cuenta con cabecera propia.
- Pendiente: validar esta corrección en ejecución real y en CI; no se considera certificada solo por el cambio de CSS.

### Calidad
- Workflow GitHub Actions añadido para `npm install`, `npm run typecheck` y `npm run build`.
- Corregida la discrepancia de pnpm en el workflow general: ahora toma la versión declarada por `packageManager` en el `package.json` raíz (10.15.1), evitando el conflicto anterior con 10.34.1.
- La llamada de estado de commit no devuelve checks todavía.
- No fue posible clonar el repo en el entorno local porque el contenedor no puede resolver GitHub; por tanto, no se declara build/typecheck aprobados.
- PR #1 está en borrador y no se ha integrado.

## Pendiente

1. Verificar el CI de la PR y corregir cualquier error TypeScript/build.
2. Ampliar disponibilidad semanal y bloqueos cuando se verifique el soporte real de los endpoints correspondientes.
3. Revisar y rediseñar suscripciones y pagos de profesional.
4. Completar notificaciones, favoritos y ajustes.
5. Completar perfil profesional editable.
6. Ampliar administración: beneficios especiales, feature flags y feedback tester, usando solo endpoints existentes o documentando endpoints faltantes.
7. Revisar dashboard superadmin, pagos y auditoría.
8. Revisión de accesibilidad WCAG AA, contraste, foco, teclado, reduced motion y targets táctiles.
9. QA visual real en 360, 390, 430, 768, 1024, 1280 y 1440 px.
10. Integrar el Hero fotográfico nuevo y exportaciones PNG/PWA si se dispone de una vía segura para subir binarios.
11. Verificar todos los flujos con API real y no con datos demo.
12. Solo después de la aceptación, integrar a main y preparar producción.

## Restricciones respetadas

- No se modificó backend, PostgreSQL, migraciones ni Supabase.
- No se desplegó producción ni se tocó main.
- Los cambios se mantienen en una rama y PR draft separados.
- Los datos demo no se añadieron a la landing pública.
