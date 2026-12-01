import React, { useEffect, useState } from 'react';
import Header from '../../components/Header';
import Card from '../../components/Card';
import { useTheme } from '../../hooks/useTheme';
import { useToast } from '../../components/Toast';
import { getPlans, getMySubscription, subscribe, renewSubscription } from '../../api';

interface Plan {
  id: string;
  nombre: string;
  descripcion: string;
  precio_monthly: number;
  beneficios: any;
  duracion_dias?: number;
  descuento_porcentaje?: number;
}

interface Subscription {
  id: string;
  plan_id: string;
  plan_nombre: string;
  estado: string;
  inicio: string;
  vence: string;
  precio_monthly: number;
}

export default function SubscriptionManager() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [currentSubscription, setCurrentSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const { theme } = useTheme();
  const { show } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [plansData, subData] = await Promise.all([
        getPlans(),
        getMySubscription().catch(() => null)
      ]);
      setPlans(Array.isArray(plansData) ? plansData : plansData.planes || []);
      setCurrentSubscription(subData?.suscripcion || subData || null);
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPlan = async (planId: string) => {
    setActionLoading(true);
    try {
      await subscribe(planId);
      loadData();
      show('Suscripción actualizada correctamente','success');
    } catch (err) {
      console.error('Error subscribing:', err);
      show('Error al cambiar el plan','error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRenew = async () => {
    setActionLoading(true);
    try {
      await renewSubscription();
      loadData();
      show('Suscripción renovada correctamente','success');
    } catch (err) {
      console.error('Error renewing:', err);
      show('Error al renovar la suscripción','error');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div>
      <Header
        title="Planes y Suscripciones"
        subtitle="Elige el plan perfecto para tu negocio"
      />

      {currentSubscription && (
        <Card style={{ marginBottom: 24, backgroundColor: theme.colors.secondary + '20' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h4 style={{ margin: '0 0 8px 0', fontSize: 14, fontWeight: 600 }}>
                Plan Actual: {currentSubscription.plan_nombre}
              </h4>
              <p style={{ margin: 0, fontSize: 12, color: theme.colors.textSecondary }}>
                Vence el {new Date(currentSubscription.vence).toLocaleDateString()}
              </p>
            </div>
            <button
              onClick={handleRenew}
              style={{
                padding: '10px 20px',
                borderRadius: 8,
                border: 'none',
                backgroundColor: theme.colors.primary,
                color: 'white',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: 12
              }}
            >
              Renovar
            </button>
          </div>
        </Card>
      )}

      {loading ? (
        <Card>
          <p style={{ textAlign: 'center', color: theme.colors.textSecondary }}>
            Cargando planes...
          </p>
        </Card>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 16
          }}
        >
          {plans.map(plan => (
            <Card key={plan.id}>
              <h3 style={{ margin: '0 0 8px 0', fontSize: 18, fontWeight: 700 }}>
                {plan.nombre}
              </h3>
              <p style={{ margin: '0 0 16px 0', fontSize: 12, color: theme.colors.textSecondary }}>
                {plan.descripcion}
              </p>

              <div style={{ marginBottom: 20, borderTop: `1px solid ${theme.colors.border}`, paddingTop: 20 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: 12 }}>
                  <span style={{ fontSize: 32, fontWeight: 700, color: theme.colors.primary }}>
                    CUP {Number(plan.precio_monthly || 0).toFixed(2)}
                  </span>
                  <span style={{ marginLeft: 8, color: theme.colors.textSecondary, fontSize: 12 }}>
                    /período
                  </span>
                </div>

                {plan.beneficios && Array.isArray(plan.beneficios) && (
                  <ul style={{ margin: 0, paddingLeft: 20, fontSize: 12 }}>
                    {plan.beneficios.map((benefit, idx) => (
                      <li key={idx} style={{ marginBottom: 8, color: theme.colors.textPrimary }}>
                        ✓ {benefit}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <button
                onClick={() => handleSelectPlan(plan.id)}
                disabled={currentSubscription?.plan_id === plan.id || actionLoading}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: 8,
                  border: 'none',
                  backgroundColor:
                    currentSubscription?.plan_id === plan.id
                      ? theme.colors.border
                      : theme.colors.primary,
                  color: currentSubscription?.plan_id === plan.id
                    ? theme.colors.textSecondary
                    : 'white',
                  cursor:
                    currentSubscription?.plan_id === plan.id || actionLoading
                      ? 'not-allowed'
                      : 'pointer',
                  fontWeight: 600,
                  fontSize: 12,
                  transition: `all ${theme.transition}`,
                  opacity: actionLoading ? 0.6 : 1
                }}
              >
                {actionLoading ? 'Procesando...' : currentSubscription?.plan_id === plan.id ? 'Plan Actual' : 'Seleccionar'}
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
