export const PWA_UPDATE_EVENT = 'otg:pwa-need-refresh';

export type EngineUpdateCheckStatus =
  | 'up-to-date'
  | 'update-ready'
  | 'offline'
  | 'error';

export interface EngineUpdateCheckResult {
  status: EngineUpdateCheckStatus;
  message: string;
}

interface ServiceWorkerLike {
  state?: string;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

export interface ServiceWorkerRegistrationLike {
  waiting?: ServiceWorkerLike | null;
  installing?: ServiceWorkerLike | null;
  update: () => Promise<unknown>;
  unregister?: () => Promise<boolean>;
}

export interface EngineUpdateCheckDeps {
  isOnline?: () => boolean;
  getRegistrations?: () => Promise<ServiceWorkerRegistrationLike[]>;
  getCurrentModuleScripts?: () => string[];
  fetchLatestHtml?: () => Promise<string | null>;
  hasPendingUpdate?: () => boolean;
}

let pendingUpdateFn: ((reloadPage?: boolean) => Promise<void>) | null = null;
let registeredSW: ServiceWorkerRegistrationLike | null = null;
let updateAvailable = false;

export function registerServiceWorkerController(
  updateFn?: (reloadPage?: boolean) => Promise<void>,
  registration?: ServiceWorkerRegistrationLike | null,
): void {
  if (updateFn) {
    pendingUpdateFn = updateFn;
  }
  if (registration) {
    registeredSW = registration;
  }
}

export function notifyPwaUpdateAvailable(
  updateFn?: (reloadPage?: boolean) => Promise<void>,
): void {
  if (updateFn) {
    pendingUpdateFn = updateFn;
  }
  updateAvailable = true;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(PWA_UPDATE_EVENT));
  }
}

export function isPwaUpdateAvailable(): boolean {
  return updateAvailable;
}

function normalizeScriptPath(rawSrc: string): string {
  const trimmed = rawSrc.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed, 'http://localhost');
    return parsed.pathname.replace(/^\/+/, '');
  } catch {
    return trimmed.replace(/^[./]+/, '').split('?')[0] ?? '';
  }
}

export function extractModuleScriptSrcs(html: string): string[] {
  const results: string[] = [];
  const scriptTagRegex = /<script\b([^>]*)>/gi;
  let match: RegExpExecArray | null = scriptTagRegex.exec(html);
  while (match) {
    const attrs = match[1] ?? '';
    const isModule = /\btype\s*=\s*["']?module["']?/i.test(attrs);
    if (isModule) {
      const srcMatch = /\bsrc\s*=\s*["']([^"']+)["']/i.exec(attrs);
      if (srcMatch?.[1]) {
        const normalized = normalizeScriptPath(srcMatch[1]);
        if (normalized) {
          results.push(normalized);
        }
      }
    }
    match = scriptTagRegex.exec(html);
  }
  return Array.from(new Set(results)).sort();
}

export function hasNewerBundleInHtml(
  currentSrcs: string[],
  fetchedHtml: string,
): boolean {
  const normalizedCurrent = Array.from(
    new Set(currentSrcs.map(normalizeScriptPath).filter(Boolean)),
  ).sort();
  const latestSrcs = extractModuleScriptSrcs(fetchedHtml);

  if (normalizedCurrent.length === 0 || latestSrcs.length === 0) {
    return false;
  }
  if (normalizedCurrent.length !== latestSrcs.length) {
    return true;
  }
  return normalizedCurrent.some((src, idx) => src !== latestSrcs[idx]);
}

function waitForWorkerInstall(
  worker: ServiceWorkerLike,
  timeoutMs = 8000,
): Promise<boolean> {
  if (worker.state === 'installed') return Promise.resolve(true);
  if (worker.state === 'redundant' || worker.state === 'activated') {
    return Promise.resolve(false);
  }
  if (!worker.addEventListener) return Promise.resolve(false);

  return new Promise((resolve) => {
    let settled = false;
    const finish = (installed: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      worker.removeEventListener?.('statechange', onStateChange);
      resolve(installed);
    };
    const onStateChange = () => {
      if (worker.state === 'installed') {
        finish(true);
      } else if (worker.state === 'redundant' || worker.state === 'activated') {
        finish(false);
      }
    };
    const timer = setTimeout(() => finish(worker.state === 'installed'), timeoutMs);
    worker.addEventListener?.('statechange', onStateChange);
  });
}

function getBrowserCurrentModuleScripts(): string[] {
  if (typeof document === 'undefined') return [];
  const scripts = Array.from(
    document.querySelectorAll<HTMLScriptElement>('script[type="module"][src]'),
  );
  return scripts
    .map((el) => el.getAttribute('src') ?? '')
    .filter(Boolean);
}

async function fetchFreshIndexHtml(): Promise<string | null> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    return null;
  }
  const url = new URL(window.location.href);
  url.searchParams.set('_otg_check', String(Date.now()));
  const res = await fetch(url.toString(), {
    cache: 'no-store',
    headers: {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      Pragma: 'no-cache',
    },
  });
  if (!res.ok) return null;
  return res.text();
}

