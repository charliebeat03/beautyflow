import React, { useCallback, useEffect, useState } from 'react';
import * as api from '../api';

type PushState = 'checking' | 'unsupported' | 'needs-install' | 'denied' | 'enabled' | 'disabled' | 'error';

function isIOSDevice() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function isInstalledPWA() {
  return window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

function decodeVapidKey(value: string) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(normalized + '='.repeat((4 - normalized.length % 4) % 4));
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}

export default function PushNotificationManager() {
  const [state, setState] = useState<PushState>('checking');
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState('');

  const inspect = useCallback(async () => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || typeof Notification === 'undefined') {
      setState('unsupported');
      return;
    }
    if (isIOSDevice() && !isInstalledPWA()) {
      setState('needs-install');
      return;
    }
    if (Notification.permission === 'denied') {
      setState('denied');
      return;
    }
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        // Re-sync on every authenticated session so a server-side lost record
        // does not leave the device silently unsubscribed.
        await api.subscribeToPush(subscription.toJSON());
        setState('enabled');
      } else {
        setState('disabled');
      }
    } catch (error: any) {
      setState('error');
      setMessage(error?.message || 'No pudimos comprobar la suscripción de este dispositivo.');
    }
  }, []);

  useEffect(() => { void inspect(); }, [inspect]);

  async function enable() {
    setLoading(true);
    setMessage('');
    try {
      if (typeof Notification === 'undefined') throw new Error('Este navegador no admite notificaciones push.');
      if (Notification.permission === 'denied') {
        setState('denied');
        throw new Error('El permiso está bloqueado. Actívalo en los ajustes del navegador o del dispositivo.');
      }
      const permission = Notification.permission === 'granted'
        ? 'granted'
        : await Notification.requestPermission();
      if (permission !== 'granted') {
        setState(permission === 'denied' ? 'denied' : 'disabled');
        throw new Error('No se concedió permiso para mostrar notificaciones.');
      }

      const registration = await navigator.serviceWorker.ready;
      const existing = await registration.pushManager.getSubscription();
      const vapid = await api.getVAPIDPublicKey();
      if (!vapid?.publicKey) throw new Error('El servidor todavía no tiene configuradas las claves push.');

      const subscription = existing || await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: decodeVapidKey(vapid.publicKey)
      });
      await api.subscribeToPush(subscription.toJSON());
      setState('enabled');
      setMessage('Este dispositivo quedó registrado para recibir avisos de BeautyFlow.');
    } catch (error: any) {
      setMessage(error?.message || 'No se pudieron activar las notificaciones.');
      if (Notification.permission === 'denied') setState('denied');
      else if (state !== 'denied') setState('error');
    } finally {
      setLoading(false);
    }
  }

  async function disable() {
    setLoading(true);
    setMessage('');
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        // Remove server record first. If this fails, keep the browser subscription
        // so the device does not enter a half-enabled state.
        await api.unsubscribeFromPush(subscription.endpoint);
        await subscription.unsubscribe();
      }
      setState('disabled');
      setMessage('Las notificaciones push están desactivadas en este dispositivo.');
    } catch (error: any) {
      setMessage(error?.message || 'No se pudo desactivar este dispositivo.');
      setState('error');
    } finally {
      setLoading(false);
    }
  }

  async function sendTest() {
    setTesting(true);
    setMessage('');
    try {
      const result = await api.sendTestPush();
      setMessage(result?.message || 'Notificación de prueba enviada. Comprueba el centro de notificaciones del móvil.');
    } catch (error: any) {
      setMessage(error?.message || 'No se pudo enviar la notificación de prueba.');
    } finally {
      setTesting(false);
    }
  }

  if (state === 'checking') return <div className="bf-push-manager"><p>Comprobando este dispositivo…</p></div>;
  if (state === 'unsupported') return <div className="bf-push-manager"><strong>Push no disponible</strong><p>Este navegador o dispositivo no admite notificaciones push web. Las notificaciones internas seguirán apareciendo en BeautyFlow.</p></div>;
  if (state === 'needs-install') return <div className="bf-push-manager"><strong>Instala BeautyFlow para recibir avisos</strong><p>En iPhone y iPad, añade primero BeautyFlow a la pantalla de inicio desde Safari. Después abre el icono instalado y activa las notificaciones aquí.</p></div>;

  return (
    <div className="bf-push-manager">
      <div className="bf-push-manager-status">
        <span className={state === 'enabled' ? 'is-enabled' : state === 'denied' ? 'is-error' : ''} aria-hidden="true"/>
        <strong>{state === 'enabled' ? 'Avisos del dispositivo activados' : state === 'denied' ? 'Permiso bloqueado' : state === 'error' ? 'No se pudo comprobar' : 'Avisos del dispositivo desactivados'}</strong>
      </div>
      <p>{state === 'enabled'
        ? 'Este dispositivo está registrado. La manicurista recibirá avisos cuando entren nuevas reservas.'
        : state === 'denied'
          ? 'Permite las notificaciones desde los ajustes del navegador o del dispositivo y vuelve a intentarlo.'
          : 'Activa los avisos para recibir nuevas reservas y cambios aunque BeautyFlow no esté abierto.'}</p>
      {message && <p role="status" aria-live="polite">{message}</p>}
      <div className="bf-push-manager-actions">
        {state === 'enabled'
          ? <><button type="button" className="bf-button bf-button-secondary" onClick={disable} disabled={loading || testing}>{loading ? 'Actualizando…' : 'Desactivar en este dispositivo'}</button><button type="button" className="bf-button bf-button-primary" onClick={sendTest} disabled={testing || loading}>{testing ? 'Enviando…' : 'Enviar aviso de prueba'}</button></>
          : <button type="button" className="bf-button bf-button-primary" onClick={enable} disabled={loading || state === 'denied'}>{loading ? 'Activando…' : 'Activar notificaciones'}</button>}
        <button type="button" className="bf-button bf-button-quiet" onClick={() => void inspect()} disabled={loading || testing}>Comprobar estado</button>
      </div>
    </div>
  );
}
