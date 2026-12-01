import {describe,it,expect} from 'vitest';import {createReservationSchema} from '../backend/src/schemas/reservation.schema';
const base={perfil_id:'00000000-0000-0000-0000-000000000001',servicio_id:'00000000-0000-0000-0000-000000000002',disponibilidad_id:'00000000-0000-0000-0000-000000000003'};
describe('reservation schema',()=>{it('accepts valid reservation',()=>expect(createReservationSchema.safeParse(base).success).toBe(true));it('rejects oversized notes',()=>expect(createReservationSchema.safeParse({...base,notas:'x'.repeat(501)}).success).toBe(false))});
