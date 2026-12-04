# BeautyFlow · Informe de avance de reconstrucción

Fecha: 2 de diciembre de 2026  
Rama: `redesign/ui-reconstruction`  
PR borrador: https://github.com/charliebeat03/beautyflow/pull/1

## Trabajo realizado

### Diagnóstico y arquitectura
- Causa de la pantalla negra móvil documentada: `.desktop-layout` contenía la página completa y se ocultaba por CSS en viewports <=760 px.
- AppShell reconstruido para mantener el contenido visible en móvil y escritorio.\n- Separados los contenedores de acceso, área pública, cliente, profesional y superadministración mediante layouts explícitos reutilizando la navegación común.
- Navegación de escritorio por rol y navegación inferior móvil para cliente, profesional, tester y superadmin.
- Separación de rutas de gestión de servicios y detalle de servicio.
- Nuevas rutas de catálogo y operaciones administrativas.

### Identidad y diseño
- Nuevo símbolo vectorial BeautyFlow.\n- Rediseño del icono de marca: perfil estilizado y pétalos fluidos, gradiente magenta/morado y contraste adaptado a tamaños pequeños.\n- Actualizados favicon SVG, símbolo SVG y wordmark SVG; el manifiesto mantiene PNG raster como compatibilidad y referencia el nuevo símbolo vectorial.\n- Se generó una propuesta visual de marca; la sustitución de los PNG binarios de Android/iOS queda pendiente de incorporarse mediante commit binario seguro.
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
- Editor de perfil profesional reconstruido con vista previa de portada/avatar, carga de imágenes validada (tipo y máximo 5 MB), datos de negocio, especialidad, provincia, municipio, WhatsApp y descripción.
- Reservas con tabs próximas, historial y canceladas; cancelación mediante API.
- Gestión de servicios profesional.
- Gestión de catálogo con publicación y subida de imagen mediante API.
- Centro de notificaciones reconstruido con filtros, marcado individual/masivo, eliminación, estados de carga/error y gestión de push.
- Suscripciones reconstruidas con planes, estado actual, historial y registro de pagos manuales en CUP con referencia y método; la activación queda condicionada a aprobación administrativa.
- Panel superadmin reconstruido con métricas reales, cola de aprobación/rechazo de pagos, accesos rápidos y actividad auditada.
- Administración ampliada con asignación de beneficios especiales y gestión de feature flags.
- Área tester ampliada con formulario de feedback (GENERAL, BUG, IDEA, UX).
- Listas superadmin para usuarios, profesionales, suscripciones y pagos.
- Login y registro con presentación responsive actualizada.
- Componentes comunes PageHeader, StatePanel y Surface.

### Corrección estructural adicional (2 de diciembre)
- La inspección directa de App.tsx y styles.css detectó que la corrección móvil anterior estaba incompleta: aunque existían pantallas móviles específicas, el contenedor padre `.desktop-layout` seguía ocultándose bajo 760 px. Por tanto, las rutas internas continuaban desapareciendo en móvil.
- Corregido el shell móvil para mantener visible el contenido de todas las rutas, ocultar únicamente la barra lateral de escritorio y mostrar navegación inferior en rutas internas.
- Eliminado el encabezado móvil duplicado en Inicio, que ya cuenta con cabecera propia.
- La estructura móvil ya mantiene visible el contenido de todas las rutas; la navegación inferior se muestra en rutas internas y se eliminó el header duplicado de Inicio. La validación visual real en dispositivos sigue pendiente.

### Calidad
- Workflow GitHub Actions añadido para `npm install`, `npm run typecheck` y `npm run build`.
- Corregida la discrepancia de pnpm en el workflow general: ahora toma la versión declarada por `packageManager` en el `package.json` raíz (10.15.1), evitando el conflicto anterior con 10.34.1.
- GitHub Actions aprobó typecheck y build del frontend en el commit `58667b8`.
- El workflow integral aprobó backend build/typecheck, pruebas unitarias/estáticas, build frontend y las 16 migraciones PostgreSQL (incluida idempotencia) en un commit anterior a los últimos cambios de UI.
- Los cambios posteriores en el área beta, editor de perfil y dashboard superadmin requieren una nueva ejecución de CI antes de certificar el estado actual.
- No se realizó QA visual E2E con navegador; los resultados de CI no sustituyen esa comprobación.
- PR #1 está en borrador y no se ha integrado.

## Pendiente

0. **PWA multiplataforma (Android + iPhone):** implementados el aviso Android con beforeinstallprompt, guía Safari iOS “Compartir → Añadir a pantalla de inicio”, modo standalone, safe areas, app shell offline y actualización de caché. El manifiesto registra iconos SVG any y maskable, además de los PNG existentes. **Pendiente:** sustituir los PNG antiguos de 192/512 y Apple Touch Icon por rasterizaciones del nuevo símbolo y validar instalación, icono, standalone, actualización, offline y push en dispositivos reales.

1. Ejecutar y aprobar nuevamente CI después de los últimos cambios (tester, perfil y dashboard).
2. Ampliar disponibilidad semanal y bloqueos cuando se verifique el soporte real de los endpoints correspondientes. El calendario actual opera con los endpoints de disponibilidad individual existentes.
3. QA funcional de suscripciones y pagos manuales con cuentas reales y revisión de administrador.
4. Revisar favoritos, preferencias y consistencia del centro de notificaciones en móvil/escritorio.
5. QA del editor de perfil y carga real de imágenes.
6. QA de beneficios especiales, feature flags y feedback tester.
7. Revisar auditoría, tablas administrativas y filtros/paginación.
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
