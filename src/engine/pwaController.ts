export const PWA_UPDATE_EVENT = 'otg:pwa-need-refresh';

let pendingUpdateFn: ((reloadPage?: boolean) => Promise<void>) | null = null;
let updateAvailable = false;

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
