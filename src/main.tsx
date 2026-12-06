import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import {notifyPwaUpdateAvailable} from './engine/pwaController';
import './index.css';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      notifyPwaUpdateAvailable(updateSW);
    },
  });
}

createRoot(document.getElementById('root')!).render(<App />);
