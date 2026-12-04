import { describe, it, expect } from 'vitest';
import fs from 'fs';

const reservationService = fs.readFileSync('backend/src/services/reservationService.ts', 'utf8');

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
    expect(reservationService).not.toContain("url:'/\\\\#/reservations'");
  });

  it('uses the dedicated HORARIO_DISPONIBLE notification type', () => {
    expect(reservationService).toContain("createNotification(item.cliente_id,'HORARIO_DISPONIBLE'");
    expect(reservationService).not.toContain("createNotification(item.cliente_id,'RESERVA_CONFIRMADA',{tipo:'HORARIO_DISPONIBLE'");
  });

  it('locks the selected availability row before creating a reservation', () => {
    expect(reservationService).toContain('FOR UPDATE');
    expect(reservationService).toContain("if (slot.estado !== 'DISPONIBLE')");
  });
});
