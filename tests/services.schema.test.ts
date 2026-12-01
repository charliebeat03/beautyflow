import { test, expect } from 'vitest';
import { createServiceSchema } from '../backend/src/schemas/service.schema';

test('create service schema valid', () => {
  const data = { nombre: 'Corte de cabello', precio_base: 25, duracion_minutos: 30 };
  const parsed = createServiceSchema.safeParse(data);
  expect(parsed.success).toBe(true);
});