export async function checkForEngineUpdate(
  deps?: EngineUpdateCheckDeps,
): Promise<EngineUpdateCheckResult> {
  const isOnline =
    deps?.isOnline ??
    (() => (typeof navigator === 'undefined' ? true : navigator.onLine !== false));

  if (!isOnline()) {
    return {
      status: 'offline',
      message: 'You are offline. Connect to the internet to check for engine updates.',
    };
  }

  const hasPending = deps?.hasPendingUpdate ?? isPwaUpdateAvailable;
  if (hasPending()) {
    return {
      status: 'update-ready',
      message: 'A newer version of the game engine is ready to install.',
    };
  }

  try {
    const getRegs =
      deps?.getRegistrations ??
      (async (): Promise<ServiceWorkerRegistrationLike[]> => {
        const list: ServiceWorkerRegistrationLike[] = [];
        if (registeredSW) list.push(registeredSW);
        if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
          const all = await navigator.serviceWorker.getRegistrations();
          for (const reg of all) {
            if (!list.includes(reg as unknown as ServiceWorkerRegistrationLike)) {
              list.push(reg as unknown as ServiceWorkerRegistrationLike);
            }
          }
        }
        return list;
      });

    const registrations = await getRegs();
    for (const reg of registrations) {
      if (reg.waiting) {
        notifyPwaUpdateAvailable();
        return {
          status: 'update-ready',
          message: 'A newer version of the game engine is ready to install.',
        };
      }
      try {
        await reg.update();
      } catch {
        // Ignore transient SW update errors and fall back to HTML bundle check.
      }
      if (reg.installing) {
        const installed = await waitForWorkerInstall(reg.installing);
        if (installed || reg.waiting) {
          notifyPwaUpdateAvailable();
          return {
            status: 'update-ready',
            message: 'A newer version of the game engine was downloaded and is ready.',
          };
        }
      }
      if (reg.waiting || hasPending()) {
        notifyPwaUpdateAvailable();
        return {
          status: 'update-ready',
          message: 'A newer version of the game engine is ready to install.',
        };
      }
    }

    const currentSrcs = (deps?.getCurrentModuleScripts ?? getBrowserCurrentModuleScripts)();
    const latestHtml = await (deps?.fetchLatestHtml ?? fetchFreshIndexHtml)();
    if (latestHtml && hasNewerBundleInHtml(currentSrcs, latestHtml)) {
      notifyPwaUpdateAvailable();
      return {
        status: 'update-ready',
        message: 'A newer engine build is available. Click to update and reload.',
      };
    }

    return {
      status: 'up-to-date',
      message: 'You are already running the latest version of OTG Click Game Maker.',
    };
  } catch {
    return {
      status: 'error',
      message: 'Could not check for updates right now. Please try again.',
    };
  }
}

export async function applyPwaUpdate(): Promise<void> {
  updateAvailable = false;
  if (pendingUpdateFn) {
    await pendingUpdateFn(true);
    return;
  }
  if (typeof window !== 'undefined') {
    window.location.reload();
  }
}

export async function applyEngineUpdate(options?: {
  forceClearCache?: boolean;
}): Promise<void> {
  const forceClear = options?.forceClearCache === true;

  if (!forceClear && pendingUpdateFn && updateAvailable) {
    await applyPwaUpdate();
    return;
  }

  try {
    // Only clear browser/PWA Cache Storage (HTML/JS/CSS asset caches).
    // Never touch localStorage or IndexedDB so all saved projects and assets stay intact.
    if (typeof window !== 'undefined' && 'caches' in window) {
      const keys = await window.caches.keys();
      await Promise.all(keys.map((key) => window.caches.delete(key)));
    }
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(
        regs.map((reg) =>
          forceClear ? reg.unregister().catch(() => false) : reg.update().catch(() => undefined),
        ),
      );
    }
  } catch {
    // Proceed to reload even if cache cleanup is restricted in the current browser context.
  }

  updateAvailable = false;
  if (typeof window !== 'undefined') {
    const nextUrl = new URL(window.location.href);
    nextUrl.searchParams.delete('_otg_check');
    window.location.replace(nextUrl.toString());
  }
}
