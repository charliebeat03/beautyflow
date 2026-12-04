# BeautyFlow · Auditoría de notificaciones y Web Push

## Objetivo del flujo

Cuando una clienta crea una reserva válida:
1. La reserva se confirma y el horario cambia a RESERVADO dentro de la misma transacción.
2. Se intenta guardar una notificación interna NUEVA_RESERVA para la cuenta profesional.
3. De forma independiente, se intenta enviar Web Push a todos los dispositivos suscritos de esa profesional.
4. Se intenta guardar RESERVA_CONFIRMADA para la clienta y, de forma independiente, enviarle su push.
5. Se emite el evento Socket.IO para actualizar la agenda en tiempo real cuando la profesional tiene BeautyFlow abierto.

Un fallo en el canal interno no impide intentar Web Push, y un fallo de Web Push no revierte una reserva ya confirmada. Los fallos quedan registrados en logs del backend.

## Cambios de esta auditoría

- Separación de persistencia interna y entrega push para reservas y cancelaciones.
- Mensajes de reserva con nombre de clienta, servicio y fecha/hora cuando los datos están disponibles.
- Push con tags por reserva para evitar acumular notificaciones duplicadas del mismo evento.
- El payload de push incluye una ruta para abrir directamente la sección de reservas.
- El service worker muestra notificaciones con o sin payload JSON, usa icono/badge, y al pulsar abre o enfoca BeautyFlow en la ruta indicada.
- Limpieza de suscripciones push caducadas cuando el proveedor responde 404 o 410.
- El servicio push devuelve un resumen de entregas, fallos, suscripciones eliminadas y omisiones por falta de VAPID.
- El gestor del frontend comprueba permisos, soporte, instalación PWA iOS y suscripción; vuelve a sincronizar la suscripción local con el servidor al iniciar sesión.
- Se añade una acción autenticada para enviar una notificación de prueba al propio usuario.
- La navegación muestra acceso a notificaciones en escritorio para profesionales y un acceso visible en la barra superior móvil con contador de no leídas.
- El centro interno refresca sus datos cada 30 segundos mientras la página está visible.

## Configuración necesaria en el servidor

Web Push necesita claves VAPID configuradas en el entorno del backend. No se deben guardar claves privadas en el frontend ni en Git.

Variables requeridas:
- `VAPID_PUBLIC_KEY`
- `VAPID_PRIVATE_KEY`
- `VAPID_SUBJECT` (por ejemplo, `mailto:contacto@tu-dominio`)

Generar un par gratuito desde el entorno local:
```bash
pnpm exec web-push generate-vapid-keys
```

Guardar la clave pública y privada como variables del servicio backend en Render (o el host que ejecute Express). La clave privada debe mantenerse secreta. Después de añadir o cambiar las variables hay que reiniciar/redeployar el backend para que las lea.

La clave pública se entrega al navegador mediante `GET /api/v1/push/vapid-key`. Las rutas de suscripción, baja, consulta y prueba requieren autenticación.

## Compatibilidad y condiciones

- Android: Chrome/Chromium compatible, HTTPS, service worker activo, permiso concedido y suscripción registrada en el backend.
- iPhone/iPad: iOS/iPadOS compatible con Web Push para web apps, BeautyFlow añadida a la pantalla de inicio desde Safari, abierta desde su icono, HTTPS y permiso concedido desde la propia PWA.
- La usuaria debe activar los avisos en cada dispositivo/navegador que quiera utilizar.
- Si el permiso se deniega desde el sistema, la aplicación no puede reactivarlo por sí sola: hay que cambiarlo en Ajustes.
- Si VAPID no está configurado en el backend, las notificaciones internas siguen funcionando, pero no se pueden entregar avisos push al teléfono.
- El navegador y el sistema operativo pueden limitar la presentación según sus ajustes de concentración, ahorro de batería y notificaciones.

## Matriz de pruebas manuales

| Caso | Resultado esperado |
|---|---|
| Profesional activa push en Android Chrome | Permiso concedido, suscripción local y registro en servidor |
| Profesional activa push en PWA instalada de iPhone compatible | Permiso concedido y suscripción registrada |
| Profesional abre sesión en otro dispositivo con suscripción local | La suscripción vuelve a sincronizarse con el servidor |
| Pulsar “Enviar aviso de prueba” | El móvil recibe BeautyFlow está conectado y el resultado del backend informa entregas |
| Clienta agenda una cita con profesional suscrita | Aviso interno NUEVA_RESERVA y push a todos sus dispositivos registrados |
| Clienta agenda una cita con profesional sin push | Aviso interno persiste; no se pierde la reserva |
| Profesional tiene la PWA cerrada | Push llega mediante el service worker si el SO permite notificaciones |
| Pulsar una notificación push | Se abre/enfoca BeautyFlow en Reservas |
| Marcar aviso como leído | Solo cambia el estado interno y el contador |
| Cancelar una reserva | Aviso interno y push al otro participante, cada canal por separado |
| Suscripción revocada/caducada | Backend elimina el endpoint al recibir 404/410 |
| Permiso denegado | La interfaz explica cómo habilitarlo desde ajustes |
| PWA iOS abierta en Safari sin instalar | La interfaz solicita añadirla a pantalla de inicio antes de activar push |

## Verificaciones pendientes fuera de CI

La compilación automatizada no puede probar la entrega real de notificaciones del sistema operativo. Antes de declarar el flujo validado en producción se debe:
1. Confirmar que las tres variables VAPID están configuradas en el host backend.
2. Probar con dos cuentas reales distintas: clienta y manicurista.
3. Registrar al menos un Android y un iPhone compatible.
4. Enviar el aviso de prueba y comprobarlo en la bandeja del sistema.
5. Reservar una cita desde la cuenta cliente con la PWA de la profesional cerrada.
6. Comprobar aviso interno, push, apertura de destino y ausencia de duplicados.
7. Revisar logs del backend para confirmar entregas y fallos.

No se ha realizado ninguna modificación a la base de datos de producción ni despliegue desde esta rama.
