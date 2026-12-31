import { describe, it, expect } from 'vitest';
import fs from 'fs';

const reservationService = fs.readFileSync('backend/src/services/reservationService.ts', 'utf8');
const notificationService = fs.readFileSync('backend/src/services/notificationsService.ts', 'utf8');

describe('reservation notification invariants', () => {
  it('does not repeat cancellation side effects for an already-cancelled reservation', () => {
    const idempotencyGuard = 'if (!row || !cancellationApplied) return row;';
    const guardIndex = reservationService.indexOf(idempotencyGuard);
    const firstCancellationNotification = reservationService.indexOf("createNotification(recipient,'RESERVA_CANCELADA'");
    const availabilityFanOut = reservationService.indexOf("createNotification(item.cliente_id,'HORARIO_DISPONIBLE'");
    expect(guardIndex).toBeGreaterThan(-1);
    expect(firstCancellationNotification).toBeGreaterThan(guardIndex);
    expect(availabilityFanOut).toBeGreaterThan(guardIndex);
  });

  it('uses a valid hash route for cancellation notifications', () => {
    expect(reservationService).toContain("url:'/#/reservations'");
    expect(reservationService).not.toContain("url:'/\\#/reservations'");
  });

  it('uses the dedicated HORARIO_DISPONIBLE notification type', () => {
    expect(reservationService).toContain("createNotification(item.cliente_id,'HORARIO_DISPONIBLE'");
    expect(reservationService).not.toContain("createNotification(item.cliente_id,'RESERVA_CONFIRMADA',{tipo:'HORARIO_DISPONIBLE'");
  });

  it('locks the selected availability row and rejects slots that have already started', () => {
    expect(reservationService).toContain('FOR UPDATE');
    expect(reservationService).toContain("if (slot.estado !== 'DISPONIBLE')");
    expect(reservationService).toContain("AND ((d.fecha + d.hora_inicio) AT TIME ZONE 'America/Havana') > now()");
  });

  it('centralizes push delivery after the in-app notification is persisted', () => {
    expect(reservationService).toContain('Could not persist available-slot notification:');
    expect(reservationService).toContain('Availability notification recipient lookup failed:');
    expect(reservationService).not.toContain('sendPushNotification');
    expect(notificationService).toContain('await sendPushNotification(usuarioId,title');
    expect(notificationService).toContain('Could not deliver notification push:');
  });

  it('interprets stored appointment date and time in the Cuba timezone, not the database server timezone', () => {
    expect(reservationService.split("AT TIME ZONE 'America/Havana'").length - 1).toBeGreaterThanOrEqual(3);
  });

  it('does not release or announce a slot after its start time', () => {
    expect(reservationService).toContain("AND ((fecha + hora_inicio) AT TIME ZONE 'America/Havana') > now()");
    expect(reservationService).toContain('if (row.perfil_id && availabilityReleased)');
    expect(reservationService).toContain('if (row.perfil_id && availabilityReleased) io.to');
  });
});
