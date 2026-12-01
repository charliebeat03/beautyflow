import React, { useEffect, useState } from 'react';
import Header from '../../components/Header';
import Card from '../../components/Card';
import Avatar from '../../components/Avatar';
import PushNotificationManager from '../../components/PushNotificationManager';
import { useTheme } from '../../hooks/useTheme';
import { getNotifications, getUnreadCount, markNotificationAsRead, markAllNotificationsAsRead, deleteNotification } from '../../api';

interface Notification {
  id: string;
  tipo: string;
  payload: any;
  leido: boolean;
  created_at: string;
}

export default function NotificationCenter() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [loading, setLoading] = useState(true);
  const { theme } = useTheme();

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      const [notifData, unreadData] = await Promise.all([
        getNotifications(50, 0),
        getUnreadCount()
      ]);
      setNotifications(Array.isArray(notifData) ? notifData : notifData.notificaciones || []);
      setUnreadCount(unreadData.count || 0);
    } catch (err) {
      console.error('Error loading notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await markNotificationAsRead(notificationId);
      setNotifications(notifications.map(n =>
        n.id === notificationId ? { ...n, leido: true } : n
      ));
      setUnreadCount(Math.max(0, unreadCount - 1));
    } catch (err) {
      console.error('Error marking as read:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllNotificationsAsRead();
      setNotifications(notifications.map(n => ({ ...n, leido: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Error marking all as read:', err);
    }
  };

  const handleDeleteNotification = async (notificationId: string) => {
    try {
      await deleteNotification(notificationId);
      setNotifications(notifications.filter(n => n.id !== notificationId));
    } catch (err) {
      console.error('Error deleting notification:', err);
    }
  };

  const getNotificationIcon = (tipo: string) => {
    switch (tipo) {
      case 'NUEVA_RESERVA':
        return '📅';
      case 'RESERVA_CANCELADA':
        return '❌';
      case 'RESERVA_CONFIRMADA':
        return '✅';
      case 'MENSAJE':
        return '💬';
      default:
        return 'ℹ️';
    }
  };

  const getNotificationTitle = (tipo: string) => {
    switch (tipo) {
      case 'NUEVA_RESERVA':
        return 'Nueva Reserva';
      case 'RESERVA_CANCELADA':
        return 'Reserva Cancelada';
      case 'RESERVA_CONFIRMADA':
        return 'Reserva Confirmada';
      case 'MENSAJE':
        return 'Nuevo Mensaje';
      default:
        return 'Notificación';
    }
  };

  const filtered = filter === 'unread'
    ? notifications.filter(n => !n.leido)
    : notifications;

  return (
    <div>
      <Header
        title="Notificaciones"
        subtitle={`${unreadCount} nuevas`}
      />

      <div style={{ marginBottom: 24 }}>
        <PushNotificationManager />
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        <button
          onClick={() => setFilter('all')}
          style={{
            padding: '8px 16px',
            borderRadius: 8,
            border: filter === 'all' ? 'none' : `1px solid ${theme.colors.border}`,
            backgroundColor: filter === 'all' ? theme.colors.primary : 'transparent',
            color: filter === 'all' ? 'white' : theme.colors.textPrimary,
            cursor: 'pointer',
            fontSize: 12,
            fontWeight: 600,
            transition: `all ${theme.transition}`
          }}
        >
          Todas ({notifications.length})
        </button>
        <button
          onClick={() => setFilter('unread')}
          style={{
            padding: '8px 16px',
            borderRadius: 8,
            border: filter === 'unread' ? 'none' : `1px solid ${theme.colors.border}`,
            backgroundColor: filter === 'unread' ? theme.colors.primary : 'transparent',
            color: filter === 'unread' ? 'white' : theme.colors.textPrimary,
            cursor: 'pointer',
            fontSize: 12,
            fontWeight: 600,
            transition: `all ${theme.transition}`
          }}
        >
          No Leídas ({unreadCount})
        </button>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            style={{
              marginLeft: 'auto',
              padding: '8px 16px',
              borderRadius: 8,
              border: `1px solid ${theme.colors.border}`,
              backgroundColor: 'transparent',
              color: theme.colors.textPrimary,
              cursor: 'pointer',
              fontSize: 12,
              transition: `all ${theme.transition}`
            }}
          >
            Marcar todas como leídas
          </button>
        )}
      </div>

      {loading ? (
        <Card>
          <p style={{ textAlign: 'center', color: theme.colors.textSecondary }}>
            Cargando...
          </p>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <p style={{ textAlign: 'center', color: theme.colors.textSecondary }}>
            {filter === 'unread' ? 'No tienes notificaciones sin leer' : 'No tienes notificaciones'}
          </p>
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map(notification => (
            <Card
              key={notification.id}
              variant={notification.leido ? 'outlined' : 'elevated'}
              hoverable
            >
              <div style={{
                display: 'flex',
                gap: 12,
                opacity: notification.leido ? 0.6 : 1,
                transition: `all ${theme.transition}`
              }}>
                <div style={{ fontSize: 24, minWidth: 32, textAlign: 'center' }}>
                  {getNotificationIcon(notification.tipo)}
                </div>
                <div style={{ flex: 1 }}>
                  <h4 style={{ margin: '0 0 4px 0', fontSize: 14, fontWeight: 600 }}>
                    {getNotificationTitle(notification.tipo)}
                    {!notification.leido && (
                      <span style={{
                        marginLeft: 8,
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: theme.colors.primary,
                        display: 'inline-block'
                      }} />
                    )}
                  </h4>
                  <p style={{ margin: '0 0 8px 0', fontSize: 13, color: theme.colors.textSecondary }}>
                    {notification.payload?.message || notification.payload?.descripcion || 'Sin detalles'}
                  </p>
                  <p style={{ margin: 0, fontSize: 11, color: theme.colors.textSecondary }}>
                    {new Date(notification.created_at).toLocaleString()}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {!notification.leido && (
                    <button
                      onClick={() => handleMarkAsRead(notification.id)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 6,
                        border: 'none',
                        backgroundColor: theme.colors.primary,
                        color: 'white',
                        fontSize: 11,
                        cursor: 'pointer',
                        transition: `all ${theme.transition}`
                      }}
                    >
                      Leer
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteNotification(notification.id)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 6,
                      border: `1px solid ${theme.colors.error}`,
                      backgroundColor: 'transparent',
                      color: theme.colors.error,
                      fontSize: 11,
                      cursor: 'pointer',
                      transition: `all ${theme.transition}`
                    }}
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
