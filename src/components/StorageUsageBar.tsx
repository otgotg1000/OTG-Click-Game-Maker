import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Database, HardDrive } from 'lucide-react';
import { idbGetStorageEstimate, isIndexedDbAvailable, type StorageEstimateInfo } from '../engine/idbStorage';
import { formatStorageBytes, getBrowserStorageStats } from '../engine/storage';
import type { GameProject } from '../engine/types';

interface StorageUsageBarProps {
  project: GameProject;
}

export function StorageUsageBar({ project }: StorageUsageBarProps) {
  const localStats = useMemo(() => getBrowserStorageStats(project), [project]);
  const [estimate, setEstimate] = useState<StorageEstimateInfo | null>(null);
  const idbEnabled = isIndexedDbAvailable();

  useEffect(() => {
    let active = true;
    void idbGetStorageEstimate().then((info) => {
      if (active && info) setEstimate(info);
    });
    return () => {
      active = false;
    };
  }, [project]);

  const usedBytes = estimate ? estimate.usedBytes : localStats.usedBytes;
  const budgetBytes = estimate ? estimate.quotaBytes : localStats.budgetBytes;
  const percentUsed =
    budgetBytes > 0 ? Math.min(100, Math.max(0, Math.round((usedBytes / budgetBytes) * 100))) : 0;
  const status: 'ok' | 'warning' | 'critical' =
    idbEnabled && estimate
      ? percentUsed >= 90
        ? 'critical'
        : percentUsed >= 75
          ? 'warning'
          : 'ok'
      : localStats.status;

  const barColor =
    status === 'critical'
      ? 'bg-red-500'
      : status === 'warning'
        ? 'bg-amber-500'
        : 'bg-blue-600';

  const containerBorder =
    status === 'critical'
      ? 'border-red-300 dark:border-red-800 bg-red-50/70 dark:bg-red-950/40'
      : status === 'warning'
        ? 'border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/40'
        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900';

  return (
    <div
      data-testid="browser-storage-meter"
      className={`rounded-xl border px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${containerBorder}`}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        {status === 'ok' ? (
          idbEnabled ? (
            <Database className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <HardDrive className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
          )
        ) : (
          <AlertTriangle
            className={`h-4 w-4 shrink-0 mt-0.5 ${
              status === 'critical' ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'
            }`}
            aria-hidden="true"
          />
        )}
        <div className="min-w-0">
          <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span>{idbEnabled ? 'Offline IndexedDB Storage' : 'Offline Browser Storage'}</span>
            <span className="font-mono text-[11px] font-medium text-slate-600 dark:text-slate-400 tabular-nums">
              {formatStorageBytes(usedBytes)} / {formatStorageBytes(budgetBytes)} ({percentUsed}%)
            </span>
            <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400 tabular-nums">
              · Active project: {formatStorageBytes(localStats.projectBytes)}
            </span>
          </div>
          {status !== 'ok' && (
            <p className="text-[11px] text-slate-700 dark:text-slate-300 mt-0.5">
              {status === 'critical'
                ? 'Offline storage is nearly full. Export a .JSON backup or remove large unused audio/image files so auto-save stays reliable.'
                : 'Offline storage usage is elevated. Consider backing up projects to .JSON.'}
            </p>
          )}
        </div>
      </div>

      <div className="sm:w-44 shrink-0">
        <div
          role="progressbar"
          aria-label="Offline browser storage usage"
          aria-valuenow={percentUsed}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
        >
          <div
            className={`h-full rounded-full transition-all ${barColor}`}
            style={{ width: `${Math.max(2, percentUsed)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
