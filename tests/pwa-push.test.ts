import { describe, expect, it } from 'vitest';
import fs from 'fs';

const manifest=JSON.parse(fs.readFileSync('frontend/public/site.webmanifest','utf8'));
const worker=fs.readFileSync('frontend/public/sw.js','utf8');
const install=fs.readFileSync('frontend/src/components/PWAInstallPrompt.tsx','utf8');
const push=fs.readFileSync('frontend/src/components/PushNotificationManager.tsx','utf8');
const entry=fs.readFileSync('frontend/src/main.tsx','utf8');

describe('PWA and push foundations',()=>{
 it('declares an installable standalone app with standard icon sizes',()=>{
  expect(manifest.display).toBe('standalone');
  expect(manifest.start_url).toBe('/');
  expect(manifest.icons.some((icon:any)=>icon.sizes==='192x192')).toBe(true);
  expect(manifest.icons.some((icon:any)=>icon.sizes==='512x512')).toBe(true);
 });
 it('updates the app shell and removes previous BeautyFlow caches',()=>{
  expect(worker).toContain("self.skipWaiting()");
  expect(worker).toContain("beautyflow-v11");
  expect(worker).toContain('self.clients.claim()');
  expect(worker).toContain("key.startsWith('beautyflow-') && key !== CACHE_NAME");
  expect(worker).toContain("if (request.mode === 'navigate')");
 });
 it('keeps API and personal data network-only and supports offline shell fallback',()=>{
  expect(worker).toContain('API responses and personal data stay network-only');
  expect(worker).toContain("caches.match('/index.html')");
  expect(worker).toContain("['script', 'style', 'image', 'font'].includes(request.destination)");
 });
 it('supports install prompts and iOS home-screen instructions',()=>{
  expect(install).toContain('beforeinstallprompt');
  expect(install).toContain('Añadir a pantalla de inicio');
 });
 it('supports VAPID push, permission state and device subscription lifecycle',()=>{
  expect(push).toContain('applicationServerKey: decodeVapidKey(vapid.publicKey)');
  expect(push).toContain('requestPermission()');
  expect(push).toContain('unsubscribeFromPush');
  expect(worker).toContain("self.addEventListener('push'");
  expect(worker).toContain("self.addEventListener('notificationclick'");
 });
 it('registers the service worker after page load',()=>{
  expect(entry).toContain("navigator.serviceWorker.register('/sw.js')");
 });
});
