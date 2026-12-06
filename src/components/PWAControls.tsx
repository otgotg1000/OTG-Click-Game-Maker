import { useEffect, useState } from 'react';
import { Download, RefreshCw, Share, WifiOff, X } from 'lucide-react';
import {
  PWA_UPDATE_EVENT,
  applyPwaUpdate,
  isPwaUpdateAvailable,
} from '../engine/pwaController';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    if (!showIOSGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowIOSGuide(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showIOSGuide]);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        data-testid="pwa-install-btn"
        onClick={() => {
          void install();
        }}
        title="Install OTG Click Game Maker for offline desktop or mobile use"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-blue-500 dark:hover:border-blue-400 text-slate-800 dark:text-slate-100 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
        Install App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          data-testid="pwa-ios-install-btn"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-blue-500 dark:hover:border-blue-400 text-slate-800 dark:text-slate-100 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Share className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          Install on iOS
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-ios-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3">
                <h3
                  id="pwa-ios-title"
                  className="font-display text-base font-bold text-slate-900 dark:text-slate-100"
                >
                  Install on iPhone / iPad
                </h3>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <ol className="space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed list-decimal list-inside">
                <li>
                  Tap the <strong className="text-slate-900 dark:text-white">Share</strong> button in Safari&apos;s toolbar.
                </li>
                <li>
                  Scroll down and tap <strong className="text-slate-900 dark:text-white">Add to Home Screen</strong>.
                </li>
                <li>
                  Launch <strong className="text-slate-900 dark:text-white">OTG Maker</strong> anytime—even without internet.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full rounded-lg bg-blue-600 hover:bg-blue-500 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      data-testid="pwa-offline-indicator"
      className="fixed bottom-4 left-4 z-50 inline-flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-950/95 px-3 py-1.5 text-xs font-medium text-amber-100 shadow-lg"
    >
      <WifiOff className="h-3.5 w-3.5 text-amber-400 shrink-0" aria-hidden="true" />
      <span>Offline Mode — Working from cached app</span>
    </div>
  );
}

export function PWAUpdateToast() {
  const [visible, setVisible] = useState<boolean>(() => isPwaUpdateAvailable());
  const [reloading, setReloading] = useState(false);

  useEffect(() => {
    const onUpdateReady = () => setVisible(true);
    window.addEventListener(PWA_UPDATE_EVENT, onUpdateReady);
    return () => window.removeEventListener(PWA_UPDATE_EVENT, onUpdateReady);
  }, []);

  if (!visible) return null;

  return (
    <div
      role="status"
      data-testid="pwa-update-toast"
      className="fixed bottom-4 right-4 z-50 flex items-center gap-3 rounded-xl border border-blue-500/40 bg-slate-900/95 px-4 py-2.5 text-xs text-slate-100 shadow-2xl"
    >
      <RefreshCw
        className={`h-4 w-4 text-blue-400 shrink-0 ${reloading ? 'animate-spin' : ''}`}
        aria-hidden="true"
      />
      <div className="min-w-0">
        <div className="font-semibold text-white">New version ready</div>
        <div className="text-[11px] text-slate-300">Reload to use the latest update.</div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          data-testid="pwa-update-reload-btn"
          disabled={reloading}
          onClick={() => {
            setReloading(true);
            void applyPwaUpdate();
          }}
          className="px-2.5 py-1 rounded-md bg-blue-600 hover:bg-blue-500 text-white font-semibold transition-colors cursor-pointer disabled:opacity-60"
        >
          Reload
        </button>
        <button
          type="button"
          aria-label="Dismiss update notification"
          onClick={() => setVisible(false)}
          className="p-1 rounded-md text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
