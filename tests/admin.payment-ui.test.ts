import { describe, expect, it } from 'vitest';
import fs from 'fs';

const dashboard = fs.readFileSync('frontend/src/pages/Admin/Dashboard.tsx', 'utf8');

describe('admin manual payment review UX', () => {
  it('does not approve a payment directly from the initial action', () => {
    expect(dashboard).toContain("onClick={()=>{setRejecting('');setApproving(p.id)}}");
    expect(dashboard).toContain("Confirmar aprobación");
    expect(dashboard).toContain("onClick={()=>approve(p.id)}");
  });

  it('explains the subscription activation consequence before approval', () => {
    expect(dashboard).toContain('se activará el período de suscripción correspondiente');
    expect(dashboard).toContain('Comprueba el importe y la referencia');
  });

  it('keeps rejection behind a separate reason form', () => {
    expect(dashboard).toContain('Motivo del rechazo');
    expect(dashboard).toContain('Confirmar rechazo');
    expect(dashboard).toContain("setApproving('');setRejecting(p.id)");
  });
});
