import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import {
  notifyPwaUpdateAvailable,
  registerServiceWorkerController,
} from './engine/pwaController';
import './index.css';

if (typeof window !== 'undefined') {
  try {
    const currentUrl = new URL(window.location.href);
    if (currentUrl.searchParams.has('_otg_r') || currentUrl.searchParams.has('_otg_check')) {
      currentUrl.searchParams.delete('_otg_r');
      currentUrl.searchParams.delete('_otg_check');
      window.history.replaceState({}, '', currentUrl.toString());
    }
  } catch {
    // Ignore history cleanup errors in restricted sandboxes
  }
}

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
