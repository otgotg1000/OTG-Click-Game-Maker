import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  Copy,
  Download,
  FileCode,
  FolderOpen,
  Globe,
  Monitor,
  Palette,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Smartphone,
  Trash2,
  Trophy,
  Upload,
} from 'lucide-react';
import { csvToLocalization, localizationToCsv } from '../engine/csvUtils';
import { createDefaultProject } from '../engine/defaultProject';
import {
  exportItchIoZip,
  exportProjectJsonFile,
  exportStandaloneHtmlFile,
} from '../engine/itchExporter';
import {
  ALL_PRESET_THEME_IDS,
  BUILT_IN_FONTS,
  DEFAULT_EXPORT_POLISH,
  DEFAULT_LOCALIZATION,
  DEFAULT_OFFLINE_PROGRESS,
  DEFAULT_THEME_PRESETS,
  THEME_PRESET_LABELS,
  addAllPresetThemes,
  calculateAgeFromDob,
  calculateOfflineProgress,
  createInitialRuntimeState,
  formatMoney,
  formatRealLifeDate,
  getContrastTextColor,
  getDesktopUiScaleSliderState,
  getGlassStageBackdrop,
  getGlassSurfaceCssProps,
  getMobileUiScaleSliderState,
  getTodayIsoDate,
  isDarkGameTheme,
  isGlassTheme,
  isPresetThemeSaved,
  resolveBaselineResolutionPreset,
  resolveGameStageConfig,
  SCREEN_RESOLUTION_OPTIONS,
  togglePresetInGameThemes,
} from '../engine/logic';
import {
  type ProjectHealthIssue,
  type ProjectHealthReport,
  validateGameProject,
} from '../engine/projectHealth';
import { PROJECT_TEMPLATES, createProjectFromTemplate } from '../engine/projectTemplates';
import {
  deleteProjectFromLibrary,
  listSavedProjects,
  loadProjectById,
  parseImportedProjectJson,
  persistProject,
} from '../engine/storage';
import { FileUploadButton } from './FileUploadButton';
import { InsertVariableButton } from './InsertVariableButton';
import { StorageUsageBar } from './StorageUsageBar';
import type {
  AchievementDef,
  ConditionOperator,
  ExportPolishConfig,
  FontFamilyOption,
  FontSizeOption,
  GameProject,
  GameThemeConfig,
  NamedGameTheme,
  OfflineProgressConfig,
  ProjectSummary,
  ProjectTemplateId,
  ResolutionOption,
  ScreenOrientation,
  SfxPresetId,
  ThemePresetId,
} from '../engine/types';

interface SystemsAndExportProps {
  project: GameProject;
  onUpdateProject: (updater: (prev: GameProject) => GameProject) => void;
  onReplaceProject: (next: GameProject) => void;
  onJumpToIssue?: (issue: ProjectHealthIssue) => void;
  sectionMode?: 'all' | 'systems' | 'export';
}

