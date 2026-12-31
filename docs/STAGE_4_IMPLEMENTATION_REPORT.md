# BEAUTYFLOW — ETAPA 4 · IMPLEMENTACIÓN Y CIERRE

**Etapa:** 4 · Fases 12–16  
**Autorización:** 31 de diciembre de 2026  
**Estado:** Implementación técnica realizada; pendiente CI final, validación de Render y QA físico.

## Interfaz y marca
- Nuevo monograma SVG BeautyFlow, wordmark, favicon y marca maskable para PWA.
- Navegación móvil inferior de cuatro destinos con Liquid Glass, indicador activo, zonas seguras y rutas por rol.
- Iconografía SVG profesional en navegación, Home, directorio, notificaciones, valoraciones, estados y administración.
- Selector Claro/Oscuro/Sistema sin bloque rosa, con aplicación antes del primer paint y sincronización del color del navegador.
- Skip link, foco visible, objetivos táctiles de 44 px y respeto de reduced motion.

## Seguridad y aislamiento RLS
- Se creó `beautyflow_runtime` como rol `NOLOGIN NOBYPASSRLS`. El login de base de datos existente puede asumirlo mediante `SET LOCAL ROLE`, sin tener que exponer ni copiar credenciales.
- Cada llamada SQL del backend se ejecuta en una transacción corta con el rol runtime y el contexto transaccional `app.user_id`, `app.user_role` y `app.is_system`. Esto evita contaminación de contexto entre conexiones del pool.
- El middleware verifica el JWT, consulta al usuario bajo su propia identidad y después fija el rol real leído de la base de datos.
- Registro, login, refresh, logout, sockets y tareas programadas reciben contexto explícito.
- El lookup de login usa una función privada de alcance limitado. El rol runtime no tiene SELECT directo sobre `usuarios.password_hash`.
- Las 26 tablas públicas tienen RLS habilitado y forzado. Se han definido 73 políticas para 25 tablas y una política deny-all para `schema_migrations`.
- Las funciones auxiliares tienen search_path fijo y la función de login usa un search_path fijo.
- Las conexiones de migración siguen separadas de las consultas de la aplicación.

### Verificación directa en Supabase
- Rol comprobado: `beautyflow_runtime`.
- `rolbypassrls=false`.
- Usuario A pudo leer su propio usuario y perfil privado.
- Usuario A no pudo leer el usuario ni perfil privado B.
- Usuario A no pudo actualizar el usuario B ni eliminar su perfil.
- Usuario A sí pudo actualizar su propio registro.
- Las pruebas SQL usaron una transacción revertida; no dejaron cuentas de prueba.
- Supabase Security Advisors: cero findings de seguridad tras fijar los search paths y crear la política deny-all.

## Migraciones
- `025-application-runtime-rls.sql`: rol runtime, helpers, función privada de autenticación, grants y políticas.
- `026-runtime-user-column-privileges.sql`: limita las columnas consultables de usuarios y excluye password_hash.
- `027-pin-rls-helper-search-paths.sql`: fija search_path y protege explícitamente el ledger de migraciones.
- 025–027 aplicadas en el proyecto Supabase. El runner de migraciones propio de la aplicación conserva su ledger separado y debe aplicarlas desde el repositorio durante el próximo despliegue.

## CI y pruebas
- CI anterior: typecheck, Deno, unit/security tests y frontend build pasan.
- La primera ejecución del nuevo flujo RLS detectó que las migraciones 025/026 no habían quedado en la rama; se incorporaron al árbol de la PR.
- El run asociado a 027 falló por ese orden/ausencia de 025, no por un error de sintaxis de la migración RLS.
- Se añadió `tests/application-runtime-rls.integration.test.ts` para probar aislamiento con PostgreSQL real, además de adaptar las pruebas de pagos a contextos explícitos.
- Falta una ejecución CI verde sobre el HEAD final de la rama.

## Rendimiento
- No se eliminaron índices que aparecen como no usados porque las estadísticas actuales no representan tráfico real.
- No se publican porcentajes de mejora sin benchmark con carga representativa.

## Accesibilidad y QA
- Mejoras automatizadas de foco, etiquetas, navegación y reduced motion.
- La auditoría manual con lector de pantalla y las pruebas físicas Android/iOS/Push no se declaran ejecutadas sin dispositivos y evidencia real.

## Integración y despliegue
- PR #5: https://github.com/charliebeat03/beautyflow/pull/5
- Rama: `stage-4/quality-launch`
- La integración en `main` y el despliegue final quedan condicionados a CI verde y a comprobar que Render inicia con `current_user=beautyflow_runtime`, `rolbypassrls=false`.
- La privacidad del repositorio continúa reservada al propietario.

<!-- final-ci-validation -->
