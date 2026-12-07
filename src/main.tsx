import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerSW } from 'virtual:pwa-register';

// Register Service Worker immediately for offline desktop & mobile access
const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    console.log('[PWA] Versi baru aplikasi tersedia.');
  },
  onOfflineReady() {
    console.log('[PWA] Rapor Digital SDN 3 Godog siap digunakan tanpa jaringan internet (Offline Ready).');
  },
});

createRoot(document.getElementById('root')!).render(<App />);
