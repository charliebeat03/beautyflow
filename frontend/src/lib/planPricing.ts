export type PlanPriceInput = {
  precio_monthly?: number | string | null;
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

export function calculatePlanTotalPrice(plan: PlanPriceInput): number {
  const monthly = Number(plan.precio_monthly ?? 0);
  const discount = Number(plan.descuento_porcentaje ?? 0);
  if (!Number.isFinite(monthly) || monthly < 0 || !Number.isFinite(discount) || discount < 0 || discount > 100) return 0;

  const period = String(plan.periodo || 'MENSUAL').toUpperCase();
  let months = PERIOD_MONTHS[period];
  if (period === 'PERSONALIZADO') {
    const days = Number(plan.duracion_dias ?? 30);
    if (!Number.isFinite(days) || days <= 0) return 0;
    months = days / 30;
  }
  if (!months) return 0;

  const total = monthly * months * (1 - discount / 100);
  return Math.round((total + Number.EPSILON) * 100) / 100;
}
