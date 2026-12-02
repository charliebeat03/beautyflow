import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

const rootElement = document.getElementById('root');

function showStartupError(message: string) {
  if (!rootElement || rootElement.dataset.beautyflowError === 'true') return;
  rootElement.dataset.beautyflowError = 'true';
  const panel = document.createElement('main');
  panel.style.cssText = 'min-height:100vh;display:grid;place-items:center;padding:24px;background:#fff8fc;color:#29232a;font-family:system-ui,sans-serif';
  const card = document.createElement('section');
  card.style.cssText = 'width:min(100%,520px);padding:24px;border:1px solid #f0c8d8;border-radius:16px;background:#fff;box-shadow:0 12px 36px rgba(50,20,35,.08)';
  const title = document.createElement('h1');
  title.textContent = 'BeautyFlow no pudo iniciar';
  title.style.cssText = 'margin:0 0 8px;font-size:22px';
  const detail = document.createElement('pre');
  detail.textContent = message || 'Error desconocido al iniciar el frontend';
  detail.style.cssText = 'white-space:pre-wrap;overflow-wrap:anywhere;padding:12px;border-radius:8px;background:#fff1f6;font-size:13px';
  const button = document.createElement('button');
  button.textContent = 'Volver a cargar';
  button.style.cssText = 'padding:11px 16px;border:0;border-radius:9px;background:#df5d91;color:#fff;font-weight:700';
  button.onclick = () => window.location.reload();
  card.append(title, detail, button);
  panel.append(card);
  rootElement.replaceChildren(panel);
}

window.addEventListener('error', event => {
  if (event instanceof ErrorEvent) showStartupError(event.message || 'Error inesperado de JavaScript');
});
window.addEventListener('unhandledrejection', event => {
  const reason = event.reason;
  showStartupError(reason instanceof Error ? reason.message : String(reason || 'Error asíncrono inesperado'));
});

if (!rootElement) {
  showStartupError('No se encontró el contenedor principal #root en index.html');
} else {
  createRoot(rootElement).render(<App />);
  window.setTimeout(() => {
    if (rootElement.childElementCount === 0 && rootElement.dataset.beautyflowError !== 'true') {
      showStartupError('La aplicación no llegó a dibujarse. Comprueba la carga del archivo JavaScript principal.');
    }
  }, 10000);
}

// Register service worker for PWA (if available)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(err => {
      console.warn('SW registration failed:', err);
    });
  });
}
