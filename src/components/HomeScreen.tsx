import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  FolderOpen,
  Gamepad2,
  Monitor,
  Pencil,
  Plus,
  RefreshCw,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { PROJECT_TEMPLATES, createProjectFromTemplate } from '../engine/projectTemplates';
import {
  ENGINE_LAST_SEEN_VERSION_KEY,
  ENGINE_SHORT_VERSION,
  ENGINE_UI_LOCALE_STORAGE_KEY,
  getCurrentEngineVersion,
  getEngineUpdateModalCopy,
  getLatestEngineChangelog,
  resolveEngineUiLocale,
  shouldShowEngineUpdatePopup,
  type EngineUiLocale,
} from '../engine/engineVersion';
import {
  ENGINE_JUST_UPDATED_SESSION_KEY,
  PWA_UPDATE_EVENT,
  applyEngineUpdate,
  checkForEngineUpdate,
  isPwaUpdateAvailable,
  type EngineUpdateCheckStatus,
} from '../engine/pwaController';
import { PWAInstallButton } from './PWAControls';
import {
  cloneProjectWithNewId,
  deleteProjectFromLibrary,
  duplicateProjectInLibrary,
  listSavedProjects,
  loadProjectByIdAsync,
  parseImportedProjectJson,
  persistProject,
  renameProjectInLibrary,
} from '../engine/storage';
import type {
  GameProject,
  ProjectSummary,
  ProjectTemplateId,
  ScreenOrientation,
} from '../engine/types';

interface HomeScreenProps {
  activeProject: GameProject;
  onOpenProject: (project: GameProject) => void;
  onActiveProjectRenamed: (newTitle: string) => void;
  onLibraryChanged: (count: number) => void;
}

function formatUpdatedAt(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return 'Recently saved';
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Recently saved';
  }
}

