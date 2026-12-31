import { describe, it, expect } from 'vitest';
import { calculatePlanTotalPrice } from '../backend/src/services/planPricing';

describe('plan full-period pricing', () => {
  it('uses the monthly base price without a discount for monthly plans', () => {
    expect(calculatePlanTotalPrice({ precio_monthly: 100, periodo: 'MENSUAL', duracion_dias: 30 })).toBe(100);
  });

  it('calculates a quarterly total and applies its configured discount', () => {
    expect(calculatePlanTotalPrice({ precio_monthly: 100, periodo: 'TRIMESTRAL', duracion_dias: 90, descuento_porcentaje: 10 })).toBe(270);
  });

  it('calculates an annual total from twelve monthly periods', () => {
    expect(calculatePlanTotalPrice({ precio_monthly: 100, periodo: 'ANUAL', duracion_dias: 365, descuento_porcentaje: 15 })).toBe(1020);
  });

  it('prorates custom periods by their configured duration', () => {
    expect(calculatePlanTotalPrice({ precio_monthly: 100, periodo: 'PERSONALIZADO', duracion_dias: 45, descuento_porcentaje: 10 })).toBe(135);
  });

  it('rejects discounts outside the supported range', () => {
    expect(() => calculatePlanTotalPrice({ precio_monthly: 100, periodo: 'MENSUAL', descuento_porcentaje: 120 })).toThrow('Descuento del plan inválido');
  });
});
