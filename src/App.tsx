/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { Play, Search } from 'lucide-react';
import { AudioManager } from './components/AudioManager';
import { DataManager } from './components/DataManager';
import { GameRuntime } from './components/GameRuntime';
import { HomeScreen } from './components/HomeScreen';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import { OfflineIndicator, PWAInstallButton, PWAUpdateToast } from './components/PWAControls';
import { ProjectManagerModal } from './components/ProjectManagerModal';
import { QuickSearchModal, type QuickSearchTarget } from './components/QuickSearchModal';
import { SceneEditor } from './components/SceneEditor';
import { StudioGuide } from './components/StudioGuide';
import { SystemsAndExport } from './components/SystemsAndExport';
import type { ProjectHealthIssue } from './engine/projectHealth';
import {
  hydrateLibraryFromIndexedDB,
  listSavedProjects,
  loadSavedProject,
  persistProject,
} from './engine/storage';
import { DEFAULT_STUDIO_THEME_ID, getStudioThemeOption, isValidStudioThemeId } from './engine/studioThemes';
import type { GameProject, SceneWidget, StudioThemeId } from './engine/types';

type StudioTab = 'scenes' | 'data' | 'audio' | 'systems' | 'export' | 'guide';
const MAX_HISTORY = 40;

interface ProjectHistoryState {
  present: GameProject;
  past: GameProject[];
  future: GameProject[];
}