export function HomeScreen({
  activeProject,
  onOpenProject,
  onActiveProjectRenamed,
  onLibraryChanged,
}: HomeScreenProps) {
  const [panel, setPanel] = useState<'landing' | 'new' | 'load'>('landing');
  const [projects, setProjects] = useState<ProjectSummary[]>(() => {
    persistProject(activeProject);
    return listSavedProjects();
  });
  const [newTitle, setNewTitle] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<ProjectTemplateId>('starter_agency');
  const [selectedOrientation, setSelectedOrientation] = useState<ScreenOrientation>('landscape');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const currentEngineVersion = getCurrentEngineVersion();
  const [updateState, setUpdateState] = useState<'idle' | 'checking' | 'applying' | EngineUpdateCheckStatus>(
    () => (isPwaUpdateAvailable() ? 'update-ready' : 'idle'),
  );
  const [updateMessage, setUpdateMessage] = useState<string>(() =>
    isPwaUpdateAvailable()
      ? 'A newer version of the game engine is ready to install.'
      : '',
  );
  const [uiLocale, setUiLocale] = useState<EngineUiLocale>(() => {
    let savedLocale: string | null = null;
    if (typeof window !== 'undefined') {
      try {
        savedLocale = window.localStorage.getItem(ENGINE_UI_LOCALE_STORAGE_KEY);
      } catch {
        // Ignore storage read errors
      }
    }
    return resolveEngineUiLocale({
      savedLocale,
      projectLanguage:
        activeProject.defaultSettings?.language || activeProject.localization?.defaultLang,
      browserLanguage: typeof navigator !== 'undefined' ? navigator.language : null,
      browserLanguages: typeof navigator !== 'undefined' ? navigator.languages : null,
    });
  });
  const handleSelectUiLocale = (nextLocale: EngineUiLocale) => {
    setUiLocale(nextLocale);
    try {
      window.localStorage.setItem(ENGINE_UI_LOCALE_STORAGE_KEY, nextLocale);
    } catch {
      // Ignore storage write errors
    }
  };
  const modalCopy = getEngineUpdateModalCopy(uiLocale, ENGINE_SHORT_VERSION);
  const latestChangelog = getLatestEngineChangelog(3, uiLocale);
  const [showWhatsNewModal, setShowWhatsNewModal] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    let justUpdated = false;
    let lastSeen: string | null = null;
    try {
      justUpdated = window.sessionStorage.getItem(ENGINE_JUST_UPDATED_SESSION_KEY) === '1';
      lastSeen = window.localStorage.getItem(ENGINE_LAST_SEEN_VERSION_KEY);
    } catch {
      // Ignore storage access errors
    }
    if (justUpdated) return true;
    const shouldShow = shouldShowEngineUpdatePopup(
      currentEngineVersion.version,
      lastSeen,
      window.location.search,
    );
    if (!shouldShow && !lastSeen) {
      try {
        window.localStorage.setItem(ENGINE_LAST_SEEN_VERSION_KEY, currentEngineVersion.version);
      } catch {
        // Ignore storage write errors
      }
    }
    return shouldShow;
  });

  const handleDismissWhatsNew = () => {
    setShowWhatsNewModal(false);
    try {
      window.localStorage.setItem(ENGINE_LAST_SEEN_VERSION_KEY, currentEngineVersion.version);
      window.sessionStorage.removeItem(ENGINE_JUST_UPDATED_SESSION_KEY);
      if (typeof window !== 'undefined' && window.location.search.includes('engine_updated=')) {
        const nextUrl = new URL(window.location.href);
        nextUrl.searchParams.delete('engine_updated');
        window.history.replaceState({}, '', nextUrl.toString());
      }
    } catch {
      // Ignore storage/history errors
    }
  };

  useEffect(() => {
    const onNeedRefresh = () => {
      setUpdateState('update-ready');
      setUpdateMessage('A newer version of the game engine is ready to install.');
    };
    window.addEventListener(PWA_UPDATE_EVENT, onNeedRefresh);
    return () => window.removeEventListener(PWA_UPDATE_EVENT, onNeedRefresh);
  }, []);

  const handleCheckOrUpdateEngine = async () => {
    if (updateState === 'checking' || updateState === 'applying') return;
    if (updateState === 'update-ready') {
      setUpdateState('applying');
      setUpdateMessage('Updating engine and reloading…');
      await applyEngineUpdate();
      return;
    }
    setUpdateState('checking');
    setUpdateMessage('Checking for the latest engine version…');
    const result = await checkForEngineUpdate();
    setUpdateState(result.status);
    setUpdateMessage(result.message);
  };

  const handleForceRefreshEngine = async () => {
    if (updateState === 'applying') return;
    setUpdateState('applying');
    setUpdateMessage('Refreshing cached engine files and reloading…');
    await applyEngineUpdate({ forceClearCache: true });
  };

  const refreshProjects = () => {
    const next = listSavedProjects();
    setProjects(next);
    onLibraryChanged(next.length);
    return next;
  };

  const handleCreateNewProject = () => {
    const rawTemplate = createProjectFromTemplate(selectedTemplate);
    const base = cloneProjectWithNewId(
      rawTemplate,
      newTitle.trim() || rawTemplate.title,
    );
    const created: GameProject = {
      ...base,
      screenOrientation: selectedOrientation,
      itchWidth: selectedOrientation === 'portrait' ? 540 : 1280,
      itchHeight: selectedOrientation === 'portrait' ? 960 : 720,
      exportPolish: {
        ...(base.exportPolish ?? {
          splashEnabled: true,
          aspectRatioMode: 'responsive',
          hapticFeedback: false,
          lockPinchZoom: true,
        }),
        aspectRatioMode: selectedOrientation === 'portrait' ? '9:16' : 'responsive',
      },
    };
    persistProject(created);
    refreshProjects();
    onOpenProject(created);
  };

  const handleLoadSaved = async (id: string) => {
    if (id === activeProject.id) {
      onOpenProject(activeProject);
      return;
    }
    const loaded = await loadProjectByIdAsync(id);
    if (!loaded) {
      setErrorMessage('Could not load saved project from browser storage.');
      return;
    }
    persistProject(loaded);
    onOpenProject(loaded);
  };

  const handleImportJsonFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseImportedProjectJson(text);
      if (!parsed.ok) {
        setErrorMessage(parsed.error);
        setNotice('');
        return;
      }
      persistProject(parsed.project);
      refreshProjects();
      setErrorMessage('');
      onOpenProject(parsed.project);
    };
    reader.readAsText(file);
  };

  const handleCommitRename = (id: string) => {
    const trimmed = renameDraft.trim();
    if (!trimmed) return;
    const nextList = renameProjectInLibrary(id, trimmed);
    setProjects(nextList);
    onLibraryChanged(nextList.length);
    if (id === activeProject.id) {
      onActiveProjectRenamed(trimmed);
    }
    setRenamingId(null);
    setNotice(`Renamed project to "${trimmed}".`);
    setErrorMessage('');
  };

  const handleDuplicate = (id: string) => {
    const copy = duplicateProjectInLibrary(id, activeProject);
    if (!copy) return;
    refreshProjects();
    setNotice(`Duplicated project as "${copy.title}".`);
    setErrorMessage('');
  };

  const handleDelete = (id: string) => {
    if (projects.length <= 1) return;
    const nextList = deleteProjectFromLibrary(id);
    setProjects(nextList);
    onLibraryChanged(nextList.length);
    setConfirmDeleteId(null);
    setNotice('Deleted project from offline library.');
  };

  return (
    <div
      data-testid="home-screen"
      className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
    >
      {/* Clean Top Bar */}
      <header className="h-14 shrink-0 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 flex items-center justify-between gap-6">
        <div className="inline-flex items-center gap-2.5 min-w-0">
          <div className="h-8 w-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
            <Gamepad2 className="h-4 w-4" aria-hidden="true" />
          </div>
          <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap truncate">
            OTG Click Game Maker
          </span>
        </div>
        <PWAInstallButton />
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-3xl space-y-8">
          {panel === 'landing' && (
            <div className="text-center space-y-8">
              <div className="space-y-3">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Offline No-Code Game Studio · HTML5 &amp; itch.io Ready
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  OTG Click Game Maker
                </h1>
                <p className="max-w-xl mx-auto text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                  Create click, management, agency, and visual dialogue games visually—with scenes, event sheets, arrays, portraits, and one-click standalone export.
                </p>
              </div>

              {/* Primary Home Actions: New Project & Load Project */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl mx-auto">
                <button
                  type="button"
                  data-testid="home-new-project-btn"
                  onClick={() => {
                    setPanel('new');
                    setErrorMessage('');
                    setNotice('');
                  }}
                  className="group flex flex-col items-start text-left gap-3 rounded-xl border border-blue-600 bg-blue-600 hover:bg-blue-500 text-white p-6 transition-colors cursor-pointer"
                >
                  <div className="h-10 w-10 rounded-lg bg-white/15 flex items-center justify-center">
                    <Plus className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <div className="font-display text-lg font-bold flex items-center gap-2">
                      New Project
                      <ArrowRight className="h-4 w-4 opacity-80 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                    </div>
                    <p className="text-xs text-white/85 leading-relaxed">
                      Start from a blank canvas or a playable starter genre template.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  data-testid="home-load-project-btn"
                  onClick={() => {
                    refreshProjects();
                    setPanel('load');
                    setErrorMessage('');
                    setNotice('');
                  }}
                  className="group flex flex-col items-start text-left gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 dark:hover:border-blue-400 text-slate-900 dark:text-slate-100 p-6 transition-colors cursor-pointer"
                >
                  <div className="h-10 w-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <FolderOpen className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <div className="font-display text-lg font-bold flex items-center gap-2">
                      Load Project
                      <ArrowRight className="h-4 w-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed tabular-nums">
                      Open one of {projects.length} saved browser project{projects.length === 1 ? '' : 's'} or import a .JSON backup.
                    </p>
                  </div>
                </button>
              </div>

              {/* Manual Game Engine Update Check */}
              <div className="max-w-xl mx-auto space-y-2">
                <button
                  type="button"
                  data-testid="home-update-engine-btn"
                  disabled={updateState === 'checking' || updateState === 'applying'}
                  onClick={() => {
                    void handleCheckOrUpdateEngine();
                  }}
                  className={`w-full flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer disabled:opacity-70 disabled:cursor-wait ${
                    updateState === 'update-ready'
                      ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/40 text-slate-900 dark:text-slate-100 hover:bg-blue-100/70 dark:hover:bg-blue-950/60'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 dark:hover:border-blue-400 text-slate-900 dark:text-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                        updateState === 'up-to-date'
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : updateState === 'update-ready'
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400'
                      }`}
                    >
                      {updateState === 'up-to-date' ? (
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <RefreshCw
                          className={`h-4 w-4 ${
                            updateState === 'checking' || updateState === 'applying' ? 'animate-spin' : ''
                          }`}
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                        <span className="truncate">
                          {updateState === 'checking'
                            ? 'Checking for Engine Updates…'
                            : updateState === 'applying'
                              ? 'Updating Game Engine…'
                              : updateState === 'update-ready'
                                ? 'Update Available — Install & Reload'
                                : updateState === 'up-to-date'
                                  ? 'Engine is Up to Date'
                                  : 'Update Game Engine'}
                        </span>
                        <span
                          data-testid="home-engine-version"
                          className="shrink-0 font-mono text-[11px] font-medium text-slate-500 dark:text-slate-400"
                        >
                          {ENGINE_SHORT_VERSION}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
                        {updateMessage || `Running ${currentEngineVersion.releaseLabel}.`}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-md ${
                      updateState === 'update-ready'
                        ? 'bg-blue-600 text-white'
                        : 'text-blue-600 dark:text-blue-400'
                    }`}
                  >
                    {updateState === 'checking'
                      ? 'Checking…'
                      : updateState === 'applying'
                        ? 'Reloading…'
                        : updateState === 'update-ready'
                          ? 'Update Now'
                          : updateState === 'up-to-date'
                            ? 'Check Again'
                            : 'Check Now'}
                  </span>
                </button>

                <div
                  role="status"
                  data-testid="home-update-status"
                  className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-slate-500 dark:text-slate-400"
                >
                  <span>
                    {updateState === 'up-to-date'
                      ? 'Using GitHub Pages or an installed app? Push & deploy first, then tap Force refresh cache.'
                      : 'Checks for newer builds without deleting your saved projects.'}
                  </span>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      data-testid="open-whats-new-btn"
                      onClick={() => setShowWhatsNewModal(true)}
                      className="font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:underline underline-offset-4 cursor-pointer"
                    >
                      What&apos;s New ({ENGINE_SHORT_VERSION})
                    </button>
                    <button
                      type="button"
                      data-testid="home-force-refresh-btn"
                      disabled={updateState === 'applying'}
                      onClick={() => {
                        void handleForceRefreshEngine();
                      }}
                      className="font-semibold text-blue-600 dark:text-blue-400 hover:underline underline-offset-4 cursor-pointer disabled:opacity-50"
                    >
                      Force refresh cache
                    </button>
                  </div>
                </div>
              </div>

              {/* Quiet Resume Link */}
              <div className="pt-2">
                <button
                  type="button"
                  data-testid="home-resume-btn"
                  onClick={() => onOpenProject(activeProject)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
                >
                  <span>Continue last session:</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100 underline underline-offset-4">
                    {activeProject.title}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {panel === 'new' && (
            <section
              data-testid="home-new-panel"
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6"
            >
              <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <button
                    type="button"
                    onClick={() => setPanel('landing')}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 mb-1 cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    Back to Home
                  </button>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
                    New Project
                  </h2>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Saved automatically offline
                </span>
              </div>

              <div>
                <label
                  htmlFor="home-new-project-title"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Project Title
                </label>
                <input
                  id="home-new-project-title"
                  data-testid="home-new-title-input"
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCreateNewProject();
                  }}
                  placeholder="e.g., Starlight Chronicles, Neon Diner, Sky Guild..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Starter Template
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PROJECT_TEMPLATES.map((tpl) => {
                    const selected = selectedTemplate === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        data-testid={`home-template-${tpl.id}`}
                        onClick={() => {
                          setSelectedTemplate(tpl.id);
                          setSelectedOrientation(tpl.preferredOrientation ?? 'landscape');
                        }}
                        className={`text-left rounded-xl border p-4 transition-colors cursor-pointer ${
                          selected
                            ? 'border-blue-600 dark:border-blue-400 bg-blue-50/70 dark:bg-blue-950/50'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-slate-900 dark:text-slate-100">
                            {tpl.name}
                          </span>
                          <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400">
                            {tpl.genre}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          {tpl.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Game Screen Orientation
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Game screen orientation">
                  {(
                    [
                      {
                        id: 'landscape',
                        label: 'Landscape (Widescreen)',
                        detail: '1280 × 720 · Best for desktop, management sims & visual novels',
                      },
                      {
                        id: 'portrait',
                        label: 'Portrait (Vertical)',
                        detail: '540 × 960 · Best for mobile clickers, card games & vertical stories',
                      },
                    ] as const
                  ).map((opt) => {
                    const active = selectedOrientation === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        data-testid={`home-orientation-${opt.id}`}
                        onClick={() => setSelectedOrientation(opt.id)}
                        className={`flex items-start gap-3 text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${
                          active
                            ? 'border-blue-600 dark:border-blue-400 bg-blue-50/70 dark:bg-blue-950/50'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="h-8 w-8 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                          {opt.id === 'landscape' ? (
                            <Monitor className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Smartphone className="h-4 w-4" aria-hidden="true" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                            {opt.label}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                            {opt.detail}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setPanel('landing')}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  data-testid="home-create-project-btn"
                  onClick={handleCreateNewProject}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Create &amp; Open Project
                </button>
              </div>
            </section>
          )}

          {panel === 'load' && (
            <section
              data-testid="home-load-panel"
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <button
                    type="button"
                    onClick={() => setPanel('landing')}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 mb-1 cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    Back to Home
                  </button>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
                    Load Project
                  </h2>
                </div>

                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors cursor-pointer">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  Import .JSON File
                  <input
                    type="file"
                    accept=".json,application/json"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImportJsonFile(file);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/60 px-3.5 py-2.5 text-xs font-medium text-red-800 dark:text-red-200"
                >
                  {errorMessage}
                </div>
              )}

              {notice && (
                <div
                  role="status"
                  className="rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 px-3.5 py-2.5 text-xs font-medium text-blue-800 dark:text-blue-200"
                >
                  {notice}
                </div>
              )}

              <div className="space-y-2.5 max-h-[50vh] overflow-y-auto pr-1" data-testid="home-saved-list">
                {projects.map((p) => {
                  const isCurrent = p.id === activeProject.id;
                  const isRenaming = renamingId === p.id;
                  const isConfirming = confirmDeleteId === p.id;

                  return (
                    <div
                      key={p.id}
                      className={`rounded-xl border p-4 transition-colors ${
                        isCurrent
                          ? 'border-blue-500/70 bg-blue-50/50 dark:bg-blue-950/30'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          {isRenaming ? (
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                autoFocus
                                aria-label="Rename project"
                                value={renameDraft}
                                onChange={(e) => setRenameDraft(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleCommitRename(p.id);
                                  if (e.key === 'Escape') setRenamingId(null);
                                }}
                                className="flex-1 rounded-lg border border-blue-500 bg-white dark:bg-slate-800 px-2.5 py-1 text-sm font-semibold text-slate-900 dark:text-slate-100"
                              />
                              <button
                                type="button"
                                onClick={() => handleCommitRename(p.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 cursor-pointer"
                              >
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setRenamingId(null)}
                                className="px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="font-display text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                              {p.title}
                              {isCurrent && (
                                <span className="ml-2 font-body text-[11px] font-medium text-blue-600 dark:text-blue-400">
                                  · Last opened
                                </span>
                              )}
                            </div>
                          )}
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            <span>{p.sceneCount} scenes</span>
                            <span aria-hidden="true">·</span>
                            <span>{p.author || 'Indie Creator'}</span>
                            <span aria-hidden="true">·</span>
                            <span>{formatUpdatedAt(p.updatedAtIso)}</span>
                          </div>
                        </div>

                        {!isRenaming && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              data-testid={`home-open-${p.id}`}
                              onClick={() => handleLoadSaved(p.id)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                              Open
                            </button>
                            <button
                              type="button"
                              aria-label={`Rename ${p.title}`}
                              title="Rename project"
                              onClick={() => {
                                setRenamingId(p.id);
                                setRenameDraft(p.title);
                                setConfirmDeleteId(null);
                              }}
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Duplicate ${p.title}`}
                              title="Duplicate project"
                              onClick={() => handleDuplicate(p.id)}
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            {projects.length > 1 && (
                              <button
                                type="button"
                                aria-label={`Delete ${p.title}`}
                                title="Delete project"
                                onClick={() =>
                                  setConfirmDeleteId((cur) => (cur === p.id ? null : p.id))
                                }
                                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-red-600 hover:border-red-300 dark:hover:border-red-800 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      {isConfirming && (
                        <div className="mt-3 pt-2.5 border-t border-red-200 dark:border-red-900/60 flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-red-700 dark:text-red-400">
                            Delete project permanently?
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleDelete(p.id)}
                              className="px-2.5 py-1 rounded bg-red-600 text-white font-semibold hover:bg-red-700 cursor-pointer"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Engine Update "What's New" Confirmation Popup (max 3 latest versions) */}
      {showWhatsNewModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="whats-new-modal-title"
          data-testid="engine-whats-new-modal"
          data-locale={uiLocale}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="h-9 w-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="whats-new-modal-title"
                    className="font-display text-lg font-bold text-slate-900 dark:text-slate-100"
                  >
                    {modalCopy.heading}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    {modalCopy.subtitle}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <div
                  data-testid="whats-new-lang-toggle"
                  className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-[11px] font-semibold"
                >
                  <button
                    type="button"
                    data-testid="whats-new-lang-en"
                    aria-pressed={uiLocale === 'en'}
                    onClick={() => handleSelectUiLocale('en')}
                    className={`px-2 py-0.5 rounded-md cursor-pointer ${
                      uiLocale === 'en'
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    data-testid="whats-new-lang-id"
                    aria-pressed={uiLocale === 'id'}
                    onClick={() => handleSelectUiLocale('id')}
                    className={`px-2 py-0.5 rounded-md cursor-pointer ${
                      uiLocale === 'id'
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    ID
                  </button>
                </div>
                <button
                  type="button"
                  aria-label={modalCopy.closeAriaLabel}
                  onClick={handleDismissWhatsNew}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="px-6 py-4 overflow-y-auto space-y-4">
              {latestChangelog.map((entry, idx) => (
                <div
                  key={entry.version}
                  data-testid={`whats-new-version-${entry.shortVersion}`}
                  className={`rounded-xl border p-4 space-y-2 ${
                    idx === 0
                      ? 'border-blue-300 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/30'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`font-mono text-xs font-bold px-2 py-0.5 rounded-md shrink-0 ${
                          idx === 0
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {entry.shortVersion}
                      </span>
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                        {entry.title}
                      </span>
                    </div>
                    {idx === 0 && (
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400 shrink-0">
                        {modalCopy.latestBadge}
                      </span>
                    )}
                  </div>
                  <ul className="space-y-1.5 pl-4 list-disc text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {entry.highlights.map((item, hIdx) => (
                      <li key={hIdx}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex items-center justify-end">
              <button
                type="button"
                data-testid="whats-new-confirm-btn"
                onClick={handleDismissWhatsNew}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                {modalCopy.confirmButton}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
