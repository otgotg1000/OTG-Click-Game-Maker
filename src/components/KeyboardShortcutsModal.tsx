import { useEffect } from 'react';
import { Keyboard, X } from 'lucide-react';

interface KeyboardShortcutsModalProps {
  onClose: () => void;
}

const SHORTCUT_GROUPS: Array<{
  title: string;
  items: Array<{ keys: string[]; label: string }>;
}> = [
  {
    title: 'Navigation & Search',
    items: [
      { keys: ['Ctrl', 'K'], label: 'Open Quick Search (scenes, widgets, events, variables)' },
      { keys: ['?'], label: 'Open or close this Keyboard Shortcuts reference' },
      { keys: ['Esc'], label: 'Close active modal or dialog' },
    ],
  },
  {
    title: 'Visual Layout Canvas',
    items: [
      { keys: ['Ctrl', 'Z'], label: 'Undo last project change' },
      { keys: ['Ctrl', 'Shift', 'Z'], label: 'Redo undone change (also Ctrl+Y)' },
      { keys: ['Ctrl', 'C'], label: 'Copy selected widget (works across scenes)' },
      { keys: ['Ctrl', 'V'], label: 'Paste copied widget into scene or container' },
      { keys: ['Delete'], label: 'Remove selected widget from canvas' },
    ],
  },
  {
    title: 'Playtest Mode',
    items: [
      { keys: ['Space'], label: 'Trigger Space keyboard events or advance dialogue' },
      { keys: ['Enter'], label: 'Trigger Enter keyboard events' },
      { keys: ['Esc'], label: 'Trigger Escape events / close open game modals' },
    ],
  },
];

export function KeyboardShortcutsModal({ onClose }: KeyboardShortcutsModalProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard Shortcuts"
      data-testid="shortcuts-modal"
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Keyboard className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
              Keyboard Shortcuts
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close Keyboard Shortcuts"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[70vh] overflow-y-auto">
          {SHORTCUT_GROUPS.map((group) => (
            <div key={group.title} className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {group.title}
              </h3>
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                {group.items.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-4 px-3.5 py-2.5 bg-slate-50/40 dark:bg-slate-950/30"
                  >
                    <span className="text-xs text-slate-700 dark:text-slate-200">{item.label}</span>
                    <div className="flex items-center gap-1 shrink-0">
                      {item.keys.map((k, idx) => (
                        <span key={`${k}-${idx}`} className="inline-flex items-center gap-1">
                          <kbd className="px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-mono font-semibold text-slate-800 dark:text-slate-100">
                            {k}
                          </kbd>
                          {idx < item.keys.length - 1 && (
                            <span className="text-[10px] text-slate-400">+</span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>Use Cmd instead of Ctrl on macOS.</span>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