export function SystemsAndExport({
  project,
  onUpdateProject,
  onReplaceProject,
  onJumpToIssue,
  sectionMode = 'all',
}: SystemsAndExportProps) {
  const showProjectsAndExport = sectionMode !== 'systems';
  const showSystems = sectionMode !== 'export';
  const [testAmount, setTestAmount] = useState<number>(1_250_000_000);
  const [testDob, setTestDob] = useState<string>('18-05-1999');
  const [exportStatus, setExportStatus] = useState<string>('');
  const [busy, setBusy] = useState<boolean>(false);
  const [savedProjects, setSavedProjects] = useState<ProjectSummary[]>(() => listSavedProjects());
  const [newLangCode, setNewLangCode] = useState('');
  const [newLangLabel, setNewLangLabel] = useState('');
  const [newLocKey, setNewLocKey] = useState('');
  const [newThemeName, setNewThemeName] = useState('');
  const [themePickerOpen, setThemePickerOpen] = useState(false);
  const [healthReport, setHealthReport] = useState<ProjectHealthReport | null>(null);

  const todayIso = getTodayIsoDate();
  const sampleAge = calculateAgeFromDob(testDob, todayIso);
  const theme: GameThemeConfig = project.theme ?? DEFAULT_THEME_PRESETS.light;
  const savedGameThemes: NamedGameTheme[] = project.gameThemes ?? [];
  const localization = project.localization ?? DEFAULT_LOCALIZATION;
  const exportPolish: ExportPolishConfig = {
    ...DEFAULT_EXPORT_POLISH,
    ...(project.exportPolish ?? {}),
  };
  const achievements = project.achievements ?? [];

  const updateExportPolish = (patch: Partial<ExportPolishConfig>) => {
    onUpdateProject((p) => ({
      ...p,
      exportPolish: {
        ...DEFAULT_EXPORT_POLISH,
        ...(p.exportPolish ?? {}),
        ...patch,
      },
    }));
  };

  const handleUploadFavicon = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateExportPolish({ faviconUrl: reader.result });
        setExportStatus(`Updated custom game favicon (${file.name}).`);
      }
    };
    reader.readAsDataURL(file);
  };

  const refreshLibrary = () => setSavedProjects(listSavedProjects());

  const handleDownloadZip = async () => {
    setBusy(true);
    setExportStatus('Bundling offline runtime and inlining artwork for itch.io...');
    try {
      const result = await exportItchIoZip(project);
      setExportStatus(
        `Downloaded ${result.filename} (${result.sizeKb} KB). Upload this ZIP directly to itch.io and check "This file will be played in the browser".`,
      );
    } catch {
      setExportStatus('Export failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadHtml = async () => {
    setBusy(true);
    setExportStatus('Building single-file offline HTML5 build...');
    try {
      const result = await exportStandaloneHtmlFile(project);
      setExportStatus(`Downloaded ${result.filename} (${result.sizeKb} KB). Double-click to play offline in any browser.`);
    } catch {
      setExportStatus('Standalone HTML export failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleImportJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = parseImportedProjectJson(String(reader.result || ''));
      if (!res.ok) {
        setExportStatus(res.error);
        return;
      }
      persistProject(res.project);
      onReplaceProject(res.project);
      refreshLibrary();
      setExportStatus(`Imported project "${res.project.title}" (${res.project.scenes.length} scenes).`);
    };
    reader.readAsText(file);
  };

  const handleCreateFromTemplate = (tplId: ProjectTemplateId) => {
    const fresh = createProjectFromTemplate(tplId);
    persistProject(fresh);
    onReplaceProject(fresh);
    refreshLibrary();
    setExportStatus(`Created new offline project "${fresh.title}" from template.`);
  };

  const handleSwitchProject = (projectId: string) => {
    if (projectId === project.id) return;
    const loaded = loadProjectById(projectId);
    if (loaded) {
      onReplaceProject(loaded);
      setExportStatus(`Switched active workspace to "${loaded.title}".`);
    }
  };

  const handleDuplicateCurrent = () => {
    const copy: GameProject = {
      ...JSON.parse(JSON.stringify(project)),
      id: `proj_copy_${Date.now().toString(36)}`,
      title: `${project.title} (Copy)`,
    };
    persistProject(copy);
    onReplaceProject(copy);
    refreshLibrary();
    setExportStatus(`Duplicated project as "${copy.title}".`);
  };

  const handleDeleteProject = (projectId: string) => {
    if (projectId === project.id) return;
    const updated = deleteProjectFromLibrary(projectId);
    setSavedProjects(updated);
    setExportStatus('Removed project from offline library.');
  };

  const applyThemePreset = (preset: ThemePresetId) => {
    onUpdateProject((p) => ({
      ...p,
      theme: { ...DEFAULT_THEME_PRESETS[preset] },
    }));
  };

  const updateThemeField = <K extends keyof GameThemeConfig>(key: K, value: GameThemeConfig[K]) => {
    onUpdateProject((p) => ({
      ...p,
      theme: { ...(p.theme ?? DEFAULT_THEME_PRESETS.light), [key]: value },
    }));
  };

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div data-testid={`workspace-header-${sectionMode}`}>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {sectionMode === 'export'
              ? 'Projects & HTML5 Export'
              : sectionMode === 'systems'
                ? 'Game Systems, Themes & Settings'
                : 'Projects, Themes, Systems & itch.io Export'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            {sectionMode === 'export'
              ? 'Switch between multiple offline games, launch starter templates, back up .JSON files, and export standalone HTML5 builds for itch.io.'
              : sectionMode === 'systems'
                ? 'Customize your game’s visual theme, achievements, monetary formatting, real-life calendar, localization, and default player settings.'
                : 'Switch between multiple offline games, customize your game’s visual theme, tune money & date systems, and export a standalone itch.io HTML5 package.'}
          </p>
        </div>

        {exportStatus && (
          <div role="status" className="rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 px-4 py-3 text-sm text-blue-900 dark:text-blue-100 flex items-center justify-between gap-3">
            <span>{exportStatus}</span>
            <button type="button" onClick={() => setExportStatus('')} className="text-xs font-semibold text-blue-700 dark:text-blue-300 hover:underline cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {showProjectsAndExport && <StorageUsageBar project={project} />}

        {/* Multi-Project Manager & Genre Templates */}
        {showProjectsAndExport && (
        <section data-testid="section-multi-project-manager" className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FolderOpen className="h-5 w-5 text-blue-600" aria-hidden="true" />
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Offline Multi-Project Manager & Templates</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  All projects are stored offline in your browser. Switch projects or launch a new genre template anytime.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  exportProjectJsonFile(project);
                  setExportStatus(`Exported editable backup "${project.title}.json" to your device.`);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Backup .JSON
              </button>
              <FileUploadButton
                accept=".json,application/json"
                onSelectFile={(f) => handleImportJson(f)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                Import .JSON
              </FileUploadButton>
              <button
                type="button"
                onClick={handleDuplicateCurrent}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Duplicate Project
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Saved Projects List */}
            <div className="lg:col-span-5 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Your Saved Projects ({savedProjects.length})
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 max-h-60 overflow-y-auto">
                {savedProjects.map((item) => {
                  const isCurrent = item.id === project.id;
                  return (
                    <div
                      key={item.id}
                      className={`px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                        isCurrent ? 'bg-blue-50/70 dark:bg-blue-950/50' : 'bg-white dark:bg-slate-900'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSwitchProject(item.id)}
                        className="text-left min-w-0 flex-1 cursor-pointer"
                      >
                        <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                          {item.title} {isCurrent && <span className="text-blue-700 dark:text-blue-300 font-semibold">(Active)</span>}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {item.sceneCount} scenes · {item.author}
                        </div>
                      </button>
                      {!isCurrent && (
                        <button
                          type="button"
                          aria-label={`Delete project ${item.title}`}
                          onClick={() => handleDeleteProject(item.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Starter Genre Templates */}
            <div className="lg:col-span-7 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Start New Game from Template
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {PROJECT_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleCreateFromTemplate(tpl.id)}
                    className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/70 hover:bg-white dark:hover:bg-slate-800 hover:border-blue-400 p-3.5 transition-colors cursor-pointer space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{tpl.name}</span>
                      <Plus className="h-3.5 w-3.5 text-blue-600 shrink-0" aria-hidden="true" />
                    </div>
                    <div className="text-[11px] font-semibold text-blue-700 dark:text-blue-300">{tpl.genre}</div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">{tpl.description}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
        )}

        {/* Per-Game Theme & Color Palette Customizer */}
        {showSystems && (
        <section data-testid="section-game-theme" className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-blue-600" aria-hidden="true" />
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Game Theme & Visual Palette Customizer</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Sets the base theme for Playtest and exported itch.io builds. Individual widgets can still override their own base color, text color, font, and transparency.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {ALL_PRESET_THEME_IDS.map((presetId) => {
                const preset = DEFAULT_THEME_PRESETS[presetId];
                const label = THEME_PRESET_LABELS[presetId] || presetId;
                return (
                  <button
                    key={presetId}
                    type="button"
                    data-testid={`game-theme-${presetId}`}
                    onClick={() => applyThemePreset(presetId)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold border transition-colors cursor-pointer ${
                      theme.preset === presetId
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-black/15 dark:border-white/25 shrink-0"
                      style={{
                        background: preset.secondaryAccentColor
                          ? `linear-gradient(135deg, ${preset.backgroundColor} 40%, ${preset.accentColor} 40% 72%, ${preset.secondaryAccentColor} 72%)`
                          : `linear-gradient(135deg, ${preset.backgroundColor} 50%, ${preset.accentColor} 50%)`,
                      }}
                      aria-hidden="true"
                    />
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <label className="space-y-1">
                <span className="block font-semibold text-slate-700 dark:text-slate-300">Accent 1 / Primary</span>
                <div className="flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1.5 bg-white dark:bg-slate-900">
                  <input
                    type="color"
                    aria-label="Accent 1 / Primary"
                    value={theme.accentColor}
                    onChange={(e) => updateThemeField('accentColor', e.target.value)}
                    className="h-6 w-8 rounded border-0 cursor-pointer"
                  />
                  <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400">{theme.accentColor}</span>
                </div>
              </label>

              <label className="space-y-1">
                <span className="block font-semibold text-slate-700 dark:text-slate-300">Accent 2 / Secondary</span>
                <div className="flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1.5 bg-white dark:bg-slate-900">
                  <input
                    type="color"
                    aria-label="Accent 2 / Secondary"
                    data-testid="game-theme-secondary-accent"
                    value={theme.secondaryAccentColor || theme.accentColor}
                    onChange={(e) => updateThemeField('secondaryAccentColor', e.target.value)}
                    className="h-6 w-8 rounded border-0 cursor-pointer"
                  />
                  <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
                    {theme.secondaryAccentColor || theme.accentColor}
                  </span>
                </div>
              </label>

              <label className="space-y-1">
                <span className="block font-semibold text-slate-700 dark:text-slate-300">Stage Background</span>
                <div className="flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1.5 bg-white dark:bg-slate-900">
                  <input
                    type="color"
                    aria-label="Stage Background"
                    value={theme.backgroundColor}
                    onChange={(e) => updateThemeField('backgroundColor', e.target.value)}
                    className="h-6 w-8 rounded border-0 cursor-pointer"
                  />
                  <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400">{theme.backgroundColor}</span>
                </div>
              </label>

              <label className="space-y-1">
                <span className="block font-semibold text-slate-700 dark:text-slate-300">Card / Panel Surface</span>
                <div className="flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1.5 bg-white dark:bg-slate-900">
                  <input
                    type="color"
                    aria-label="Card / Panel Surface"
                    value={theme.surfaceColor}
                    onChange={(e) => updateThemeField('surfaceColor', e.target.value)}
                    className="h-6 w-8 rounded border-0 cursor-pointer"
                  />
                  <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400">{theme.surfaceColor}</span>
                </div>
              </label>

              <label className="space-y-1">
                <span className="block font-semibold text-slate-700 dark:text-slate-300">Base Text Color</span>
                <div className="flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1.5 bg-white dark:bg-slate-900">
                  <input
                    type="color"
                    aria-label="Base Text Color"
                    value={theme.textColor}
                    onChange={(e) => updateThemeField('textColor', e.target.value)}
                    className="h-6 w-8 rounded border-0 cursor-pointer"
                  />
                  <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400">{theme.textColor}</span>
                </div>
              </label>

              <label className="space-y-1">
                <span className="block font-semibold text-slate-700 dark:text-slate-300">Corner Style</span>
                <select
                  value={theme.borderRadius}
                  onChange={(e) => updateThemeField('borderRadius', e.target.value as GameThemeConfig['borderRadius'])}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
                >
                  <option value="sharp">Sharp (4px)</option>
                  <option value="rounded">Rounded (12px)</option>
                  <option value="pill">Soft (20px)</option>
                </select>
              </label>

              {/* Glassmorphism UI Style Toggle */}
              <div className="sm:col-span-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 p-3 flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    data-testid="game-theme-glass-toggle"
                    checked={isGlassTheme(theme)}
                    onChange={(e) => {
                      const nextGlass = e.target.checked;
                      onUpdateProject((p) => ({
                        ...p,
                        theme: {
                          ...(p.theme ?? DEFAULT_THEME_PRESETS.light),
                          glassmorphism: nextGlass,
                          glassBlurPx: p.theme?.glassBlurPx ?? 16,
                        },
                      }));
                    }}
                    className="h-4 w-4 accent-blue-600 cursor-pointer"
                  />
                  <div>
                    <span className="block font-semibold text-slate-800 dark:text-slate-100">
                      Glassmorphism UI (Frosted Glass Panels &amp; Cards)
                    </span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                      Applies translucent blur, luminous borders, and an ambient backdrop across your game.
                    </span>
                  </div>
                </label>
                {isGlassTheme(theme) && (
                  <label className="flex items-center gap-2 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    <span>Blur ({theme.glassBlurPx ?? 16}px)</span>
                    <input
                      type="range"
                      data-testid="game-theme-glass-blur"
                      min={6}
                      max={28}
                      step={2}
                      value={theme.glassBlurPx ?? 16}
                      onChange={(e) => updateThemeField('glassBlurPx', Number(e.target.value))}
                      className="w-24 accent-blue-600 cursor-pointer"
                    />
                  </label>
                )}
              </div>
            </div>

            {/* Live Mini Theme Preview */}
            <div
              data-testid="theme-preview-stage"
              className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3"
              style={{
                background: getGlassStageBackdrop(theme) ?? theme.backgroundColor,
                color: theme.textColor,
                fontFamily: `"${project.defaultSettings.fontFamily}", sans-serif`,
              }}
            >
              <div
                data-testid="theme-preview-surface"
                className="p-4 border space-y-2.5"
                style={{
                  backgroundColor: theme.surfaceColor,
                  borderColor:
                    theme.secondaryAccentColor &&
                    theme.secondaryAccentColor.toLowerCase() !== theme.surfaceColor.toLowerCase()
                      ? `color-mix(in srgb, ${theme.secondaryAccentColor} 45%, transparent)`
                      : `color-mix(in srgb, ${theme.textColor} 32%, transparent)`,
                  ...(isGlassTheme(theme)
                    ? getGlassSurfaceCssProps(
                        isDarkGameTheme(theme),
                        theme.surfaceColor,
                        theme.glassBlurPx ?? 16,
                      )
                    : {}),
                  borderRadius:
                    theme.borderRadius === 'sharp'
                      ? '4px'
                      : theme.borderRadius === 'pill'
                        ? '20px'
                        : '12px',
                }}
              >
                <div
                  className="text-xs font-bold uppercase tracking-wide"
                  style={{
                    color:
                      theme.secondaryAccentColor &&
                      theme.secondaryAccentColor.toLowerCase() !== theme.surfaceColor.toLowerCase()
                        ? theme.secondaryAccentColor
                        : theme.accentColor,
                    opacity: 0.95,
                  }}
                >
                  Theme Preview · {project.title}
                </div>
                <div className="text-sm font-bold">Welcome to your playable scene!</div>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span
                    data-testid="theme-preview-primary-btn"
                    className="inline-block px-3.5 py-1.5 text-xs font-semibold"
                    style={{
                      backgroundColor: theme.accentColor,
                      color: getContrastTextColor(theme.accentColor),
                      borderRadius:
                        theme.borderRadius === 'sharp'
                          ? '4px'
                          : theme.borderRadius === 'pill'
                            ? '999px'
                            : '8px',
                    }}
                  >
                    Primary Action
                  </span>
                  {theme.secondaryAccentColor && (
                    <span
                      data-testid="theme-preview-secondary-btn"
                      className="inline-block px-3 py-1.5 text-xs font-semibold border"
                      style={{
                        backgroundColor:
                          theme.secondaryAccentColor.toLowerCase() === theme.surfaceColor.toLowerCase()
                            ? theme.backgroundColor
                            : `color-mix(in srgb, ${theme.secondaryAccentColor} 20%, transparent)`,
                        borderColor:
                          theme.secondaryAccentColor.toLowerCase() === theme.surfaceColor.toLowerCase()
                            ? `color-mix(in srgb, ${theme.accentColor} 55%, ${theme.secondaryAccentColor})`
                            : theme.secondaryAccentColor,
                        color: theme.textColor,
                        borderRadius:
                          theme.borderRadius === 'sharp'
                            ? '4px'
                            : theme.borderRadius === 'pill'
                              ? '999px'
                              : '8px',
                      }}
                    >
                      Secondary Accent
                    </span>
                  )}
                  <span className="text-xs opacity-75">Secondary Text</span>
                </div>
              </div>
            </div>
          </div>

          {/* Multiple In-Game Color Themes */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Multiple In-Game Color Themes ({savedGameThemes.length})
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Add all {ALL_PRESET_THEME_IDS.length} built-in themes in one click (~2 KB export size) or pick only the specific themes you want players to switch in Display (Aa), Settings, or Events.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <input
                  type="text"
                  data-testid="new-game-theme-name"
                  value={newThemeName}
                  onChange={(e) => setNewThemeName(e.target.value)}
                  placeholder={`e.g. ${THEME_PRESET_LABELS[theme.preset] || 'Custom Theme'}`}
                  className="w-44 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
                />
                <button
                  type="button"
                  data-testid="add-game-theme-btn"
                  onClick={() => {
                    const label =
                      newThemeName.trim() ||
                      THEME_PRESET_LABELS[theme.preset] ||
                      `Theme ${savedGameThemes.length + 1}`;
                    const id = `thm_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
                    onUpdateProject((p) => {
                      const existing = p.gameThemes ?? [];
                      // If this is the very first saved theme and it differs from current, seed cleanly
                      const nextList: NamedGameTheme[] = [
                        ...existing,
                        { id, name: label, theme: { ...theme } },
                      ];
                      return { ...p, gameThemes: nextList };
                    });
                    setNewThemeName('');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Save Current Theme
                </button>
              </div>
            </div>

            {(() => {
              const savedPresetCount = ALL_PRESET_THEME_IDS.filter((id) =>
                isPresetThemeSaved(savedGameThemes, id),
              ).length;
              const allPresetsAdded = savedPresetCount === ALL_PRESET_THEME_IDS.length;
              return (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      data-testid="add-all-themes-btn"
                      disabled={allPresetsAdded}
                      onClick={() =>
                        onUpdateProject((p) => ({
                          ...p,
                          gameThemes: addAllPresetThemes(p.gameThemes),
                        }))
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                        allPresetsAdded
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 cursor-default'
                          : 'border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-blue-300 hover:bg-blue-500/20 cursor-pointer'
                      }`}
                    >
                      {allPresetsAdded ? (
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {allPresetsAdded
                        ? `All ${ALL_PRESET_THEME_IDS.length} Themes Added`
                        : `Add All ${ALL_PRESET_THEME_IDS.length} Themes`}
                    </button>

                    <button
                      type="button"
                      data-testid="toggle-pick-themes-btn"
                      aria-expanded={themePickerOpen}
                      onClick={() => setThemePickerOpen((v) => !v)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                        themePickerOpen
                          ? 'border-purple-500 bg-purple-500/15 text-purple-700 dark:text-purple-300'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Palette className="h-3.5 w-3.5" aria-hidden="true" />
                      {themePickerOpen
                        ? 'Hide Theme Picker'
                        : `Pick Specific Themes (${savedPresetCount}/${ALL_PRESET_THEME_IDS.length})`}
                    </button>

                    {savedGameThemes.length === 0 && (
                      <button
                        type="button"
                        data-testid="quick-add-theme-pack-btn"
                        onClick={() =>
                          onUpdateProject((p) => ({
                            ...p,
                            gameThemes: [
                              { id: 'thm_dark', name: 'Midnight Dark', theme: { ...DEFAULT_THEME_PRESETS.dark } },
                              { id: 'thm_light', name: 'Clean Light', theme: { ...DEFAULT_THEME_PRESETS.light } },
                              { id: 'thm_dark_edge', name: 'Dark Edge', theme: { ...DEFAULT_THEME_PRESETS.dark_edge } },
                              { id: 'thm_twilight', name: 'Twilight Amber', theme: { ...DEFAULT_THEME_PRESETS.twilight_amber } },
                              { id: 'thm_cyber', name: 'Cyberpunk Volt', theme: { ...DEFAULT_THEME_PRESETS.cyberpunk_volt } },
                            ],
                          }))
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-200 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        + 5-Theme Starter Pack
                      </button>
                    )}

                    {savedGameThemes.length > 0 && (
                      <button
                        type="button"
                        data-testid="clear-all-themes-btn"
                        onClick={() =>
                          onUpdateProject((p) => ({
                            ...p,
                            gameThemes: [],
                          }))
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-red-500 hover:border-red-400/50 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        Clear All
                      </button>
                    )}
                  </div>

                  {themePickerOpen && (
                    <div
                      data-testid="pick-themes-panel"
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/50 p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300">
                        <span className="font-semibold">
                          Click themes below to toggle them in or out of your game:
                        </span>
                        <span className="font-mono">
                          {savedPresetCount}/{ALL_PRESET_THEME_IDS.length} selected
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {ALL_PRESET_THEME_IDS.map((presetId) => {
                          const presetCfg = DEFAULT_THEME_PRESETS[presetId];
                          const selected = isPresetThemeSaved(savedGameThemes, presetId);
                          return (
                            <button
                              key={presetId}
                              type="button"
                              role="checkbox"
                              aria-checked={selected}
                              data-testid={`pick-theme-chip-${presetId}`}
                              onClick={() =>
                                onUpdateProject((p) => ({
                                  ...p,
                                  gameThemes: togglePresetInGameThemes(p.gameThemes, presetId),
                                }))
                              }
                              className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                                selected
                                  ? 'border-blue-500 bg-blue-500/15 text-blue-700 dark:text-blue-300'
                                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                              }`}
                            >
                              <span
                                className="h-4 w-4 rounded border border-black/15 dark:border-white/20 shrink-0"
                                style={{
                                  background: `linear-gradient(135deg, ${presetCfg.backgroundColor} 45%, ${presetCfg.surfaceColor} 45%, ${presetCfg.surfaceColor} 72%, ${presetCfg.accentColor} 72%)`,
                                }}
                                aria-hidden="true"
                              />
                              <span className="truncate flex-1">{THEME_PRESET_LABELS[presetId]}</span>
                              {selected && (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-blue-500" aria-hidden="true" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {savedGameThemes.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {savedGameThemes.map((entry) => {
                  const isDefault =
                    entry.theme.accentColor === theme.accentColor &&
                    entry.theme.backgroundColor === theme.backgroundColor &&
                    entry.theme.surfaceColor === theme.surfaceColor;
                  return (
                    <div
                      key={entry.id}
                      data-testid={`saved-game-theme-${entry.id}`}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 p-3 flex items-center justify-between gap-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="h-7 w-7 rounded-lg border border-black/15 dark:border-white/20 shrink-0"
                          style={{
                            background: `linear-gradient(135deg, ${entry.theme.backgroundColor} 45%, ${entry.theme.surfaceColor} 45%, ${entry.theme.surfaceColor} 72%, ${entry.theme.accentColor} 72%)`,
                          }}
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                            {entry.name}
                          </div>
                          <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                            {isDefault ? 'Active Default' : entry.theme.accentColor}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {!isDefault && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateProject((p) => ({
                                ...p,
                                theme: { ...entry.theme },
                                defaultSettings: { ...p.defaultSettings, activeThemeId: entry.id },
                              }))
                            }
                            className="px-2 py-1 rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            Set Default
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label={`Remove theme ${entry.name}`}
                          onClick={() =>
                            onUpdateProject((p) => ({
                              ...p,
                              gameThemes: (p.gameThemes ?? []).filter((t) => t.id !== entry.id),
                            }))
                          }
                          className="p-1.5 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-500/10 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
        )}

        {/* itch.io Export Studio */}
        {showProjectsAndExport && (
        <section data-testid="section-itch-exporter" className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Host on itch.io (Offline HTML5 Exporter)</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
                Packages your entire game—all {project.scenes.length} scenes, custom widget colors/fonts/opacity, themes, assets, audio, global & scene event sheets, save slots, and settings—into a self-contained ZIP with zero external servers.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                disabled={busy}
                onClick={handleDownloadZip}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors cursor-pointer disabled:opacity-60"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {busy ? 'Packaging...' : 'Download itch.io ZIP'}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleDownloadHtml}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-60"
              >
                <FileCode className="h-4 w-4" aria-hidden="true" />
                Download Offline HTML
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div>
              <label htmlFor="exp-title" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Game Title
              </label>
              <input
                id="exp-title"
                type="text"
                value={project.title}
                onChange={(e) => onUpdateProject((p) => ({ ...p, title: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="exp-author" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Creator / Studio Name
              </label>
              <input
                id="exp-author"
                type="text"
                value={project.author}
                onChange={(e) => onUpdateProject((p) => ({ ...p, author: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="exp-w" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                itch.io Viewport Width (px)
              </label>
              <input
                id="exp-w"
                type="number"
                value={project.itchWidth}
                onChange={(e) => onUpdateProject((p) => ({ ...p, itchWidth: Number(e.target.value) || 1280 }))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="exp-h" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                itch.io Viewport Height (px)
              </label>
              <input
                id="exp-h"
                type="number"
                value={project.itchHeight}
                onChange={(e) => onUpdateProject((p) => ({ ...p, itchHeight: Number(e.target.value) || 720 }))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm tabular-nums"
              />
            </div>
          </div>

          {/* Game Screen Orientation: Landscape vs Portrait */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/60 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  Game Screen Orientation
                </h3>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                  Choose Landscape (widescreen) or Portrait (vertical mobile) framing for the editor canvas, Playtest, and exported HTML5 builds.
                </p>
              </div>
              <div
                role="radiogroup"
                aria-label="Game screen orientation"
                className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-200/80 dark:bg-slate-900 border border-slate-300/70 dark:border-slate-700"
              >
                {(
                  [
                    { id: 'landscape', label: 'Landscape (16:9)' },
                    { id: 'portrait', label: 'Portrait (9:16)' },
                  ] as Array<{ id: ScreenOrientation; label: string }>
                ).map((opt) => {
                  const active = (project.screenOrientation ?? 'landscape') === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      data-testid={`systems-orientation-${opt.id}`}
                      onClick={() =>
                        onUpdateProject((p) => ({
                          ...p,
                          screenOrientation: opt.id,
                          itchWidth: opt.id === 'portrait' ? 540 : 1280,
                          itchHeight: opt.id === 'portrait' ? 960 : 720,
                          exportPolish: {
                            ...DEFAULT_EXPORT_POLISH,
                            ...(p.exportPolish ?? {}),
                            aspectRatioMode: opt.id === 'portrait' ? '9:16' : 'responsive',
                          },
                        }))
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {opt.id === 'landscape' ? (
                        <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Screen Display & Scaling Mode: Fit / Fill / Stretch / Exact Virtual Scale */}
          <div
            data-testid="screen-scale-mode-panel"
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/60 p-4 space-y-3"
          >
            <div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                Screen Display &amp; Scaling Mode (Fit / Fill / Stretch / Exact Scale)
              </h3>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                Controls how your game scales inside Playtest Original Size and exported HTML5 / itch.io builds. Use{' '}
                <strong className="font-semibold text-slate-800 dark:text-slate-200">Exact Scale</strong> to keep your
                1920×1080 layout proportional with zero scrolling on smaller screens.
              </p>
            </div>
            <div
              role="radiogroup"
              aria-label="Screen display scale mode"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5"
            >
              {(
                [
                  {
                    id: 'fit',
                    title: 'Fit (Responsive)',
                    desc: 'Fits within the window at the configured aspect ratio without forced pixel scaling.',
                  },
                  {
                    id: 'fill',
                    title: 'Fill (Edge-to-Edge)',
                    desc: 'Expands the game UI responsively to fill 100% of the monitor width & height.',
                  },
                  {
                    id: 'stretch',
                    title: 'Stretch (Distort Fill)',
                    desc: 'Keeps virtual resolution and stretches X/Y independently to cover every corner.',
                  },
                  {
                    id: 'scale',
                    title: 'Exact Scale (Keep Ratio)',
                    desc: 'Keeps exact desktop layout (e.g. 1920×1080) and scales proportionally to fit any screen with zero scroll.',
                  },
                ] as const
              ).map((opt) => {
                const active = (exportPolish.screenScaleMode ?? 'fit') === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    data-testid={`systems-scale-${opt.id}`}
                    onClick={() => updateExportPolish({ screenScaleMode: opt.id })}
                    className={`text-left rounded-lg border p-3 transition-colors cursor-pointer ${
                      active
                        ? 'border-blue-600 bg-blue-50/80 dark:bg-blue-950/40 ring-1 ring-blue-600'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <div
                      className={`text-xs font-bold ${
                        active ? 'text-blue-700 dark:text-blue-300' : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {opt.title}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-snug">
                      {opt.desc}
                    </p>
                  </button>
                );
              })}
            </div>

            {(project.screenOrientation ?? 'landscape') !== 'portrait' && (
              <div
                data-testid="mobile-landscape-mode-panel"
                className="pt-3 mt-1 border-t border-slate-200 dark:border-slate-700/80 space-y-2.5"
              >
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    Mobile Browser Orientation (Direct index.html Export)
                  </h4>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                    When opening exported <code className="font-mono">index.html</code> directly on a phone (outside itch.io),
                    choose how portrait phone browsers handle your Landscape game.
                  </p>
                </div>
                <div
                  role="radiogroup"
                  aria-label="Mobile browser landscape mode"
                  className="grid grid-cols-1 md:grid-cols-3 gap-2.5"
                >
                  {(
                    [
                      {
                        id: 'responsive',
                        title: 'Responsive (Follow Phone)',
                        desc: 'Displays upright inside whatever orientation the phone browser is currently using.',
                      },
                      {
                        id: 'auto_rotate',
                        title: 'Auto-Rotate 90° (Landscape)',
                        desc: 'Forces Landscape sideways on portrait phones automatically (no itch.io wrapper needed).',
                      },
                      {
                        id: 'rotate_prompt',
                        title: 'Rotate Device Prompt',
                        desc: 'Shows a prompt asking players to rotate to Landscape with a Fullscreen Lock button.',
                      },
                    ] as const
                  ).map((opt) => {
                    const active = (exportPolish.mobileLandscapeMode ?? 'responsive') === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        data-testid={`systems-mobile-landscape-${opt.id}`}
                        onClick={() => updateExportPolish({ mobileLandscapeMode: opt.id })}
                        className={`text-left rounded-lg border p-3 transition-colors cursor-pointer ${
                          active
                            ? 'border-blue-600 bg-blue-50/80 dark:bg-blue-950/40 ring-1 ring-blue-600'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-600'
                        }`}
                      >
                        <div
                          className={`text-xs font-bold ${
                            active ? 'text-blue-700 dark:text-blue-300' : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {opt.title}
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-snug">
                          {opt.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div
              data-testid="mobile-ui-scale-panel"
              className="pt-3 mt-1 border-t border-slate-200 dark:border-slate-700/80 space-y-2.5"
            >
              {(() => {
                const stageCfg = resolveGameStageConfig(project);
                const mobState = getMobileUiScaleSliderState(
                  exportPolish.mobileUiScale,
                  stageCfg.width,
                );
                const effMobileW = Math.max(320, Math.round(stageCfg.width / mobState.value));
                const effMobileH = Math.max(200, Math.round(stageCfg.height / mobState.value));
                return (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          Mobile Screen UI &amp; Font Zoom (Bigger Buttons &amp; Text on Phones)
                        </h4>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                          Slide to zoom UI, buttons, and text on phones without changing your desktop{' '}
                          {stageCfg.width}×{stageCfg.height} layout.
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          data-testid="systems-mobile-ui-scale-value"
                          className="rounded-md bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-2 py-0.5 text-xs font-mono font-bold text-blue-700 dark:text-blue-300 tabular-nums"
                        >
                          {mobState.displayLabel}
                        </span>
                        {!mobState.isAuto && (
                          <button
                            type="button"
                            data-testid="systems-mobile-ui-scale-auto"
                            onClick={() => updateExportPolish({ mobileUiScale: 'auto' })}
                            className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                          >
                            Use Auto
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 space-y-2">
                      <input
                        id="systems-mobile-ui-scale-slider"
                        data-testid="systems-mobile-ui-scale-slider"
                        type="range"
                        min={1}
                        max={2.5}
                        step={0.05}
                        value={mobState.value}
                        aria-label="Mobile Screen UI and Font Zoom"
                        onChange={(e) => {
                          const nextVal = Number(e.target.value);
                          const formatted =
                            Number.isFinite(nextVal) && Math.abs(nextVal - 1) < 0.001
                              ? '1'
                              : Number.isFinite(nextVal)
                                ? nextVal.toFixed(2)
                                : 'auto';
                          updateExportPolish({ mobileUiScale: formatted });
                        }}
                        className="w-full accent-blue-600 cursor-pointer"
                      />
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                        <span>1.00× (Original)</span>
                        <span>1.50×</span>
                        <span>2.00×</span>
                        <span>2.50× (Extra Large)</span>
                      </div>
                      <p className="text-[10.5px] text-slate-600 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
                        Effective mobile virtual size:{' '}
                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                          {effMobileW}×{effMobileH} px
                        </span>{' '}
                        (higher zoom = larger buttons, readable tables &amp; smooth scroll).
                      </p>
                    </div>
                  </>
                );
              })()}

              {(() => {
                const deskState = getDesktopUiScaleSliderState(exportPolish.desktopUiScale);
                return (
                  <div className="pt-3 mt-1 border-t border-slate-200/80 dark:border-slate-700/80 space-y-2.5" data-testid="desktop-ui-scale-panel">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          Desktop UI &amp; Font Zoom (Default Scale on PC / Web)
                        </h4>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                          Default zoom for panels, buttons, and text on desktop monitors (players can also adjust this inside Reading, Auto-Play &amp; Accessibility).
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          data-testid="systems-desktop-ui-scale-value"
                          className="rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-300 tabular-nums"
                        >
                          {deskState.displayLabel}
                        </span>
                        {!deskState.isDefault && (
                          <button
                            type="button"
                            data-testid="systems-desktop-ui-scale-reset"
                            onClick={() => updateExportPolish({ desktopUiScale: '1' })}
                            className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                          >
                            Reset 1.00×
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 space-y-2">
                      <input
                        id="systems-desktop-ui-scale-slider"
                        data-testid="systems-desktop-ui-scale-slider"
                        type="range"
                        min={0.8}
                        max={2.2}
                        step={0.05}
                        value={deskState.value}
                        aria-label="Desktop UI and Font Zoom"
                        onChange={(e) => {
                          const nextVal = Number(e.target.value);
                          const formatted =
                            Number.isFinite(nextVal) && Math.abs(nextVal - 1) < 0.001
                              ? '1'
                              : Number.isFinite(nextVal)
                                ? nextVal.toFixed(2)
                                : '1';
                          updateExportPolish({ desktopUiScale: formatted });
                        }}
                        className="w-full accent-blue-600 cursor-pointer"
                      />
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                        <span>0.80× (Compact)</span>
                        <span>1.00× (Default)</span>
                        <span>1.50×</span>
                        <span>2.20× (Extra Large)</span>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Offline Idle Progress ("Earned While Away") */}
          {(() => {
            const offlineCfg: OfflineProgressConfig = {
              ...DEFAULT_OFFLINE_PROGRESS,
              ...(project.offlineProgress ?? {}),
            };
            const updateOfflineCfg = (patch: Partial<OfflineProgressConfig>) =>
              onUpdateProject((p) => ({
                ...p,
                offlineProgress: {
                  ...DEFAULT_OFFLINE_PROGRESS,
                  ...(p.offlineProgress ?? {}),
                  ...patch,
                },
              }));
            const varKeys = Object.keys(project.data.variables ?? {});
            const previewCalc = calculateOfflineProgress(
              { ...project, offlineProgress: { ...offlineCfg, enabled: true } },
              createInitialRuntimeState(project),
              Date.now() - 2 * 3600 * 1000,
              Date.now(),
            );
            return (
              <div
                data-testid="offline-progress-panel"
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/60 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                      Offline Idle Progress (&quot;Earned While Away&quot;)
                    </h3>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                      Optional for clicker &amp; tycoon games: calculates elapsed time since the player&apos;s last session and awards passive earnings on return (works in Playtest &amp; itch.io exports).
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      data-testid="offline-progress-toggle"
                      checked={offlineCfg.enabled}
                      onChange={(e) => updateOfflineCfg({ enabled: e.target.checked })}
                      className="h-4 w-4 rounded border-slate-300 dark:border-slate-700 accent-blue-600 cursor-pointer"
                    />
                    Enable Offline Earnings
                  </label>
                </div>

                {offlineCfg.enabled && (
                  <div className="space-y-3 pt-2 border-t border-slate-200/80 dark:border-slate-700/80">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                      <div>
                        <label htmlFor="offline-target-var" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Award Into Variable
                        </label>
                        <select
                          id="offline-target-var"
                          value={offlineCfg.targetVariable}
                          onChange={(e) => updateOfflineCfg({ targetVariable: e.target.value })}
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2"
                        >
                          {varKeys.map((k) => (
                            <option key={k} value={k}>
                              variables.{k}
                            </option>
                          ))}
                          {!varKeys.includes(offlineCfg.targetVariable) && (
                            <option value={offlineCfg.targetVariable}>variables.{offlineCfg.targetVariable}</option>
                          )}
                        </select>
                      </div>

                      <div className="md:col-span-2">
                        <label htmlFor="offline-rate-expr" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Earnings Rate Per Second (number or formula)
                        </label>
                        <div className="flex items-center gap-1.5">
                          <input
                            id="offline-rate-expr"
                            type="text"
                            value={offlineCfg.ratePerSecondExpr}
                            onChange={(e) => updateOfflineCfg({ ratePerSecondExpr: e.target.value })}
                            placeholder="e.g. 10 or variables.fans * 0.5 + 5"
                            className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 font-mono text-xs"
                          />
                          <InsertVariableButton
                            project={project}
                            mode="path"
                            onInsert={(token) =>
                              updateOfflineCfg({
                                ratePerSecondExpr: offlineCfg.ratePerSecondExpr
                                  ? `${offlineCfg.ratePerSecondExpr} + ${token}`
                                  : token,
                              })
                            }
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                      <div>
                        <label htmlFor="offline-max-hours" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Max Offline Cap (hrs)
                        </label>
                        <input
                          id="offline-max-hours"
                          type="number"
                          min={0.5}
                          max={168}
                          step={0.5}
                          value={offlineCfg.maxOfflineHours}
                          onChange={(e) =>
                            updateOfflineCfg({ maxOfflineHours: Math.max(0.5, Number(e.target.value) || 8) })
                          }
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 tabular-nums"
                        />
                      </div>
                      <div>
                        <label htmlFor="offline-min-sec" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Min Away (seconds)
                        </label>
                        <input
                          id="offline-min-sec"
                          type="number"
                          min={5}
                          max={3600}
                          step={5}
                          value={offlineCfg.minAwaySeconds}
                          onChange={(e) =>
                            updateOfflineCfg({ minAwaySeconds: Math.max(5, Number(e.target.value) || 60) })
                          }
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 tabular-nums"
                        />
                      </div>
                      <div>
                        <label htmlFor="offline-prefix" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Currency / Unit Prefix
                        </label>
                        <input
                          id="offline-prefix"
                          type="text"
                          value={offlineCfg.currencyPrefix}
                          onChange={(e) => updateOfflineCfg({ currencyPrefix: e.target.value })}
                          placeholder="$"
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5"
                        />
                      </div>
                      <div>
                        <label htmlFor="offline-title" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Popup Heading
                        </label>
                        <input
                          id="offline-title"
                          type="text"
                          value={offlineCfg.welcomeTitle}
                          onChange={(e) => updateOfflineCfg({ welcomeTitle: e.target.value })}
                          placeholder="Welcome Back!"
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5"
                        />
                      </div>
                    </div>

                    <div className="rounded-lg border border-blue-200/80 dark:border-blue-800/70 bg-blue-50/70 dark:bg-blue-950/35 px-3 py-2 text-[11px] text-blue-900 dark:text-blue-200 tabular-nums">
                      <strong>2-Hour Away Preview:</strong> At current starting rate ({previewCalc.ratePerSecond}/sec), returning after 2 hours awards{' '}
                      <strong>
                        +{offlineCfg.currencyPrefix}
                        {previewCalc.earned.toLocaleString()}
                      </strong>{' '}
                      to <code className="font-mono">variables.{offlineCfg.targetVariable}</code>. Test it live in Playtest → State Editor → <em>Simulate 1h Away</em>.
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* itch.io & Mobile Embed Polish: Custom Favicon, Splash Screen, Aspect-Ratio Fit & Touch Controls */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/60 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  itch.io &amp; Mobile Embed Polish (Favicon, Launch Splash, Aspect Fit &amp; Touch)
                </h3>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                  Customize browser tab branding, lock iframe aspect ratio, add a click-to-start splash screen, and polish mobile tapping &amp; haptic vibration.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div>
                <label htmlFor="exp-aspect" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Iframe Aspect-Ratio Scaling
                </label>
                <select
                  id="exp-aspect"
                  value={exportPolish.aspectRatioMode}
                  onChange={(e) =>
                    updateExportPolish({
                      aspectRatioMode: e.target.value as ExportPolishConfig['aspectRatioMode'],
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2"
                >
                  <option value="responsive">Responsive (Fill Available Space)</option>
                  <option value="16:9">Locked 16:9 Widescreen Letterbox</option>
                  <option value="4:3">Locked 4:3 Classic Letterbox</option>
                  <option value="9:16">Locked 9:16 Portrait Mobile Frame</option>
                </select>
              </div>

              <div>
                <label htmlFor="exp-favicon" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Custom Game Favicon / Icon
                </label>
                <div className="flex items-center gap-2">
                  <select
                    id="exp-favicon"
                    value={exportPolish.faviconUrl?.startsWith('asset:') ? exportPolish.faviconUrl : ''}
                    onChange={(e) => {
                      if (e.target.value) updateExportPolish({ faviconUrl: e.target.value });
                    }}
                    className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-2 text-xs"
                  >
                    <option value="">Default Icon</option>
                    {(project.imageAssets ?? []).map((a) => (
                      <option key={a.id} value={`asset:${a.id}`}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                  <FileUploadButton
                    accept="image/*"
                    aria-label="Upload favicon icon"
                    onSelectFile={(f) => handleUploadFavicon(f)}
                    className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    Icon
                  </FileUploadButton>
                </div>
              </div>

              <div className="flex flex-col justify-end">
                <label className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={exportPolish.splashEnabled}
                    onChange={(e) => updateExportPolish({ splashEnabled: e.target.checked })}
                  />
                  Enable Click-to-Start Splash Screen
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-2 border-t border-slate-200 dark:border-slate-800">
              <label className="flex items-start gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  data-testid="export-haptic-toggle"
                  checked={Boolean(exportPolish.hapticFeedback)}
                  onChange={(e) => updateExportPolish({ hapticFeedback: e.target.checked })}
                  className="mt-0.5"
                />
                <span>
                  <span className="block font-semibold text-slate-800 dark:text-slate-200">
                    Enable Mobile Haptic Tap Vibration
                  </span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                    Triggers a crisp 14ms tactile buzz on supported mobile devices when tapping game buttons or hotspots.
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  data-testid="export-lock-zoom-toggle"
                  checked={exportPolish.lockPinchZoom !== false}
                  onChange={(e) => updateExportPolish({ lockPinchZoom: e.target.checked })}
                  className="mt-0.5"
                />
                <span>
                  <span className="block font-semibold text-slate-800 dark:text-slate-200">
                    Lock Mobile Pinch &amp; Double-Tap Zoom
                  </span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                    Prevents accidental browser zooming and tap flash during rapid mobile clicker tapping in exported HTML/itch.io builds.
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  data-testid="export-confirm-back-toggle"
                  checked={exportPolish.confirmExitOnBack !== false}
                  onChange={(e) => updateExportPolish({ confirmExitOnBack: e.target.checked })}
                  className="mt-0.5"
                />
                <span>
                  <span className="block font-semibold text-slate-800 dark:text-slate-200">
                    Confirm Exit on Mobile Back Button
                  </span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                    Shows an in-game exit warning popup when mobile players press the Back soft key instead of closing immediately.
                  </span>
                </span>
              </label>
            </div>

            {exportPolish.splashEnabled && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-2 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Splash Title</label>
                  <input
                    type="text"
                    value={exportPolish.splashTitle ?? ''}
                    onChange={(e) => updateExportPolish({ splashTitle: e.target.value })}
                    placeholder={project.title}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Splash Subtitle</label>
                  <input
                    type="text"
                    value={exportPolish.splashSubtitle ?? ''}
                    onChange={(e) => updateExportPolish({ splashSubtitle: e.target.value })}
                    placeholder="Click below to start with audio enabled."
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Start Button Label</label>
                  <input
                    type="text"
                    value={exportPolish.splashButtonLabel ?? 'Start Game'}
                    onChange={(e) => updateExportPolish({ splashButtonLabel: e.target.value })}
                    placeholder="Start Game"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Pre-Export Project Health Checker */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-blue-600" aria-hidden="true" />
                <div>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">Pre-Export Project Health Checker</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Scans for broken scene links, missing audio/image assets, unreachable scenes, broken dialogue nodes, and missing localization keys.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setHealthReport(validateGameProject(project))}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Check for Issues
              </button>
            </div>

            {healthReport && (
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                {healthReport.issues.length === 0 ? (
                  <div className="flex items-center gap-2 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    All checks passed! Zero broken links, missing assets, or unreachable scenes—your project is ready for itch.io.
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                      <span className="text-red-700 dark:text-red-300">{healthReport.errorCount} Errors</span>
                      <span className="text-amber-700 dark:text-amber-300">{healthReport.warningCount} Warnings</span>
                      <span className="text-slate-600 dark:text-slate-400">{healthReport.infoCount} Info</span>
                    </div>
                    <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                      {healthReport.issues.map((issue) => {
                        const canJump = Boolean(onJumpToIssue && (issue.sceneId || issue.targetTab || issue.targetCenterMode));
                        return (
                          <div
                            key={issue.id}
                            className={`rounded-lg border px-3 py-2 text-xs flex items-start justify-between gap-3 ${
                              issue.severity === 'error'
                                ? 'border-red-200 dark:border-red-800 bg-red-50/80 dark:bg-red-950/60 text-red-900 dark:text-red-200'
                                : issue.severity === 'warning'
                                  ? 'border-amber-200 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/50 text-amber-900 dark:text-amber-100'
                                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            <div className="flex items-start gap-2 min-w-0">
                              <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                              <div className="min-w-0">
                                <div className="font-semibold">
                                  [{issue.category}] {issue.title}
                                </div>
                                <div className="text-[11px] opacity-85">{issue.detail}</div>
                              </div>
                            </div>
                            {canJump && (
                              <button
                                type="button"
                                data-testid={`health-jump-${issue.id}`}
                                onClick={() => onJumpToIssue?.(issue)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-current/25 bg-white/80 dark:bg-slate-900/70 text-[11px] font-semibold hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                Jump to Fix
                                <ArrowRight className="h-3 w-3" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <button
              type="button"
              onClick={() => {
                const name = exportProjectJsonFile(project);
                setExportStatus(`Saved editable project backup: ${name}`);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Save Project JSON Backup
            </button>

            <FileUploadButton
              accept="application/json,.json"
              onSelectFile={(file) => handleImportJson(file)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Import Project JSON
            </FileUploadButton>

            <button
              type="button"
              onClick={() => {
                const starter = createDefaultProject();
                persistProject(starter);
                onReplaceProject(starter);
                refreshLibrary();
                setExportStatus('Restored the default 13-scene starter project.');
              }}
              className="ml-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 font-medium cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Starter Project
            </button>
          </div>
        </section>
        )}

        {/* Built-In Achievements & Quest Tracker */}
        {showSystems && (
        <>
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-amber-500" aria-hidden="true" />
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Achievements &amp; Quest Tracker</h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Define milestones with an auto-unlock condition—they trigger a reward toast &amp; SFX automatically the first time a player reaches them, and appear in any <strong>Achievements &amp; Quests</strong> widget.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const newAch: AchievementDef = {
                  id: `ach_${Date.now().toString(36)}`,
                  title: `New Milestone ${achievements.length + 1}`,
                  description: 'Describe how the player unlocks this reward.',
                  category: 'achievement',
                  icon: 'trophy',
                  sfxPreset: 'sfx_levelup',
                  condition: {
                    id: `ac_${Date.now().toString(36)}`,
                    leftPath: 'variables.money',
                    operator: 'gte',
                    rightValue: '1000',
                  },
                };
                onUpdateProject((p) => ({
                  ...p,
                  achievements: [...(p.achievements ?? []), newAch],
                }));
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Achievement / Quest
            </button>
          </div>

          {achievements.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
              No achievements or quests defined yet. Click <strong>Add Achievement / Quest</strong> to create your first milestone.
            </div>
          ) : (
            <div className="space-y-3">
              {achievements.map((ach) => {
                const updateAch = (patch: Partial<AchievementDef>) => {
                  onUpdateProject((p) => ({
                    ...p,
                    achievements: (p.achievements ?? []).map((a) => (a.id === ach.id ? { ...a, ...patch } : a)),
                  }));
                };
                return (
                  <div
                    key={ach.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/60 p-4 space-y-3 text-xs"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label="Category"
                        value={ach.category}
                        onChange={(e) => updateAch({ category: e.target.value as 'achievement' | 'quest' })}
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 font-semibold"
                      >
                        <option value="achievement">Achievement</option>
                        <option value="quest">Quest</option>
                      </select>
                      <input
                        type="text"
                        aria-label="Achievement title"
                        value={ach.title}
                        onChange={(e) => updateAch({ title: e.target.value })}
                        placeholder="Title"
                        className="flex-1 min-w-[180px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-semibold"
                      />
                      <select
                        aria-label="Unlock SFX"
                        value={ach.sfxPreset ?? 'sfx_levelup'}
                        onChange={(e) => updateAch({ sfxPreset: e.target.value as SfxPresetId })}
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5"
                      >
                        <option value="sfx_levelup">SFX: Level-Up</option>
                        <option value="sfx_coin">SFX: Coin Chime</option>
                        <option value="sfx_click">SFX: Click</option>
                        <option value="sfx_whoosh">SFX: Whoosh</option>
                      </select>
                      <label className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!ach.secret}
                          onChange={(e) => updateAch({ secret: e.target.checked })}
                        />
                        Secret
                      </label>
                      <button
                        type="button"
                        aria-label={`Delete achievement ${ach.title}`}
                        onClick={() =>
                          onUpdateProject((p) => ({
                            ...p,
                            achievements: (p.achievements ?? []).filter((a) => a.id !== ach.id),
                          }))
                        }
                        className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={ach.description}
                        onChange={(e) => updateAch({ description: e.target.value })}
                        placeholder="Description shown to players"
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5"
                      />
                      <input
                        type="text"
                        value={ach.rewardText ?? ''}
                        onChange={(e) => updateAch({ rewardText: e.target.value })}
                        placeholder="Reward subtitle (optional, e.g. Unlocks VIP Badge)"
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/80">
                      <span className="font-semibold text-slate-600 dark:text-slate-400">Auto-Unlock WHEN:</span>
                      <input
                        type="text"
                        value={ach.condition?.leftPath ?? ''}
                        onChange={(e) =>
                          updateAch({
                            condition: {
                              id: ach.condition?.id ?? `ac_${ach.id}`,
                              leftPath: e.target.value,
                              operator: ach.condition?.operator ?? 'gte',
                              rightValue: ach.condition?.rightValue ?? '1',
                            },
                          })
                        }
                        placeholder="variables.money or arrays.playerGroup"
                        className="flex-1 min-w-[160px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono text-[11px]"
                      />
                      <select
                        value={ach.condition?.operator ?? 'gte'}
                        onChange={(e) => {
                          const nextOp = e.target.value as ConditionOperator;
                          const isVp = nextOp === 'is_desktop_landscape' || nextOp === 'is_mobile_portrait';
                          updateAch({
                            condition: {
                              id: ach.condition?.id ?? `ac_${ach.id}`,
                              leftPath: isVp ? 'system.viewport' : (ach.condition?.leftPath ?? ''),
                              operator: nextOp,
                              rightValue: isVp ? '' : (ach.condition?.rightValue ?? '1'),
                            },
                          });
                        }}
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5"
                      >
                        <option value="gte">&gt;= (at least)</option>
                        <option value="between">between (min..max)</option>
                        <option value="equals">== (equals)</option>
                        <option value="starts_with">starts with text</option>
                        <option value="ends_with">ends with text</option>
                        <option value="array_length_gte">array count &gt;=</option>
                        <option value="array_length_lte">array count &lt;=</option>
                        <option value="array_is_empty">array is empty</option>
                        <option value="array_not_empty">array is not empty</option>
                        <option value="array_contains_field">array has item matching field=value</option>
                        <option value="array_not_contains_field">array has no item matching field=value</option>
                        <option value="dict_has_key">dictionary has key</option>
                        <option value="dict_not_has_key">dictionary does not have key</option>
                        <option value="achievement_unlocked">achievement is unlocked</option>
                        <option value="not_empty">is not empty</option>
                        <option value="is_birthday_today">is birthday today (MM-DD)</option>
                        <option value="array_has_birthday_today">array has birthday today</option>
                        <option value="is_desktop_landscape">playing on Desktop / Landscape</option>
                        <option value="is_mobile_portrait">playing on Mobile / Portrait</option>
                      </select>
                      <input
                        type="text"
                        value={ach.condition?.rightValue ?? ''}
                        onChange={(e) =>
                          updateAch({
                            condition: {
                              id: ach.condition?.id ?? `ac_${ach.id}`,
                              leftPath: ach.condition?.leftPath ?? '',
                              operator: ach.condition?.operator ?? 'gte',
                              rightValue: e.target.value,
                            },
                          })
                        }
                        placeholder="Target value"
                        className="w-32 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono text-[11px]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Monetary System & Real-Life Date System */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Monetary System */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Coins className="h-5 w-5 text-blue-600" aria-hidden="true" />
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Monetary Abbreviation System</h2>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Automatically abbreviates large amounts (such as 1 Billion → $1.00B) once they cross your chosen threshold.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
              <div className="sm:col-span-3">
                <label htmlFor="mon-sym" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Currency
                </label>
                <input
                  id="mon-sym"
                  type="text"
                  maxLength={5}
                  value={project.monetaryConfig.currencySymbol}
                  onChange={(e) =>
                    onUpdateProject((p) => ({
                      ...p,
                      monetaryConfig: { ...p.monetaryConfig, currencySymbol: e.target.value },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-6">
                <label htmlFor="mon-thresh" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Abbreviate Starting At
                </label>
                <select
                  id="mon-thresh"
                  value={project.monetaryConfig.abbreviationThreshold}
                  onChange={(e) =>
                    onUpdateProject((p) => ({
                      ...p,
                      monetaryConfig: { ...p.monetaryConfig, abbreviationThreshold: Number(e.target.value) },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                >
                  <option value={1_000}>1,000 (1K)</option>
                  <option value={1_000_000}>1,000,000 (1M)</option>
                  <option value={1_000_000_000}>1,000,000,000 (1B)</option>
                  <option value={1_000_000_000_000}>1,000,000,000,000 (1T)</option>
                </select>
              </div>
              <div className="sm:col-span-3">
                <label htmlFor="mon-dec" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Decimals
                </label>
                <input
                  id="mon-dec"
                  type="number"
                  min={0}
                  max={3}
                  value={project.monetaryConfig.decimals}
                  onChange={(e) =>
                    onUpdateProject((p) => ({
                      ...p,
                      monetaryConfig: {
                        ...p.monetaryConfig,
                        decimals: Math.min(3, Math.max(0, Number(e.target.value))),
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm tabular-nums"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-slate-800 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={project.monetaryConfig.abbreviateEnabled}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    monetaryConfig: { ...p.monetaryConfig, abbreviateEnabled: e.target.checked },
                  }))
                }
                className="accent-blue-600 h-4 w-4"
              />
              Enable automatic abbreviation above threshold
            </label>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="mon-test" className="font-semibold text-slate-700 dark:text-slate-300">
                  Live Formatter Tester
                </label>
                <span className="font-mono text-base font-bold text-blue-700 dark:text-blue-300 tabular-nums" data-testid="money-preview">
                  {formatMoney(testAmount, project.monetaryConfig)}
                </span>
              </div>
              <input
                id="mon-test"
                type="number"
                value={testAmount}
                onChange={(e) => setTestAmount(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm tabular-nums"
              />
              <div className="flex flex-wrap gap-1.5 text-xs">
                {[
                  ['950M', 950_000_000],
                  ['1.25B', 1_250_000_000],
                  ['48.7B', 48_700_000_000],
                  ['2.4T', 2_400_000_000_000],
                ].map(([label, val]) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setTestAmount(val as number)}
                    className="px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Test {label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Real-Life Date System */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-600" aria-hidden="true" />
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Real-Life Date & Calendar System</h2>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Synchronizes your game calendar to the player’s real-world date, computes real ages from Date of Birth, and stamps every activity log.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label htmlFor="date-mode" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Calendar Mode
                </label>
                <select
                  id="date-mode"
                  value={project.dateConfig.mode}
                  onChange={(e) =>
                    onUpdateProject((p) => ({
                      ...p,
                      dateConfig: { ...p.dateConfig, mode: e.target.value as 'realtime' | 'calendar' },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                >
                  <option value="realtime">Sync to Real-World Clock</option>
                  <option value="calendar">Real Calendar (Custom Start Date)</option>
                </select>
              </div>
              <div>
                <label htmlFor="date-fmt" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Display Format
                </label>
                <select
                  id="date-fmt"
                  value={project.dateConfig.format}
                  onChange={(e) =>
                    onUpdateProject((p) => ({
                      ...p,
                      dateConfig: {
                        ...p.dateConfig,
                        format: e.target.value as 'MMM D, YYYY' | 'DD-MM-YYYY' | 'YYYY-MM-DD' | 'full',
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                >
                  <option value="MMM D, YYYY">Dec 4, 2026</option>
                  <option value="DD-MM-YYYY">04-12-2026 (DD-MM-YYYY)</option>
                  <option value="YYYY-MM-DD">2026-12-04 (YYYY-MM-DD)</option>
                  <option value="full">Friday, December 4, 2026</option>
                </select>
              </div>
            </div>

            {project.dateConfig.mode === 'calendar' && (
              <div className="text-xs">
                <label htmlFor="date-start" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Starting Calendar Date
                </label>
                <input
                  id="date-start"
                  type="date"
                  value={project.dateConfig.startDateIso}
                  onChange={(e) =>
                    onUpdateProject((p) => ({
                      ...p,
                      dateConfig: { ...p.dateConfig, startDateIso: e.target.value },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm tabular-nums"
                />
              </div>
            )}

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-400">Current Real-Life Date Preview</span>
                <strong className="text-slate-900 dark:text-slate-100 font-mono tabular-nums">
                  {formatRealLifeDate(
                    project.dateConfig.mode === 'realtime' ? todayIso : project.dateConfig.startDateIso,
                    project.dateConfig,
                  )}
                </strong>
              </div>
              <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                <label htmlFor="dob-test" className="text-slate-600 dark:text-slate-400">
                  Test Player DOB Age Calc (DD-MM-YYYY)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="dob-test"
                    type="text"
                    placeholder="DD-MM-YYYY (e.g. 18-05-1999)"
                    value={testDob}
                    onChange={(e) => setTestDob(e.target.value)}
                    className="w-32 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono tabular-nums"
                  />
                  <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                    {sampleAge !== null ? `${sampleAge} yrs` : '—'}
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Multi-Language & Localization Table */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-blue-600" aria-hidden="true" />
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Multi-Language & Localization Table</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Use <code className="font-mono text-blue-700 dark:text-blue-300">{'{{t:key}}'}</code> inside any Text, Button, Dialogue, or Choice widget. Players can switch languages live in Playtest or Settings.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <input
                type="text"
                aria-label="New language code"
                value={newLangCode}
                onChange={(e) => setNewLangCode(e.target.value)}
                placeholder="Code (es)"
                className="w-28 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono"
              />
              <input
                type="text"
                aria-label="New language name"
                value={newLangLabel}
                onChange={(e) => setNewLangLabel(e.target.value)}
                placeholder="Language name (e.g. Español)"
                className="w-52 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5"
              />
              <button
                type="button"
                onClick={() => {
                  const code = newLangCode.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
                  const label = newLangLabel.trim() || code.toUpperCase();
                  if (!code || localization.languages.some((l) => l.code === code)) return;
                  onUpdateProject((p) => {
                    const loc = p.localization ?? DEFAULT_LOCALIZATION;
                    return {
                      ...p,
                      localization: {
                        ...loc,
                        languages: [...loc.languages, { code, label }],
                      },
                    };
                  });
                  setNewLangCode('');
                  setNewLangLabel('');
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Language
              </button>
              <button
                type="button"
                onClick={() => {
                  const csv = localizationToCsv(localization);
                  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `${project.id || 'game'}-localization.csv`;
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  window.setTimeout(() => URL.revokeObjectURL(url), 3000);
                  setExportStatus('Exported Localization Table to CSV (open in Excel or Google Sheets).');
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Export CSV
              </button>
              <FileUploadButton
                accept=".csv,text/csv"
                onSelectFile={(file) => {
                  const reader = new FileReader();
                  reader.onload = () => {
                    const res = csvToLocalization(String(reader.result || ''), localization);
                    if (!res.ok) {
                      setExportStatus(`Localization CSV error: ${res.error}`);
                      return;
                    }
                    onUpdateProject((p) => ({ ...p, localization: res.localization }));
                    setExportStatus(`Imported ${res.importedRows} translation rows from CSV.`);
                  };
                  reader.readAsText(file);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                Import CSV
              </FileUploadButton>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                  <th className="px-3 py-2.5 font-semibold w-44">Key / Token</th>
                  {localization.languages.map((lang) => (
                    <th key={lang.code} className="px-3 py-2.5 font-semibold min-w-[160px]">
                      <div className="flex items-center justify-between gap-2">
                        <span>
                          {lang.label} <span className="font-mono text-[10px] text-slate-400">({lang.code})</span>
                        </span>
                        {localization.languages.length > 1 && lang.code !== localization.defaultLang && (
                          <button
                            type="button"
                            aria-label={`Remove language ${lang.label}`}
                            onClick={() =>
                              onUpdateProject((p) => {
                                const loc = p.localization ?? DEFAULT_LOCALIZATION;
                                return {
                                  ...p,
                                  localization: {
                                    ...loc,
                                    languages: loc.languages.filter((l) => l.code !== lang.code),
                                  },
                                };
                              })
                            }
                            className="text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </th>
                  ))}
                  <th className="px-2 py-2.5 w-10" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {Object.entries(localization.entries).map(([key, row]) => (
                  <tr key={key} className="bg-white dark:bg-slate-900">
                    <td className="px-3 py-2 align-middle">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(`{{t:${key}}}`).catch(() => {});
                          setExportStatus(`Copied "{{t:${key}}}" — paste into any Text, Button, or Dialogue widget.`);
                        }}
                        title="Click to copy template token"
                        className="font-mono text-[11px] font-semibold text-blue-700 dark:text-blue-300 hover:underline cursor-pointer text-left"
                      >
                        {`{{t:${key}}}`}
                      </button>
                    </td>
                    {localization.languages.map((lang) => (
                      <td key={lang.code} className="px-2 py-1.5">
                        <input
                          type="text"
                          aria-label={`${key} (${lang.code})`}
                          value={row[lang.code] ?? ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            onUpdateProject((p) => {
                              const loc = p.localization ?? DEFAULT_LOCALIZATION;
                              return {
                                ...p,
                                localization: {
                                  ...loc,
                                  entries: {
                                    ...loc.entries,
                                    [key]: { ...(loc.entries[key] ?? {}), [lang.code]: val },
                                  },
                                },
                              };
                            });
                          }}
                          className="w-full rounded border border-slate-200 dark:border-slate-800 focus:border-blue-500 px-2 py-1 text-xs"
                        />
                      </td>
                    ))}
                    <td className="px-2 py-1.5 text-right">
                      <button
                        type="button"
                        aria-label={`Delete key ${key}`}
                        onClick={() =>
                          onUpdateProject((p) => {
                            const loc = p.localization ?? DEFAULT_LOCALIZATION;
                            const nextEntries = { ...loc.entries };
                            delete nextEntries[key];
                            return { ...p, localization: { ...loc, entries: nextEntries } };
                          })
                        }
                        className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <input
              type="text"
              aria-label="New translation key"
              value={newLocKey}
              onChange={(e) => setNewLocKey(e.target.value)}
              placeholder="New key (e.g. dlg_greeting)"
              className="w-60 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 font-mono"
            />
            <button
              type="button"
              onClick={() => {
                const key = newLocKey.trim().replace(/[^a-zA-Z0-9_.-]/g, '');
                if (!key || localization.entries[key]) return;
                onUpdateProject((p) => {
                  const loc = p.localization ?? DEFAULT_LOCALIZATION;
                  const blankRow: Record<string, string> = {};
                  loc.languages.forEach((l) => {
                    blankRow[l.code] = '';
                  });
                  return {
                    ...p,
                    localization: {
                      ...loc,
                      entries: { ...loc.entries, [key]: blankRow },
                    },
                  };
                });
                setNewLocKey('');
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Translation Key
            </button>
          </div>
        </section>

        {/* Default Game Settings */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Sliders className="h-5 w-5 text-blue-600" aria-hidden="true" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Default Player Settings</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div>
              <label htmlFor="def-res" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Default Screen Resolution
              </label>
              <select
                id="def-res"
                data-testid="def-res"
                value={resolveBaselineResolutionPreset(project)}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    defaultSettings: { ...p.defaultSettings, resolution: e.target.value as ResolutionOption },
                  }))
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
              >
                <optgroup label="Landscape">
                  {SCREEN_RESOLUTION_OPTIONS.filter((o) => o.orientation === 'landscape').map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Portrait">
                  {SCREEN_RESOLUTION_OPTIONS.filter((o) => o.orientation === 'portrait').map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
            <div>
              <label htmlFor="def-fsize" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Default Text Size
              </label>
              <select
                id="def-fsize"
                value={project.defaultSettings.fontSize}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    defaultSettings: { ...p.defaultSettings, fontSize: e.target.value as FontSizeOption },
                  }))
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
              >
                <option value="small">Small</option>
                <option value="medium">Normal</option>
                <option value="large">Large</option>
                <option value="xlarge">Extra Large (XL)</option>
              </select>
            </div>
            <div>
              <label htmlFor="def-ffam" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Default Font Type
              </label>
              <select
                id="def-ffam"
                value={project.defaultSettings.fontFamily}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    defaultSettings: { ...p.defaultSettings, fontFamily: e.target.value as FontFamilyOption },
                  }))
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
              >
                <optgroup label="Built-In Fonts">
                  {BUILT_IN_FONTS.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label} ({f.styleHint})
                    </option>
                  ))}
                </optgroup>
                {(project.customFonts ?? []).length > 0 && (
                  <optgroup label="Uploaded Custom Fonts">
                    {(project.customFonts ?? []).map((f) => (
                      <option key={f.id} value={f.fontFamily}>
                        {f.name}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
              <div
                data-testid="default-font-preview"
                className="mt-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-800 dark:text-slate-200"
                style={{ fontFamily: `"${project.defaultSettings.fontFamily}", sans-serif` }}
              >
                <span className="font-bold text-sm">AaBbGgQq 0123456789</span>
                <span className="block opacity-75 mt-0.5">
                  Previewing {project.defaultSettings.fontFamily} — The quick brown fox jumps over the lazy dog.
                </span>
              </div>
            </div>
            <div>
              <label htmlFor="def-lang" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Default Language
              </label>
              <select
                id="def-lang"
                value={project.defaultSettings.language ?? localization.defaultLang}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    defaultSettings: { ...p.defaultSettings, language: e.target.value },
                    localization: p.localization
                      ? { ...p.localization, defaultLang: e.target.value }
                      : { ...DEFAULT_LOCALIZATION, defaultLang: e.target.value },
                  }))
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
              >
                {localization.languages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>
        </>
        )}
      </div>
    </div>
  );
}