export default function App() {
  const [history, setHistory] = useState<ProjectHistoryState>(() => ({
    present: loadSavedProject(),
    past: [],
    future: [],
  }));
  const project = history.present;
  const past = history.past;
  const future = history.future;
  const [activeTab, setActiveTab] = useState<StudioTab>('scenes');
  const [selectedSceneId, setSelectedSceneId] = useState<string>(() => project.scenes[0]?.id ?? project.startSceneId ?? 'scene_title');
  const [playtestSceneId, setPlaytestSceneId] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return project.startSceneId ?? project.scenes[0]?.id ?? 'scene_title';
      }
    }
    return null;
  });
  const [showHomeScreen, setShowHomeScreen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1' || params.get('studio') === '1') {
        return false;
      }
    }
    return true;
  });
  const [bannerMessage, setBannerMessage] = useState('');
  const [storageQuotaWarning, setStorageQuotaWarning] = useState(false);
  const [copiedWidget, setCopiedWidget] = useState<SceneWidget | null>(null);
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [projectManagerOpen, setProjectManagerOpen] = useState(false);
  const [projectCount, setProjectCount] = useState<number>(() => Math.max(1, listSavedProjects().length));
  const [studioTheme, setStudioTheme] = useState<StudioThemeId>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('stagecraft_studio_theme_v1');
      if (isValidStudioThemeId(saved)) return saved;
    }
    return DEFAULT_STUDIO_THEME_ID;
  });
  const [editorJump, setEditorJump] = useState<{
    nonce: number;
    widgetId?: string | null;
    centerMode?: 'layout' | 'events' | 'global_events' | 'dialogue_tree';
  } | null>(null);

  // Sync Studio theme mode & palette to <html>
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const themeOpt = getStudioThemeOption(studioTheme);
    document.documentElement.classList.toggle('dark', themeOpt.mode === 'dark');
    document.documentElement.dataset.studioTheme = studioTheme;
    try {
      window.localStorage.setItem('stagecraft_studio_theme_v1', studioTheme);
    } catch {
      // Ignore storage errors
    }
  }, [studioTheme]);

  const handleChangeStudioTheme = useCallback((nextTheme: StudioThemeId) => {
    setStudioTheme(nextTheme);
  }, []);

  // Auto-save project offline in IndexedDB + localStorage cache
  useEffect(() => {
    const res = persistProject(project);
    setStorageQuotaWarning(res.quotaExceeded);
    setProjectCount(Math.max(1, listSavedProjects().length));
  }, [project]);

  // One-time startup hydration from IndexedDB (restores large >5 MB projects & migrates legacy localStorage)
  useEffect(() => {
    let active = true;
    void hydrateLibraryFromIndexedDB(history.present).then(({ activeProject, summaries }) => {
      if (!active) return;
      if (summaries.length > 0) {
        setProjectCount(summaries.length);
      }
      if (activeProject && activeProject.id) {
        setHistory({ present: activeProject, past: [], future: [] });
        setSelectedSceneId(
          activeProject.scenes[0]?.id ?? activeProject.startSceneId ?? 'scene_title',
        );
      }
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Ensure built-in Google Fonts (including Inter & Space Grotesk) are loaded even after PWA updates
  useEffect(() => {
    const linkId = 'otg-builtin-google-fonts';
    const hasSpaceGrotesk = Array.from(document.querySelectorAll('link[rel="stylesheet"]')).some((el) =>
      (el.getAttribute('href') || '').includes('Space+Grotesk'),
    );
    if (!hasSpaceGrotesk && !document.getElementById(linkId)) {
      const link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&family=Lora:ital,wght@0,400;0,600;0,700;1,400&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@400;500;600;700&display=swap';
      document.head.appendChild(link);
    }
    if (typeof document !== 'undefined' && 'fonts' in document && project.defaultSettings?.fontFamily) {
      const fam = project.defaultSettings.fontFamily;
      void document.fonts.load(`400 16px "${fam}"`).catch(() => {});
      void document.fonts.load(`700 16px "${fam}"`).catch(() => {});
    }
  }, [project.defaultSettings?.fontFamily]);

  // Inject uploaded offline Custom Fonts via @font-face so Editor & Playtest render them live
  useEffect(() => {
    const fonts = project.customFonts ?? [];
    const styleId = 'stagecraft-custom-fonts-style';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (fonts.length === 0) {
      if (styleEl) styleEl.remove();
      return;
    }
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = fonts
      .map(
        (f) =>
          `@font-face { font-family: "${f.fontFamily.replace(/"/g, '')}"; src: url("${f.dataUrl}") format("${f.format}"); font-display: swap; }`,
      )
      .join('\n');
  }, [project.customFonts]);

  const handleUpdateProject = useCallback((updater: (prev: GameProject) => GameProject) => {
    setHistory((h) => {
      const next = updater(h.present);
      if (next === h.present) return h;
      return {
        present: next,
        past: [...h.past.slice(-(MAX_HISTORY - 1)), h.present],
        future: [],
      };
    });
  }, []);

  const handleReplaceProject = useCallback((next: GameProject) => {
    setHistory({ present: next, past: [], future: [] });
    setSelectedSceneId(next.scenes[0]?.id ?? next.startSceneId ?? 'scene_title');
    setProjectCount(Math.max(1, listSavedProjects().length));
  }, []);

  const handleSwitchProject = useCallback((next: GameProject) => {
    setHistory({ present: next, past: [], future: [] });
    setSelectedSceneId(next.scenes[0]?.id ?? next.startSceneId ?? 'scene_title');
    setActiveTab('scenes');
    setShowHomeScreen(false);
    setProjectCount(Math.max(1, listSavedProjects().length));
    setBannerMessage(`Opened project "${next.title}".`);
    window.setTimeout(() => setBannerMessage(''), 4000);
  }, []);

  const handleActiveProjectRenamed = useCallback((newTitle: string) => {
    setHistory((h) => ({ ...h, present: { ...h.present, title: newTitle } }));
  }, []);

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (h.past.length === 0) return h;
      const previous = h.past[h.past.length - 1];
      return {
        present: previous,
        past: h.past.slice(0, -1),
        future: [h.present, ...h.future.slice(0, MAX_HISTORY - 1)],
      };
    });
  }, []);

  const handleRedo = useCallback(() => {
    setHistory((h) => {
      if (h.future.length === 0) return h;
      const next = h.future[0];
      return {
        present: next,
        past: [...h.past.slice(-(MAX_HISTORY - 1)), h.present],
        future: h.future.slice(1),
      };
    });
  }, []);

  // Global Studio shortcuts: Ctrl/Cmd+K (Quick Search), Ctrl/Cmd+Z (Undo), Ctrl/Cmd+Shift+Z / Ctrl+Y (Redo)
  useEffect(() => {
    if (playtestSceneId || showHomeScreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const isMod = e.metaKey || e.ctrlKey;
      if (isMod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickSearchOpen((open) => !open);
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (!isMod && e.key === '?') {
        e.preventDefault();
        setShortcutsOpen((open) => !open);
        return;
      }
      if (!isMod) return;
      if (e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if ((e.key.toLowerCase() === 'z' && e.shiftKey) || e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [playtestSceneId, showHomeScreen, handleUndo, handleRedo]);

  const handleQuickJump = useCallback((target: QuickSearchTarget) => {
    setQuickSearchOpen(false);
    if (target.kind === 'data') {
      setActiveTab('data');
      return;
    }
    if (target.kind === 'achievement') {
      setActiveTab('systems');
      return;
    }
    setActiveTab('scenes');
    if (target.sceneId) {
      setSelectedSceneId(target.sceneId);
    }
    const nonce = Date.now();
    if (target.kind === 'scene') {
      setEditorJump({ nonce, widgetId: null, centerMode: 'layout' });
    } else if (target.kind === 'widget') {
      setEditorJump({ nonce, widgetId: target.widgetId ?? null, centerMode: 'layout' });
    } else if (target.kind === 'scene_event') {
      setEditorJump({ nonce, widgetId: null, centerMode: 'events' });
    } else if (target.kind === 'global_event') {
      setEditorJump({ nonce, widgetId: null, centerMode: 'global_events' });
    } else if (target.kind === 'dialogue') {
      setEditorJump({ nonce, widgetId: null, centerMode: 'dialogue_tree' });
    }
  }, []);

  const handleJumpToHealthIssue = useCallback((issue: ProjectHealthIssue) => {
    if (issue.targetTab === 'audio') {
      setActiveTab('audio');
      return;
    }
    if (issue.targetTab === 'data') {
      setActiveTab('data');
      return;
    }
    if (issue.targetTab === 'systems') {
      setActiveTab('systems');
      return;
    }
    setActiveTab('scenes');
    if (issue.sceneId) {
      setSelectedSceneId(issue.sceneId);
    }
    setEditorJump({
      nonce: Date.now(),
      widgetId: issue.widgetId ?? null,
      centerMode: issue.targetCenterMode ?? 'layout',
    });
  }, []);

  if (showHomeScreen && !playtestSceneId) {
    return (
      <>
        <HomeScreen
          activeProject={project}
          onOpenProject={handleSwitchProject}
          onActiveProjectRenamed={handleActiveProjectRenamed}
          onLibraryChanged={setProjectCount}
        />
        <OfflineIndicator />
        <PWAUpdateToast />
      </>
    );
  }

  return (
    <div className="min-h-screen h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden">
      {/* Top Bar Contract: Zone 1 Brand — Zone 2 concise nav links — Zone 3 1 primary action */}
      <header className="h-14 shrink-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 flex items-center justify-between gap-8">
        <a
          href="#home"
          title="Return to OTG Click Game Maker Home Screen"
          onClick={(e) => {
            e.preventDefault();
            setShowHomeScreen(true);
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0"
        >
          OTG Click Game Maker
        </a>

        <nav aria-label="Studio sections" className="flex items-center gap-6 overflow-x-auto">
          {(
            [
              ['scenes', 'Scenes'],
              ['data', 'Data & Arrays'],
              ['audio', 'Media & Assets'],
              ['systems', 'Systems'],
              ['export', 'Projects & Export'],
              ['guide', 'Guide'],
            ] as const
          ).map(([id, label]) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => setActiveTab(id)}
                className={`relative py-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {label}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-blue-600 dark:bg-blue-400 rounded-full" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0 flex items-center gap-2">
          <button
            type="button"
            data-testid="topbar-quick-find-btn"
            aria-label="Quick Find (Ctrl+K)"
            onClick={() => setQuickSearchOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-600 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Quick Find</span>
            <kbd className="hidden md:inline-block px-1 py-0.5 text-[10px] font-mono rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-400">
              Ctrl+K
            </kbd>
          </button>
          <PWAInstallButton />
          <button
            type="button"
            onClick={() => setPlaytestSceneId(project.startSceneId)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            Playtest Game
          </button>
        </div>
      </header>

      {storageQuotaWarning && (
        <div
          role="alert"
          className="bg-amber-50 dark:bg-amber-950/80 border-b border-amber-300 dark:border-amber-800 px-6 py-2 text-xs font-medium text-amber-900 dark:text-amber-200 flex items-center justify-between gap-3"
        >
          <span>
            Browser offline storage (~5 MB limit) is full — latest changes could not auto-save. Go to Projects &amp; Export to download a .JSON backup or remove large uploaded audio/images in Media &amp; Assets.
          </span>
          <button
            type="button"
            onClick={() => setStorageQuotaWarning(false)}
            className="text-amber-800 dark:text-amber-300 hover:underline shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {bannerMessage && (
        <div
          role="status"
          className="bg-blue-50 dark:bg-blue-950/70 border-b border-blue-200 dark:border-blue-800 px-6 py-2 text-xs font-medium text-blue-900 dark:text-blue-200 flex items-center justify-between"
        >
          <span>{bannerMessage}</span>
          <button
            type="button"
            onClick={() => setBannerMessage('')}
            className="text-blue-700 dark:text-blue-300 hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Active Studio Workspace */}
      <main className="flex-1 min-h-0 flex flex-col overflow-hidden">
        {activeTab === 'scenes' && (
          <SceneEditor
            project={project}
            selectedSceneId={selectedSceneId}
            onSelectScene={setSelectedSceneId}
            onUpdateProject={handleUpdateProject}
            onPlayScene={(sceneId) => setPlaytestSceneId(sceneId)}
            canUndo={past.length > 0}
            canRedo={future.length > 0}
            onUndo={handleUndo}
            onRedo={handleRedo}
            copiedWidget={copiedWidget}
            onCopyWidget={setCopiedWidget}
            onOpenQuickSearch={() => setQuickSearchOpen(true)}
            onOpenShortcuts={() => setShortcutsOpen(true)}
            onOpenProjectManager={() => setProjectManagerOpen(true)}
            projectCount={projectCount}
            studioTheme={studioTheme}
            onChangeStudioTheme={handleChangeStudioTheme}
            externalJump={editorJump}
          />
        )}

        {activeTab === 'data' && (
          <DataManager project={project} onUpdateProject={handleUpdateProject} />
        )}

        {activeTab === 'audio' && (
          <AudioManager project={project} onUpdateProject={handleUpdateProject} />
        )}

        {activeTab === 'systems' && (
          <SystemsAndExport
            sectionMode="systems"
            project={project}
            onUpdateProject={handleUpdateProject}
            onReplaceProject={handleReplaceProject}
            onJumpToIssue={handleJumpToHealthIssue}
          />
        )}

        {activeTab === 'export' && (
          <SystemsAndExport
            sectionMode="export"
            project={project}
            onUpdateProject={handleUpdateProject}
            onReplaceProject={handleReplaceProject}
            onJumpToIssue={handleJumpToHealthIssue}
          />
        )}

        {activeTab === 'guide' && (
          <StudioGuide onNavigateTab={(tab) => setActiveTab(tab)} />
        )}
      </main>

      {/* Multi-Project Manager Modal */}
      {projectManagerOpen && !playtestSceneId && (
        <ProjectManagerModal
          activeProject={project}
          onClose={() => setProjectManagerOpen(false)}
          onSwitchProject={handleSwitchProject}
          onActiveProjectRenamed={handleActiveProjectRenamed}
          onLibraryChanged={setProjectCount}
        />
      )}

      {/* Global Quick Search Modal (Ctrl+K) */}
      {quickSearchOpen && !playtestSceneId && (
        <QuickSearchModal
          project={project}
          onClose={() => setQuickSearchOpen(false)}
          onJump={handleQuickJump}
        />
      )}

      {/* Keyboard Shortcuts Reference Modal (?) */}
      {shortcutsOpen && !playtestSceneId && (
        <KeyboardShortcutsModal onClose={() => setShortcutsOpen(false)} />
      )}

      {/* Playtest Overlay Modal */}
      {playtestSceneId && (
        <GameRuntime
          project={project}
          initialSceneId={playtestSceneId}
          onClose={() => setPlaytestSceneId(null)}
        />
      )}

      <OfflineIndicator />
      <PWAUpdateToast />
    </div>
  );
}
