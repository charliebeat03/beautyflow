import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

createRoot(document.getElementById('root')!).render(<App />);

// Register service worker for PWA (if available)
if ('serviceWorker' in navigator) {
	window.addEventListener('load', () => {
		navigator.serviceWorker.register('/sw.js').catch(err => {
			// fail silently in dev
			// eslint-disable-next-line no-console
			console.warn('SW registration failed:', err);
		});
	});
}
