export type PlanPriceInput = {
  precio_monthly: number | string;
  duracion_dias?: number | string | null;
  periodo?: string | null;
  descuento_porcentaje?: number | string | null;
};

const PERIOD_MONTHS: Record<string, number> = {
  MENSUAL: 1,
  TRIMESTRAL: 3,
  SEMESTRAL: 6,
  ANUAL: 12
};

/** Calculates the full-period price from the monthly base price and configured discount. */
export function calculatePlanTotalPrice(plan: PlanPriceInput): number {
  const monthly = Number(plan.precio_monthly);
  const discount = Number(plan.descuento_porcentaje ?? 0);
  if (!Number.isFinite(monthly) || monthly < 0) throw new Error('Precio mensual inválido');
  if (!Number.isFinite(discount) || discount < 0 || discount > 100) throw new Error('Descuento del plan inválido');

  const period = String(plan.periodo || 'MENSUAL').toUpperCase();
  let months = PERIOD_MONTHS[period];
  if (period === 'PERSONALIZADO') {
    const days = Number(plan.duracion_dias ?? 30);
    if (!Number.isFinite(days) || days <= 0) throw new Error('Duración del plan inválida');
    months = days / 30;
  }
  if (!months) throw new Error('Período del plan inválido');

  const total = monthly * months * (1 - discount / 100);
  return Math.round((total + Number.EPSILON) * 100) / 100;
}
