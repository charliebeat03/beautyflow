# Reconciliación de documentación

La documentación acumulada contiene informes de sesiones anteriores que afirmaban porcentajes o estados de completitud que ya no representan el estado actual del código.

## Fuente de verdad vigente

- `DEEP_AUDIT_3.md`
- `UI_REFERENCE_IMPLEMENTATION.md`
- código fuente actual
- migraciones numeradas 001-016

## Documentos históricos

Los archivos como `FASE2_VERIFICACION_FINAL.md`, `IMPLEMENTATION_COMPLETE.md`, `INTEGRATION_COMPLETE.md` y reportes de sesiones previas se conservan por trazabilidad, pero no deben usarse como certificación de que el producto actual está terminado.

## Regla

No declarar "100% completo", "listo para producción" o "listo para beta" sin volver a ejecutar la batería de instalación, TypeScript, migraciones, pruebas automatizadas, pruebas E2E, concurrencia, PWA y revisión visual.
