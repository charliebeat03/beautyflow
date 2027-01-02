# Revisión técnica de etapa final (2027-01-01)

## Alcance realmente aplicado en esta rama

Esta rama corrige un defecto determinista de React y dos problemas de navegación/experiencia pública detectados al inspeccionar el código de `main` en `ec88d6d`. No certifica el cierre integral de la plataforma: se deja constancia explícita de los puntos que requieren implementación adicional y pruebas de navegador antes de desplegar.

## Causa raíz confirmada de React #300

En `frontend/src/App.tsx`, dentro de `AppContent`, había tres hooks de nivel superior. El tercer `useEffect` (redirección al onboarding profesional) estaba después de dos retornos condicionales:

- retorno durante la hidratación de una ruta protegida;
- retorno cuando la ruta protegida no estaba autorizada.

En un render esos retornos se ejecutaban antes del tercer hook; en otro render el flujo llegaba al hook. React recibía distinto número/orden de hooks y lanzaba `Rendered fewer hooks than expected`. Se movió el hook antes de cualquier retorno condicional. La regla `react-hooks/rules-of-hooks` se añadió como error en el job CI para todo `frontend/src`.

El patrón del hook condicional era demostrable en el código; todavía no se ha ejecutado el recorrido completo en Chrome Android ni en Safari iOS.

## Cambios aplicados

- `frontend/src/App.tsx`: orden de hooks estable; ErrorBoundary por pantalla con reintento e ir al inicio; la pantalla de error global deja de imprimir el mensaje técnico al usuario.
- `frontend/src/components/Nav.tsx`: logout desconecta Socket.IO, notifica el cambio de sesión, elimina el retorno pendiente y navega al Inicio público en vez de mandar a un login sin layout.
- `frontend/src/pages/Home.tsx`: Hero nuevo basado en composición CSS/editorial sin la captura de landing incrustada; Home solo presenta la categoría actualmente operativa (Manicuristas). El asset antiguo deja de importarse en esta página.
- `frontend/src/pages/Profile/ProfileEdit.tsx`: el fallback de portada deja de importar el asset antiguo.
- `frontend/src/styles.css`: Hero responsive de composición tipográfica y formas CSS, sin imagen incrustada.
- `.github/workflows/ci.yml` y `frontend/.eslintrc.json`: regla de Hooks en error en CI.

## Discrepancias confirmadas en el código de main que siguen fuera del alcance aplicado

1. `backend/src/schemas/auth.schema.ts` solo acepta nombre, apellido, email, teléfono y contraseña; no incluye tipo de cuenta.
2. `backend/src/controllers/authController.ts` asigna siempre el rol `CLIENTE` durante registro. El frontend `Register.tsx` solo cambia el destino visual, y su llamada `register(nombre,email,password)` no envía el tipo de cuenta. Esto explica por qué el registro profesional no crea una identidad profesional real.
3. `backend/src/services/profileService.ts` crea perfiles con estado por defecto `PUBLICADO` y `visible=true`; no implementa el flujo solicitado borrador → revisión → publicado/rechazado para perfiles ya creados.
4. `backend/src/services/reservationService.ts` crea la reserva en estado `CONFIRMADA` y solo reserva un registro de disponibilidad. No ofrece operaciones profesionales de aceptar/rechazar/reprogramar ni un motor de disponibilidad semanal recurrente.
5. Las rutas de disponibilidad solo almacenan franjas concretas por fecha. No hay recurrencia semanal/excepciones modeladas en este servicio.
6. La gestión de cuenta de `usuarios` no ofrece un flujo integral de cambio de correo verificado y cambio de contraseña.
7. No se ha encontrado en esta etapa una implementación completa del bootstrap seguro del primer Superadmin, del seed demo reversible ni del borrado selectivo de esos datos.
8. La recuperación de contraseña con token de un solo uso y proveedor de correo no queda implementada por estos cambios.
9. El service worker ya tenía iconos SVG/PNG de marca, pero usa el icono cuadrado principal también como badge y no fuerza explícitamente `silent:false`, `vibrate`, `renotify` y urgencia alta en todos los tipos de notificación.
10. `render.yaml` configura el frontend estático y el backend como dos servicios separados, y `VITE_API_BASE` apunta al URL externo del API. Una ruta rewrite de un Static Site de Render no es un proxy inverso genérico hacia otro servicio. Para tener un mismo origen real hace falta desplegar un reverse proxy como servicio web (o un dominio propio con routing equivalente) y cambiar DNS/servicios; no basta con cambiar cookies o una regla rewrite estática.
11. No se ha añadido ni ejecutado la suite E2E completa Playwright solicitada, ni se ha verificado cada breakpoint, tema, notificación push o flujo multirol en un navegador real.

## Seguridad y datos

No se ha ejecutado ninguna migración destructiva ni se ha modificado o eliminado información de producción. No se han añadido credenciales ni secretos al repositorio. No se ha cambiado el estado de la cuenta profesional de prueba `Dani nails`.

## Decisión de despliegue

Esta rama no debe fusionarse a `main` ni desplegarse como etapa final completa hasta que las discrepancias anteriores estén implementadas y los flujos de navegador pasen. La corrección de React #300 y los ajustes de navegación sí están preparados para revisión aislada.
