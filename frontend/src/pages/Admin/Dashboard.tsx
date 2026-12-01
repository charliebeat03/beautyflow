import React, { useEffect, useState } from 'react';
import Header from '../../components/Header';
import Card from '../../components/Card';
import { useTheme } from '../../hooks/useTheme';
import { getAuditLogs, getPendingPayments, approvePayment, rejectPayment, getAdminDashboard } from '../../api';
import { useToast } from '../../components/Toast';

interface AdminStats {
  total_users: number;
  total_payments: number;
  total_reservations: number;
  total_revenue: number;
  approved_payments: number;
  pending_payments: number;
}

interface AuditLog {
  id: string;
  accion: string;
  actor_id: string;
  nombre: string;
  apellido: string;
  created_at: string;
  meta: any;
}

interface Payment {
  id: string;
  monto: number;
  proveedor: string;
  estado: string;
  creado_en: string;
  usuario_id: string;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [pendingPayments, setPendingPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const { theme } = useTheme();
  const { show } = useToast();

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      const [logsData, paymentsData, dashboard] = await Promise.all([
        getAuditLogs(100, 0),
        getPendingPayments(),
        getAdminDashboard()
      ]);
      setAuditLogs(logsData.logs || logsData || []);
      setPendingPayments(Array.isArray(paymentsData) ? paymentsData : paymentsData.pagos || []);
      
      // Calcular stats basados en datos
      setStats({
        total_users: Number(dashboard?.usuarios || 0),
        total_payments: Number(dashboard?.pagos || 0),
        total_reservations: Number(dashboard?.reservas || 0),
        total_revenue: Number(dashboard?.ingresos || 0),
        approved_payments: Number(dashboard?.pagos_aprobados || 0),
        pending_payments: Number(dashboard?.pagos_pendientes || 0)
      });
    } catch (err) {
      console.error('Error loading admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprovePayment = async (paymentId: string) => {
    try {
      await approvePayment(paymentId);
      setPendingPayments(prev => prev.filter(p => p.id !== paymentId));
      show('Pago aprobado','success');
    } catch (err) {
      console.error('Error approving payment:', err);
      show('Error al aprobar pago','error');
    }
  };

  const handleRejectPayment = async (paymentId: string) => {
    const reason = prompt('Motivo del rechazo:');
    if (reason) {
      try {
        await rejectPayment(paymentId, reason);
        setPendingPayments(prev => prev.filter(p => p.id !== paymentId));
        show('Pago rechazado','success');
      } catch (err) {
        console.error('Error rejecting payment:', err);
        show('Error al rechazar pago','error');
      }
    }
  };

  const StatCard = ({ label, value, icon }: { label: string; value: string | number; icon: string }) => (
    <Card>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ fontSize: 32 }}>{icon}</div>
        <div>
          <p style={{ margin: 0, fontSize: 12, color: theme.colors.textSecondary }}>
            {label}
          </p>
          <p style={{ margin: 0, fontSize: 20, fontWeight: 700, color: theme.colors.primary }}>
            {value}
          </p>
        </div>
      </div>
    </Card>
  );

  return (
    <div>
      <Header
        title="Panel de Administración"
        subtitle="Estadísticas y gestión del sistema"
      />

      {loading ? (
        <Card>
          <p style={{ textAlign: 'center', color: theme.colors.textSecondary }}>
            Cargando...
          </p>
        </Card>
      ) : (
        <>
          {stats && (
            <>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: 16,
                  marginBottom: 24
                }}
              >
                <StatCard label="Total de Usuarios" value={stats.total_users} icon="👥" />
                <StatCard label="Reservas Totales" value={stats.total_reservations} icon="📅" />
                <StatCard label="Pagos Aprobados" value={stats.approved_payments} icon="✅" />
                <StatCard label="Pagos Pendientes" value={stats.pending_payments} icon="⏳" />
                <StatCard label="Ingresos Totales" value={`CUP ${stats.total_revenue.toFixed(2)}`} icon="💰" />
              </div>

              <Card style={{ marginBottom: 24 }}>
                <h3 style={{ margin: '0 0 16px 0', fontSize: 16, fontWeight: 600 }}>
                  Pagos Pendientes ({pendingPayments.length})
                </h3>
                <div style={{ maxHeight: 400, overflowY: 'auto' }}>
                  {pendingPayments.length === 0 ? (
                    <p style={{ textAlign: 'center', color: theme.colors.textSecondary, padding: 20 }}>
                      No hay pagos pendientes
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {pendingPayments.map(payment => (
                        <Card key={payment.id} variant="outlined">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                            <div>
                              <p style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>
                                CUP {Number(payment.monto || 0).toFixed(2)}
                              </p>
                              <p style={{ margin: '4px 0 0 0', fontSize: 12, color: theme.colors.textSecondary }}>
                                {payment.proveedor} • {new Date(payment.creado_en).toLocaleString()}
                              </p>
                            </div>
                            <div style={{ display: 'flex', gap: 8 }}>
                              <button
                                onClick={() => handleApprovePayment(payment.id)}
                                style={{
                                  padding: '6px 12px',
                                  borderRadius: 6,
                                  border: 'none',
                                  backgroundColor: theme.colors.primary,
                                  color: 'white',
                                  fontSize: 11,
                                  cursor: 'pointer',
                                  fontWeight: 600
                                }}
                              >
                                Aprobar
                              </button>
                              <button
                                onClick={() => handleRejectPayment(payment.id)}
                                style={{
                                  padding: '6px 12px',
                                  borderRadius: 6,
                                  border: 'none',
                                  backgroundColor: theme.colors.error,
                                  color: 'white',
                                  fontSize: 11,
                                  cursor: 'pointer',
                                  fontWeight: 600
                                }}
                              >
                                Rechazar
                              </button>
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              </Card>

              <Card style={{ marginBottom: 24 }}>
                <h3 style={{ margin: '0 0 16px 0', fontSize: 16, fontWeight: 600 }}>Auditoría reciente</h3>
                <div style={{ maxHeight: 400, overflowY: 'auto' }}>
                  {auditLogs.length === 0 ? (
                    <p style={{ textAlign: 'center', color: theme.colors.textSecondary, padding: 20 }}>
                      No hay registros de auditoría
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {auditLogs.map(log => (
                        <div
                          key={log.id}
                          style={{
                            padding: 12,
                            backgroundColor: theme.colors.background,
                            borderRadius: 8,
                            borderLeft: `3px solid ${theme.colors.primary}`
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                            <strong style={{ fontSize: 12 }}>
                              {log.nombre} {log.apellido}
                            </strong>
                            <span style={{ fontSize: 11, color: theme.colors.textSecondary }}>
                              {new Date(log.created_at).toLocaleString()}
                            </span>
                          </div>
                          <p style={{ margin: 0, fontSize: 12, color: theme.colors.textSecondary }}>
                            {log.accion}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Card>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: 16
                }}
              >
                <Card>
                  <h4 style={{ margin: '0 0 12px 0', fontSize: 12, fontWeight: 600 }}>
                    Gestión
                  </h4>
                  <button
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: 8,
                      border: 'none',
                      backgroundColor: theme.colors.primary,
                      color: 'white',
                      cursor: 'pointer',
                      fontSize: 12,
                      marginBottom: 8,
                      fontWeight: 600
                    }}
                  >
                    Gestionar Usuarios
                  </button>
                  <button
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: 8,
                      border: 'none',
                      backgroundColor: theme.colors.primary,
                      color: 'white',
                      cursor: 'pointer',
                      fontSize: 12,
                      marginBottom: 8,
                      fontWeight: 600
                    }}
                  >
                    Aprobar Pagos
                  </button>
                  <button
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: 8,
                      border: 'none',
                      backgroundColor: theme.colors.primary,
                      color: 'white',
                      cursor: 'pointer',
                      fontSize: 12,
                      fontWeight: 600
                    }}
                  >
                    Gestionar Planes
                  </button>
                </Card>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
