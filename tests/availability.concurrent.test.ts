import { describe, it, expect } from 'vitest';
import fs from 'fs';

const availabilityService = fs.readFileSync('backend/src/services/availabilityService.ts', 'utf8');
const availabilityController = fs.readFileSync('backend/src/controllers/availabilityController.ts', 'utf8');

describe('availability edit concurrency invariants', () => {
  it('serializes schedule creation and edits for the same professional and day', () => {
    const lock = 'pg_advisory_xact_lock(hashtext($1::text), hashtext($2::text))';
    expect(availabilityService.match(new RegExp(lock.replace(/[.*+?^${}()|[\\]\\]/g, '\\\\  it('locks the availability row before editing it', () => {
    expect(availabilityService).toContain('SELECT * FROM disponibilidad WHERE id = $1 FOR UPDATE');'), 'g'))?.length).toBe(2);
  });

  it('locks the availability row before editing it', () => {
    expect(availabilityService).toContain('SELECT * FROM disponibilidad WHERE id = $1 FOR UPDATE');
    expect(availabilityService).toContain("if (current.estado === 'RESERVADO')");
  });

  it('rejects edits that overlap another non-blocked slot', () => {
    expect(availabilityService).toContain("AND estado <> 'BLOQUEADO'");
    expect(availabilityService).toContain('hora_inicio < $5 AND hora_fin > $4');
    expect(availabilityService).toContain('El horario se solapa con otro horario existente');
  });

  it('rechecks the reserved state in the update statement', () => {
    expect(availabilityService).toContain("WHERE id = $${idx} AND estado <> 'RESERVADO' RETURNING *");
  });

  it('returns HTTP 409 for a reserved or overlapping slot conflict', () => {
    expect(availabilityController).toContain('/reservado|solapa/i');
    expect(availabilityController).toContain('res.status(409)');
  });
});
