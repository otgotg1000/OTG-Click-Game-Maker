import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import {
  notifyPwaUpdateAvailable,
  registerServiceWorkerController,
} from './engine/pwaController';
import './index.css';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  const updateSW = registerSW({
    immediate: true,
    onRegisteredSW(_swUrl, registration) {
      registerServiceWorkerController(updateSW, registration ?? null);
    },
    onNeedRefresh() {
      notifyPwaUpdateAvailable(updateSW);
    },
  });
  registerServiceWorkerController(updateSW, null);
}

createRoot(document.getElementById('root')!).render(<App />);
