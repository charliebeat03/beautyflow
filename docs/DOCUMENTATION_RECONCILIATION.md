# Reconciliación y jerarquía de documentación

**Actualizado:** 31 de diciembre de 2026  
**Baseline auditado:** rama `redesign/ui-reconstruction`, commit `eb076b644677cfdba5341e7ca3d20354faf0cd19`.

La documentación histórica de BeautyFlow fue creciendo a través de distintas sesiones, branches y etapas. Algunos archivos describen una arquitectura ideal anterior, otros documentan funcionalidades que solo existían en backend, y algunos porcentajes/estados ya no representan el código actual.

## 1. Fuentes canónicas vigentes

Para el programa de transformación aprobado, prevalece este orden:

1. `docs/MASTER_TRANSFORMATION_PLAN.md` — alcance, fases, dependencias, criterios y reglas de integración.
2. `docs/AUDIT_BASELINE_2026-12-31.md` — estado observado del código, GitHub, CI, infraestructura y riesgos.
3. `docs/TARGET_ARCHITECTURE.md` — arquitectura objetivo.
4. `docs/DATA_API_SECURITY_AUDIT.md` — modelo de datos, rutas API observadas, permisos y seguridad.
5. `docs/DESIGN_SYSTEM_DIRECTION.md` — identidad visual, superficies, movimiento, responsive y accesibilidad.
6. Migraciones SQL versionadas y código fuente de la rama aprobada para el estado de implementación real.
7. Documentos históricos, que solo aportan contexto y no certifican completitud.

## 2. Documentos que requieren reconciliación posterior

- `docs/api_spec.md`: contiene rutas antiguas y contratos que no coinciden con los routers actuales. La especificación completa y normalizada se actualizará durante la fase 2.
- `docs/database.md`: contiene nombres de tablas/campos que no coinciden con las migraciones actuales. Se actualizará tras validar el esquema vivo.
- `docs/architecture.md`: descripción histórica que no refleja completamente la arquitectura implementada. El objetivo vigente está en `docs/TARGET_ARCHITECTURE.md`.
- `docs/security.md`: especificación histórica; los controles reales y gaps auditados están en `docs/DATA_API_SECURITY_AUDIT.md`.
- `docs/theme_system.md` y `docs/ui_ux.md`: referencias históricas; la dirección visual aprobada está en `docs/DESIGN_SYSTEM_DIRECTION.md`.
- `docs/PROJECT_STATUS.md`, `RECONSTRUCTION_PROGRESS.md`, `SESSION_PROGRESS.md`, `IMPLEMENTATION_COMPLETE.md`, `INTEGRATION_COMPLETE.md`, `FASE2_VERIFICACION_FINAL.md` y otros reportes de sesión: conservar por trazabilidad; no usarlos como certificación del estado actual.

## 3. Regla de certificación

No declarar “100% completo”, “listo para producción”, “listo para beta” o “pruebas aprobadas” sin ejecutar de nuevo la batería relevante y guardar evidencia.

La evidencia debe identificar:
- Commit y rama.
- Comando o prueba.
- Entorno utilizado.
- Resultado real.
- Limitaciones y defectos pendientes.

## 4. Reglas de reconciliación

- No borrar documentación histórica salvo duplicación demostrada y aprobación.
- No mantener dos fuentes de verdad para un mismo contrato.
- Al actualizar una decisión, registrar el motivo y la fecha.
- El código demuestra implementación; la documentación define el contrato objetivo; las pruebas demuestran comportamiento.
- Si existe contradicción, no elegir silenciosamente: registrar y resolver en la fase correspondiente.

## 5. Estado de auditoría externa

El proyecto Supabase `beautyflow` fue solicitado para restauración tras pausa por inactividad. La respuesta de restore fue exitosa, pero las lecturas posteriores todavía indicaban `COMING_UP`. El esquema vivo, policies, grants y advisors no se consideran verificados hasta alcanzar `ACTIVE_HEALTHY`.

El repositorio aparece público, aunque `docs/decisions.md` documenta la decisión de mantenerlo privado. El conector GitHub usado durante esta etapa no expone una operación para cambiar la visibilidad; el propietario debe cambiarla manualmente desde GitHub Settings antes del uso real de la aplicación.
