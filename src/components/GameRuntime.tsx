import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Bookmark,
  BookOpen,
  Braces,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Coins,
  Copy,
  Download,
  FastForward,
  Globe,
  HardDrive,
  Image as ImageIcon,
  Lock,
  Maximize2,
  Monitor,
  Music,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Sliders,
  Smartphone,
  Sparkles,
  Square,
  Star,
  Tablet,
  Timer,
  Trash2,
  Trophy,
  Upload,
  X,
} from 'lucide-react';
import { audioEngine } from '../engine/audioEngine';
import { getStockButtonIcon } from '../engine/buttonIcons';
import { AutoFitCardText } from './AutoFitCardText';
import { FileUploadButton } from './FileUploadButton';
import {
  advanceCalendarDay,
  applyBackgroundOpacity,
  applyOfflineProgressToState,
  buildImageDirectionalFadeCss,
  buildSplitBannerEyebrow,
  calculateOfflineProgress,
  clampNumberStepperValue,
  computeVerticalPosterTypography,
  createInitialRuntimeState,
  DEFAULT_LOCALIZATION,
  DEFAULT_THEME_PRESETS,
  encodeSaveCode,
  evaluateAutoAchievements,
  evaluateSingleCondition,
  executeEventActions,
  extractChartData,
  extractRowDetailItems,
  filterDataListItems,
  filterDataListItemsAdvanced,
  formatDateAsDdMmYyyy,
  formatDataTableCellValue,
  formatMoney,
  formatRealLifeDate,
  getButtonHoverStyleVars,
  getButtonIconOnlyPadClass,
  getButtonShapeRadius,
  getButtonSizeClasses,
  getCardTextAlignStyles,
  getContrastTextColor,
  getDataListAlignLayout,
  getDataTableThumbDimensions,
  getDesktopUiScaleSliderState,
  getFontSizeScale,
  getGlassStageBackdrop,
  getGlassSurfaceCssProps,
  getGradientBannerMaskCss,
  getHoverEffectClass,
  getImageDisplayDimensions,
  getImageObjectFitCss,
  getImageObjectPositionCss,
  getImageRadiusCss,
  getMobileUiScaleSliderState,
  getProfileCardDetailItems,
  getProjectThemes,
  getRowCornerRadiusCss,
  getTypewriterMsForSpeed,
  isDarkGameTheme,
  isDynamicCardColumnsExpr,
  isDynamicCardLayoutExpr,
  isGlassTheme,
  isUnlockableItemUnlocked,
  isViewportConditionOperator,
  isWidgetDisabled,
  isWidgetVisibleForViewport,
  navigateToSceneInState,
  normalizeBindPath,
  normalizeScrollBoxMaxHeight,
  normalizeScrollBoxMaxWidth,
  paginateItems,
  parseAndValidateSaveBackup,
  parseColumnCountValue,
  resolveActiveGameTheme,
  resolveCardSurfaceColors,
  resolveCollapsibleConfig,
  resolveCollapsibleOpenState,
  resolveDataTableCellValue,
  resolveDynamicCardColumns,
  resolveDynamicCardLayout,
  resolveDynamicSelectOptions,
  resolveDynamicSidebarWidth,
  resolveDynamicSortDirection,
  resolveDynamicSortField,
  resolveEffectiveDesktopUiZoom,
  resolveEffectiveListColumns,
  resolveEffectiveMobileUiZoom,
  resolveMultiArrayRecords,
  resolveGameStageConfig,
  resolveHboxChildAlign,
  resolveListItemRawImage,
  resolvePathValue,
  resolveRadioSegmentedColors,
  resolveBaselineResolutionPreset,
  resolveResponsiveCardColumns,
  resolveRuntimeViewportMode,
  resolveSelectWidgetOptions,
  resolveSidebarLayoutConfig,
  resolveSidebarOpenState,
  resolveStarRatingValue,
  resolveStatusBadgePresentation,
  resolveSpacerConfig,
  resolveStatCounterAlign,
  resolveStickyWidgetStyle,
  resolveTemplateString,
  resolveTextWrapClass,
  resolveTextWrapConfig,
  resolveWidgetSortDirection,
  SCREEN_RESOLUTION_OPTIONS,
  SCREEN_SCALE_MODE_OPTIONS,
  serializeSaveBackupPayload,
  sortArrayRecords,
  setPathValue,
  toHtmlDateInputValue,
  triggerAllEvents,
  VERTICAL_TYPO_POSTER_FONT_FAMILY,
} from '../engine/logic';
import type {
  EventContext,
  EventExecutionResult,
  EventMatcher,
  FloatingTextCommand,
  OfflineProgressResult,
} from '../engine/logic';
import {
  clearAutoSaveSlot,
  createPlaytestCheckpoint,
  deletePlaytestCheckpoint,
  deleteSaveSlot,
  exportSaveSlotsJson,
  importSaveSlotsJson,
  loadAutoSaveSlot,
  loadPlaytestCheckpoints,
  loadSaveSlots,
  savePlaytestCheckpoint,
  writeAutoSaveSlot,
  writeSaveSlot,
} from '../engine/storage';
import { resolveSceneWidgetsWithPrefabs } from '../engine/treeUtils';
import { isContainerWidget } from '../engine/types';
import type {
  DataRecord,
  EventTraceEntry,
  EventTriggerType,
  GalleryItemDef,
  GameProject,
  GameRuntimeState,
  GameScene,
  HistoryLogEntry,
  PlaytestCheckpoint,
  SaveSlot,
  SceneWidget,
  TextWrapMode,
  ToastNotification,
} from '../engine/types';
import { type ActiveParticleBurst, ParticleOverlay } from './ParticleOverlay';
import { SafeImage } from './SafeImage';

interface GameRuntimeProps {
  project: GameProject;
  initialSceneId?: string;
  onClose: () => void;
}

function getResolutionMaxWidth(res: GameRuntimeState['settings']['resolution']): string {
  switch (res) {
    case '540x960':
      return '540px';
    case '720x1280':
      return '720px';
    case '1080x1920':
      return '1080px';
    case '1440x2560':
      return '1440px';
    case '960x540':
      return '960px';
    case '1024x768':
      return '1024px';
    case '1280x720':
      return '1280px';
    case '1600x900':
      return '1600px';
    case '1920x1080':
      return '1920px';
    case '2560x1440':
      return '2560px';
    default:
      return '1040px';
  }
}

// Proportional font scale is applied via CSS custom property --sc-font-scale on .sc-stage-root.

function getSurfaceClasses(surface?: string, isDarkTheme = false): string {
  switch (surface) {
    case 'white':
      return isDarkTheme
        ? 'bg-slate-900/95 border border-slate-700/80 rounded-xl shadow-xs text-slate-100'
        : 'bg-white border border-slate-200 rounded-xl shadow-xs text-slate-900';
    case 'subtle':
      return isDarkTheme
        ? 'bg-slate-800/80 border border-slate-700/70 rounded-xl text-slate-100'
        : 'bg-slate-50 border border-slate-200 rounded-xl text-slate-900';
    case 'dark':
      return 'bg-slate-900 border border-slate-800 rounded-xl text-white';
    default:
      return '';
  }
}

function getAlignItems(align?: string): string {
  switch (align) {
    case 'center':
      return 'items-center';
    case 'end':
      return 'items-end';
    case 'stretch':
      return 'items-stretch';
    default:
      return 'items-start';
  }
}

function getJustifyContent(justify?: string): string {
  switch (justify) {
    case 'center':
      return 'justify-center';
    case 'between':
      return 'justify-between';
    case 'end':
      return 'justify-end';
    default:
      return 'justify-start';
  }
}

function getRoundedClass(rounded?: string): string {
  switch (rounded) {
    case 'none':
      return 'rounded-none';
    case 'md':
      return 'rounded-md';
    case 'full':
      return 'rounded-full';
    default:
      return 'rounded-xl';
  }
}

function getSceneTransitionClass(transition?: GameScene['transition']): string {
  switch (transition) {
    case 'fade':
      return 'sc-anim-fade';
    case 'slide':
      return 'sc-anim-slide';
    case 'pop':
      return 'sc-anim-pop';
    default:
      return '';
  }
}

function getWidgetAnimClass(anim?: string): string {
  switch (anim) {
    case 'fade':
      return 'sc-anim-fade';
    case 'pop':
      return 'sc-anim-pop';
    case 'slide-up':
      return 'sc-anim-slide-up';
    default:
      return '';
  }
}

function getCustomWidgetStyle(
  p: SceneWidget['props'],
  glassCtx?: { isDark: boolean; blurPx: number },
  textWrapOverride?: TextWrapMode,
  isContainer?: boolean,
): React.CSSProperties {
  const shadowMap: Record<string, string> = {
    sm: '0 1px 3px rgba(15,23,42,0.14)',
    md: '0 6px 18px -3px rgba(15,23,42,0.22)',
    lg: '0 14px 32px -6px rgba(15,23,42,0.32)',
  };
  const glassStyle: React.CSSProperties =
    p.glassmorphism && glassCtx
      ? getGlassSurfaceCssProps(glassCtx.isDark, p.bgColor, glassCtx.blurPx)
      : {};
  const wrapCfg = resolveTextWrapConfig(textWrapOverride ?? p.textWrap, { isContainer });
  return {
    ...glassStyle,
    ...(!p.glassmorphism && p.bgColor
      ? { backgroundColor: applyBackgroundOpacity(p.bgColor, p.bgOpacity) }
      : {}),
    ...(p.textColor ? { color: p.textColor } : {}),
    ...(p.fontFamily ? { fontFamily: `"${p.fontFamily}", sans-serif` } : {}),
    ...(p.opacity != null && p.opacity < 100
      ? { opacity: Math.max(0, Math.min(1, p.opacity / 100)) }
      : {}),
    ...(p.borderOff || p.borderWidth === 0
      ? {
          borderWidth: '0px',
          borderStyle: 'none',
          borderColor: 'transparent',
        }
      : p.borderWidth != null && p.borderWidth > 0
        ? {
            borderWidth: `${p.borderWidth}px`,
            borderStyle: 'solid',
            borderColor: p.borderColor || '#cbd5e1',
          }
        : p.borderColor
          ? { borderColor: p.borderColor }
          : {}),
    ...(p.borderRadiusPx != null ? { borderRadius: `${p.borderRadiusPx}px` } : {}),
    ...(p.shadow && p.shadow !== 'none' ? { boxShadow: shadowMap[p.shadow] } : {}),
    ...(p.textAlign ? { textAlign: p.textAlign } : {}),
    ...(p.fontSizePx ? { fontSize: `calc(${p.fontSizePx}px * var(--sc-font-scale, 1))` } : {}),
    ...(p.fontWeight ? { fontWeight: p.fontWeight } : {}),
    ...wrapCfg.cssProps,
  };
}

function getThemeRadiusPx(radius?: string): string {
  if (radius === 'sharp') return '4px';
  if (radius === 'pill') return '18px';
  return '12px';
}

interface CountdownControlSignal {
  nonce: number;
  action: 'start' | 'pause' | 'reset' | 'restart';
  durationSec?: number;
}

interface CountdownTimerWidgetProps {
  widgetId?: string;
  label: string;
  durationSec: number;
  autoStart: boolean;
  showProgressBar: boolean;
  accentColor: string;
  surfaceColor: string;
  customStyle: React.CSSProperties;
  animClass: string;
  timerScale?: 0 | 1 | 2;
  controlSignal?: CountdownControlSignal;
  onComplete: () => void;
}

function CountdownTimerWidget({
  widgetId,
  label,
  durationSec,
  autoStart,
  showProgressBar,
  accentColor,
  surfaceColor,
  customStyle,
  animClass,
  timerScale = 1,
  controlSignal,
  onComplete,
}: CountdownTimerWidgetProps) {
  const baseTotal = Math.max(1, durationSec);
  const [activeTotal, setActiveTotal] = useState<number>(baseTotal);
  const [remaining, setRemaining] = useState<number>(baseTotal);
  const [running, setRunning] = useState<boolean>(autoStart);
  const firedRef = useRef<boolean>(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    setActiveTotal(baseTotal);
    setRemaining(baseTotal);
    setRunning(autoStart);
    firedRef.current = false;
  }, [baseTotal, autoStart]);

  useEffect(() => {
    if (!controlSignal) return;
    const overrideDur =
      typeof controlSignal.durationSec === 'number' && controlSignal.durationSec > 0
        ? Math.max(1, Math.floor(controlSignal.durationSec))
        : undefined;
    if (controlSignal.action === 'start') {
      if (overrideDur) {
        setActiveTotal(overrideDur);
        setRemaining(overrideDur);
        firedRef.current = false;
      }
      setRunning(true);
    } else if (controlSignal.action === 'pause') {
      setRunning(false);
    } else if (controlSignal.action === 'reset') {
      const nextDur = overrideDur ?? baseTotal;
      setActiveTotal(nextDur);
      setRemaining(nextDur);
      setRunning(false);
      firedRef.current = false;
    } else if (controlSignal.action === 'restart') {
      const nextDur = overrideDur ?? baseTotal;
      setActiveTotal(nextDur);
      setRemaining(nextDur);
      setRunning(true);
      firedRef.current = false;
    }
  }, [controlSignal, baseTotal]);

  useEffect(() => {
    if (!running || timerScale === 0) return;
    if (remaining <= 0) {
      if (!firedRef.current) {
        firedRef.current = true;
        onCompleteRef.current();
      }
      return;
    }
    const tickMs = timerScale === 2 ? 500 : 1000;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, tickMs);
    return () => window.clearInterval(id);
  }, [running, remaining, timerScale]);

  const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');
  const pct = Math.max(0, Math.min(100, (remaining / Math.max(1, activeTotal)) * 100));

  return (
    <div
      data-widget-id={widgetId}
      data-testid={widgetId ? `runtime-countdown-${widgetId}` : 'runtime-countdown'}
      className={`w-full rounded-xl border border-slate-200 px-4 py-3 space-y-2 ${animClass}`}
      style={{ backgroundColor: surfaceColor, ...customStyle }}
    >
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <Timer className="h-4 w-4 shrink-0" style={{ color: accentColor }} aria-hidden="true" />
          {label}
        </span>
        <div className="flex items-center gap-2">
          <span className="font-mono font-bold tabular-nums text-base">
            {mm}:{ss}
          </span>
          {!running && remaining > 0 && (
            <button
              type="button"
              onClick={() => setRunning(true)}
              className="px-2 py-0.5 rounded text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: accentColor, color: getContrastTextColor(accentColor) }}
            >
              Start
            </button>
          )}
        </div>
      </div>
      {showProgressBar && (
        <div
          className="h-2 w-full rounded-full overflow-hidden"
          style={{ backgroundColor: 'color-mix(in srgb, currentColor 16%, transparent)' }}
        >
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${pct}%`, backgroundColor: accentColor }}
          />
        </div>
      )}
    </div>
  );
}

interface TypewriterDialogueProps {
  speaker: string;
  fullText: string;
  speedMs: number;
  clickable: boolean;
  accentColor: string;
  surfaceColor: string;
  customStyle: React.CSSProperties;
  textWrap?: TextWrapMode;
  onWidgetClick: () => void;
  onHover?: () => void;
}

function TypewriterDialogueBox({
  speaker,
  fullText,
  speedMs,
  clickable,
  accentColor,
  surfaceColor,
  customStyle,
  textWrap,
  onWidgetClick,
  onHover,
}: TypewriterDialogueProps) {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const [revealedCount, setRevealedCount] = useState<number>(() =>
    prefersReduced || speedMs <= 0 ? fullText.length : 0,
  );

  useEffect(() => {
    if (prefersReduced || speedMs <= 0) {
      setRevealedCount(fullText.length);
      return;
    }
    setRevealedCount(0);
    let count = 0;
    const step = Math.max(12, speedMs);
    const id = window.setInterval(() => {
      count += 1;
      setRevealedCount(count);
      if (count >= fullText.length) {
        window.clearInterval(id);
      }
    }, step);
    return () => window.clearInterval(id);
  }, [fullText, speedMs, prefersReduced]);

  const isTyping = revealedCount < fullText.length;
  const visibleText = fullText.slice(0, revealedCount);

  const handleClick = () => {
    if (isTyping) {
      setRevealedCount(fullText.length);
      return;
    }
    if (clickable) {
      onWidgetClick();
    }
  };

  return (
    <div
      role={clickable || isTyping ? 'button' : undefined}
      tabIndex={clickable || isTyping ? 0 : undefined}
      data-text-wrap={textWrap || 'default'}
      onClick={handleClick}
      onMouseEnter={onHover}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
      style={{ backgroundColor: surfaceColor, ...customStyle }}
      className={`w-full min-w-0 max-w-full rounded-xl border border-slate-200/80 p-4 shadow-xs text-left transition-colors ${
        clickable || isTyping ? 'cursor-pointer hover:border-blue-400' : ''
      }`}
    >
      {speaker && (
        <div
          className="text-xs font-bold uppercase tracking-wider mb-1.5"
          style={{ color: customStyle.color || accentColor }}
        >
          {speaker}
        </div>
      )}
      <p
        className={`text-sm leading-relaxed min-h-[2.75rem] min-w-0 max-w-full ${
          textWrap === 'nowrap' ? 'overflow-hidden text-ellipsis whitespace-nowrap' : ''
        }`}
      >
        {visibleText}
        {isTyping && (
          <span
            className="inline-block w-1.5 h-4 ml-0.5 align-middle"
            style={{ backgroundColor: accentColor }}
          />
        )}
      </p>
      <div className="mt-2 flex items-center justify-end text-[11px] opacity-60">
        {isTyping
          ? 'Click to reveal full line'
          : clickable
            ? 'Click to continue'
            : ''}
      </div>
    </div>
  );
}

export function GameRuntime({ project, initialSceneId, onClose }: GameRuntimeProps) {
  const [state, setState] = useState<GameRuntimeState>(() => {
    const base = createInitialRuntimeState(project);
    if (initialSceneId && project.scenes.some((s) => s.id === initialSceneId)) {
      base.currentSceneId = initialSceneId;
      base.sceneHistory = [initialSceneId];
      base.sceneHistoryIndex = 0;
    }
    const initCfg = resolveGameStageConfig(project, base.settings.resolution, base.settings.screenScaleMode);
    const initW = typeof window !== 'undefined' && window.innerWidth > 0 ? window.innerWidth : 1280;
    const initH = typeof window !== 'undefined' && window.innerHeight > 0 ? window.innerHeight : 720;
    base.viewportMode = resolveRuntimeViewportMode({
      width: initW,
      height: initH,
      previewFrame: 'original',
      stageOrientation: initCfg.isPortrait ? 'portrait' : 'landscape',
      scaleMode: initCfg.scaleMode,
    });
    return base;
  });
  const [saveSlots, setSaveSlots] = useState<Array<SaveSlot | null>>(() => loadSaveSlots(project));
  const [notice, setNotice] = useState<string>('');
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [floatingPopups, setFloatingPopups] = useState<
    Array<FloatingTextCommand & { xPct: number; yPct: number }>
  >([]);
  const [buttonCooldowns, setButtonCooldowns] = useState<
    Record<string, { endsAt: number; durationMs: number }>
  >({});
  const [cooldownNow, setCooldownNow] = useState<number>(() => Date.now());
  const [previewFrame, setPreviewFrame] = useState<
    'original' | 'full' | 'tablet' | 'mobile' | 'itch_1280' | 'portrait'
  >('original');
  const [stageViewportSize, setStageViewportSize] = useState<{ width: number; height: number }>(() =>
    typeof window !== 'undefined' && window.innerWidth > 0 && window.innerHeight > 0
      ? { width: window.innerWidth, height: window.innerHeight }
      : { width: 1280, height: 720 },
  );
  const [activeDrawer, setActiveDrawer] = useState<'none' | 'data' | 'debugger' | 'history' | 'accessibility'>('none');
  const [dataInspectorTab, setDataInspectorTab] = useState<'editor' | 'checkpoints' | 'json'>('editor');
  const [checkpoints, setCheckpoints] = useState<PlaytestCheckpoint[]>(() => loadPlaytestCheckpoints(project.id));
  const [checkpointName, setCheckpointName] = useState<string>('');
  const [newVarName, setNewVarName] = useState<string>('');
  const [newVarValue, setNewVarValue] = useState<string>('');
  const [timerScale, setTimerScale] = useState<0 | 1 | 2>(1);
  const [autoPlayDialogue, setAutoPlayDialogue] = useState<boolean>(false);
  const [skipDialogue, setSkipDialogue] = useState<boolean>(false);
  const [lightboxCg, setLightboxCg] = useState<GalleryItemDef | null>(null);
  const [traces, setTraces] = useState<EventTraceEntry[]>([]);
  const [shakeClass, setShakeClass] = useState<string>('');
  const [flashOverlay, setFlashOverlay] = useState<{ id: string; color: string; durationMs: number } | null>(null);
  const [particleBursts, setParticleBursts] = useState<ActiveParticleBurst[]>([]);
  const [historyFilter, setHistoryFilter] = useState<'all' | 'dialogue' | 'events'>('all');
  const [achFilterByWidget, setAchFilterByWidget] = useState<Record<string, 'all' | 'achievement' | 'quest'>>({});
  const [offlineReward, setOfflineReward] = useState<OfflineProgressResult | null>(null);
  const [exitConfirmOpen, setExitConfirmOpen] = useState<boolean>(false);
  const [activeConfirm, setActiveConfirm] = useState<{
    title: string;
    message: string;
    okLabel: string;
    cancelLabel: string;
    onConfirm: () => void;
    onCancel?: () => void;
  } | null>(null);
  const [activePrompt, setActivePrompt] = useState<{
    title: string;
    message: string;
    placeholder: string;
    okLabel: string;
    cancelLabel: string;
    onSubmit: (val: string) => void;
    onCancel?: () => void;
  } | null>(null);
  const [promptInputValue, setPromptInputValue] = useState<string>('');
  const [localInputValues, setLocalInputValues] = useState<Record<string, string>>({});
  const [openSelectWidgetId, setOpenSelectWidgetId] = useState<string | null>(null);
  const [widgetSearchQueries, setWidgetSearchQueries] = useState<Record<string, string>>({});
  const [widgetPages, setWidgetPages] = useState<Record<string, number>>({});
  const [saveCodeBoxOpen, setSaveCodeBoxOpen] = useState<boolean>(false);
  const [saveCodeDraft, setSaveCodeDraft] = useState<string>('');
  const [copiedSaveCode, setCopiedSaveCode] = useState<boolean>(false);
  const [countdownSignals, setCountdownSignals] = useState<Record<string, CountdownControlSignal>>({});
  const [hideToolbar, setHideToolbar] = useState<boolean>(false);
  const [fullscreenHintVisible, setFullscreenHintVisible] = useState<boolean>(false);

  const theme = resolveActiveGameTheme(project, state.settings.activeThemeId);
  const isDarkTheme = isDarkGameTheme(theme);
  const accentInk = getContrastTextColor(theme.accentColor);
  const secondaryAccent = theme.secondaryAccentColor || theme.accentColor;
  const secondaryMatchesSurface =
    Boolean(theme.secondaryAccentColor) &&
    theme.secondaryAccentColor!.toLowerCase() === theme.surfaceColor.toLowerCase();
  const themeBorder =
    theme.secondaryAccentColor && !secondaryMatchesSurface
      ? `color-mix(in srgb, ${theme.secondaryAccentColor} ${isDarkTheme ? '34%' : '26%'}, transparent)`
      : `color-mix(in srgb, ${theme.textColor} ${isDarkTheme ? '26%' : '14%'}, transparent)`;
  const themeTrack = `color-mix(in srgb, ${theme.textColor} 16%, transparent)`;
  const themeAccentSoft = `color-mix(in srgb, ${secondaryMatchesSurface ? theme.accentColor : secondaryAccent} 18%, transparent)`;
  const availableThemes = useMemo(() => getProjectThemes(project), [project]);
  const themeRadius = getThemeRadiusPx(theme.borderRadius);
  const glassActive = isGlassTheme(theme);
  const glassBlurPx = theme.glassBlurPx ?? 16;
  const glassStageBg = getGlassStageBackdrop(theme);
  const themeGlassSurface: React.CSSProperties = glassActive
    ? getGlassSurfaceCssProps(isDarkTheme, theme.surfaceColor, glassBlurPx)
    : {};
  const localization = project.localization ?? DEFAULT_LOCALIZATION;

  const stateRef = useRef<GameRuntimeState>(state);
  stateRef.current = state;
  const hideToolbarRef = useRef<boolean>(false);
  hideToolbarRef.current = hideToolbar;
  const openSelectWidgetIdRef = useRef<string | null>(null);
  openSelectWidgetIdRef.current = openSelectWidgetId;
  const fullscreenHintTimerRef = useRef<number | null>(null);
  const enteredNativeFullscreenRef = useRef<boolean>(false);

  const lastSceneEnteredRef = useRef<string | null>(null);
  const gameStartFiredRef = useRef<boolean>(false);
  const lastDialogueBoxLineRef = useRef<Record<string, string>>({});
  const pendingWaitTimersRef = useRef<number[]>([]);
  const lastPointerPctRef = useRef<{ xPct: number; yPct: number }>({ xPct: 50, yPct: 42 });
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const stageFrameRef = useRef<HTMLDivElement | null>(null);
  const stageCfg = useMemo(
    () => resolveGameStageConfig(project, state.settings.resolution, state.settings.screenScaleMode),
    [project, state.settings.resolution, state.settings.screenScaleMode],
  );
  const liveViewportMode = useMemo(
    () =>
      resolveRuntimeViewportMode({
        width: stageViewportSize.width,
        height: stageViewportSize.height,
        previewFrame,
        stageOrientation: stageCfg.isPortrait ? 'portrait' : 'landscape',
        scaleMode: stageCfg.scaleMode,
      }),
    [previewFrame, stageViewportSize.width, stageViewportSize.height, stageCfg.isPortrait, stageCfg.scaleMode],
  );
  const liveViewportModeRef = useRef(liveViewportMode);
  liveViewportModeRef.current = liveViewportMode;

  const prevViewportModeRef = useRef(liveViewportMode);
  useEffect(() => {
    if (stateRef.current.viewportMode !== liveViewportMode) {
      stateRef.current = { ...stateRef.current, viewportMode: liveViewportMode };
      setState((prev) =>
        prev.viewportMode === liveViewportMode ? prev : { ...prev, viewportMode: liveViewportMode },
      );
    }
  }, [liveViewportMode]);

  const enterHideToolbarMode = useCallback(() => {
    setActiveDrawer('none');
    setHideToolbar(true);
    setFullscreenHintVisible(true);
    if (fullscreenHintTimerRef.current !== null) {
      window.clearTimeout(fullscreenHintTimerRef.current);
    }
    fullscreenHintTimerRef.current = window.setTimeout(() => {
      setFullscreenHintVisible(false);
      fullscreenHintTimerRef.current = null;
    }, 2800);
    try {
      if (document.documentElement?.requestFullscreen && !document.fullscreenElement) {
        document.documentElement
          .requestFullscreen()
          .then(() => {
            enteredNativeFullscreenRef.current = true;
          })
          .catch(() => {
            enteredNativeFullscreenRef.current = false;
          });
      }
    } catch {
      enteredNativeFullscreenRef.current = false;
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement && enteredNativeFullscreenRef.current) {
        enteredNativeFullscreenRef.current = false;
        setHideToolbar(false);
        setFullscreenHintVisible(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      if (fullscreenHintTimerRef.current !== null) {
        window.clearTimeout(fullscreenHintTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const el = stageContainerRef.current;
    if (!el) return;
    const syncSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageViewportSize({ width: rect.width, height: rect.height });
      }
    };
    syncSize();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(syncSize);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', syncSize);
    return () => window.removeEventListener('resize', syncSize);
  }, [previewFrame, activeDrawer, hideToolbar]);

  useEffect(() => {
    const stageEl = stageFrameRef.current;
    if (!stageEl) return;
    const syncStageH = () => {
      if (stageEl.clientHeight > 0) {
        stageEl.style.setProperty('--sc-stage-h', `${stageEl.clientHeight}px`);
      }
    };
    syncStageH();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(syncStageH);
      ro.observe(stageEl);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', syncStageH);
    return () => window.removeEventListener('resize', syncStageH);
  }, [previewFrame, stageCfg, activeDrawer, hideToolbar, state.currentSceneId, state.openSidebars]);

  // Lightweight 100ms ticker only while at least one button cooldown is active
  const hasActiveCooldowns = Object.keys(buttonCooldowns).length > 0;
  useEffect(() => {
    if (!hasActiveCooldowns) return;
    const id = window.setInterval(() => {
      const now = Date.now();
      setCooldownNow(now);
      setButtonCooldowns((prev) => {
        let changed = false;
        const next: Record<string, { endsAt: number; durationMs: number }> = {};
        for (const [k, v] of Object.entries(prev)) {
          if (v.endsAt > now) {
            next[k] = v;
          } else {
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [hasActiveCooldowns]);

  // Offline Idle Progress ("Earned While Away"): check last active session timestamp on Playtest open
  useEffect(() => {
    const key = `otg_playtest_last_active_${project.id}`;
    const nowMs = Date.now();
    try {
      const rawPrev = window.localStorage.getItem(key);
      const prevMs = rawPrev ? Number(rawPrev) : 0;
      if (project.offlineProgress?.enabled && prevMs > 0 && Number.isFinite(prevMs)) {
        const calc = calculateOfflineProgress(project, stateRef.current, prevMs, nowMs);
        if (calc.eligible) {
          setOfflineReward(calc);
        }
      }
      window.localStorage.setItem(key, String(nowMs));
    } catch {
      // ignore storage errors
    }
    return () => {
      try {
        window.localStorage.setItem(key, String(Date.now()));
      } catch {
        // ignore storage errors
      }
    };
  }, [project]);

  // Mobile Back Soft-Key Exit Confirmation Guard
  useEffect(() => {
    if (project.exportPolish?.confirmExitOnBack === false) return;
    try {
      window.history.pushState({ scExitGuard: true }, '');
    } catch {
      // ignore sandboxed history restrictions
    }
    const handlePopState = () => {
      try {
        window.history.pushState({ scExitGuard: true }, '');
      } catch {
        // ignore sandboxed history restrictions
      }
      setExitConfirmOpen(true);
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [project.exportPolish?.confirmExitOnBack]);

  const clearPendingWaitTimers = useCallback(() => {
    for (const id of pendingWaitTimersRef.current) {
      window.clearTimeout(id);
    }
    pendingWaitTimersRef.current = [];
  }, []);

  const currentScene: GameScene | undefined = useMemo(
    () => project.scenes.find((s) => s.id === state.currentSceneId) ?? project.scenes[0],
    [project.scenes, state.currentSceneId],
  );

  const resolvedWidgets: SceneWidget[] = useMemo(() => {
    if (!currentScene) return [];
    return resolveSceneWidgetsWithPrefabs(currentScene.widgets, project.prefabs ?? []);
  }, [currentScene, project.prefabs]);

  // Automatically record spoken lines rendered in dialogue_box widgets into the Dialogue & Activity Log
  useEffect(() => {
    const entriesToAdd: HistoryLogEntry[] = [];
    const tsStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const sceneTitle = currentScene?.name;

    const visit = (nodes: SceneWidget[]) => {
      for (const w of nodes) {
        if (w.props.visible === false) continue;
        if (!isWidgetVisibleForViewport(w.props.responsiveVisibility, liveViewportMode)) continue;
        if (w.props.visibleCondition && (w.props.visibleCondition.leftPath || isViewportConditionOperator(w.props.visibleCondition.operator))) {
          const ok = evaluateSingleCondition(w.props.visibleCondition, state, project);
          if (!ok) continue;
        }
        if (w.type === 'dialogue_box') {
          const spk = resolveTemplateString(w.props.speakerExpr, state, project).trim();
          const txt = resolveTemplateString(w.props.text, state, project).trim();
          const sig = `${spk}::${txt}`;
          if (txt && lastDialogueBoxLineRef.current[w.id] !== sig) {
            lastDialogueBoxLineRef.current[w.id] = sig;
            entriesToAdd.push({
              id: `h_db_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
              kind: 'dialogue',
              speaker: spk || undefined,
              text: txt,
              sceneName: sceneTitle,
              timestamp: tsStr,
            });
          }
        }
        if (w.children && w.children.length > 0) {
          visit(w.children);
        }
      }
    };

    visit(resolvedWidgets);
    if (entriesToAdd.length > 0) {
      setState((prev) => ({
        ...prev,
        historyLog: [...(prev.historyLog ?? []), ...entriesToAdd].slice(-120),
      }));
    }
  }, [resolvedWidgets, state, project, currentScene?.name]);

  // Process execution results (state, audio, saves, toasts, autosave, reset, traces, and Wait delayed continuations)
  const processExecutionResult = useCallback(
    (res: EventExecutionResult, sceneEvents: GameScene['events']) => {
      if (res.resetGame) {
        clearPendingWaitTimers();
        lastSceneEnteredRef.current = null;
        gameStartFiredRef.current = false;
        lastDialogueBoxLineRef.current = {};
      }

      const nextLogEntries: HistoryLogEntry[] = [];
      const tsStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const activeSceneTitle = project.scenes.find((s) => s.id === res.nextState.currentSceneId)?.name;

      for (const n of res.notices) {
        if (n.trim()) {
          nextLogEntries.push({
            id: `h_n_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
            kind: 'notice',
            text: n,
            sceneName: activeSceneTitle,
            timestamp: tsStr,
          });
        }
      }
      for (const t of res.toasts) {
        nextLogEntries.push({
          id: `h_t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
          kind: 'achievement',
          speaker: t.title,
          text: t.subtitle || t.title,
          sceneName: activeSceneTitle,
          timestamp: tsStr,
        });
      }

      const finalState: GameRuntimeState = {
        ...res.nextState,
        viewportMode: liveViewportModeRef.current,
        ...(nextLogEntries.length > 0
          ? {
              historyLog: [...(res.nextState.historyLog ?? []), ...nextLogEntries].slice(-120),
            }
          : {}),
      };

      stateRef.current = finalState;
      setState(finalState);

      if (res.traces.length > 0) {
        setTraces((prev) => [...res.traces.slice().reverse(), ...prev].slice(0, 60));
      }

      if (res.notices.length > 0) {
        setNotice(res.notices[res.notices.length - 1]);
      }

      if (res.toasts.length > 0) {
        setToasts((prev) => [...prev, ...res.toasts].slice(-4));
        for (const t of res.toasts) {
          window.setTimeout(() => {
            setToasts((prev) => prev.filter((item) => item.id !== t.id));
          }, 4500);
        }
      }

      if (res.floatingTexts && res.floatingTexts.length > 0) {
        const origin = lastPointerPctRef.current;
        const spawned = res.floatingTexts.map((ft, idx) => ({
          ...ft,
          xPct: Math.min(88, Math.max(12, origin.xPct + (idx % 2 === 0 ? 1 : -1) * idx * 4)),
          yPct: Math.min(85, Math.max(12, origin.yPct - idx * 3)),
        }));
        setFloatingPopups((prev) => [...prev, ...spawned].slice(-16));
        for (const item of spawned) {
          window.setTimeout(() => {
            setFloatingPopups((prev) => prev.filter((p) => p.id !== item.id));
          }, 950);
        }
      }

      const audioCmd = res.audioCommand;
      if (audioCmd?.type === 'play') {
        const track = project.audioTracks.find((t) => t.id === audioCmd.trackId);
        if (track) audioEngine.playTrack(track);
      } else if (audioCmd?.type === 'stop') {
        audioEngine.stop();
      }

      if (res.sfxCommands && res.sfxCommands.length > 0) {
        for (const sfx of res.sfxCommands) {
          if (sfx.trackId) {
            const track = project.audioTracks.find((t) => t.id === sfx.trackId);
            if (track) {
              audioEngine.playSfxTrack(track);
              continue;
            }
          }
          audioEngine.playSfx(sfx.preset ?? 'sfx_coin');
        }
      }

      if (res.screenEffects && res.screenEffects.length > 0) {
        for (const fx of res.screenEffects) {
          if (fx.type === 'shake') {
            const cls =
              fx.intensity === 'heavy'
                ? 'sc-shake-heavy'
                : fx.intensity === 'light'
                  ? 'sc-shake-light'
                  : 'sc-shake-medium';
            setShakeClass('');
            window.requestAnimationFrame(() => setShakeClass(cls));
            window.setTimeout(() => setShakeClass(''), fx.durationMs);
          } else if (fx.type === 'flash') {
            const fid = `fl_${Date.now().toString(36)}`;
            setFlashOverlay({ id: fid, color: fx.color || '#ffffff', durationMs: fx.durationMs });
            window.setTimeout(() => {
              setFlashOverlay((cur) => (cur?.id === fid ? null : cur));
            }, fx.durationMs + 40);
          } else if (fx.type === 'particles' && fx.particleEffect) {
            const bid = `pt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
            const endsAt = Date.now() + fx.durationMs;
            setParticleBursts((prev) => [...prev, { id: bid, effect: fx.particleEffect!, endsAt }]);
            window.setTimeout(() => {
              setParticleBursts((prev) => prev.filter((b) => b.id !== bid));
            }, fx.durationMs + 1400);
          }
        }
      }

      if (res.scrollCommands && res.scrollCommands.length > 0) {
        const lastScroll = res.scrollCommands[res.scrollCommands.length - 1];
        window.requestAnimationFrame(() => {
          const root = stageFrameRef.current;
          if (!lastScroll.targetWidgetId) {
            if (root) {
              root.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
            return;
          }
          const safeId = lastScroll.targetWidgetId.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
          const el =
            (root?.querySelector(`[data-widget-id="${safeId}"]`) as HTMLElement | null) ??
            (document.querySelector(`[data-widget-id="${safeId}"]`) as HTMLElement | null);
          if (el && typeof el.scrollIntoView === 'function') {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        });
      }

      if (res.clipboardCommands && res.clipboardCommands.length > 0) {
        for (const clip of res.clipboardCommands) {
          const textToCopy = clip.text ?? '';
          const fallbackCopy = () => {
            try {
              const ta = document.createElement('textarea');
              ta.value = textToCopy;
              ta.setAttribute('readonly', '');
              ta.style.position = 'fixed';
              ta.style.opacity = '0';
              ta.style.pointerEvents = 'none';
              document.body.appendChild(ta);
              ta.select();
              document.execCommand('copy');
              document.body.removeChild(ta);
            } catch {
              // ignore clipboard sandbox restriction
            }
          };
          if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(textToCopy).catch(() => fallbackCopy());
          } else {
            fallbackCopy();
          }
        }
      }

      if (res.countdownCommands && res.countdownCommands.length > 0) {
        const baseNonce = Date.now();
        setCountdownSignals((prev) => {
          const next = { ...prev };
          res.countdownCommands.forEach((cmd, idx) => {
            next[cmd.widgetId] = {
              nonce: baseNonce + idx + Math.random(),
              action: cmd.action,
              durationSec: cmd.durationSec,
            };
          });
          return next;
        });
      }

      if (res.saveSlotId) {
        const updated = writeSaveSlot(res.saveSlotId, res.nextState, project);
        setSaveSlots(updated);
      }

      if (res.autoSave) {
        writeAutoSaveSlot(res.nextState, project);
      }

      if (res.deleteSlotId) {
        const updated = deleteSaveSlot(res.deleteSlotId, project);
        setSaveSlots(updated);
      }

      if (res.deleteAutoSave) {
        clearAutoSaveSlot(project);
      }

      if (res.loadSlotId) {
        const slot = loadSaveSlots(project)[res.loadSlotId - 1];
        if (slot?.state) {
          const loadedState = JSON.parse(JSON.stringify(slot.state)) as GameRuntimeState;
          loadedState.activeTabs = loadedState.activeTabs ?? {};
          loadedState.openModals = loadedState.openModals ?? {};
          loadedState.openSidebars = loadedState.openSidebars ?? {};
          loadedState.openCollapsibles = loadedState.openCollapsibles ?? {};
          loadedState.viewportMode = liveViewportModeRef.current;
          if (res.loadAfterSceneId && project.scenes.some((s) => s.id === res.loadAfterSceneId)) {
            loadedState.currentSceneId = res.loadAfterSceneId;
          }
          lastSceneEnteredRef.current = null;
          setLocalInputValues({});
          stateRef.current = loadedState;
          setState(loadedState);
          setNotice(`Loaded Save Slot ${res.loadSlotId} (${slot.title}).`);
        } else {
          setNotice(`No saved game in Slot ${res.loadSlotId}.`);
        }
      } else if (res.loadAutoSave) {
        const autoSlot = loadAutoSaveSlot(project);
        if (autoSlot?.state) {
          const loadedState = JSON.parse(JSON.stringify(autoSlot.state)) as GameRuntimeState;
          loadedState.activeTabs = loadedState.activeTabs ?? {};
          loadedState.openModals = loadedState.openModals ?? {};
          loadedState.openSidebars = loadedState.openSidebars ?? {};
          loadedState.openCollapsibles = loadedState.openCollapsibles ?? {};
          loadedState.viewportMode = liveViewportModeRef.current;
          if (res.loadAfterSceneId && project.scenes.some((s) => s.id === res.loadAfterSceneId)) {
            loadedState.currentSceneId = res.loadAfterSceneId;
          }
          lastSceneEnteredRef.current = null;
          setLocalInputValues({});
          stateRef.current = loadedState;
          setState(loadedState);
          setNotice('Loaded Auto-Save.');
        } else {
          setNotice('No auto-save data found.');
        }
      }

      for (const cont of res.delayedContinuations) {
        const tid = window.setTimeout(() => {
          pendingWaitTimersRef.current = pendingWaitTimersRef.current.filter((x) => x !== tid);
          const nextRes = executeEventActions(
            cont.remainingActions,
            stateRef.current,
            project,
            sceneEvents,
            cont.ctx,
            0,
            Math.random,
            { eventName: cont.eventName, scope: cont.scope },
          );
          processExecutionResult(nextRes, sceneEvents);
        }, cont.delayMs);
        pendingWaitTimersRef.current.push(tid);
      }

      if (res.pendingConfirm) {
        const pc = res.pendingConfirm;
        setActiveConfirm({
          title: pc.title,
          message: pc.message,
          okLabel: pc.okLabel,
          cancelLabel: pc.cancelLabel,
          onConfirm: () => {
            setActiveConfirm(null);
            const nextRes = executeEventActions(
              pc.remainingActions,
              stateRef.current,
              project,
              sceneEvents,
              pc.ctx,
              0,
              Math.random,
              { eventName: pc.eventName, scope: pc.scope },
            );
            processExecutionResult(nextRes, sceneEvents);
          },
          onCancel: () => {
            setActiveConfirm(null);
            if (pc.cancelEventName) {
              const curSc =
                project.scenes.find((s) => s.id === stateRef.current.currentSceneId) ?? project.scenes[0];
              const cancelRes = triggerAllEvents(
                curSc?.events ?? [],
                project.globalEvents ?? [],
                'on_custom_event',
                { eventName: pc.cancelEventName },
                stateRef.current,
                project,
                pc.ctx,
              );
              processExecutionResult(cancelRes, curSc?.events ?? []);
            }
          },
        });
      }

      if (res.pendingPrompt) {
        const pp = res.pendingPrompt;
        setPromptInputValue(pp.defaultValue);
        setActivePrompt({
          title: pp.title,
          message: pp.message,
          placeholder: pp.placeholder,
          okLabel: pp.okLabel,
          cancelLabel: pp.cancelLabel,
          onSubmit: (typedVal: string) => {
            setActivePrompt(null);
            const updatedState = pp.targetPath
              ? setPathValue(stateRef.current, pp.targetPath, typedVal)
              : stateRef.current;
            stateRef.current = updatedState;
            setState(updatedState);
            const nextRes = executeEventActions(
              pp.remainingActions,
              updatedState,
              project,
              sceneEvents,
              { ...pp.ctx, inputValue: typedVal },
              0,
              Math.random,
              { eventName: pp.eventName, scope: pp.scope },
            );
            processExecutionResult(nextRes, sceneEvents);
          },
          onCancel: () => {
            setActivePrompt(null);
            if (pp.cancelEventName) {
              const curSc =
                project.scenes.find((s) => s.id === stateRef.current.currentSceneId) ?? project.scenes[0];
              const cancelRes = triggerAllEvents(
                curSc?.events ?? [],
                project.globalEvents ?? [],
                'on_custom_event',
                { eventName: pp.cancelEventName },
                stateRef.current,
                project,
                pp.ctx,
              );
              processExecutionResult(cancelRes, curSc?.events ?? []);
            }
          },
        });
      }
    },
    [project, clearPendingWaitTimers],
  );

  const fireTrigger = useCallback(
    (
      triggerType: EventTriggerType,
      matcher: EventMatcher,
      baseState: GameRuntimeState,
      ctx?: EventContext,
    ) => {
      const activeScene =
        project.scenes.find((s) => s.id === baseState.currentSceneId) ?? project.scenes[0];
      const sceneEvents = activeScene?.events ?? [];
      const res = triggerAllEvents(
        sceneEvents,
        project.globalEvents ?? [],
        triggerType,
        matcher,
        baseState,
        project,
        ctx,
      );
      processExecutionResult(res, sceneEvents);
    },
    [project, processExecutionResult],
  );

  // Trigger on_viewport_change events when Desktop/Landscape <-> Mobile/Portrait flips
  useEffect(() => {
    if (prevViewportModeRef.current === liveViewportMode) return;
    prevViewportModeRef.current = liveViewportMode;
    const nextState: GameRuntimeState = { ...stateRef.current, viewportMode: liveViewportMode };
    stateRef.current = nextState;
    fireTrigger('on_viewport_change', {}, nextState);
  }, [liveViewportMode, fireTrigger]);

  // Sync volumes to Web Audio engine
  useEffect(() => {
    audioEngine.updateVolumes({
      masterVolume: state.settings.masterVolume,
      bgmVolume: state.settings.bgmVolume,
      sfxVolume: state.settings.sfxVolume,
    });
  }, [state.settings.masterVolume, state.settings.bgmVolume, state.settings.sfxVolume]);

  // Stop audio & clear wait timers on unmount
  useEffect(() => {
    return () => {
      clearPendingWaitTimers();
      audioEngine.stop();
    };
  }, [clearPendingWaitTimers]);

  // Trigger on_game_start (once per fresh game/reset) & on_scene_start events when scene changes
  useEffect(() => {
    if (!currentScene) return;

    if (!gameStartFiredRef.current) {
      gameStartFiredRef.current = true;
      const startRes = triggerAllEvents(
        currentScene.events,
        project.globalEvents ?? [],
        'on_game_start',
        {},
        stateRef.current,
        project,
      );
      if (
        startRes.nextState !== stateRef.current ||
        startRes.notices.length > 0 ||
        startRes.traces.length > 0 ||
        startRes.audioCommand ||
        startRes.delayedContinuations.length > 0 ||
        Boolean(startRes.pendingConfirm) ||
        Boolean(startRes.pendingPrompt)
      ) {
        processExecutionResult(startRes, currentScene.events);
        if (startRes.nextState.currentSceneId !== currentScene.id) {
          return;
        }
      }
    }

    if (lastSceneEnteredRef.current === currentScene.id) return;
    lastSceneEnteredRef.current = currentScene.id;

    const res = triggerAllEvents(
      currentScene.events,
      project.globalEvents ?? [],
      'on_scene_start',
      {},
      stateRef.current,
      project,
    );
    if (
      res.nextState !== stateRef.current ||
      res.notices.length > 0 ||
      res.traces.length > 0 ||
      res.audioCommand ||
      res.delayedContinuations.length > 0 ||
      Boolean(res.pendingConfirm) ||
      Boolean(res.pendingPrompt)
    ) {
      processExecutionResult(res, currentScene.events);
    }
  }, [currentScene, project, processExecutionResult]);

  // Periodic Timers (scene + global on_timer rules, honoring Pause / 1x / 2x timerScale)
  useEffect(() => {
    if (!currentScene || timerScale === 0) return;
    const allTimerRules = [
      ...currentScene.events,
      ...(project.globalEvents ?? []),
    ].filter((ev) => ev.enabled && ev.trigger.type === 'on_timer');

    if (allTimerRules.length === 0) return;

    const intervalIds: number[] = [];
    for (const rule of allTimerRules) {
      const sec = Math.max(1, Number(rule.trigger.intervalSec) || 5);
      const id = window.setInterval(() => {
        fireTrigger('on_timer', { eventId: rule.id }, stateRef.current);
      }, (sec * 1000) / timerScale);
      intervalIds.push(id);
    }

    return () => {
      for (const id of intervalIds) {
        window.clearInterval(id);
      }
    };
  }, [currentScene, project.globalEvents, fireTrigger, timerScale]);

  // Auto-Play & Skip timer for active dialogue_runner widgets
  useEffect(() => {
    if ((!autoPlayDialogue && !skipDialogue) || timerScale === 0) return;
    const runners: SceneWidget[] = [];
    const findRunners = (nodes: SceneWidget[]) => {
      for (const n of nodes) {
        if (n.type === 'dialogue_runner') runners.push(n);
        if (n.children) findRunners(n.children);
      }
    };
    findRunners(resolvedWidgets);
    if (runners.length === 0) return;

    const delayMs = skipDialogue
      ? 150
      : Math.max(400, ((state.settings.autoPlayDelaySec ?? 2.5) * 1000) / timerScale);

    const tid = window.setTimeout(() => {
      for (const runner of runners) {
        const script = (project.dialogueScripts ?? []).find(
          (s) => s.id === (stateRef.current.dialogueStates?.[runner.id]?.scriptId || runner.props.scriptId),
        );
        if (!script) continue;
        const curNodeId =
          stateRef.current.dialogueStates?.[runner.id]?.currentNodeId !== undefined
            ? stateRef.current.dialogueStates?.[runner.id]?.currentNodeId
            : script.startNodeId;
        const curNode = curNodeId ? script.nodes.find((n) => n.id === curNodeId) : null;
        if (!curNode) {
          if (skipDialogue) setSkipDialogue(false);
          continue;
        }
        const validChoices = (curNode.choices ?? []).filter(
          (ch) =>
            !ch.condition ||
            (!ch.condition.leftPath && !isViewportConditionOperator(ch.condition.operator)) ||
            evaluateSingleCondition(ch.condition, stateRef.current, project),
        );
        if (validChoices.length > 0) {
          if (skipDialogue) setSkipDialogue(false);
          continue;
        }
        const tsStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const spokenEntry: HistoryLogEntry = {
          id: `h_da_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
          kind: 'dialogue',
          speaker: resolveTemplateString(curNode.speaker, stateRef.current, project) || 'Narrator',
          text: resolveTemplateString(curNode.text, stateRef.current, project),
          sceneName: currentScene?.name,
          timestamp: tsStr,
        };
        let nextState: GameRuntimeState = {
          ...stateRef.current,
          historyLog: [...(stateRef.current.historyLog ?? []), spokenEntry].slice(-120),
          dialogueStates: {
            ...(stateRef.current.dialogueStates ?? {}),
            [runner.id]: { scriptId: script.id, currentNodeId: curNode.nextNodeId ?? null },
          },
        };
        if (!curNode.nextNodeId && curNode.endSceneId) {
          nextState = navigateToSceneInState(nextState, curNode.endSceneId, project);
          setSkipDialogue(false);
        }
        const autoAch = evaluateAutoAchievements(nextState, project);
        setState(autoAch.nextState);
        if (autoAch.toasts.length > 0) {
          setToasts((prev) => [...prev, ...autoAch.toasts].slice(-4));
        }
      }
    }, delayMs);

    return () => window.clearTimeout(tid);
  }, [
    autoPlayDialogue,
    skipDialogue,
    timerScale,
    resolvedWidgets,
    state.dialogueStates,
    state.settings.autoPlayDelaySec,
    project,
    currentScene?.name,
  ]);

  // Keyboard shortcuts (scene + global on_key_press rules)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && openSelectWidgetIdRef.current) {
        e.preventDefault();
        setOpenSelectWidgetId(null);
        return;
      }
      if (e.key === 'Escape' && hideToolbarRef.current) {
        e.preventDefault();
        setHideToolbar(false);
        setFullscreenHintVisible(false);
        enteredNativeFullscreenRef.current = false;
        try {
          if (document.fullscreenElement && document.exitFullscreen) {
            document.exitFullscreen().catch(() => {});
          }
        } catch {
          // Ignore environments that restrict exitFullscreen
        }
        return;
      }

      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (isEditable && e.key !== 'Escape') return;

      const activeScene =
        project.scenes.find((s) => s.id === stateRef.current.currentSceneId) ?? project.scenes[0];
      const allKeyRules = [
        ...(activeScene?.events ?? []),
        ...(project.globalEvents ?? []),
      ].filter((ev) => ev.enabled && ev.trigger.type === 'on_key_press');

      if (allKeyRules.length === 0) return;

      const pressedCandidates = [e.key, e.code]
        .filter(Boolean)
        .map((k) => k.trim().toLowerCase());

      const matchedRule = allKeyRules.find((ev) =>
        pressedCandidates.includes((ev.trigger.key ?? '').trim().toLowerCase()),
      );

      if (matchedRule) {
        if (e.key === ' ' || e.code === 'Space') e.preventDefault();
        const canonicalKey = matchedRule.trigger.key || e.key;
        fireTrigger(
          'on_key_press',
          { key: canonicalKey },
          stateRef.current,
          { pressedKey: canonicalKey },
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project.scenes, project.globalEvents, fireTrigger]);

  const triggerHapticTap = () => {
    if (!project.exportPolish?.hapticFeedback) return;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(14);
      }
    } catch {
      // Ignore browsers that restrict vibration outside user gesture
    }
  };

  const getPrefabInstId = (w: SceneWidget): string | undefined =>
    (w as SceneWidget & { prefabInstanceId?: string }).prefabInstanceId;

  const handleWidgetClick = (widget: SceneWidget) => {
    audioEngine.playSfx('click');
    triggerHapticTap();
    fireTrigger(
      'on_widget_click',
      { widgetId: widget.id, prefabInstanceId: getPrefabInstId(widget) },
      stateRef.current,
    );
  };

  const handleWidgetHover = (widget: SceneWidget) => {
    fireTrigger(
      'on_widget_hover',
      { widgetId: widget.id, prefabInstanceId: getPrefabInstId(widget) },
      stateRef.current,
    );
  };

  const handleHotspotClick = (widget: SceneWidget, hotspotId: string, hotspotLabel: string) => {
    audioEngine.playSfx('click');
    triggerHapticTap();
    fireTrigger(
      'on_hotspot_click',
      { widgetId: widget.id, prefabInstanceId: getPrefabInstId(widget), hotspotId },
      stateRef.current,
      { hotspotId, hotspotLabel },
    );
  };

  const handleItemClick = (widget: SceneWidget, item: DataRecord, index: number) => {
    audioEngine.playSfx('click');
    triggerHapticTap();
    let baseState = stateRef.current;
    const activeScene =
      project.scenes.find((s) => s.id === baseState.currentSceneId) ?? project.scenes[0];
    const sceneEvents = activeScene?.events ?? [];
    const targetSceneId = widget.props.clickNavigateSceneId?.trim() || '';
    const rawSaveVar =
      widget.props.clickSaveToVariable?.trim() ||
      (targetSceneId ? 'selected_item_id' : '');
    const saveVar = rawSaveVar.replace(/^variables\./, '');
    const saveField = widget.props.clickSaveField?.trim() || 'id';
    const valToSave = (item[saveField] ?? item.id ?? index) as string | number | boolean;
    if (saveVar) {
      baseState = setPathValue(baseState, `variables.${saveVar}`, valToSave);
    }
    const res = triggerAllEvents(
      sceneEvents,
      project.globalEvents ?? [],
      'on_item_click',
      { widgetId: widget.id, prefabInstanceId: getPrefabInstId(widget) },
      baseState,
      project,
      { clickedItem: item, clickedIndex: index },
    );
    let finalState = res.nextState;
    if (saveVar) {
      finalState = setPathValue(finalState, `variables.${saveVar}`, valToSave);
    }
    if (targetSceneId && project.scenes.some((s) => s.id === targetSceneId)) {
      finalState = navigateToSceneInState(finalState, targetSceneId, project);
      lastSceneEnteredRef.current = null;
    }
    processExecutionResult({ ...res, nextState: finalState }, sceneEvents);
  };

  const handleChoiceClick = (widget: SceneWidget, choiceId: string, choiceLabel: string) => {
    audioEngine.playSfx('click');
    triggerHapticTap();
    const tsStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const entry: HistoryLogEntry = {
      id: `h_ch_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      kind: 'choice',
      speaker: 'You',
      text: choiceLabel,
      sceneName: currentScene?.name,
      timestamp: tsStr,
    };
    const withChoice: GameRuntimeState = {
      ...stateRef.current,
      historyLog: [...(stateRef.current.historyLog ?? []), entry].slice(-120),
    };
    fireTrigger(
      'on_choice_click',
      { widgetId: widget.id, prefabInstanceId: getPrefabInstId(widget), choiceId },
      withChoice,
      { choiceId, choiceLabel },
    );
  };

  const handleCountdownEnd = useCallback(
    (widgetId: string) => {
      fireTrigger('on_countdown_end', { widgetId }, stateRef.current);
    },
    [fireTrigger],
  );

  const handleInputChange = (widget: SceneWidget, rawValue: string | number | boolean) => {
    const normalizedValue =
      widget.type === 'date_input' && typeof rawValue === 'string'
        ? formatDateAsDdMmYyyy(rawValue)
        : rawValue;
    let nextState = stateRef.current;
    const normPath = normalizeBindPath(widget.props.bindPath);
    if (normPath) {
      nextState = setPathValue(nextState, normPath, normalizedValue);
    } else {
      setLocalInputValues((prev) => ({ ...prev, [widget.id]: String(normalizedValue) }));
    }
    fireTrigger(
      'on_input_change',
      { widgetId: widget.id, prefabInstanceId: getPrefabInstId(widget) },
      nextState,
      {
        inputValue: normalizedValue,
      },
    );
  };

  const allActiveEvents = useMemo(
    () => [...(currentScene?.events ?? []), ...(project.globalEvents ?? [])],
    [currentScene?.events, project.globalEvents],
  );

  const hasWidgetClickEvent = (widgetId: string, prefabInstanceId?: string): boolean =>
    allActiveEvents.some(
      (ev) =>
        ev.enabled &&
        ev.trigger.type === 'on_widget_click' &&
        (ev.trigger.widgetId === widgetId ||
          (Boolean(prefabInstanceId) && ev.trigger.widgetId === prefabInstanceId)),
    );

  const hasWidgetHoverEvent = (widgetId: string, prefabInstanceId?: string): boolean =>
    allActiveEvents.some(
      (ev) =>
        ev.enabled &&
        ev.trigger.type === 'on_widget_hover' &&
        (ev.trigger.widgetId === widgetId ||
          (Boolean(prefabInstanceId) && ev.trigger.widgetId === prefabInstanceId)),
    );

  const hasItemClickEvent = (widgetId: string, prefabInstanceId?: string): boolean =>
    allActiveEvents.some(
      (ev) =>
        ev.enabled &&
        ev.trigger.type === 'on_item_click' &&
        (ev.trigger.widgetId === widgetId ||
          (Boolean(prefabInstanceId) && ev.trigger.widgetId === prefabInstanceId)),
    );

  const handleResetPlaytest = () => {
    clearPendingWaitTimers();
    audioEngine.stop();
    lastSceneEnteredRef.current = null;
    gameStartFiredRef.current = false;
    const fresh = createInitialRuntimeState(project);
    stateRef.current = fresh;
    setState(fresh);
    setLocalInputValues({});
    setOpenSelectWidgetId(null);
    setActiveConfirm(null);
    setActivePrompt(null);
    setTraces([]);
    setNotice('Playtest state reset to initial project data.');
  };

  const handleQuickSave = () => {
    const updated = writeSaveSlot(1, stateRef.current, project);
    setSaveSlots(updated);
    setNotice('Quick-saved current state to Save Slot 1.');
  };

  const renderWidget = (
    widget: SceneWidget,
    inHbox = false,
    inheritedTextWrap?: TextWrapMode,
  ): React.ReactNode => {
    const override = state.widgetOverrides[widget.id] ?? {};
    const p = { ...widget.props, ...override };
    if (p.visible === false) return null;
    if (!isWidgetVisibleForViewport(p.responsiveVisibility, liveViewportMode)) return null;
    if (p.visibleCondition && (p.visibleCondition.leftPath || isViewportConditionOperator(p.visibleCondition.operator))) {
      const condVisible = evaluateSingleCondition(p.visibleCondition, state, project);
      if (!condVisible) return null;
    }

    const isContainer = isContainerWidget(widget.type);
    const effectiveTextWrap: TextWrapMode | undefined = p.textWrap ?? inheritedTextWrap;
    const wrapCfg = resolveTextWrapConfig(effectiveTextWrap, { isContainer });
    const childInheritedWrap: TextWrapMode | undefined = effectiveTextWrap;
    const animClass = state.settings.reducedMotion ? '' : getWidgetAnimClass(p.enterAnimation);
    const customStyle = getCustomWidgetStyle(
      p,
      { isDark: isDarkTheme, blurPx: glassBlurPx },
      effectiveTextWrap,
      isContainer,
    );
    const pfInstId = getPrefabInstId(widget);
    const hoverHandler = hasWidgetHoverEvent(widget.id, pfInstId)
      ? () => handleWidgetHover(widget)
      : undefined;

    const isHorizontalScroll = widget.type === 'scroll_box' && p.scrollDirection === 'horizontal';
    let seenRightInHbox = false;
    const childrenNodes = (widget.children ?? []).map((child) => {
      const renderedChild = renderWidget(child, widget.type === 'hbox', childInheritedWrap);
      if (renderedChild === null) return null;
      if (isHorizontalScroll) {
        const isContainerChild =
          child.type === 'vbox' ||
          child.type === 'panel' ||
          child.type === 'banner' ||
          child.type === 'grid';
        return (
          <div
            key={child.id}
            data-widget-id={child.id}
            className={`shrink-0${isContainerChild ? ' min-w-[260px]' : ''}`}
          >
            {renderedChild}
          </div>
        );
      }
      const childHboxAlign =
        widget.type === 'hbox' ? resolveHboxChildAlign(child) : 'left';
      let hboxAlignMargin = '';
      if (widget.type === 'hbox') {
        if (childHboxAlign === 'right') {
          if (!seenRightInHbox) {
            hboxAlignMargin = ' ml-auto';
            seenRightInHbox = true;
          }
        } else if (childHboxAlign === 'center') {
          hboxAlignMargin = ' mx-auto';
        }
      }
      const isVerticalSpacerChild =
        widget.type === 'hbox' &&
        child.type === 'spacer' &&
        child.props.spacerDirection === 'vertical';
      const childStickyStyle = resolveStickyWidgetStyle(
        child.props,
        state.widgetOverrides[child.id],
        { inHbox: widget.type === 'hbox' },
      );
      return (
        <div
          key={child.id}
          data-widget-id={child.id}
          data-sticky-position={
            childStickyStyle
              ? (state.widgetOverrides[child.id]?.stickyPosition ?? child.props.stickyPosition)
              : undefined
          }
          style={childStickyStyle}
          className={`${
            widget.type === 'hbox'
              ? isVerticalSpacerChild
                ? 'min-w-0 shrink-0 self-stretch flex items-center'
                : 'min-w-0'
              : 'w-full min-w-0'
          }${hboxAlignMargin}`}
        >
          {renderedChild}
        </div>
      );
    });

    // ---- CONTAINERS ----
    const getRuntimeContainerUnderlay = (defaultSurface?: string): React.CSSProperties => {
      const surface = p.surface ?? defaultSurface;
      const hasBgOp = p.bgOpacity != null && p.bgOpacity < 100;
      if (p.glassmorphism) {
        return {
          ...getGlassSurfaceCssProps(isDarkTheme, p.bgColor || theme.surfaceColor, glassBlurPx),
          color: p.textColor || theme.textColor,
          borderRadius: themeRadius,
        };
      }
      if (p.bgColor) {
        return {
          backgroundColor: applyBackgroundOpacity(p.bgColor, p.bgOpacity),
          ...(hasBgOp || (surface && surface !== 'transparent') ? { borderRadius: themeRadius } : {}),
        };
      }
      const baseBg =
        surface === 'dark'
          ? '#0f172a'
          : surface === 'subtle'
            ? isDarkTheme
              ? '#1e293b'
              : '#f8fafc'
            : surface === 'white'
              ? theme.surfaceColor
              : hasBgOp
                ? theme.surfaceColor
                : undefined;
      if (!baseBg) return {};
      if (glassActive && !hasBgOp && surface !== 'dark') {
        return {
          ...getGlassSurfaceCssProps(isDarkTheme, baseBg, glassBlurPx),
          color: theme.textColor,
          borderRadius: themeRadius,
        };
      }
      return {
        backgroundColor: applyBackgroundOpacity(baseBg, p.bgOpacity),
        color: surface === 'dark' ? '#ffffff' : theme.textColor,
        borderRadius: themeRadius,
      };
    };

    if (widget.type === 'vbox') {
      return (
        <div
          data-text-wrap={effectiveTextWrap || 'default'}
          className={`flex flex-col w-full min-w-0 max-w-full ${getAlignItems(p.align)} ${getJustifyContent(p.justify)} ${getSurfaceClasses(p.surface, isDarkTheme)} ${animClass}`}
          style={{
            gap: `${p.gap ?? 12}px`,
            padding: `${p.padding ?? 0}px`,
            ...getRuntimeContainerUnderlay(),
            ...customStyle,
          }}
        >
          {childrenNodes}
        </div>
      );
    }

    if (widget.type === 'hbox') {
      const effectiveHboxJustify =
        p.justify && p.justify !== 'start'
          ? p.justify
          : p.textAlign === 'right'
            ? 'end'
            : p.textAlign === 'center'
              ? 'center'
              : p.justify;
      return (
        <div
          data-text-wrap={effectiveTextWrap || 'default'}
          className={`flex flex-row w-full min-w-0 max-w-full ${p.wrap !== false ? 'flex-wrap' : 'flex-nowrap'} ${getAlignItems(p.align)} ${getJustifyContent(effectiveHboxJustify)} ${getSurfaceClasses(p.surface, isDarkTheme)} ${animClass}`}
          style={{
            gap: `${p.gap ?? 12}px`,
            padding: `${p.padding ?? 0}px`,
            ...getRuntimeContainerUnderlay(),
            ...customStyle,
          }}
        >
          {childrenNodes}
        </div>
      );
    }

    if (widget.type === 'grid') {
      const cols =
        parseColumnCountValue(p.columns, 9) ??
        resolveDynamicCardColumns(p.itemColumns, state, project, 9) ??
        2;
      return (
        <div
          data-text-wrap={effectiveTextWrap || 'default'}
          className={`grid w-full min-w-0 max-w-full ${getSurfaceClasses(p.surface, isDarkTheme)} ${animClass}`}
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gap: `${p.gap ?? 16}px`,
            padding: `${p.padding ?? 0}px`,
            ...getRuntimeContainerUnderlay(),
            ...customStyle,
          }}
        >
          {childrenNodes}
        </div>
      );
    }

    if (widget.type === 'panel') {
      return (
        <div
          data-testid="runtime-panel"
          data-text-wrap={effectiveTextWrap || 'default'}
          onMouseEnter={hoverHandler}
          className={`flex flex-col w-full min-w-0 max-w-full ${getSurfaceClasses(p.surface ?? 'white', isDarkTheme)} ${animClass}`}
          style={{
            gap: `${p.gap ?? 12}px`,
            padding: `${p.padding ?? 20}px`,
            ...getRuntimeContainerUnderlay('white'),
            borderRadius: themeRadius,
            ...customStyle,
          }}
        >
          {childrenNodes}
        </div>
      );
    }

    if (widget.type === 'scroll_box') {
      const isHoriz = p.scrollDirection === 'horizontal';
      const maxH = normalizeScrollBoxMaxHeight(p.maxHeight, 260);
      const maxW = normalizeScrollBoxMaxWidth(p.maxWidth);
      return (
        <div
          data-scroll-direction={isHoriz ? 'horizontal' : 'vertical'}
          data-text-wrap={effectiveTextWrap || 'default'}
          className={`flex w-full min-w-0 max-w-full ${
            isHoriz
              ? 'flex-row flex-nowrap items-stretch overflow-x-auto overflow-y-hidden'
              : 'flex-col overflow-y-auto'
          } ${getSurfaceClasses(p.surface ?? 'white', isDarkTheme)} ${animClass}`}
          style={{
            gap: `${p.gap ?? 10}px`,
            padding: `${p.padding ?? 12}px`,
            ...(isHoriz ? {} : { maxHeight: `${maxH}px` }),
            ...(maxW ? { maxWidth: `${maxW}px` } : {}),
            ...getRuntimeContainerUnderlay('white'),
            borderRadius: themeRadius,
            ...customStyle,
          }}
        >
          {childrenNodes}
        </div>
      );
    }

    if (widget.type === 'tabs') {
      const kids = widget.children ?? [];
      const labels =
        p.tabLabels && p.tabLabels.length > 0
          ? p.tabLabels
          : kids.map((c, idx) => c.name || `Tab ${idx + 1}`);
      const tabCount = Math.max(labels.length, kids.length);
      const activeIdx = Math.min(
        Math.max(0, state.activeTabs[widget.id] ?? p.defaultTabIndex ?? 0),
        Math.max(0, tabCount - 1),
      );
      const activeChild = kids[activeIdx];

      return (
        <div
          data-text-wrap={effectiveTextWrap || 'default'}
          className={`w-full min-w-0 max-w-full rounded-xl border overflow-x-clip ${animClass}`}
          style={{
            backgroundColor: theme.surfaceColor,
            color: theme.textColor,
            borderColor: themeBorder,
            borderRadius: themeRadius,
            ...themeGlassSurface,
            ...customStyle,
          }}
        >
          <div
            role="tablist"
            className="flex flex-wrap items-center gap-1 border-b px-3 pt-2"
            style={{
              borderColor: themeBorder,
              backgroundColor: `color-mix(in srgb, ${theme.backgroundColor} 55%, ${theme.surfaceColor})`,
            }}
          >
            {Array.from({ length: tabCount }, (_, idx) => {
              const tabLabel = labels[idx] ?? kids[idx]?.name ?? `Tab ${idx + 1}`;
              const isSelected = idx === activeIdx;
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setState((prev) => ({
                      ...prev,
                      activeTabs: { ...prev.activeTabs, [widget.id]: idx },
                    }));
                  }}
                  style={
                    isSelected
                      ? {
                          borderBottomColor: theme.accentColor,
                          color: theme.accentColor,
                          backgroundColor: theme.surfaceColor,
                        }
                      : {
                          borderBottomColor: 'transparent',
                          color: theme.textColor,
                        }
                  }
                  className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                    isSelected ? 'rounded-t-md' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {tabLabel}
                </button>
              );
            })}
          </div>
          <div style={{ padding: `${p.padding ?? 16}px` }}>
            {activeChild ? (
              renderWidget(activeChild, false, childInheritedWrap)
            ) : (
              <div className="text-xs text-slate-400">Add child widgets to populate this tab.</div>
            )}
          </div>
        </div>
      );
    }

    if (widget.type === 'modal') {
      // Rendered in the top-level full-viewport overlay portal below stageContainerRef so the
      // dark backdrop spans the entire screen instead of being clipped by scene transforms/scroll.
      return null;
    }

    if (widget.type === 'sidebar') {
      const sbCfg = resolveSidebarLayoutConfig(p);
      if (!sbCfg.showTrigger) return null;
      const isOpen = resolveSidebarOpenState(widget.id, state.openSidebars, Boolean(p.openByDefault));
      const triggerText = resolveTemplateString(sbCfg.triggerLabel, state, project) || '☰ Menu';
      return (
        <div
          key={widget.id}
          className={inHbox ? 'inline-flex items-center shrink-0' : 'flex items-center'}
          style={
            !inHbox
              ? {
                  justifyContent:
                    p.textAlign === 'right'
                      ? 'flex-end'
                      : p.textAlign === 'center'
                        ? 'center'
                        : sbCfg.side === 'right' && !p.textAlign
                          ? 'flex-end'
                          : 'flex-start',
                }
              : undefined
          }
        >
          <button
            type="button"
            data-testid={`runtime-sidebar-trigger-${widget.id}`}
            data-sidebar-side={sbCfg.side}
            aria-expanded={isOpen}
            onClick={() => {
              audioEngine.playSfx('click');
              setState((prev) => ({
                ...prev,
                openSidebars: {
                  ...(prev.openSidebars ?? {}),
                  [widget.id]: !resolveSidebarOpenState(widget.id, prev.openSidebars, Boolean(p.openByDefault)),
                },
              }));
            }}
            className="inline-flex items-center justify-center gap-1.5 border px-3.5 py-2 text-xs font-semibold shadow-sm hover:brightness-95 active:scale-[0.98] transition cursor-pointer"
            style={{
              backgroundColor: theme.surfaceColor,
              color: theme.textColor,
              borderColor: themeBorder,
              borderRadius: themeRadius,
              fontSize: 'calc(13px * var(--sc-font-scale, 1))',
            }}
          >
            {triggerText}
          </button>
        </div>
      );
    }

    if (widget.type === 'collapsible') {
      const foldCfg = resolveCollapsibleConfig(p, widget.name || 'Foldable Section');
      const isOpen = resolveCollapsibleOpenState(
        widget.id,
        state.openCollapsibles,
        foldCfg.defaultOpen,
      );
      const resolvedTitle = resolveTemplateString(foldCfg.title, state, project) || widget.name;
      const resolvedSubtitle = foldCfg.subtitle
        ? resolveTemplateString(foldCfg.subtitle, state, project)
        : '';
      const surf = p.surface ?? 'white';
      const baseBg =
        p.bgColor
          ? p.bgColor
          : surf === 'transparent'
            ? 'transparent'
            : surf === 'dark'
              ? '#0f172a'
              : surf === 'subtle'
                ? isDarkTheme
                  ? 'rgba(148,163,184,0.12)'
                  : 'rgba(15,23,42,0.04)'
                : theme.surfaceColor;
      const appliedBg =
        baseBg === 'transparent' ? 'transparent' : applyBackgroundOpacity(baseBg, p.bgOpacity);
      const txtCol = p.textColor || (surf === 'dark' ? '#f8fafc' : theme.textColor);
      return (
        <div
          key={widget.id}
          data-testid={`runtime-collapsible-${widget.id}`}
          data-collapsible-open={isOpen ? 'true' : 'false'}
          data-text-wrap={effectiveTextWrap || 'default'}
          className={`w-full min-w-0 max-w-full border overflow-hidden transition-colors ${animClass}`}
          style={{
            backgroundColor: appliedBg,
            color: txtCol,
            borderColor: themeBorder,
            borderRadius: themeRadius,
            ...customStyle,
            padding: 0,
          }}
        >
          <button
            type="button"
            data-testid={`runtime-collapsible-toggle-${widget.id}`}
            aria-expanded={isOpen}
            onClick={() => {
              audioEngine.playSfx('click');
              setState((prev) => ({
                ...prev,
                openCollapsibles: {
                  ...(prev.openCollapsibles ?? {}),
                  [widget.id]: !resolveCollapsibleOpenState(
                    widget.id,
                    prev.openCollapsibles,
                    foldCfg.defaultOpen,
                  ),
                },
              }));
            }}
            className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:brightness-95 cursor-pointer"
            style={{
              backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.035)' : 'rgba(15,23,42,0.025)',
              borderBottom: isOpen ? `1px solid ${themeBorder}` : 'none',
            }}
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              {isOpen ? (
                <ChevronDown className="h-4 w-4 shrink-0 opacity-80" aria-hidden="true" />
              ) : (
                <ChevronRight className="h-4 w-4 shrink-0 opacity-80" aria-hidden="true" />
              )}
              <div className="min-w-0 flex-1">
                <div
                  className="font-semibold leading-snug"
                  style={{ fontSize: 'calc(14px * var(--sc-font-scale, 1))' }}
                >
                  {resolvedTitle}
                </div>
                {resolvedSubtitle && (
                  <div
                    className="opacity-70 leading-snug mt-0.5"
                    style={{ fontSize: 'calc(12px * var(--sc-font-scale, 1))' }}
                  >
                    {resolvedSubtitle}
                  </div>
                )}
              </div>
            </div>
          </button>
          {isOpen && (
            <div
              data-testid={`runtime-collapsible-body-${widget.id}`}
              className="flex flex-col min-w-0 max-w-full"
              style={{
                gap: p.gap ?? 10,
                padding: p.padding ?? 14,
              }}
            >
              {childrenNodes}
            </div>
          )}
        </div>
      );
    }

    if (widget.type === 'banner') {
      const resolvedBg = resolveTemplateString(p.imageUrl, state, project);
      const bannerH = p.minHeight ?? 180;
      const useFade = Boolean(p.bannerBottomFade);
      const fadeColor = p.bannerFadeColor || theme.backgroundColor;
      const fadeStrength = Math.max(20, Math.min(90, p.bannerFadeStrength ?? 55));
      const useUnderlay = Boolean(p.bannerUnderlayMode);
      const overlapPx = Math.max(0, Math.min(180, p.bannerOverlayOffset ?? 72));

      const bannerBorderClass =
        useFade && !(p.borderWidth != null && p.borderWidth > 0)
          ? ''
          : 'border';
      const bannerBorderStyle: React.CSSProperties =
        useFade && !(p.borderWidth != null && p.borderWidth > 0)
          ? {}
          : { borderColor: themeBorder };

      if (useUnderlay) {
        return (
          <div
            data-testid="runtime-banner"
            data-banner-underlay="true"
            data-banner-fade={useFade ? 'true' : 'false'}
            data-text-wrap={effectiveTextWrap || 'default'}
            className={`relative w-full min-w-0 max-w-full ${animClass}`}
          >
            <div
              className={`relative w-full overflow-hidden rounded-2xl ${bannerBorderClass} bg-slate-900`}
              style={{
                height: `${bannerH}px`,
                borderRadius: themeRadius,
                ...bannerBorderStyle,
                ...customStyle,
              }}
            >
              {resolvedBg && (
                <SafeImage
                  src={resolvedBg}
                  alt={widget.name}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}
              <div
                className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/25 to-transparent"
                aria-hidden="true"
              />
              {useFade && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: `linear-gradient(to bottom, transparent ${100 - fadeStrength}%, ${fadeColor} 100%)`,
                  }}
                />
              )}
            </div>
            <div
              className={`relative z-10 flex flex-col w-full min-w-0 max-w-full ${getAlignItems(p.align)}`}
              style={{
                marginTop: `-${overlapPx}px`,
                padding: `0 ${p.padding ?? 20}px 8px`,
                gap: `${p.gap ?? 10}px`,
              }}
            >
              {childrenNodes}
            </div>
          </div>
        );
      }

      return (
        <div
          data-testid="runtime-banner"
          data-banner-underlay="false"
          data-banner-fade={useFade ? 'true' : 'false'}
          data-text-wrap={effectiveTextWrap || 'default'}
          className={`relative w-full min-w-0 max-w-full overflow-hidden rounded-2xl ${bannerBorderClass} bg-slate-900 text-white ${animClass}`}
          style={{
            minHeight: `${bannerH}px`,
            borderRadius: themeRadius,
            ...bannerBorderStyle,
            ...customStyle,
          }}
        >
          {resolvedBg && (
            <SafeImage
              src={resolvedBg}
              alt={widget.name}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div
            className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/50 to-slate-950/30"
            aria-hidden="true"
          />
          {useFade && (
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `linear-gradient(to bottom, transparent ${100 - fadeStrength}%, ${fadeColor} 100%)`,
              }}
            />
          )}
          <div
            className={`relative z-10 flex flex-col justify-end h-full w-full ${getAlignItems(p.align)}`}
            style={{
              gap: `${p.gap ?? 10}px`,
              padding: `${p.padding ?? 24}px`,
              minHeight: `${bannerH}px`,
            }}
          >
            {childrenNodes}
          </div>
        </div>
      );
    }

    // ---- BASIC WIDGETS ----
    if (widget.type === 'spacer') {
      const spacerCfg = resolveSpacerConfig(p, 20, 24);
      if (spacerCfg.isVertical) {
        return (
          <div
            className="shrink-0 self-stretch flex items-center justify-center"
            style={{ width: `${spacerCfg.widthPx}px`, minHeight: '20px', ...customStyle }}
            data-spacer-direction="vertical"
            aria-hidden="true"
          >
            {spacerCfg.showDivider && (
              <div
                className="w-px self-stretch min-h-[20px] bg-slate-300/75 dark:bg-slate-600/75"
                style={p.borderColor ? { backgroundColor: p.borderColor } : undefined}
              />
            )}
          </div>
        );
      }
      return (
        <div
          className="w-full flex items-center"
          style={{ height: `${spacerCfg.heightPx}px`, ...customStyle }}
          data-spacer-direction="horizontal"
          aria-hidden="true"
        >
          {spacerCfg.showDivider && (
            <hr
              className="w-full border-t border-slate-200"
              style={p.borderColor ? { borderTopColor: p.borderColor } : undefined}
            />
          )}
        </div>
      );
    }

    if (widget.type === 'divider') {
      const lineStyle = p.dividerStyle ?? 'solid';
      const label = resolveTemplateString(p.dividerLabel, state, project).trim();
      const lineColor = p.borderColor || 'rgba(148, 163, 184, 0.45)';
      return (
        <div
          data-testid="runtime-divider"
          className="w-full flex items-center gap-3 py-2"
          style={customStyle}
          role="separator"
          aria-label={label || undefined}
        >
          <div
            className="flex-1"
            style={{ borderTopWidth: 1, borderTopStyle: lineStyle, borderTopColor: lineColor }}
          />
          {label && (
            <span
              className="text-xs font-bold uppercase tracking-wider shrink-0"
              style={{ color: p.textColor || theme.textColor, opacity: p.textColor ? 1 : 0.72 }}
            >
              {label}
            </span>
          )}
          {label && (
            <div
              className="flex-1"
              style={{ borderTopWidth: 1, borderTopStyle: lineStyle, borderTopColor: lineColor }}
            />
          )}
        </div>
      );
    }

    if (widget.type === 'callout') {
      const tone = p.calloutTone ?? 'info';
      const palette =
        tone === 'success'
          ? { accent: '#16a34a', bg: 'rgba(22, 163, 74, 0.10)', border: 'rgba(22, 163, 74, 0.35)', icon: '✓' }
          : tone === 'warning'
            ? { accent: '#d97706', bg: 'rgba(217, 119, 6, 0.12)', border: 'rgba(217, 119, 6, 0.40)', icon: '!' }
            : tone === 'danger'
              ? { accent: '#dc2626', bg: 'rgba(220, 38, 38, 0.10)', border: 'rgba(220, 38, 38, 0.35)', icon: '✕' }
              : { accent: '#2563eb', bg: 'rgba(37, 99, 235, 0.10)', border: 'rgba(37, 99, 235, 0.35)', icon: 'i' };
      const titleText = resolveTemplateString(p.calloutTitle, state, project).trim();
      const bodyText = resolveTemplateString(p.text, state, project);
      return (
        <div
          data-testid="runtime-callout"
          data-callout-tone={tone}
          role="note"
          className="w-full rounded-lg px-4 py-3 flex items-start gap-3 text-left"
          style={{
            backgroundColor: p.bgColor || palette.bg,
            border: `1px solid ${p.borderColor || palette.border}`,
            borderLeftWidth: 4,
            borderLeftColor: p.borderColor || palette.accent,
            ...customStyle,
          }}
        >
          <span
            className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
            style={{ backgroundColor: palette.accent }}
            aria-hidden="true"
          >
            {palette.icon}
          </span>
          <div className="min-w-0 flex-1 space-y-1">
            {titleText && (
              <div
                className="text-sm font-bold leading-snug"
                style={{ color: p.textColor || palette.accent }}
              >
                {titleText}
              </div>
            )}
            {bodyText && (
              <div
                className="text-sm leading-relaxed whitespace-pre-line"
                style={{ color: p.textColor || theme.textColor }}
              >
                {bodyText}
              </div>
            )}
          </div>
        </div>
      );
    }

    if (widget.type === 'text') {
      const content = resolveTemplateString(p.text, state, project);
      const clickable = hasWidgetClickEvent(widget.id);
      const alignClass =
        p.align === 'center' ? 'text-center' : p.align === 'end' ? 'text-right' : 'text-left';
      const variantClass =
        p.textVariant === 'h1'
          ? 'text-3xl font-bold tracking-tight'
          : p.textVariant === 'h2'
            ? 'text-xl font-bold tracking-tight'
            : p.textVariant === 'h3'
              ? 'text-base font-bold'
              : p.textVariant === 'caption'
                ? 'text-xs opacity-75'
                : 'text-sm leading-relaxed';

      const textPadClass = p.bgColor ? 'px-2.5 py-1.5 rounded-lg' : '';

      if (clickable) {
        return (
          <button
            type="button"
            data-testid="runtime-text"
            data-text-wrap={effectiveTextWrap || 'default'}
            onClick={() => handleWidgetClick(widget)}
            onMouseEnter={hoverHandler}
            style={customStyle}
            className={`w-full min-w-0 max-w-full ${alignClass} ${variantClass} ${textPadClass} hover:underline cursor-pointer ${animClass}`}
          >
            {content}
          </button>
        );
      }

      return (
        <div
          data-testid="runtime-text"
          data-text-wrap={effectiveTextWrap || 'default'}
          onMouseEnter={hoverHandler}
          style={customStyle}
          className={`w-full min-w-0 max-w-full ${alignClass} ${variantClass} ${textPadClass} ${animClass}`}
        >
          {content}
        </div>
      );
    }

    if (widget.type === 'dialogue_box') {
      const speaker = resolveTemplateString(p.speakerExpr, state, project);
      const fullText = resolveTemplateString(p.text, state, project);
      const clickable = hasWidgetClickEvent(widget.id);
      const effectiveSpeedMs = state.settings.reducedMotion
        ? 0
        : getTypewriterMsForSpeed(state.settings.textSpeed, p.typeSpeedMs ?? 22);
      return (
        <div className={animClass}>
          <TypewriterDialogueBox
            speaker={speaker}
            fullText={fullText}
            speedMs={effectiveSpeedMs}
            clickable={clickable}
            accentColor={theme.accentColor}
            surfaceColor={theme.surfaceColor}
            customStyle={{ ...themeGlassSurface, ...customStyle }}
            textWrap={effectiveTextWrap}
            onWidgetClick={() => handleWidgetClick(widget)}
            onHover={hoverHandler}
          />
        </div>
      );
    }

    if (widget.type === 'choice_menu') {
      const options = p.choiceOptions ?? [];
      return (
        <div
          data-text-wrap={effectiveTextWrap || 'default'}
          className={`w-full min-w-0 max-w-full flex flex-col gap-2 ${animClass}`}
          style={customStyle}
        >
          {options.map((opt) => {
            let unlocked = true;
            if (opt.conditionPath) {
              unlocked = evaluateSingleCondition(
                {
                  leftPath: opt.conditionPath,
                  operator: opt.conditionOp ?? 'gte',
                  rightValue: opt.conditionValue ?? '',
                },
                state,
                project,
              );
            }
            if (!unlocked && opt.lockMode === 'hide') return null;
            const resolvedLabel = resolveTemplateString(opt.label, state, project);
            return (
              <button
                key={opt.id}
                type="button"
                disabled={!unlocked}
                onClick={() => handleChoiceClick(widget, opt.id, resolvedLabel)}
                style={{
                  backgroundColor: p.bgColor || theme.surfaceColor,
                  color: p.textColor || theme.textColor,
                  borderRadius: themeRadius,
                  ...(p.fontFamily ? { fontFamily: `"${p.fontFamily}", sans-serif` } : {}),
                }}
                className={`w-full min-w-0 max-w-full text-left px-4 py-3 border text-sm font-semibold flex items-center justify-between gap-2 transition-colors ${
                  unlocked
                    ? 'border-slate-300 hover:border-blue-500 cursor-pointer'
                    : 'border-slate-200 opacity-50 cursor-not-allowed'
                }`}
              >
                <span
                  className={resolveTextWrapClass(effectiveTextWrap, 'min-w-0 flex-1')}
                  style={wrapCfg.isCustom ? wrapCfg.cssProps : undefined}
                >
                  {resolvedLabel}
                </span>
                {!unlocked && (
                  <span className="inline-flex items-center gap-1 text-xs opacity-75">
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    Locked
                  </span>
                )}
              </button>
            );
          })}
        </div>
      );
    }

    if (widget.type === 'countdown_timer') {
      return (
        <CountdownTimerWidget
          key={`${currentScene?.id ?? 'sc'}-${widget.id}`}
          widgetId={widget.id}
          label={resolveTemplateString(p.fieldLabel || widget.name, state, project)}
          durationSec={p.durationSec ?? 30}
          autoStart={p.autoStart !== false}
          showProgressBar={p.showProgressBar !== false}
          accentColor={theme.accentColor}
          surfaceColor={theme.surfaceColor}
          customStyle={customStyle}
          animClass={animClass}
          timerScale={timerScale}
          controlSignal={countdownSignals[widget.id]}
          onComplete={() => handleCountdownEnd(widget.id)}
        />
      );
    }

    if (widget.type === 'stat_counter') {
      const rawVal = resolveTemplateString(p.valueExpr ?? '0', state, project);
      const numVal = Number(rawVal);
      let displayVal = rawVal;
      if (p.statFormat === 'money' && Number.isFinite(numVal)) {
        displayVal = formatMoney(numVal, project.monetaryConfig);
      } else if (p.statFormat === 'number' && Number.isFinite(numVal)) {
        displayVal = numVal.toLocaleString('en-US');
      }
      const rawSubtext = p.statSubtext ? resolveTemplateString(p.statSubtext, state, project) : '';
      const showSubtext = p.showStatSubtext !== false && Boolean(rawSubtext.trim());
      const rawLabel =
        p.fieldLabel !== undefined ? resolveTemplateString(p.fieldLabel, state, project) : widget.name;
      const showLabel = p.showStatLabel !== false && Boolean(rawLabel.trim());
      const showUnderlay = p.showStatUnderlay !== false;
      const sAlign = resolveStatCounterAlign(p.statAlign, p.textAlign);
      const statAlignCls = inHbox
        ? 'w-fit'
        : p.statAlign === 'right'
          ? 'w-fit ml-auto self-end'
          : p.statAlign === 'center'
            ? 'w-fit mx-auto self-center'
            : 'w-full';
      const hasUnderlayOpacity = p.bgOpacity != null && p.bgOpacity < 100;
      const statUnderlayStyle: React.CSSProperties = !showUnderlay
        ? {
            backgroundColor: 'transparent',
            borderWidth: '0px',
            borderStyle: 'none',
            borderColor: 'transparent',
            borderRadius: '0px',
            boxShadow: 'none',
            backdropFilter: 'none',
            WebkitBackdropFilter: 'none',
            padding: '0px',
          }
        : hasUnderlayOpacity
          ? {
              backgroundColor: applyBackgroundOpacity(p.bgColor || theme.surfaceColor, p.bgOpacity),
              ...(Number(p.bgOpacity) <= 0 && !p.glassmorphism
                ? { backdropFilter: 'none', WebkitBackdropFilter: 'none' }
                : {}),
            }
          : {};

      return (
        <div
          data-testid="runtime-stat-counter"
          data-stat-align={sAlign}
          data-show-underlay={showUnderlay ? 'true' : 'false'}
          data-bg-opacity={showUnderlay ? (p.bgOpacity ?? 100) : 0}
          data-text-wrap={effectiveTextWrap || 'default'}
          onMouseEnter={hoverHandler}
          style={{
            backgroundColor: theme.surfaceColor,
            color: theme.textColor,
            borderColor: themeBorder,
            borderRadius: themeRadius,
            ...themeGlassSurface,
            ...customStyle,
            ...statUnderlayStyle,
            ...(p.statAlign || inHbox ? { textAlign: sAlign } : {}),
          }}
          className={`min-w-0 max-w-full ${statAlignCls} ${showUnderlay ? 'rounded-xl border px-4 py-3.5 ' : ''}${animClass}`}
        >
          {showLabel && (
            <div className="text-xs font-semibold uppercase tracking-wide opacity-65">
              {rawLabel}
            </div>
          )}
          <div className={`${showLabel ? 'mt-1 ' : ''}text-2xl font-bold tabular-nums tracking-tight`}>
            {displayVal}
          </div>
          {showSubtext && <div className="mt-0.5 text-xs opacity-65">{rawSubtext}</div>}
        </div>
      );
    }

    if (widget.type === 'button') {
      const label = resolveTemplateString(p.label || widget.name, state, project);
      const condDisabled = isWidgetDisabled(p, state, project);
      const cdEntry = buttonCooldowns[widget.id];
      const remainingMs = cdEntry ? Math.max(0, cdEntry.endsAt - cooldownNow) : 0;
      const isCoolingDown = remainingMs > 0;
      const cdPct =
        isCoolingDown && cdEntry
          ? Math.max(0, Math.min(100, (remainingMs / cdEntry.durationMs) * 100))
          : 0;
      const isDisabled = condDisabled || isCoolingDown;

      const variantClass =
        p.buttonVariant === 'danger'
          ? 'bg-red-600 text-white hover:bg-red-700 border border-transparent'
          : p.buttonVariant === 'secondary'
            ? 'border hover:brightness-95'
            : p.buttonVariant === 'ghost'
              ? 'bg-transparent hover:brightness-95 border border-transparent'
              : 'border border-transparent hover:brightness-95';

      const defaultPrimaryBg: React.CSSProperties =
        (!p.buttonVariant || p.buttonVariant === 'primary') && !p.bgColor
          ? { backgroundColor: theme.accentColor, color: p.textColor || accentInk }
          : !p.buttonVariant || p.buttonVariant === 'primary'
            ? { color: p.textColor || getContrastTextColor(p.bgColor || theme.accentColor) }
            : p.buttonVariant === 'secondary'
              ? {
                  backgroundColor: p.bgColor || theme.surfaceColor,
                  color: p.textColor || theme.textColor,
                  borderColor: p.borderColor || themeBorder,
                }
              : p.buttonVariant === 'ghost'
                ? { color: p.textColor || theme.textColor }
                : {};

      const executeButtonClick = () => {
        if (p.cooldownSec && p.cooldownSec > 0) {
          const durationMs = Math.round(p.cooldownSec * 1000);
          const now = Date.now();
          setCooldownNow(now);
          setButtonCooldowns((prev) => ({
            ...prev,
            [widget.id]: { endsAt: now + durationMs, durationMs },
          }));
        }
        handleWidgetClick(widget);
      };

      const handleBtnClick = () => {
        if (isDisabled) return;
        if (p.confirmEnabled) {
          setActiveConfirm({
            title: resolveTemplateString(p.confirmTitle || 'Confirm Action', state, project) || 'Confirm Action',
            message:
              resolveTemplateString(
                p.confirmMessage || 'Are you sure you want to continue?',
                state,
                project,
              ) || 'Are you sure you want to continue?',
            okLabel: resolveTemplateString(p.confirmOkLabel || 'Confirm', state, project) || 'Confirm',
            cancelLabel: resolveTemplateString(p.confirmCancelLabel || 'Cancel', state, project) || 'Cancel',
            onConfirm: () => {
              setActiveConfirm(null);
              executeButtonClick();
            },
            onCancel: () => setActiveConfirm(null),
          });
          return;
        }
        executeButtonClick();
      };

      const btnBaseRadius = getButtonShapeRadius(p.buttonShape, themeRadius);
      const hoverCfg = getButtonHoverStyleVars(p, btnBaseRadius);
      const btnAlign =
        p.buttonAlign ?? (p.textAlign === 'center' || p.textAlign === 'right' ? p.textAlign : 'left');
      const btnAlignClass = p.fullWidth
        ? 'w-full self-stretch'
        : btnAlign === 'right'
          ? 'w-fit ml-auto self-end'
          : btnAlign === 'center'
            ? 'w-fit mx-auto self-center'
            : 'w-fit self-start';

      const stockIconDef = getStockButtonIcon(p.buttonStockIcon);
      const resolvedIconUrl = p.buttonIconUrl
        ? resolveTemplateString(p.buttonIconUrl, state, project)
        : '';
      const iconPos = p.buttonIconPosition ?? 'left';
      const iconSize = Math.max(12, Math.min(64, p.buttonIconSize ?? 18));
      const iconColor = p.buttonIconColor?.trim() || 'currentColor';
      const btnIconEl = stockIconDef ? (
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke={iconColor}
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ color: iconColor }}
          className="relative z-10 shrink-0"
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: stockIconDef.svgInner }}
        />
      ) : resolvedIconUrl ? (
        <SafeImage
          src={resolvedIconUrl}
          alt=""
          style={{ width: `${iconSize}px`, height: `${iconSize}px` }}
          className="relative z-10 shrink-0 object-contain rounded-sm"
        />
      ) : null;
      const hasAnyIcon = Boolean(btnIconEl);
      const iconOnly = Boolean(p.buttonIconOnly && hasAnyIcon);
      const iconOnlyPadClass = getButtonIconOnlyPadClass(p.buttonSize);

      return (
        <button
          type="button"
          data-testid="runtime-button"
          data-button-size={p.buttonSize ?? 'md'}
          data-button-align={btnAlign}
          data-text-wrap={effectiveTextWrap || 'default'}
          data-has-icon={hasAnyIcon ? 'true' : undefined}
          data-stock-icon={stockIconDef?.id}
          data-icon-only={iconOnly ? 'true' : undefined}
          data-has-hover-bg={p.hoverBgColor ? 'true' : undefined}
          data-has-hover-text={p.hoverTextColor ? 'true' : undefined}
          data-has-hover-radius={p.hoverButtonShape ? 'true' : undefined}
          data-has-hover-scale={p.hoverButtonSize ? 'true' : undefined}
          aria-label={iconOnly ? label : undefined}
          disabled={isDisabled}
          title={
            condDisabled && p.disabledHint
              ? resolveTemplateString(p.disabledHint, state, project)
              : iconOnly
                ? label
                : undefined
          }
          onClick={handleBtnClick}
          onMouseEnter={hoverHandler}
          style={{
            borderRadius: btnBaseRadius,
            ...defaultPrimaryBg,
            ...customStyle,
            ...(hoverCfg.vars as React.CSSProperties),
          }}
          className={`relative overflow-hidden max-w-full min-w-0 flex ${
            hasAnyIcon && !iconOnly && iconPos === 'top' ? 'flex-col' : 'flex-row'
          } items-center justify-center ${iconOnly ? 'gap-0' : 'gap-2'} ${
            iconOnly ? iconOnlyPadClass : getButtonSizeClasses(p.buttonSize)
          } font-semibold transition-all ${btnAlignClass} ${variantClass} ${
            hoverCfg.hasCustomHover ? 'sc-custom-hover-btn' : ''
          } ${animClass} ${
            isDisabled ? 'opacity-50 cursor-not-allowed pointer-events-auto' : 'cursor-pointer'
          }`}
        >
          {isCoolingDown && (
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 bg-black/25 transition-[width] duration-100"
              style={{ width: `${cdPct}%` }}
            />
          )}
          {btnIconEl && (iconOnly || iconPos !== 'right') && btnIconEl}
          {!iconOnly && (
            <span
              className={`relative z-10 min-w-0 max-w-full ${
                wrapCfg.isCustom ? resolveTextWrapClass(effectiveTextWrap, '') : ''
              }`}
            >
              {label}
            </span>
          )}
          {btnIconEl && !iconOnly && iconPos === 'right' && btnIconEl}
          {isCoolingDown && (
            <span className="relative z-10 font-mono text-xs tabular-nums opacity-90">
              ({(remainingMs / 1000).toFixed(1)}s)
            </span>
          )}
        </button>
      );
    }

    if (widget.type === 'image') {
      const screenMode = p.imageScreenMode ?? 'default';
      const isFullScreen = screenMode !== 'default';
      if (isFullScreen && p.imageAsUnderlay !== false) {
        // Rendered in the full-stage underlay layer inside sc-stage-root behind foreground widgets.
        return null;
      }

      const resolvedSrc = resolveTemplateString(p.imageUrl, state, project);
      const clickable = Boolean(p.clickableHint || hasWidgetClickEvent(widget.id, pfInstId));
      const dims = getImageDisplayDimensions(
        p.imageOrientation,
        'image',
        p.imageHeight ?? 140,
        p.aspectRatio,
        p.imageWidth,
        p.imageHeight,
      );
      const aspectStyle: React.CSSProperties = isFullScreen
        ? { width: '100%', height: 'min(70vh, 540px)' }
        : !p.imageWidth && dims.orientation === 'landscape'
          ? { width: '100%', maxWidth: `${dims.widthPx}px`, height: `${dims.heightPx}px` }
          : { width: `${dims.widthPx}px`, maxWidth: '100%', height: `${dims.heightPx}px` };
      const radiusCss = isFullScreen && !p.rounded ? '0px' : getImageRadiusCss(p.rounded, 'xl');
      const fitCss: React.CSSProperties['objectFit'] = isFullScreen
        ? screenMode === 'stretch'
          ? 'fill'
          : screenMode === 'fit'
            ? 'contain'
            : 'cover'
        : getImageObjectFitCss(p.imageFit, 'cover');
      const posCss = getImageObjectPositionCss(p.imagePosition, 'center');
      const hoverClass = getHoverEffectClass(p.hoverEffect);
      const fadeCss = buildImageDirectionalFadeCss({
        bottom: Boolean(p.imageFadeBottom),
        left: Boolean(p.imageFadeLeft),
        right: Boolean(p.imageFadeRight),
        color: p.imageFadeColor || theme.backgroundColor,
        strength: p.imageFadeStrength,
      });

      const imgAlign = p.imageAlign ?? p.textAlign ?? 'left';
      const imgEl = (
        <div
          data-testid="runtime-image"
          data-image-align={imgAlign}
          data-image-screen-mode={screenMode}
          data-image-orientation={dims.orientation}
          data-image-rounded={p.rounded ?? 'xl'}
          data-image-fit={fitCss}
          data-image-position={p.imagePosition ?? 'center'}
          data-hover-effect={p.hoverEffect ?? 'none'}
          data-image-fade={fadeCss ? 'true' : 'false'}
          className={`relative overflow-hidden ${
            fadeCss || isFullScreen ? '' : 'border border-slate-200 dark:border-slate-700'
          } bg-slate-100 dark:bg-slate-800 shrink-0 ${hoverClass}`}
          style={
            {
              ...aspectStyle,
              borderRadius: radiusCss,
              '--sc-hover-accent': theme.accentColor,
              ...customStyle,
            } as React.CSSProperties
          }
        >
          <SafeImage
            src={resolvedSrc}
            alt={p.alt || widget.name}
            style={{ objectFit: fitCss, objectPosition: posCss }}
            className={`h-full w-full ${hoverClass ? 'sc-hover-img' : ''}`}
          />
          {fadeCss && (
            <div
              aria-hidden="true"
              data-testid="runtime-image-fade"
              className="absolute inset-0 pointer-events-none"
              style={{ background: fadeCss }}
            />
          )}
        </div>
      );

      if (clickable) {
        return (
          <button
            type="button"
            aria-label={p.alt || widget.name}
            onClick={() => handleWidgetClick(widget)}
            onMouseEnter={hoverHandler}
            className={`group relative block text-left focus:outline-none focus:ring-2 focus:ring-blue-500 ${getRoundedClass(p.rounded)} cursor-pointer ${
              isFullScreen
                ? 'w-full'
                : imgAlign === 'right'
                  ? 'ml-auto'
                  : imgAlign === 'center'
                    ? 'mx-auto'
                    : ''
            } ${animClass}`}
          >
            {imgEl}
          </button>
        );
      }
      return (
        <div
          onMouseEnter={hoverHandler}
          className={`w-full flex ${
            isFullScreen
              ? 'justify-stretch'
              : imgAlign === 'right'
                ? 'justify-end'
                : imgAlign === 'center'
                  ? 'justify-center'
                  : 'justify-start'
          } ${animClass}`}
        >
          {imgEl}
        </div>
      );
    }

    if (widget.type === 'image_map') {
      const resolvedSrc = resolveTemplateString(p.imageUrl, state, project);
      const hotspots = p.hotspots ?? [];
      return (
        <div
          className={`relative w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900 ${animClass}`}
          style={{ height: `${p.imageHeight ?? 280}px`, borderRadius: themeRadius, ...customStyle }}
        >
          {resolvedSrc && (
            <SafeImage
              src={resolvedSrc}
              alt={p.alt || widget.name}
              className="h-full w-full object-cover"
            />
          )}
          {hotspots.map((hs) => (
            <button
              key={hs.id}
              type="button"
              title={hs.tooltip || hs.label}
              onClick={() => handleHotspotClick(widget, hs.id, hs.label)}
              style={{
                left: `${hs.xPct}%`,
                top: `${hs.yPct}%`,
                width: `${hs.wPct}%`,
                height: `${hs.hPct}%`,
              }}
              className="absolute rounded-lg border-2 border-white/80 bg-blue-600/30 hover:bg-blue-600/55 transition-colors flex items-center justify-center p-1 cursor-pointer focus:outline-none focus:ring-2 focus:ring-white"
            >
              <span className="px-2 py-0.5 rounded bg-slate-950/80 text-[11px] font-semibold text-white truncate max-w-full">
                {hs.label}
              </span>
            </button>
          ))}
        </div>
      );
    }

    if (widget.type === 'progress_bar') {
      const rawVal = resolveTemplateString(p.valueExpr ?? '0', state, project);
      const numVal = Number.isFinite(Number(rawVal)) ? Number(rawVal) : 0;
      const maxVal = p.maxValue && p.maxValue > 0 ? p.maxValue : 100;
      const pct = Math.max(0, Math.min(100, (numVal / maxVal) * 100));

      return (
        <div className={`w-full space-y-1 rounded-lg ${p.bgColor ? 'p-2.5' : ''} ${animClass}`} style={customStyle}>
          <div className="flex items-center justify-between text-xs font-medium">
            <span>{p.fieldLabel || widget.name}</span>
            {p.showValueLabel !== false && (
              <span className="font-mono font-semibold tabular-nums">
                {numVal} / {maxVal}
              </span>
            )}
          </div>
          <div
            className="h-2.5 w-full rounded-full overflow-hidden"
            style={{ backgroundColor: themeTrack }}
          >
            <div
              data-testid="progress-bar-fill"
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${pct}%`, backgroundColor: theme.accentColor }}
            />
          </div>
        </div>
      );
    }

    // ---- INPUTS & CONTROLS ----
    if (widget.type === 'input' || widget.type === 'date_input') {
      const normPath = normalizeBindPath(p.bindPath);
      const currentVal = normPath
        ? resolvePathValue(normPath, state, project)
        : (localInputValues[widget.id] ?? '');
      const inputId = `rt-${widget.id}`;
      return (
        <div className={`w-full space-y-1 ${animClass}`} style={customStyle}>
          {p.fieldLabel && (
            <label htmlFor={inputId} className="block text-xs font-semibold opacity-80">
              {p.fieldLabel}
            </label>
          )}
          <input
            id={inputId}
            data-testid={`runtime-input-${widget.id}`}
            type={widget.type === 'date_input' ? 'date' : 'text'}
            placeholder={p.placeholder}
            value={
              widget.type === 'date_input'
                ? toHtmlDateInputValue(String(currentVal ?? ''))
                : String(currentVal ?? '')
            }
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => handleInputChange(widget, e.target.value)}
            style={{
              backgroundColor: p.bgColor ? applyBackgroundOpacity(p.bgColor, p.bgOpacity) : theme.surfaceColor,
              color: p.textColor || theme.textColor,
              caretColor: p.textColor || theme.textColor,
              borderColor: themeBorder,
              cursor: 'text',
              pointerEvents: 'auto',
              userSelect: 'text',
            }}
            className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      );
    }

    if (widget.type === 'textarea') {
      const normPath = normalizeBindPath(p.bindPath);
      const currentVal = normPath
        ? resolvePathValue(normPath, state, project)
        : (localInputValues[widget.id] ?? '');
      const strVal = String(currentVal ?? '');
      const rows = Math.max(2, Math.min(12, Number(p.textareaRows ?? 4) || 4));
      const maxLen = Number(p.maxLength ?? 0) || 0;
      const inputId = `rt-${widget.id}`;
      return (
        <div className={`w-full space-y-1 ${animClass}`} style={customStyle} data-widget-id={widget.id}>
          {(p.fieldLabel || maxLen > 0) && (
            <div className="flex items-center justify-between gap-2">
              {p.fieldLabel ? (
                <label htmlFor={inputId} className="block text-xs font-semibold opacity-80">
                  {p.fieldLabel}
                </label>
              ) : (
                <span />
              )}
              {maxLen > 0 && (
                <span
                  data-testid={`runtime-textarea-count-${widget.id}`}
                  className="text-[11px] font-mono opacity-65 tabular-nums"
                >
                  {strVal.length} / {maxLen}
                </span>
              )}
            </div>
          )}
          <textarea
            id={inputId}
            data-testid="runtime-textarea"
            data-textarea-widget={widget.id}
            rows={rows}
            maxLength={maxLen > 0 ? maxLen : undefined}
            placeholder={p.placeholder}
            value={strVal}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => handleInputChange(widget, e.target.value)}
            style={{
              backgroundColor: p.bgColor ? applyBackgroundOpacity(p.bgColor, p.bgOpacity) : theme.surfaceColor,
              color: p.textColor || theme.textColor,
              caretColor: p.textColor || theme.textColor,
              borderColor: themeBorder,
              cursor: 'text',
              pointerEvents: 'auto',
              userSelect: 'text',
            }}
            className="w-full rounded-lg border px-3 py-2 text-sm resize-y focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      );
    }

    if (widget.type === 'checkbox') {
      const normPath = normalizeBindPath(p.bindPath);
      const raw = normPath ? resolvePathValue(normPath, state, project) : localInputValues[widget.id] === 'true';
      const checked = raw === true || raw === 'true' || raw === 1;
      const inputId = `rt-${widget.id}`;
      return (
        <label
          htmlFor={inputId}
          data-text-wrap={effectiveTextWrap || 'default'}
          style={customStyle}
          className={`flex items-center gap-2.5 text-sm font-medium cursor-pointer select-none min-w-0 max-w-full ${animClass}`}
        >
          <input
            id={inputId}
            type="checkbox"
            checked={checked}
            onChange={(e) => handleInputChange(widget, e.target.checked)}
            style={{ accentColor: theme.accentColor }}
            className="h-4 w-4 rounded cursor-pointer shrink-0"
          />
          <span className={resolveTextWrapClass(effectiveTextWrap, 'min-w-0')}>{p.fieldLabel || widget.name}</span>
        </label>
      );
    }

    if (widget.type === 'toggle_switch') {
      const normPath = normalizeBindPath(p.bindPath);
      const raw = normPath ? resolvePathValue(normPath, state, project) : localInputValues[widget.id] === 'true';
      const checked = raw === true || raw === 'true' || raw === 1;
      const activeColor = p.toggleActiveColor || theme.accentColor;
      const onText = resolveTemplateString(p.toggleOnLabel || 'ON', state, project);
      const offText = resolveTemplateString(p.toggleOffLabel || 'OFF', state, project);
      const fieldText = resolveTemplateString(p.fieldLabel || widget.name, state, project);
      return (
        <div
          data-testid="runtime-toggle-switch-wrap"
          data-text-wrap={effectiveTextWrap || 'default'}
          style={customStyle}
          className={`flex items-center justify-between gap-3 py-1 min-w-0 max-w-full ${animClass}`}
        >
          <span className={`text-sm font-medium ${resolveTextWrapClass(effectiveTextWrap, 'min-w-0')}`}>
            {fieldText}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={fieldText}
            data-testid="runtime-toggle-switch"
            data-widget-id={widget.id}
            onClick={() => {
              audioEngine.playSfx('click');
              triggerHapticTap();
              handleInputChange(widget, !checked);
            }}
            className="inline-flex items-center gap-2 shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-full"
          >
            <span className="text-xs font-semibold opacity-80 min-w-[24px] text-right">
              {checked ? onText : offText}
            </span>
            <span
              className="relative inline-flex h-6 w-11 items-center rounded-full p-0.5 transition-colors duration-200"
              style={{
                backgroundColor: checked ? activeColor : themeTrack,
              }}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                  checked ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </span>
          </button>
        </div>
      );
    }

    if (widget.type === 'number_stepper') {
      const normPath = normalizeBindPath(p.bindPath);
      const raw = normPath ? resolvePathValue(normPath, state, project) : localInputValues[widget.id];
      const minVal = p.min !== undefined && Number.isFinite(Number(p.min)) ? Number(p.min) : undefined;
      const maxVal = p.max !== undefined && Number.isFinite(Number(p.max)) ? Number(p.max) : undefined;
      const stepVal = p.step !== undefined && Number.isFinite(Number(p.step)) && Number(p.step) > 0 ? Number(p.step) : 1;
      const currentVal = Number.isFinite(Number(raw))
        ? Number(raw)
        : (minVal ?? 0);
      const canDec = minVal === undefined || currentVal > minVal;
      const canInc = maxVal === undefined || currentVal < maxVal;
      const fieldText = resolveTemplateString(p.fieldLabel || widget.name, state, project);
      const unitText = p.stepperUnit ? ` ${resolveTemplateString(p.stepperUnit, state, project)}` : '';
      const applyStep = (deltaSteps: number) => {
        const nextNum = clampNumberStepperValue(currentVal, deltaSteps, minVal, maxVal, stepVal);
        if (nextNum === currentVal) return;
        audioEngine.playSfx('click');
        triggerHapticTap();
        handleInputChange(widget, nextNum);
      };
      return (
        <div
          data-testid="runtime-number-stepper"
          data-widget-id={widget.id}
          data-text-wrap={effectiveTextWrap || 'default'}
          style={customStyle}
          className={`flex items-center justify-between gap-3 py-1 min-w-0 max-w-full ${animClass}`}
        >
          <span className={`text-sm font-medium ${resolveTextWrapClass(effectiveTextWrap, 'min-w-0')}`}>
            {fieldText}
          </span>
          <div
            className="inline-flex items-center overflow-hidden rounded-lg border shrink-0"
            style={{
              borderColor: themeBorder,
              backgroundColor: theme.surfaceColor,
            }}
          >
            <button
              type="button"
              aria-label={`Decrease ${fieldText}`}
              data-testid="runtime-stepper-dec"
              disabled={!canDec}
              onClick={() => applyStep(-1)}
              className="px-3 py-1.5 text-sm font-bold transition-opacity hover:opacity-80 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              style={{ borderRight: `1px solid ${themeBorder}` }}
            >
              −
            </button>
            <span
              data-testid="runtime-stepper-value"
              className="min-w-[44px] px-3 py-1.5 text-center text-sm font-semibold tabular-nums"
            >
              {currentVal}
              {unitText}
            </span>
            <button
              type="button"
              aria-label={`Increase ${fieldText}`}
              data-testid="runtime-stepper-inc"
              disabled={!canInc}
              onClick={() => applyStep(1)}
              className="px-3 py-1.5 text-sm font-bold transition-opacity hover:opacity-80 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              style={{ borderLeft: `1px solid ${themeBorder}` }}
            >
              +
            </button>
          </div>
        </div>
      );
    }

    if (widget.type === 'star_rating') {
      const { value: ratingVal, max: maxStars } = resolveStarRatingValue(p, state, project);
      const isInteractive = p.starInteractive !== false;
      const starColor = p.starColor || '#f59e0b';
      const starPx = p.starSize === 'sm' ? 16 : p.starSize === 'lg' ? 28 : 22;
      const fieldText = resolveTemplateString(p.fieldLabel || widget.name, state, project);
      return (
        <div
          data-testid="runtime-star-rating"
          data-widget-id={widget.id}
          data-rating-value={ratingVal}
          data-text-wrap={effectiveTextWrap || 'default'}
          style={customStyle}
          className={`flex items-center justify-between gap-3 py-1 min-w-0 max-w-full ${animClass}`}
        >
          {fieldText && (
            <span className={`text-sm font-medium ${resolveTextWrapClass(effectiveTextWrap, 'min-w-0')}`}>
              {fieldText}
            </span>
          )}
          <div className="inline-flex items-center gap-1 shrink-0" role={isInteractive ? 'radiogroup' : 'img'} aria-label={`${fieldText || 'Rating'}: ${ratingVal} out of ${maxStars}`}>
            {Array.from({ length: maxStars }).map((_, idx) => {
              const starNum = idx + 1;
              const filled = starNum <= Math.round(ratingVal);
              const starSvg = (
                <svg
                  width={starPx}
                  height={starPx}
                  viewBox="0 0 24 24"
                  fill={filled ? starColor : 'none'}
                  stroke={filled ? starColor : '#94a3b8'}
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              );
              if (!isInteractive) {
                return (
                  <span key={starNum} className="inline-flex items-center justify-center">
                    {starSvg}
                  </span>
                );
              }
              return (
                <button
                  key={starNum}
                  type="button"
                  role="radio"
                  aria-checked={starNum === Math.round(ratingVal)}
                  aria-label={`Set ${fieldText || 'rating'} to ${starNum} of ${maxStars}`}
                  data-testid={`runtime-star-btn-${starNum}`}
                  onClick={() => {
                    audioEngine.playSfx('click');
                    triggerHapticTap();
                    handleInputChange(widget, starNum);
                  }}
                  className="p-0.5 rounded transition-transform hover:scale-110 active:scale-95 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  {starSvg}
                </button>
              );
            })}
            {p.starShowNumeric !== false && (
              <span
                data-testid="runtime-star-numeric"
                className="ml-1.5 text-xs font-semibold tabular-nums opacity-80"
              >
                {ratingVal} / {maxStars}
              </span>
            )}
          </div>
        </div>
      );
    }

    if (widget.type === 'status_badge') {
      const rawValue = resolveTemplateString(p.valueExpr || p.text || '', state, project).trim();
      const badgePres = resolveStatusBadgePresentation(p, state, project, theme.accentColor);
      const sizeCls =
        p.badgeSize === 'sm'
          ? 'px-2.5 py-0.5 text-[11px]'
          : p.badgeSize === 'lg'
            ? 'px-4 py-1.5 text-sm'
            : 'px-3 py-1 text-xs';
      const shapeCls =
        p.badgeShape === 'square'
          ? 'rounded-xs'
          : p.badgeShape === 'rounded'
            ? 'rounded-lg'
            : 'rounded-full';
      const alignCls =
        p.align === 'center'
          ? 'justify-center'
          : p.align === 'end'
            ? 'justify-end'
            : 'justify-start';
      return (
        <div
          className={`flex ${alignCls} max-w-full ${animClass}`}
          style={customStyle}
        >
          <span
            data-testid="runtime-status-badge"
            data-widget-id={widget.id}
            data-badge-value={rawValue}
            className={`inline-flex items-center gap-1.5 font-semibold leading-none ${sizeCls} ${shapeCls}`}
            style={{
              backgroundColor: badgePres.bgColor,
              color: badgePres.textColor,
            }}
          >
            {badgePres.prefix ? <span className="opacity-85">{badgePres.prefix}</span> : null}
            <span>{badgePres.text || '—'}</span>
          </span>
        </div>
      );
    }

    if (widget.type === 'radio_group') {
      const normPath = normalizeBindPath(p.bindPath);
      const currentVal = normPath
        ? String(resolvePathValue(normPath, state, project) ?? '')
        : (localInputValues[widget.id] ?? '');
      const isHorizontal = p.radioDirection !== 'vertical';
      const isSegmented = p.radioStyle === 'segmented';
      const opts = p.options ?? [];
      const hasAnyPhoto = opts.some((opt) => Boolean(opt.imageUrl?.trim()));
      if (isSegmented) {
        const segColors = resolveRadioSegmentedColors(
          theme.accentColor,
          theme.surfaceColor,
          p.radioActiveColor,
          isDarkTheme,
        );
        return (
          <fieldset
            className={`w-full min-w-0 max-w-full space-y-2 ${animClass}`}
            style={customStyle}
            data-testid="runtime-radio-group"
            data-radio-style="segmented"
            data-text-wrap={effectiveTextWrap || 'default'}
          >
            {p.fieldLabel && (
              <legend className="text-xs font-semibold opacity-80">{p.fieldLabel}</legend>
            )}
            <div
              data-testid="runtime-radio-segmented-track"
              className="w-full rounded-xl border p-1 grid gap-1"
              style={{
                backgroundColor: segColors.trackBg,
                borderColor: segColors.trackBorder,
                ...themeGlassSurface,
                gridTemplateColumns: isHorizontal
                  ? `repeat(${Math.max(1, opts.length)}, minmax(0, 1fr))`
                  : 'minmax(0, 1fr)',
              }}
            >
              {opts.map((opt, optIdx) => {
                const selected = currentVal === opt.value;
                const resolvedPhoto = opt.imageUrl
                  ? resolveTemplateString(opt.imageUrl, state, project)
                  : '';
                return (
                  <label
                    key={`${opt.value}-${optIdx}`}
                    data-testid="runtime-radio-segment"
                    data-active={selected ? 'true' : 'false'}
                    style={
                      selected
                        ? {
                            backgroundColor: segColors.activeBg,
                            color: segColors.activeText,
                            boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                          }
                        : {
                            backgroundColor: 'transparent',
                            color: theme.textColor,
                          }
                    }
                    className={`relative flex flex-col items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-center cursor-pointer transition-all select-none focus-within:ring-2 focus-within:ring-blue-500/60 ${
                      selected
                        ? 'opacity-100'
                        : isDarkTheme
                          ? 'opacity-75 hover:opacity-100 hover:bg-white/5'
                          : 'opacity-75 hover:opacity-100 hover:bg-slate-900/5'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`rt-radio-${widget.id}`}
                      value={opt.value}
                      checked={selected}
                      onChange={() => handleInputChange(widget, opt.value)}
                      className="sr-only"
                    />
                    {hasAnyPhoto && resolvedPhoto && (
                      <div className="w-full h-16 overflow-hidden rounded-md">
                        <SafeImage
                          src={resolvedPhoto}
                          alt={opt.label}
                          data-testid="runtime-radio-photo"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <span className={`max-w-full ${resolveTextWrapClass(effectiveTextWrap, 'truncate')}`}>{opt.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        );
      }
      return (
        <fieldset
          className={`w-full min-w-0 max-w-full space-y-2 ${animClass}`}
          style={customStyle}
          data-testid="runtime-radio-group"
          data-radio-style="classic"
          data-text-wrap={effectiveTextWrap || 'default'}
        >
          {p.fieldLabel && (
            <legend className="text-xs font-semibold opacity-80">{p.fieldLabel}</legend>
          )}
          <div
            className={
              hasAnyPhoto
                ? isHorizontal
                  ? 'grid grid-cols-2 sm:grid-cols-3 gap-3'
                  : 'flex flex-col gap-2.5'
                : `flex ${isHorizontal ? 'flex-row flex-wrap gap-3' : 'flex-col gap-2'}`
            }
          >
            {opts.map((opt, optIdx) => {
              const selected = currentVal === opt.value;
              const resolvedPhoto = opt.imageUrl
                ? resolveTemplateString(opt.imageUrl, state, project)
                : '';
              const baseCardStyle: React.CSSProperties = selected
                ? {
                    ...themeGlassSurface,
                    borderColor: theme.accentColor,
                    backgroundColor: themeAccentSoft,
                    color: theme.textColor,
                  }
                : {
                    backgroundColor: theme.surfaceColor,
                    color: theme.textColor,
                    borderColor: themeBorder,
                    ...themeGlassSurface,
                  };
              if (hasAnyPhoto) {
                return (
                  <label
                    key={`${opt.value}-${optIdx}`}
                    data-testid="runtime-radio-option-card"
                    style={{
                      ...baseCardStyle,
                      borderRadius: themeRadius,
                    }}
                    className="flex flex-col gap-2 border p-2.5 text-xs font-medium cursor-pointer transition-all hover:brightness-105"
                  >
                    {resolvedPhoto ? (
                      <div
                        className="w-full h-24 overflow-hidden rounded-lg border"
                        style={{ borderColor: themeBorder }}
                      >
                        <SafeImage
                          src={resolvedPhoto}
                          alt={opt.label}
                          data-testid="runtime-radio-photo"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <div
                        className="w-full h-24 rounded-lg border border-dashed flex items-center justify-center text-[11px] opacity-55"
                        style={{ borderColor: themeBorder }}
                      >
                        No photo
                      </div>
                    )}
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <input
                        type="radio"
                        name={`rt-radio-${widget.id}`}
                        value={opt.value}
                        checked={selected}
                        onChange={() => handleInputChange(widget, opt.value)}
                        style={{ accentColor: theme.accentColor }}
                        className="shrink-0"
                      />
                      <span className={`font-semibold ${resolveTextWrapClass(effectiveTextWrap, 'truncate')}`}>{opt.label}</span>
                    </span>
                  </label>
                );
              }
              return (
                <label
                  key={`${opt.value}-${optIdx}`}
                  style={baseCardStyle}
                  className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium cursor-pointer transition-colors"
                >
                  <input
                    type="radio"
                    name={`rt-radio-${widget.id}`}
                    value={opt.value}
                    checked={selected}
                    onChange={() => handleInputChange(widget, opt.value)}
                    style={{ accentColor: theme.accentColor }}
                  />
                  <span>{opt.label}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      );
    }

    if (widget.type === 'select') {
      const normPath = normalizeBindPath(p.bindPath);
      const currentVal = normPath
        ? resolvePathValue(normPath, state, project)
        : (localInputValues[widget.id] ?? '');
      const inputId = `rt-${widget.id}`;
      const resolvedOptions = resolveDynamicSelectOptions(p, state, project);
      const strCurrentVal = String(currentVal ?? '');
      const needsSelectPlaceholder =
        strCurrentVal === '' &&
        resolvedOptions.length > 0 &&
        !resolvedOptions.some((opt) => opt.value === '');
      const finalOptions = needsSelectPlaceholder
        ? [{ label: '— Select —', value: '' }, ...resolvedOptions]
        : resolvedOptions;
      const matchedOpt =
        finalOptions.find((opt) => String(opt.value) === strCurrentVal) ?? finalOptions[0];
      const displayLabel = matchedOpt?.label || '— Select —';
      const isHboxCompact = inHbox && !p.fullWidth;
      const isExpanded = openSelectWidgetId === widget.id;
      return (
        <div
          data-text-wrap={effectiveTextWrap || 'default'}
          className={`${isHboxCompact ? 'w-auto max-w-full' : 'w-full'} min-w-0 space-y-1 ${animClass}`}
          style={customStyle}
        >
          {p.fieldLabel && (
            <label htmlFor={inputId} className="block text-xs font-semibold opacity-80">
              {p.fieldLabel}
            </label>
          )}
          <button
            type="button"
            id={inputId}
            role="combobox"
            aria-haspopup="listbox"
            aria-expanded={isExpanded}
            data-testid="runtime-select"
            data-options-source={p.optionsDataSource || ''}
            onClick={(e) => {
              e.stopPropagation();
              setOpenSelectWidgetId((prev) => (prev === widget.id ? null : widget.id));
            }}
            style={{
              backgroundColor: p.bgColor ? applyBackgroundOpacity(p.bgColor, p.bgOpacity) : theme.surfaceColor,
              color: p.textColor || theme.textColor,
              borderColor: isExpanded ? theme.accentColor : themeBorder,
              borderRadius: p.borderRadiusPx != null ? `${p.borderRadiusPx}px` : themeRadius,
              fontFamily: p.fontFamily ? `"${p.fontFamily}", sans-serif` : undefined,
            }}
            className={`${isHboxCompact ? 'w-auto min-w-[150px] max-w-full inline-flex' : 'w-full flex'} items-center justify-between gap-2.5 border px-3 py-2 text-sm text-left cursor-pointer transition-colors focus:outline-none`}
          >
            <span className={`flex-1 min-w-0 ${resolveTextWrapClass(effectiveTextWrap, 'truncate')}`}>{displayLabel}</span>
            <ChevronDown className="h-4 w-4 shrink-0 opacity-70" aria-hidden="true" />
          </button>
        </div>
      );
    }

    if (widget.type === 'slider') {
      const normPath = normalizeBindPath(p.bindPath);
      const currentVal = normPath
        ? Number(resolvePathValue(normPath, state, project) ?? 0)
        : Number(localInputValues[widget.id] ?? 50);
      const inputId = `rt-${widget.id}`;
      return (
        <div className={`w-full space-y-1.5 ${animClass}`} style={customStyle}>
          <div className="flex items-center justify-between text-xs font-semibold opacity-80">
            <label htmlFor={inputId}>{p.fieldLabel || widget.name}</label>
            <span className="font-mono tabular-nums" style={{ color: theme.accentColor }}>
              {currentVal}
            </span>
          </div>
          <input
            id={inputId}
            type="range"
            min={p.min ?? 0}
            max={p.max ?? 100}
            step={p.step ?? 1}
            value={currentVal}
            onChange={(e) => handleInputChange(widget, Number(e.target.value))}
            style={{ accentColor: theme.accentColor }}
            className="w-full cursor-pointer"
          />
        </div>
      );
    }

    // Shared wrapper for Built-In Live Search Bar + Pagination / Load More controls
    const wrapWithSearchAndPager = (
      widgetId: string,
      wp: typeof p,
      bodyNode: React.ReactNode,
      pageInfo: {
        currentPage: number;
        totalPages: number;
        totalItems: number;
        pageSize: number;
        hasPrev: boolean;
        hasNext: boolean;
        remainingCount: number;
      } | null,
    ): React.ReactNode => {
      const showSearch = Boolean(wp.showSearchBar);
      const showPager = Boolean(wp.paginationEnabled && pageInfo && pageInfo.totalItems > pageInfo.pageSize);
      if (!showSearch && !showPager) return bodyNode;
      const inlineQ = widgetSearchQueries[widgetId] ?? '';
      const pagerStyle = wp.paginationStyle === 'load_more' ? 'load_more' : 'pages';
      return (
        <div className="w-full min-w-0 max-w-full space-y-2.5" data-testid={`runtime-list-wrapper-${widgetId}`}>
          {showSearch && (
            <div className="relative flex items-center w-full">
              <Search
                className="h-3.5 w-3.5 absolute left-3 pointer-events-none opacity-55"
                aria-hidden="true"
              />
              <input
                type="text"
                data-testid={`runtime-list-search-${widgetId}`}
                aria-label={wp.searchPlaceholder || 'Search items'}
                placeholder={wp.searchPlaceholder || 'Search...'}
                value={inlineQ}
                onChange={(e) => {
                  const val = e.target.value;
                  setWidgetSearchQueries((prev) => ({ ...prev, [widgetId]: val }));
                  setWidgetPages((prev) => (prev[widgetId] === 1 ? prev : { ...prev, [widgetId]: 1 }));
                }}
                style={{
                  backgroundColor: theme.surfaceColor,
                  color: theme.textColor,
                  borderColor: themeBorder,
                  borderRadius: themeRadius,
                }}
                className="w-full border pl-8 pr-8 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              />
              {inlineQ && (
                <button
                  type="button"
                  aria-label="Clear search"
                  data-testid={`runtime-list-search-clear-${widgetId}`}
                  onClick={() => {
                    setWidgetSearchQueries((prev) => ({ ...prev, [widgetId]: '' }));
                    setWidgetPages((prev) => ({ ...prev, [widgetId]: 1 }));
                  }}
                  className="absolute right-2.5 p-0.5 rounded opacity-65 hover:opacity-100 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
          {bodyNode}
          {showPager && pageInfo && (
            <div
              data-testid={`runtime-list-pager-${widgetId}`}
              className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs"
            >
              {pagerStyle === 'load_more' ? (
                <div className="w-full flex items-center justify-center">
                  {pageInfo.hasNext ? (
                    <button
                      type="button"
                      data-testid={`runtime-list-loadmore-${widgetId}`}
                      onClick={() =>
                        setWidgetPages((prev) => ({
                          ...prev,
                          [widgetId]: (prev[widgetId] ?? 1) + 1,
                        }))
                      }
                      style={{
                        backgroundColor: theme.surfaceColor,
                        color: theme.textColor,
                        borderColor: themeBorder,
                        borderRadius: themeRadius,
                      }}
                      className="px-4 py-1.5 border text-xs font-semibold hover:brightness-95 cursor-pointer"
                    >
                      Load More ({pageInfo.remainingCount} remaining)
                    </button>
                  ) : (
                    <span className="text-[11px] opacity-65 tabular-nums">
                      Showing all {pageInfo.totalItems} items
                    </span>
                  )}
                </div>
              ) : (
                <>
                  <span className="text-[11px] opacity-70 tabular-nums">
                    Page {pageInfo.currentPage} of {pageInfo.totalPages} ({pageInfo.totalItems} items)
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      data-testid={`runtime-list-prev-${widgetId}`}
                      disabled={!pageInfo.hasPrev}
                      onClick={() =>
                        setWidgetPages((prev) => ({
                          ...prev,
                          [widgetId]: Math.max(1, pageInfo.currentPage - 1),
                        }))
                      }
                      style={{
                        backgroundColor: theme.surfaceColor,
                        color: theme.textColor,
                        borderColor: themeBorder,
                        borderRadius: themeRadius,
                      }}
                      className="px-2.5 py-1 border text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-95 cursor-pointer"
                    >
                      Prev
                    </button>
                    <button
                      type="button"
                      data-testid={`runtime-list-next-${widgetId}`}
                      disabled={!pageInfo.hasNext}
                      onClick={() =>
                        setWidgetPages((prev) => ({
                          ...prev,
                          [widgetId]: Math.min(pageInfo.totalPages, pageInfo.currentPage + 1),
                        }))
                      }
                      style={{
                        backgroundColor: theme.surfaceColor,
                        color: theme.textColor,
                        borderColor: themeBorder,
                        borderRadius: themeRadius,
                      }}
                      className="px-2.5 py-1 border text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-95 cursor-pointer"
                    >
                      Next
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      );
    };

    // ---- ITEM / INVENTORY GRID ----
    if (widget.type === 'item_grid') {
      const rawItems: DataRecord[] =
        p.extraDataSources && p.extraDataSources.length > 0
          ? resolveMultiArrayRecords(state.data.arrays, p.dataSource, p.extraDataSources)
          : (() => {
              const rawArr = p.dataSource ? resolvePathValue(p.dataSource, state, project) : [];
              return Array.isArray(rawArr) ? (rawArr as DataRecord[]) : [];
            })();
      const filteredItems: DataRecord[] = filterDataListItemsAdvanced(
        rawItems,
        {
          filterKey: p.filterKey,
          filterOperator: p.filterOperator,
          filterEqualsExpr: p.filterEqualsExpr,
          extraFilters: p.extraFilters,
          excludeArrayName: p.excludeArrayName,
          searchExpr: p.searchExpr,
          inlineSearchQuery: p.showSearchBar ? (widgetSearchQueries[widget.id] ?? '') : '',
          searchFields: p.searchFields,
        },
        state,
        project,
      );
      const resolvedGridSortKey = resolveDynamicSortField(p.sortByKey, state, project);
      const sortedGridItems: DataRecord[] = resolvedGridSortKey
        ? sortArrayRecords(
            filteredItems,
            resolvedGridSortKey,
            resolveDynamicSortDirection(p.sortDirection, p.sortByKey, widget.type, state, project),
          )
        : filteredItems;
      const cappedItems: DataRecord[] =
        p.maxItems && p.maxItems > 0 ? sortedGridItems.slice(0, p.maxItems) : sortedGridItems;
      const gridPageInfo = p.paginationEnabled
        ? paginateItems(cappedItems, widgetPages[widget.id] ?? 1, p.pageSize, p.paginationStyle ?? 'pages')
        : null;
      const items: DataRecord[] = gridPageInfo ? gridPageInfo.visibleItems : cappedItems;

      const gridBodyNode = (() => {
      if (items.length === 0) {
        return (
          <div
            className="w-full rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center text-xs opacity-70"
            style={customStyle}
          >
            {p.emptyText || 'Inventory is empty.'}
          </div>
        );
      }
      const effectiveGridLayout = resolveDynamicCardLayout(p.itemLayout, state, project, 'card');
      const rawGridCols = p.itemColumns ?? p.columns;
      const cols =
        resolveResponsiveCardColumns(rawGridCols, p.itemColumnsMobile, state, project, 9) ??
        parseColumnCountValue(rawGridCols, 9) ??
        4;
      const isPortraitCard = effectiveGridLayout === 'portrait_card';
      const isWidePhotoBars = effectiveGridLayout === 'wide_photo_bars';
      const isPhotoBars = isWidePhotoBars;
      const itemGapPx = isPhotoBars ? 18 : isPortraitCard ? 16 : 10;
      const itemAlignLayout = getDataListAlignLayout(cols, itemGapPx, p.dataListAlign);
      const itemGridStyle: React.CSSProperties = {
        ...itemAlignLayout.containerStyle,
        ...customStyle,
      };
      const effectiveHover = p.hoverEffect ?? (isPortraitCard || isPhotoBars ? 'lift_zoom' : 'none');
      const hoverClass = getHoverEffectClass(effectiveHover);
      const gridCardColors = resolveCardSurfaceColors(
        p,
        theme.surfaceColor,
        theme.textColor,
        isPhotoBars,
      );

      if (isPhotoBars) {
        const gFit = getImageObjectFitCss(p.imageFit, 'cover');
        const gPos = getImageObjectPositionCss(p.imagePosition, 'top');
        const barGlass =
          glassActive || p.glassmorphism
            ? getGlassSurfaceCssProps(isDarkTheme, gridCardColors.cardBgColor, glassBlurPx)
            : {};
        const photoRadius = getRowCornerRadiusCss(p.itemRowShape, p.borderRadiusPx, '16px', true);
        const barRadius = getRowCornerRadiusCss(p.itemRowShape, p.borderRadiusPx, '10px');
        return (
          <div
            data-testid="runtime-item-grid"
            data-item-layout={effectiveGridLayout}
            data-card-align={itemAlignLayout.align}
            data-text-wrap={effectiveTextWrap || 'default'}
            className={`w-full min-w-0 max-w-full ${animClass}`}
            style={itemGridStyle}
          >
            {items.map((item, idx) => {
              const title = p.itemTitleKey ? String(item[p.itemTitleKey] ?? '') : String(item.name ?? `Item ${idx + 1}`);
              const subtitle = p.itemSubtitleKey ? String(item[p.itemSubtitleKey] ?? '') : '';
              const badge = p.itemBadgeKey ? String(item[p.itemBadgeKey] ?? '') : '';
              const rawMeta = p.itemMetaKey ? item[p.itemMetaKey] : undefined;
              const metaText = rawMeta != null && String(rawMeta).trim() !== '' ? String(rawMeta) : '';
              const secondaryBar = subtitle || badge || metaText;
              const imgRaw = resolveListItemRawImage(item, p.itemImageKey, true);
              const imgSrc = imgRaw ? resolveTemplateString(imgRaw, state, project) : '';
              const qty = p.itemQtyKey ? item[p.itemQtyKey] : undefined;

              return (
                <button
                  key={String(item.id ?? idx)}
                  type="button"
                  data-testid="runtime-wide-photo-bars-item"
                  data-hover-effect={effectiveHover}
                  data-card-bg={gridCardColors.cardBgColor}
                  onClick={() => handleItemClick(widget, item, idx)}
                  style={{ ...itemAlignLayout.itemStyle, '--sc-hover-accent': theme.accentColor } as React.CSSProperties}
                  className={`group flex flex-col gap-2 bg-transparent border-0 p-0 text-center cursor-pointer transition-transform ${hoverClass}`}
                >
                  <div
                    style={{ borderRadius: photoRadius }}
                    className="relative w-full overflow-hidden shadow-md bg-slate-900/20 shrink-0 aspect-[16/9]"
                  >
                    {imgSrc ? (
                      <SafeImage
                        src={imgSrc}
                        alt={title}
                        style={{ objectFit: gFit, objectPosition: gPos }}
                        className="absolute inset-0 h-full w-full sc-hover-img"
                      />
                    ) : (
                      <div className="absolute inset-0 h-full w-full flex items-center justify-center text-lg font-bold opacity-35">
                        {title.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    {qty != null && (
                      <span
                        className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold tabular-nums shadow"
                        style={{ backgroundColor: theme.accentColor, color: accentInk }}
                      >
                        ×{String(qty)}
                      </span>
                    )}
                  </div>
                  <AutoFitCardText
                    data-testid="runtime-photo-bar-title"
                    text={title}
                    maxPx={15}
                    minPx={8.5}
                    textWrap={effectiveTextWrap}
                    style={{
                      backgroundColor: gridCardColors.cardBgColor,
                      color: gridCardColors.cardTextColor,
                      borderColor: isDarkTheme ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)',
                      ...barGlass,
                      borderRadius: barRadius,
                    }}
                    className="w-full min-h-[38px] flex items-center justify-center border px-3 py-1.5 text-center font-bold uppercase tracking-[0.06em] leading-tight shadow-xs"
                  />
                  {secondaryBar && (
                    <AutoFitCardText
                      data-testid="runtime-photo-bar-subtitle"
                      text={secondaryBar}
                      maxPx={12}
                      minPx={8}
                      textWrap={effectiveTextWrap}
                      style={{
                        backgroundColor: gridCardColors.cardBgColor,
                        color: gridCardColors.cardTextColor,
                        borderColor: isDarkTheme ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)',
                        ...barGlass,
                        borderRadius: barRadius,
                      }}
                      className="w-full min-h-[30px] flex items-center justify-center border px-3 py-1 text-center font-medium uppercase tracking-[0.08em] leading-tight opacity-95 shadow-xs"
                    />
                  )}
                </button>
              );
            })}
          </div>
        );
      }

      if (isPortraitCard) {
        const aspectClass =
          p.imageOrientation === 'landscape'
            ? 'aspect-video'
            : p.imageOrientation === 'square'
              ? 'aspect-square'
              : 'aspect-[3/4]';
        const gFit = getImageObjectFitCss(p.imageFit, 'cover');
        const gPos = getImageObjectPositionCss(
          p.imagePosition ?? (p.imageOrientation === 'landscape' ? 'center' : 'top'),
          'top',
        );
        const textAlignCfg = getCardTextAlignStyles(p.textAlign);
        const itemGlass =
          glassActive || p.glassmorphism
            ? getGlassSurfaceCssProps(isDarkTheme, gridCardColors.cardBgColor, glassBlurPx)
            : {};
        return (
          <div
            data-testid="runtime-item-grid"
            data-item-layout="portrait_card"
            data-card-align={itemAlignLayout.align}
            data-text-wrap={effectiveTextWrap || 'default'}
            className={`w-full min-w-0 max-w-full ${animClass}`}
            style={itemGridStyle}
          >
            {items.map((item, idx) => {
              const title = p.itemTitleKey ? String(item[p.itemTitleKey] ?? '') : String(item.name ?? `Item ${idx + 1}`);
              const subtitle = p.itemSubtitleKey ? String(item[p.itemSubtitleKey] ?? '') : '';
              const badge = p.itemBadgeKey ? String(item[p.itemBadgeKey] ?? '') : '';
              const rawMeta = p.itemMetaKey ? item[p.itemMetaKey] : undefined;
              const metaText = rawMeta != null && String(rawMeta).trim() !== '' ? String(rawMeta) : '';
              const imgRaw = resolveListItemRawImage(item, p.itemImageKey, true);
              const imgSrc = imgRaw ? resolveTemplateString(imgRaw, state, project) : '';
              const qty = p.itemQtyKey ? item[p.itemQtyKey] : undefined;

              return (
                <button
                  key={String(item.id ?? idx)}
                  type="button"
                  data-testid="runtime-portrait-card"
                  data-hover-effect={effectiveHover}
                  data-text-align={textAlignCfg.align}
                  data-card-bg={gridCardColors.cardBgColor}
                  onClick={() => handleItemClick(widget, item, idx)}
                  style={
                    {
                      ...itemAlignLayout.itemStyle,
                      backgroundColor: gridCardColors.cardBgColor,
                      color: gridCardColors.cardTextColor,
                      ...itemGlass,
                      border: 'none',
                      borderRadius: themeRadius,
                      '--sc-hover-accent': theme.accentColor,
                    } as React.CSSProperties
                  }
                  className={`group relative overflow-hidden rounded-2xl border-0 ${textAlignCfg.textClass} flex flex-col cursor-pointer ${hoverClass}`}
                >
                  <div className={`relative w-full overflow-hidden bg-slate-900/40 shrink-0 ${aspectClass}`}>
                    {imgSrc ? (
                      <SafeImage
                        src={imgSrc}
                        alt={title}
                        style={{ objectFit: gFit, objectPosition: gPos }}
                        className="h-full w-full sc-hover-img"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-lg font-bold opacity-35">
                        {title.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    {qty != null && (
                      <span
                        className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold tabular-nums shadow"
                        style={{ backgroundColor: theme.accentColor, color: accentInk }}
                      >
                        ×{String(qty)}
                      </span>
                    )}
                  </div>
                  <div className={`p-4 flex flex-col flex-1 gap-2 min-w-0 w-full break-words ${textAlignCfg.itemsClass} ${textAlignCfg.textClass}`}>
                    {(title || metaText) && (
                      <div className={`w-full flex flex-wrap items-center ${textAlignCfg.justifyClass} gap-x-2 gap-y-1 text-[11px] min-w-0`}>
                        {title && (
                          <AutoFitCardText
                            as="span"
                            data-testid="portrait-card-badge-slot"
                            text={title}
                            maxPx={16}
                            minPx={9.5}
                            textWrap={effectiveTextWrap}
                            className="inline-block max-w-full px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider leading-snug"
                            style={{
                              backgroundColor: `color-mix(in srgb, ${theme.accentColor} 18%, transparent)`,
                              color: theme.accentColor,
                            }}
                          />
                        )}
                        {metaText && <span className={`opacity-65 tabular-nums max-w-full ${resolveTextWrapClass(effectiveTextWrap, 'truncate')}`}>{metaText}</span>}
                      </div>
                    )}
                    {subtitle && (
                      <AutoFitCardText
                        data-testid="portrait-card-subtitle-slot"
                        text={subtitle}
                        maxPx={10}
                        minPx={8}
                        textWrap={effectiveTextWrap}
                        className="w-full font-bold leading-snug"
                      />
                    )}
                    {badge && (
                      <AutoFitCardText
                        as="p"
                        text={badge}
                        maxPx={10}
                        minPx={8}
                        textWrap={effectiveTextWrap}
                        style={{ color: theme.accentColor }}
                        className="w-full font-mono font-bold uppercase tracking-wider leading-snug"
                      />
                    )}
                    {p.itemActionLabel !== '' && (
                      <div
                        data-testid="portrait-card-cta"
                        className={`mt-auto pt-2.5 w-full text-xs font-semibold flex items-center ${textAlignCfg.ctaJustifyClass} gap-1 min-w-0`}
                        style={{ color: theme.accentColor }}
                      >
                        <span className={resolveTextWrapClass(effectiveTextWrap, 'truncate')}>{p.itemActionLabel || 'View Details'}</span>
                        <span className="sc-hover-cta-arrow shrink-0" aria-hidden="true">
                          →
                        </span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        );
      }

      return (
        <div
          data-testid="runtime-item-grid"
          data-card-align={itemAlignLayout.align}
          data-text-wrap={effectiveTextWrap || 'default'}
          className={`w-full min-w-0 max-w-full ${animClass}`}
          style={itemGridStyle}
        >
          {items.map((item, idx) => {
            const title = p.itemTitleKey ? String(item[p.itemTitleKey] ?? '') : String(item.name ?? `Item ${idx + 1}`);
            const imgRaw = resolveListItemRawImage(item, p.itemImageKey, false);
            const imgSrc = imgRaw ? resolveTemplateString(imgRaw, state, project) : '';
            const qty = p.itemQtyKey ? item[p.itemQtyKey] : undefined;
            return (
              <button
                key={String(item.id ?? idx)}
                type="button"
                onClick={() => handleItemClick(widget, item, idx)}
                style={
                  {
                    ...itemAlignLayout.itemStyle,
                    backgroundColor: gridCardColors.cardBgColor,
                    color: gridCardColors.cardTextColor,
                    border: 'none',
                    borderRadius: themeRadius,
                    '--sc-hover-accent': theme.accentColor,
                  } as React.CSSProperties
                }
                className={`relative rounded-xl border-0 p-2.5 flex flex-col items-center gap-1.5 text-center transition-colors cursor-pointer ${hoverClass}`}
              >
                {qty != null && (
                  <span
                    className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold tabular-nums"
                    style={{ backgroundColor: theme.accentColor, color: accentInk }}
                  >
                    ×{String(qty)}
                  </span>
                )}
                {(() => {
                  const gDims = getImageDisplayDimensions(
                    p.imageOrientation,
                    'grid',
                    undefined,
                    undefined,
                    p.imageWidth,
                    p.imageHeight,
                  );
                  const gRadius = getImageRadiusCss(p.rounded, 'md');
                  const gFit = getImageObjectFitCss(p.imageFit, 'cover');
                  const gPos = getImageObjectPositionCss(p.imagePosition, 'center');
                  return (
                    <div
                      data-image-orientation={gDims.orientation}
                      data-image-rounded={p.rounded ?? 'md'}
                      data-image-fit={gFit}
                      data-image-position={p.imagePosition ?? 'center'}
                      style={{
                        width: `${gDims.widthPx}px`,
                        height: `${gDims.heightPx}px`,
                        maxWidth: '100%',
                        borderRadius: gRadius,
                      }}
                      className="overflow-hidden border-0 bg-slate-100 dark:bg-slate-800 shrink-0"
                    >
                      {imgSrc ? (
                        <SafeImage
                          src={imgSrc}
                          alt={title}
                          style={{ objectFit: gFit, objectPosition: gPos }}
                          className={`h-full w-full ${hoverClass ? 'sc-hover-img' : ''}`}
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-xs font-bold opacity-40">
                          {title.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </div>
                  );
                })()}
                <AutoFitCardText
                  as="div"
                  text={title}
                  maxPx={12}
                  minPx={8}
                  textWrap={effectiveTextWrap}
                  className="font-semibold w-full text-center"
                />
              </button>
            );
          })}
        </div>
      );
      })();
      return wrapWithSearchAndPager(widget.id, p, gridBodyNode, gridPageInfo);
    }

    // ---- UNIVERSAL DATA LIST ----
    if (widget.type === 'data_list') {
      const rawItems: DataRecord[] =
        p.extraDataSources && p.extraDataSources.length > 0
          ? resolveMultiArrayRecords(state.data.arrays, p.dataSource, p.extraDataSources)
          : (() => {
              const rawArr = p.dataSource ? resolvePathValue(p.dataSource, state, project) : [];
              return Array.isArray(rawArr) ? (rawArr as DataRecord[]) : [];
            })();
      const filteredItems: DataRecord[] = filterDataListItemsAdvanced(
        rawItems,
        {
          filterKey: p.filterKey,
          filterOperator: p.filterOperator,
          filterEqualsExpr: p.filterEqualsExpr,
          extraFilters: p.extraFilters,
          excludeArrayName: p.excludeArrayName,
          searchExpr: p.searchExpr,
          inlineSearchQuery: p.showSearchBar ? (widgetSearchQueries[widget.id] ?? '') : '',
          searchFields: p.searchFields,
        },
        state,
        project,
      );
      const resolvedListSortKey = resolveDynamicSortField(p.sortByKey, state, project);
      const sortedListItems: DataRecord[] = resolvedListSortKey
        ? sortArrayRecords(
            filteredItems,
            resolvedListSortKey,
            resolveDynamicSortDirection(p.sortDirection, p.sortByKey, widget.type, state, project),
          )
        : filteredItems;
      const cappedListItems: DataRecord[] =
        p.maxItems && p.maxItems > 0 ? sortedListItems.slice(0, p.maxItems) : sortedListItems;
      const listPageInfo = p.paginationEnabled
        ? paginateItems(cappedListItems, widgetPages[widget.id] ?? 1, p.pageSize, p.paginationStyle ?? 'pages')
        : null;
      const items: DataRecord[] = listPageInfo ? listPageInfo.visibleItems : cappedListItems;

      const highlightExpected =
        p.highlightKey && p.highlightEqualsExpr
          ? resolveTemplateString(p.highlightEqualsExpr, state, project)
          : null;

      const listBodyNode = (() => {
      if (items.length === 0) {
        return (
          <div
            className={`w-full rounded-xl border border-dashed px-4 py-6 text-center text-xs ${
              isDarkTheme
                ? 'border-slate-700 bg-slate-900/50 text-slate-400'
                : 'border-slate-300 bg-slate-50 text-slate-500'
            }`}
          >
            {p.emptyText || 'No items to display yet.'}
          </div>
        );
      }

      const effectiveListLayout = resolveDynamicCardLayout(p.itemLayout, state, project, 'row');
      const isPortraitCard = effectiveListLayout === 'portrait_card';
      const isWidePhotoBars = effectiveListLayout === 'wide_photo_bars';
      const isPhotoBars = isWidePhotoBars;
      const isSplitBannerRow = effectiveListLayout === 'split_banner_row';
      const isVerticalTypoPoster = effectiveListLayout === 'vertical_typo_poster';
      const isProfileGrid = effectiveListLayout === 'profile_grid';
      const isGradientRow = effectiveListLayout === 'gradient_row';
      const isCardGrid = effectiveListLayout === 'card';
      const rawBaseListCols = widget.props.itemColumns ?? widget.props.columns;
      const rawMobileListCols = p.itemColumnsMobile;
      const useMobileCols =
        liveViewportMode === 'mobile_portrait' &&
        rawMobileListCols !== undefined &&
        String(rawMobileListCols).trim() !== '';
      const activeRawCols = useMobileCols ? rawMobileListCols : rawBaseListCols;
      const resolvedDynListCols = isDynamicCardColumnsExpr(activeRawCols)
        ? resolveDynamicCardColumns(activeRawCols, state, project, 9)
        : undefined;
      const cols = useMobileCols
        ? (resolvedDynListCols ?? parseColumnCountValue(rawMobileListCols, 9) ?? 1)
        : resolveEffectiveListColumns(
            effectiveListLayout,
            parseColumnCountValue(rawBaseListCols, 9),
            override.itemLayout,
            override.itemColumns,
            9,
            isDynamicCardLayoutExpr(widget.props.itemLayout),
            resolvedDynListCols,
          );
      const listGapPx = isPhotoBars
        ? 18
        : isPortraitCard || isProfileGrid || isVerticalTypoPoster
          ? 16
          : isCardGrid
            ? 14
            : isGradientRow || isSplitBannerRow
              ? 12
              : 10;
      const listAlignLayout = getDataListAlignLayout(cols, listGapPx, p.dataListAlign);
      const listGridStyle: React.CSSProperties = {
        ...listAlignLayout.containerStyle,
        ...customStyle,
      };
      const effectiveHover =
        p.hoverEffect ?? (isPortraitCard || isPhotoBars || isVerticalTypoPoster ? 'lift_zoom' : 'none');
      const hoverClass = getHoverEffectClass(effectiveHover);
      const textAlignCfg = getCardTextAlignStyles(p.textAlign);
      const listCardColors = resolveCardSurfaceColors(
        p,
        theme.surfaceColor,
        theme.textColor,
        isSplitBannerRow ? '#333333' : isPhotoBars,
      );

      if (isPhotoBars) {
        const bFit = getImageObjectFitCss(p.imageFit, 'cover');
        const bPos = getImageObjectPositionCss(p.imagePosition, 'top');
        const barGlass =
          glassActive || p.glassmorphism
            ? getGlassSurfaceCssProps(isDarkTheme, listCardColors.cardBgColor, glassBlurPx)
            : {};
        const photoRadius = getRowCornerRadiusCss(p.itemRowShape, p.borderRadiusPx, '16px', true);
        const barRadius = getRowCornerRadiusCss(p.itemRowShape, p.borderRadiusPx, '10px');

        return (
          <div
            data-testid="runtime-data-list"
            data-item-layout={effectiveListLayout}
            data-card-align={listAlignLayout.align}
            className={`w-full ${animClass}`}
            style={listGridStyle}
          >
            {items.map((item, idx) => {
              const titleKey = p.itemTitleKey?.trim();
              const subtitleKey = p.itemSubtitleKey?.trim();
              const badgeKey = p.itemBadgeKey?.trim();
              const metaKey = p.itemMetaKey?.trim();
              const imageKey = p.itemImageKey?.trim();
              const title = titleKey ? String(item[titleKey] ?? '') : String(item.name ?? `Item ${idx + 1}`);
              const subtitle = subtitleKey ? String(item[subtitleKey] ?? '') : '';
              const badgeText = badgeKey ? String(item[badgeKey] ?? '') : '';
              const rawMeta = metaKey ? item[metaKey] : undefined;
              const metaText =
                rawMeta == null
                  ? ''
                  : typeof rawMeta === 'number' && /fee|cost|salary|revenue|price|budget/i.test(metaKey ?? '')
                    ? formatMoney(rawMeta, project.monetaryConfig)
                    : String(rawMeta);
              const secondaryBar = subtitle || badgeText || metaText;
              const detailItems = extractRowDetailItems(
                item,
                p.itemDetailFields,
                project.monetaryConfig,
              );
              const rawImg = resolveListItemRawImage(item, imageKey, true);
              const imgSrc = rawImg ? resolveTemplateString(rawImg, state, project) : '';
              const isHighlighted =
                highlightExpected !== null &&
                p.highlightKey &&
                String(item[p.highlightKey] ?? '') === highlightExpected;
              const activeBarBg = isHighlighted ? theme.accentColor : listCardColors.cardBgColor;
              const activeBarText = isHighlighted ? accentInk : listCardColors.cardTextColor;

              return (
                <button
                  key={String(item.id ?? idx)}
                  type="button"
                  data-testid="runtime-wide-photo-bars-item"
                  data-hover-effect={effectiveHover}
                  data-card-bg={activeBarBg}
                  onClick={() => handleItemClick(widget, item, idx)}
                  style={{ ...listAlignLayout.itemStyle, '--sc-hover-accent': theme.accentColor } as React.CSSProperties}
                  className={`group flex flex-col gap-2 bg-transparent border-0 p-0 text-center cursor-pointer transition-transform ${hoverClass}`}
                >
                  <div
                    style={{
                      borderRadius: photoRadius,
                      boxShadow: isHighlighted
                        ? `0 0 0 2px ${theme.accentColor}, 0 8px 20px rgba(0,0,0,0.22)`
                        : '0 6px 18px rgba(0,0,0,0.18)',
                    }}
                    className="relative w-full overflow-hidden bg-slate-900/20 shrink-0 aspect-[16/9]"
                  >
                    {imgSrc ? (
                      <SafeImage
                        src={imgSrc}
                        alt={title}
                        style={{ objectFit: bFit, objectPosition: bPos }}
                        className="absolute inset-0 h-full w-full sc-hover-img"
                      />
                    ) : (
                      <div className="absolute inset-0 h-full w-full flex items-center justify-center text-lg font-bold opacity-35">
                        {title.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <AutoFitCardText
                    data-testid="runtime-photo-bar-title"
                    text={title}
                    maxPx={15}
                    minPx={8.5}
                    textWrap={effectiveTextWrap}
                    style={{
                      backgroundColor: activeBarBg,
                      color: activeBarText,
                      borderColor: isHighlighted
                        ? theme.accentColor
                        : isDarkTheme
                          ? 'rgba(255,255,255,0.14)'
                          : 'rgba(15,23,42,0.08)',
                      ...barGlass,
                      ...(isHighlighted ? { backgroundColor: activeBarBg, color: activeBarText } : {}),
                      borderRadius: barRadius,
                    }}
                    className="w-full min-h-[38px] flex items-center justify-center border px-3 py-1.5 text-center font-bold uppercase tracking-[0.06em] leading-tight shadow-xs"
                  />
                  {secondaryBar && (
                    <AutoFitCardText
                      data-testid="runtime-photo-bar-subtitle"
                      text={secondaryBar}
                      maxPx={12}
                      minPx={8}
                      textWrap={effectiveTextWrap}
                      style={{
                        backgroundColor: activeBarBg,
                        color: activeBarText,
                        borderColor: isHighlighted
                          ? theme.accentColor
                          : isDarkTheme
                            ? 'rgba(255,255,255,0.14)'
                            : 'rgba(15,23,42,0.08)',
                        ...barGlass,
                        ...(isHighlighted ? { backgroundColor: activeBarBg, color: activeBarText } : {}),
                        borderRadius: barRadius,
                      }}
                      className="w-full min-h-[30px] flex items-center justify-center border px-3 py-1 text-center font-medium uppercase tracking-[0.08em] leading-tight opacity-95 shadow-xs"
                    />
                  )}
                  {detailItems.length > 0 && (
                    <div
                      data-testid="runtime-photo-bar-details"
                      className="w-full flex flex-wrap items-center justify-center gap-1 pt-0.5 text-[10px] tabular-nums"
                    >
                      {detailItems.map((det) => (
                        <span
                          key={det.key}
                          style={{
                            backgroundColor: activeBarBg,
                            color: activeBarText,
                            borderRadius: '6px',
                          }}
                          className={`px-1.5 py-0.5 opacity-90 max-w-full ${resolveTextWrapClass(effectiveTextWrap, 'truncate')}`}
                        >
                          <span className="opacity-70">{det.label}:</span> <strong>{det.value}</strong>
                        </span>
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        );
      }

      if (isSplitBannerRow) {
        const sFit = getImageObjectFitCss(p.imageFit, 'cover');
        const sPos = getImageObjectPositionCss(p.imagePosition, 'top');
        const barGlass =
          glassActive || p.glassmorphism
            ? getGlassSurfaceCssProps(isDarkTheme, listCardColors.cardBgColor, glassBlurPx)
            : {};
        const tileRadius = getRowCornerRadiusCss(p.itemRowShape, p.borderRadiusPx, '0px', true);

        return (
          <div
            data-testid="runtime-data-list"
            data-item-layout="split_banner_row"
            data-card-align={listAlignLayout.align}
            data-text-wrap={effectiveTextWrap || 'default'}
            className={`w-full min-w-0 max-w-full ${animClass}`}
            style={listGridStyle}
          >
            {items.map((item, idx) => {
              const titleKey = p.itemTitleKey?.trim();
              const subtitleKey = p.itemSubtitleKey?.trim();
              const badgeKey = p.itemBadgeKey?.trim();
              const metaKey = p.itemMetaKey?.trim();
              const imageKey = p.itemImageKey?.trim();
              const title = titleKey ? String(item[titleKey] ?? '') : String(item.name ?? `Item ${idx + 1}`);
              const subtitle = subtitleKey ? String(item[subtitleKey] ?? '') : '';
              const badgeText = badgeKey ? String(item[badgeKey] ?? '') : '';
              const rawMeta = metaKey ? item[metaKey] : undefined;
              const metaText =
                rawMeta == null
                  ? ''
                  : typeof rawMeta === 'number' && /fee|cost|salary|revenue|price|budget/i.test(metaKey ?? '')
                    ? formatMoney(rawMeta, project.monetaryConfig)
                    : String(rawMeta);
              const eyebrowText = buildSplitBannerEyebrow(subtitle, badgeText, metaText);
              const detailItems = extractRowDetailItems(item, p.itemDetailFields, project.monetaryConfig);
              const rawImg = resolveListItemRawImage(item, imageKey, true);
              const imgSrc = rawImg ? resolveTemplateString(rawImg, state, project) : '';
              const isHighlighted =
                highlightExpected !== null &&
                p.highlightKey &&
                String(item[p.highlightKey] ?? '') === highlightExpected;
              const activeBarBg = isHighlighted ? theme.accentColor : listCardColors.cardBgColor;
              const activeBarText = isHighlighted ? accentInk : listCardColors.cardTextColor;

              return (
                <button
                  key={String(item.id ?? idx)}
                  type="button"
                  data-testid="runtime-split-banner-row-item"
                  data-row-shape={p.itemRowShape ?? 'default'}
                  data-card-bg={activeBarBg}
                  onClick={() => handleItemClick(widget, item, idx)}
                  style={{ ...listAlignLayout.itemStyle, '--sc-hover-accent': theme.accentColor } as React.CSSProperties}
                  className={`group flex items-stretch gap-3 min-h-[112px] sm:min-h-[132px] ${
                    listAlignLayout.isFlexAligned ? '' : 'w-full'
                  } bg-transparent border-0 p-0 text-left cursor-pointer transition-transform ${hoverClass}`}
                >
                  {imgSrc && (
                    <div
                      data-testid="runtime-split-banner-photo"
                      style={{
                        borderRadius: tileRadius,
                        boxShadow: isHighlighted ? `0 0 0 2px ${theme.accentColor}` : undefined,
                      }}
                      className="relative w-[112px] sm:w-[132px] shrink-0 overflow-hidden bg-slate-900/15"
                    >
                      <SafeImage
                        src={imgSrc}
                        alt={title}
                        style={{ objectFit: sFit, objectPosition: sPos }}
                        className={`absolute inset-0 h-full w-full ${hoverClass ? 'sc-hover-img' : ''}`}
                      />
                    </div>
                  )}
                  <div
                    data-testid="runtime-split-banner-bar"
                    style={{
                      backgroundColor: activeBarBg,
                      color: activeBarText,
                      ...barGlass,
                      ...(isHighlighted ? { backgroundColor: activeBarBg, color: activeBarText } : {}),
                      borderRadius: tileRadius,
                    }}
                    className="flex-1 min-w-0 px-5 py-4 sm:px-6 sm:py-5 flex flex-col justify-start gap-1 overflow-hidden"
                  >
                    {eyebrowText && (
                      <AutoFitCardText
                        data-testid="runtime-split-banner-eyebrow"
                        text={eyebrowText}
                        maxPx={16}
                        minPx={9.5}
                        textWrap={effectiveTextWrap}
                        className="w-full uppercase tracking-[0.04em] opacity-75 leading-snug"
                      />
                    )}
                    <AutoFitCardText
                      data-testid="runtime-split-banner-title"
                      text={title}
                      maxPx={28}
                      minPx={13}
                      textWrap={effectiveTextWrap}
                      className="w-full uppercase font-normal sm:font-medium tracking-[0.03em] leading-[1.15]"
                    />
                    {detailItems.length > 0 && (
                      <div
                        data-testid="runtime-split-banner-details"
                        className="mt-auto pt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs opacity-80 tabular-nums"
                      >
                        {detailItems.map((det) => (
                          <span key={det.key} className={resolveTextWrapClass(effectiveTextWrap, 'truncate')}>
                            <span className="opacity-70">{det.label}:</span> <strong>{det.value}</strong>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        );
      }

      if (isVerticalTypoPoster) {
        const vFit = getImageObjectFitCss(p.imageFit, 'cover');
        const vPos = getImageObjectPositionCss(p.imagePosition, 'top');
        const posterRadius = getRowCornerRadiusCss(p.itemRowShape, p.borderRadiusPx, '0px', true);

        return (
          <div
            data-testid="runtime-data-list"
            data-item-layout="vertical_typo_poster"
            data-card-align={listAlignLayout.align}
            data-text-wrap={effectiveTextWrap || 'default'}
            className={`w-full min-w-0 max-w-full ${animClass}`}
            style={listGridStyle}
          >
            {items.map((item, idx) => {
              const titleKey = p.itemTitleKey?.trim();
              const subtitleKey = p.itemSubtitleKey?.trim();
              const badgeKey = p.itemBadgeKey?.trim();
              const metaKey = p.itemMetaKey?.trim();
              const imageKey = p.itemImageKey?.trim();
              const title = titleKey ? String(item[titleKey] ?? '') : String(item.name ?? `Item ${idx + 1}`);
              const subtitle = subtitleKey ? String(item[subtitleKey] ?? '') : '';
              const badgeText = badgeKey ? String(item[badgeKey] ?? '') : '';
              const rawMeta = metaKey ? item[metaKey] : undefined;
              const metaText =
                rawMeta == null
                  ? ''
                  : typeof rawMeta === 'number' && /fee|cost|salary|revenue|price|budget/i.test(metaKey ?? '')
                    ? formatMoney(rawMeta, project.monetaryConfig)
                    : String(rawMeta);
              const positionText = badgeText || metaText;
              const rawImg = resolveListItemRawImage(item, imageKey, true);
              const imgSrc = rawImg ? resolveTemplateString(rawImg, state, project) : '';
              const isHighlighted =
                highlightExpected !== null &&
                p.highlightKey &&
                String(item[p.highlightKey] ?? '') === highlightExpected;
              const typo = computeVerticalPosterTypography(title, subtitle, false);

              return (
                <button
                  key={String(item.id ?? idx)}
                  type="button"
                  data-testid="runtime-vertical-typo-poster-item"
                  data-hover-effect={effectiveHover}
                  data-row-shape={p.itemRowShape ?? 'default'}
                  onClick={() => handleItemClick(widget, item, idx)}
                  style={
                    {
                      ...listAlignLayout.itemStyle,
                      borderRadius: posterRadius,
                      containerType: 'inline-size',
                      fontFamily: VERTICAL_TYPO_POSTER_FONT_FAMILY,
                      backgroundColor: listCardColors.hasCustomCardBg ? listCardColors.cardBgColor : '#262930',
                      boxShadow: isHighlighted
                        ? `0 0 0 2.5px ${theme.accentColor}, 0 10px 24px rgba(0,0,0,0.32)`
                        : '0 6px 18px rgba(0,0,0,0.18)',
                      '--sc-hover-accent': theme.accentColor,
                    } as React.CSSProperties
                  }
                  className={`group relative w-full aspect-[2/3] overflow-hidden border-0 p-0 text-left cursor-pointer transition-transform ${hoverClass}`}
                >
                  {imgSrc ? (
                    <SafeImage
                      src={imgSrc}
                      alt={title}
                      style={{ objectFit: vFit, objectPosition: vPos }}
                      className="absolute inset-0 h-full w-full sc-hover-img"
                    />
                  ) : (
                    <div className="absolute inset-0 h-full w-full flex items-center justify-center text-white/30 text-xl font-bold">
                      {title.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(to left, rgba(0,0,0,0.44) 0%, rgba(0,0,0,0.16) 28%, rgba(0,0,0,0) 56%), linear-gradient(to top, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0.1) 22%, rgba(0,0,0,0) 46%)',
                    }}
                  />
                  <div
                    data-testid="runtime-vertical-typo-columns"
                    className="absolute right-[4%] bottom-[3.5%] top-[4%] z-10 flex items-end justify-end pointer-events-none max-w-[24%]"
                  >
                    <span
                      data-testid="runtime-vertical-typo-title"
                      style={{
                        writingMode: 'vertical-rl',
                        textOrientation: 'upright',
                        fontFamily: VERTICAL_TYPO_POSTER_FONT_FAMILY,
                        fontSize: typo.titleFontCss,
                        letterSpacing: '0.06em',
                        lineHeight: 1.05,
                        textShadow: '0 1px 10px rgba(0,0,0,0.52), 0 1px 3px rgba(0,0,0,0.4)',
                      }}
                      className="uppercase text-white font-normal whitespace-nowrap max-h-full overflow-hidden"
                    >
                      {title}
                    </span>
                  </div>
                  {(subtitle || positionText) && (
                    <div
                      data-testid="runtime-vertical-typo-bottom-meta"
                      className="absolute left-[5%] bottom-[3.5%] right-[22%] z-10 pointer-events-none flex flex-col items-start gap-0.5 min-w-0"
                    >
                      {subtitle && (
                        <div
                          data-testid="runtime-vertical-typo-subtitle"
                          style={{
                            fontFamily: VERTICAL_TYPO_POSTER_FONT_FAMILY,
                            fontSize: typo.positionFontCss,
                            letterSpacing: '0.05em',
                            lineHeight: 1.22,
                            textShadow: '0 1px 8px rgba(0,0,0,0.55), 0 1px 3px rgba(0,0,0,0.4)',
                          }}
                          className="w-full uppercase text-white font-normal truncate"
                        >
                          {subtitle}
                        </div>
                      )}
                      {positionText && (
                        <div
                          data-testid="runtime-vertical-typo-position"
                          style={{
                            fontFamily: VERTICAL_TYPO_POSTER_FONT_FAMILY,
                            fontSize: typo.positionFontCss,
                            letterSpacing: '0.05em',
                            lineHeight: 1.22,
                            textShadow: '0 1px 8px rgba(0,0,0,0.55), 0 1px 3px rgba(0,0,0,0.4)',
                          }}
                          className="w-full uppercase text-white font-normal truncate"
                        >
                          {positionText}
                        </div>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        );
      }

      if (isPortraitCard) {
        const aspectClass =
          p.imageOrientation === 'landscape'
            ? 'aspect-video'
            : p.imageOrientation === 'square'
              ? 'aspect-square'
              : 'aspect-[3/4]';
        const lFit = getImageObjectFitCss(p.imageFit, 'cover');
        const lPos = getImageObjectPositionCss(
          p.imagePosition ?? (p.imageOrientation === 'landscape' ? 'center' : 'top'),
          'top',
        );
        const itemGlass =
          glassActive || p.glassmorphism
            ? getGlassSurfaceCssProps(isDarkTheme, listCardColors.cardBgColor, glassBlurPx)
            : {};

        return (
          <div
            data-testid="runtime-data-list"
            data-item-layout="portrait_card"
            data-card-align={listAlignLayout.align}
            data-text-wrap={effectiveTextWrap || 'default'}
            className={`w-full min-w-0 max-w-full ${animClass}`}
            style={listGridStyle}
          >
            {items.map((item, idx) => {
              const titleKey = p.itemTitleKey?.trim();
              const subtitleKey = p.itemSubtitleKey?.trim();
              const badgeKey = p.itemBadgeKey?.trim();
              const metaKey = p.itemMetaKey?.trim();
              const imageKey = p.itemImageKey?.trim();
              const title = titleKey ? String(item[titleKey] ?? '') : String(item.name ?? `Item ${idx + 1}`);
              const subtitle = subtitleKey ? String(item[subtitleKey] ?? '') : '';
              const badgeText = badgeKey ? String(item[badgeKey] ?? '') : '';
              const rawMeta = metaKey ? item[metaKey] : undefined;
              const metaText =
                rawMeta == null
                  ? ''
                  : typeof rawMeta === 'number' && /fee|cost|salary|revenue|price|budget/i.test(metaKey ?? '')
                    ? formatMoney(rawMeta, project.monetaryConfig)
                    : String(rawMeta);
              const rawImg = resolveListItemRawImage(item, imageKey, true);
              const imgSrc = rawImg ? resolveTemplateString(rawImg, state, project) : '';
              const isHighlighted =
                highlightExpected !== null &&
                p.highlightKey &&
                String(item[p.highlightKey] ?? '') === highlightExpected;

              return (
                <button
                  key={String(item.id ?? idx)}
                  type="button"
                  data-testid="runtime-portrait-card"
                  data-hover-effect={effectiveHover}
                  data-text-align={textAlignCfg.align}
                  data-card-bg={listCardColors.cardBgColor}
                  onClick={() => handleItemClick(widget, item, idx)}
                  style={
                    {
                      ...listAlignLayout.itemStyle,
                      backgroundColor: isHighlighted ? themeAccentSoft : listCardColors.cardBgColor,
                      color: listCardColors.cardTextColor,
                      ...itemGlass,
                      border: 'none',
                      ...(isHighlighted ? { backgroundColor: themeAccentSoft } : {}),
                      borderRadius: themeRadius,
                      '--sc-hover-accent': theme.accentColor,
                    } as React.CSSProperties
                  }
                  className={`group relative overflow-hidden rounded-2xl border-0 ${textAlignCfg.textClass} flex flex-col cursor-pointer ${hoverClass}`}
                >
                  <div className={`relative w-full overflow-hidden bg-slate-900/40 shrink-0 ${aspectClass}`}>
                    {imgSrc ? (
                      <SafeImage
                        src={imgSrc}
                        alt={title}
                        style={{ objectFit: lFit, objectPosition: lPos }}
                        className="h-full w-full sc-hover-img"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-lg font-bold opacity-35">
                        {title.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className={`p-4 flex flex-col flex-1 gap-2 min-w-0 w-full break-words ${textAlignCfg.itemsClass} ${textAlignCfg.textClass}`}>
                    {(title || metaText) && (
                      <div className={`w-full flex flex-wrap items-center ${textAlignCfg.justifyClass} gap-x-2 gap-y-1 text-[11px] min-w-0`}>
                        {title && (
                          <AutoFitCardText
                            as="span"
                            data-testid="portrait-card-badge-slot"
                            text={title}
                            maxPx={16}
                            minPx={9.5}
                            textWrap={effectiveTextWrap}
                            className="inline-block max-w-full px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider leading-snug"
                            style={{
                              backgroundColor: `color-mix(in srgb, ${theme.accentColor} 18%, transparent)`,
                              color: theme.accentColor,
                            }}
                          />
                        )}
                        {metaText && <span className={`opacity-65 tabular-nums max-w-full ${resolveTextWrapClass(effectiveTextWrap, 'truncate')}`}>{metaText}</span>}
                      </div>
                    )}
                    {subtitle && (
                      <AutoFitCardText
                        data-testid="portrait-card-subtitle-slot"
                        text={subtitle}
                        maxPx={10}
                        minPx={8}
                        textWrap={effectiveTextWrap}
                        className="w-full font-bold leading-snug"
                      />
                    )}
                    {badgeText && (
                      <AutoFitCardText
                        as="p"
                        text={badgeText}
                        maxPx={10}
                        minPx={8}
                        textWrap={effectiveTextWrap}
                        style={{ color: theme.accentColor }}
                        className="w-full font-mono font-bold uppercase tracking-wider leading-snug"
                      />
                    )}
                    {p.itemActionLabel !== '' && (
                      <div
                        data-testid="portrait-card-cta"
                        className={`mt-auto pt-2.5 w-full text-xs font-semibold flex items-center ${textAlignCfg.ctaJustifyClass} gap-1 min-w-0`}
                        style={{ color: theme.accentColor }}
                      >
                        <span className={resolveTextWrapClass(effectiveTextWrap, 'truncate')}>{p.itemActionLabel || 'Select'}</span>
                        <span className="sc-hover-cta-arrow shrink-0" aria-hidden="true">
                          →
                        </span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        );
      }

      if (isProfileGrid) {
        const pFit = getImageObjectFitCss(p.imageFit, 'cover');
        const pPos = getImageObjectPositionCss(p.imagePosition, 'top');
        const itemGlass =
          glassActive || p.glassmorphism
            ? getGlassSurfaceCssProps(isDarkTheme, listCardColors.cardBgColor, glassBlurPx)
            : {};
        return (
          <div
            data-testid="runtime-data-list"
            data-item-layout="profile_grid"
            data-card-align={listAlignLayout.align}
            data-text-wrap={effectiveTextWrap || 'default'}
            className={`w-full min-w-0 max-w-full ${animClass}`}
            style={listGridStyle}
          >
            {items.map((item, idx) => {
              const titleKey = p.itemTitleKey?.trim();
              const subtitleKey = p.itemSubtitleKey?.trim();
              const badgeKey = p.itemBadgeKey?.trim();
              const metaKey = p.itemMetaKey?.trim();
              const imageKey = p.itemImageKey?.trim();
              const title = titleKey ? String(item[titleKey] ?? '') : String(item.name ?? `Item ${idx + 1}`);
              const subtitle = subtitleKey ? String(item[subtitleKey] ?? '') : '';
              const badgeText = badgeKey ? String(item[badgeKey] ?? '') : '';
              const rawMeta = metaKey ? item[metaKey] : undefined;
              const metaText =
                rawMeta == null
                  ? ''
                  : typeof rawMeta === 'number' && /fee|cost|salary|revenue|price|budget/i.test(metaKey ?? '')
                    ? formatMoney(rawMeta, project.monetaryConfig)
                    : String(rawMeta);
              const headerInlineInfo = metaText || badgeText;
              const detailItems = getProfileCardDetailItems(
                item,
                p.itemDetailFields,
                [titleKey || 'name', subtitleKey, badgeKey, metaKey, imageKey],
                project.monetaryConfig,
                6,
              );
              const rawImg = resolveListItemRawImage(item, imageKey, true);
              const imgSrc = rawImg ? resolveTemplateString(rawImg, state, project) : '';
              const isHighlighted =
                highlightExpected !== null &&
                p.highlightKey &&
                String(item[p.highlightKey] ?? '') === highlightExpected;
              const cardRadius = getRowCornerRadiusCss(p.itemRowShape, p.borderRadiusPx, themeRadius, true);
              const dividerColor =
                listCardColors.cardTextColor === '#0f172a'
                  ? 'rgba(15,23,42,0.22)'
                  : 'rgba(255,255,255,0.32)';

              return (
                <button
                  key={String(item.id ?? idx)}
                  type="button"
                  data-testid="runtime-profile-grid-item"
                  data-row-shape={p.itemRowShape ?? 'default'}
                  data-card-bg={listCardColors.cardBgColor}
                  onClick={() => handleItemClick(widget, item, idx)}
                  style={
                    {
                      ...listAlignLayout.itemStyle,
                      backgroundColor: isHighlighted ? themeAccentSoft : listCardColors.cardBgColor,
                      color: listCardColors.cardTextColor,
                      ...itemGlass,
                      border: 'none',
                      ...(isHighlighted ? { backgroundColor: themeAccentSoft } : {}),
                      borderRadius: cardRadius,
                      '--sc-hover-accent': theme.accentColor,
                    } as React.CSSProperties
                  }
                  className={`group border-0 p-4 flex flex-col gap-3 text-left transition-all shadow-xs overflow-hidden cursor-pointer ${hoverClass}`}
                >
                  <div className="flex items-center gap-3 min-w-0 w-full">
                    <div
                      data-testid="runtime-profile-thumb"
                      className="h-14 w-14 rounded-full overflow-hidden border-0 shrink-0 bg-slate-900/20 flex items-center justify-center text-sm font-bold"
                    >
                      {imgSrc ? (
                        <SafeImage
                          src={imgSrc}
                          alt={title}
                          style={{ objectFit: pFit, objectPosition: pPos }}
                          className={`h-full w-full ${hoverClass ? 'sc-hover-img' : ''}`}
                        />
                      ) : (
                        <span className="opacity-45">{title.slice(0, 2).toUpperCase()}</span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-x-2 gap-y-0.5 min-w-0 w-full">
                        <AutoFitCardText
                          text={title}
                          maxPx={16}
                          minPx={9.5}
                          textWrap={effectiveTextWrap}
                          className="flex-1 min-w-0 font-bold tracking-tight leading-snug"
                        />
                        {headerInlineInfo && (
                          <span className={`text-xs font-medium opacity-65 tabular-nums shrink-0 max-w-[42%] ${resolveTextWrapClass(effectiveTextWrap, 'truncate')}`}>
                            {headerInlineInfo}
                          </span>
                        )}
                      </div>
                      {subtitle && (
                        <AutoFitCardText
                          text={subtitle}
                          maxPx={12}
                          minPx={8.5}
                          textWrap={effectiveTextWrap}
                          className="mt-0.5 w-full opacity-70"
                        />
                      )}
                      {badgeText && metaText && (
                        <div className="mt-1">
                          <span
                            className="inline-block px-1.5 py-0.5 rounded font-mono font-bold uppercase tracking-wider text-[10px]"
                            style={{
                              backgroundColor: `color-mix(in srgb, ${theme.accentColor} 18%, transparent)`,
                              color: theme.accentColor,
                            }}
                          >
                            {badgeText}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="w-full border-t" style={{ borderColor: dividerColor }} />

                  {detailItems.length > 0 && (
                    <div
                      data-testid="runtime-profile-grid-details"
                      className="w-full grid grid-cols-2 gap-x-3 gap-y-2.5 text-xs tabular-nums"
                    >
                      {detailItems.map((det) => (
                        <div key={det.key} className="min-w-0 flex flex-col gap-0.5">
                          <span className={`text-[10px] uppercase tracking-wider opacity-55 ${resolveTextWrapClass(effectiveTextWrap, 'truncate')}`}>
                            {det.label}
                          </span>
                          <AutoFitCardText
                            text={det.value}
                            maxPx={12}
                            minPx={8.5}
                            textWrap={effectiveTextWrap}
                            className="w-full font-semibold"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {p.itemActionLabel !== '' && (
                    <div
                      className="mt-auto pt-1 w-full flex items-center justify-end gap-1 text-xs font-semibold"
                      style={{ color: theme.accentColor }}
                    >
                      <span className={resolveTextWrapClass(effectiveTextWrap, 'truncate')}>{p.itemActionLabel || 'Select'}</span>
                      <span className="sc-hover-cta-arrow shrink-0" aria-hidden="true">
                        →
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        );
      }

      if (isGradientRow) {
        const gFit = getImageObjectFitCss(p.imageFit, 'cover');
        const gPos = getImageObjectPositionCss(p.imagePosition, 'top');
        const fadeMask = getGradientBannerMaskCss();
        const itemGlass =
          glassActive || p.glassmorphism
            ? getGlassSurfaceCssProps(isDarkTheme, listCardColors.cardBgColor, glassBlurPx)
            : {};
        return (
          <div
            data-testid="runtime-data-list"
            data-item-layout="gradient_row"
            data-card-align={listAlignLayout.align}
            data-text-wrap={effectiveTextWrap || 'default'}
            className={`w-full min-w-0 max-w-full ${animClass}`}
            style={listGridStyle}
          >
            {items.map((item, idx) => {
              const titleKey = p.itemTitleKey?.trim();
              const subtitleKey = p.itemSubtitleKey?.trim();
              const badgeKey = p.itemBadgeKey?.trim();
              const metaKey = p.itemMetaKey?.trim();
              const imageKey = p.itemImageKey?.trim();
              const title = titleKey ? String(item[titleKey] ?? '') : String(item.name ?? `Item ${idx + 1}`);
              const subtitle = subtitleKey ? String(item[subtitleKey] ?? '') : '';
              const badgeText = badgeKey ? String(item[badgeKey] ?? '') : '';
              const rawMeta = metaKey ? item[metaKey] : undefined;
              const metaText =
                rawMeta == null
                  ? ''
                  : typeof rawMeta === 'number' && /fee|cost|salary|revenue|price|budget/i.test(metaKey ?? '')
                    ? formatMoney(rawMeta, project.monetaryConfig)
                    : String(rawMeta);
              const headerInlineInfo = metaText || badgeText;
              const detailItems = getProfileCardDetailItems(
                item,
                p.itemDetailFields,
                [titleKey || 'name', subtitleKey, badgeKey, metaKey, imageKey],
                project.monetaryConfig,
                4,
              );
              const rawImg = resolveListItemRawImage(item, imageKey, true);
              const imgSrc = rawImg ? resolveTemplateString(rawImg, state, project) : '';
              const isHighlighted =
                highlightExpected !== null &&
                p.highlightKey &&
                String(item[p.highlightKey] ?? '') === highlightExpected;
              const bannerRadius = getRowCornerRadiusCss(p.itemRowShape, p.borderRadiusPx, themeRadius, true);

              return (
                <button
                  key={String(item.id ?? idx)}
                  type="button"
                  data-testid="runtime-gradient-row-item"
                  data-row-shape={p.itemRowShape ?? 'default'}
                  data-card-bg={listCardColors.cardBgColor}
                  onClick={() => handleItemClick(widget, item, idx)}
                  style={
                    {
                      ...listAlignLayout.itemStyle,
                      backgroundColor: isHighlighted ? themeAccentSoft : listCardColors.cardBgColor,
                      color: listCardColors.cardTextColor,
                      ...itemGlass,
                      border: 'none',
                      ...(isHighlighted ? { backgroundColor: themeAccentSoft } : {}),
                      borderRadius: bannerRadius,
                      '--sc-hover-accent': theme.accentColor,
                    } as React.CSSProperties
                  }
                  className={`group relative overflow-hidden border-0 flex items-stretch min-h-[100px] ${
                    listAlignLayout.isFlexAligned ? '' : 'w-full'
                  } text-left transition-all shadow-xs cursor-pointer ${hoverClass}`}
                >
                  {imgSrc && (
                    <div
                      data-testid="runtime-gradient-row-photo"
                      className="relative w-[34%] min-w-[96px] max-w-[168px] shrink-0 overflow-hidden"
                      style={{
                        maskImage: fadeMask,
                        WebkitMaskImage: fadeMask,
                      }}
                    >
                      <SafeImage
                        src={imgSrc}
                        alt={title}
                        style={{ objectFit: gFit, objectPosition: gPos }}
                        className={`absolute inset-0 h-full w-full ${hoverClass ? 'sc-hover-img' : ''}`}
                      />
                    </div>
                  )}
                  <div className="relative z-10 flex-1 min-w-0 py-3 pr-4 pl-2 sm:pl-3 flex flex-col justify-between gap-2">
                    <div className="min-w-0 w-full">
                      <div className="flex items-baseline gap-x-2.5 gap-y-0.5 min-w-0 w-full">
                        <AutoFitCardText
                          text={title}
                          maxPx={18}
                          minPx={10}
                          textWrap={effectiveTextWrap}
                          className="flex-1 min-w-0 font-bold tracking-tight leading-snug"
                        />
                        {headerInlineInfo && (
                          <span className={`text-xs sm:text-sm font-medium opacity-65 tabular-nums shrink-0 max-w-[40%] ${resolveTextWrapClass(effectiveTextWrap, 'truncate')}`}>
                            {headerInlineInfo}
                          </span>
                        )}
                      </div>
                      {subtitle && (
                        <AutoFitCardText
                          text={subtitle}
                          maxPx={13}
                          minPx={8.5}
                          textWrap={effectiveTextWrap}
                          className="mt-0.5 w-full opacity-70"
                        />
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-1 min-w-0">
                      {detailItems.length > 0 ? (
                        <div
                          data-testid="runtime-gradient-row-details"
                          className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] sm:text-xs tabular-nums min-w-0"
                        >
                          {detailItems.map((det) => (
                            <span
                              key={det.key}
                              className={`inline-flex items-baseline gap-1 min-w-0 ${
                                wrapCfg.isWrap ? 'max-w-full' : 'max-w-[175px]'
                              }`}
                            >
                              <span className="opacity-60 shrink-0">{det.label}:</span>
                              <span className={`font-semibold opacity-90 ${resolveTextWrapClass(effectiveTextWrap, 'truncate')}`}>{det.value}</span>
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span />
                      )}
                      {p.itemActionLabel !== '' && (
                        <span
                          className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold"
                          style={{ color: theme.accentColor }}
                        >
                          <span>{p.itemActionLabel || 'Select'}</span>
                          <span className="sc-hover-cta-arrow" aria-hidden="true">
                            →
                          </span>
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        );
      }

      if (isCardGrid) {
        const cFit = getImageObjectFitCss(p.imageFit, 'cover');
        const cPos = getImageObjectPositionCss(p.imagePosition, 'top');
        const cRadius = getImageRadiusCss(p.rounded, 'md');
        const itemGlass =
          glassActive || p.glassmorphism
            ? getGlassSurfaceCssProps(isDarkTheme, listCardColors.cardBgColor, glassBlurPx)
            : {};
        return (
          <div
            data-testid="runtime-data-list"
            data-item-layout="card"
            data-card-align={listAlignLayout.align}
            data-text-wrap={effectiveTextWrap || 'default'}
            className={`w-full min-w-0 max-w-full ${animClass}`}
            style={listGridStyle}
          >
            {items.map((item, idx) => {
              const titleKey = p.itemTitleKey?.trim();
              const subtitleKey = p.itemSubtitleKey?.trim();
              const badgeKey = p.itemBadgeKey?.trim();
              const metaKey = p.itemMetaKey?.trim();
              const imageKey = p.itemImageKey?.trim();
              const title = titleKey ? String(item[titleKey] ?? '') : String(item.name ?? `Item ${idx + 1}`);
              const subtitle = subtitleKey ? String(item[subtitleKey] ?? '') : '';
              const badgeText = badgeKey ? String(item[badgeKey] ?? '') : '';
              const rawMeta = metaKey ? item[metaKey] : undefined;
              const metaText =
                rawMeta == null
                  ? ''
                  : typeof rawMeta === 'number' && /fee|cost|salary|revenue|price|budget/i.test(metaKey ?? '')
                    ? formatMoney(rawMeta, project.monetaryConfig)
                    : String(rawMeta);
              const detailItems = extractRowDetailItems(
                item,
                p.itemDetailFields,
                project.monetaryConfig,
              );
              const rawImg = resolveListItemRawImage(item, imageKey, false);
              const imgSrc = rawImg ? resolveTemplateString(rawImg, state, project) : '';
              const isHighlighted =
                highlightExpected !== null &&
                p.highlightKey &&
                String(item[p.highlightKey] ?? '') === highlightExpected;
              const cardRadius = getRowCornerRadiusCss(p.itemRowShape, p.borderRadiusPx, themeRadius, true);
              const isPillCard = p.itemRowShape === 'pill';
              const cardThumbRadius =
                !p.rounded && p.itemRowShape === 'square'
                  ? '0px'
                  : !p.rounded && isPillCard
                    ? '18px'
                    : !p.rounded && p.itemRowShape === 'rounded'
                      ? '14px'
                      : cRadius;

              return (
                <div
                  key={String(item.id ?? idx)}
                  data-testid="runtime-card-grid-item"
                  data-row-shape={p.itemRowShape ?? 'default'}
                  data-card-bg={listCardColors.cardBgColor}
                  style={
                    {
                      ...listAlignLayout.itemStyle,
                      backgroundColor: isHighlighted ? themeAccentSoft : listCardColors.cardBgColor,
                      color: listCardColors.cardTextColor,
                      ...itemGlass,
                      border: 'none',
                      ...(isHighlighted ? { backgroundColor: themeAccentSoft } : {}),
                      borderRadius: cardRadius,
                      '--sc-hover-accent': theme.accentColor,
                    } as React.CSSProperties
                  }
                  className={`border-0 p-4 flex flex-col gap-3 transition-all shadow-xs overflow-hidden ${hoverClass}`}
                >
                  {imgSrc && (
                    <div
                      data-testid="runtime-card-grid-thumb"
                      style={{
                        height: `${p.imageHeight && p.imageHeight > 0 ? p.imageHeight : 120}px`,
                        borderRadius: cardThumbRadius,
                      }}
                      className="w-full overflow-hidden border-0 shrink-0 bg-slate-900/20"
                    >
                      <SafeImage
                        src={imgSrc}
                        alt={title}
                        style={{ objectFit: cFit, objectPosition: cPos }}
                        className={`h-full w-full ${hoverClass ? 'sc-hover-img' : ''}`}
                      />
                    </div>
                  )}
                  <div className="flex flex-col gap-1 flex-1 min-w-0">
                    {(badgeText || metaText) && (
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        {badgeText && (
                          <span
                            className="px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider text-[10px]"
                            style={{
                              backgroundColor: `color-mix(in srgb, ${theme.accentColor} 18%, transparent)`,
                              color: theme.accentColor,
                            }}
                          >
                            {badgeText}
                          </span>
                        )}
                        {metaText && (
                          <span
                            className="font-semibold tabular-nums text-xs"
                            style={{ color: theme.accentColor }}
                          >
                            {metaText}
                          </span>
                        )}
                      </div>
                    )}
                    <AutoFitCardText
                      text={title}
                      maxPx={16}
                      minPx={9.5}
                      textWrap={effectiveTextWrap}
                      className="w-full font-bold leading-snug"
                    />
                    {subtitle && (
                      <AutoFitCardText
                        text={subtitle}
                        maxPx={12}
                        minPx={8.5}
                        textWrap={effectiveTextWrap}
                        className="w-full opacity-75 leading-relaxed"
                      />
                    )}
                    {detailItems.length > 0 && (
                      <div
                        data-testid="runtime-card-details"
                        className="mt-1.5 flex flex-wrap items-center gap-1.5 max-w-full"
                      >
                        {detailItems.map((det) => (
                          <span
                            key={det.key}
                            style={{
                              borderColor: themeBorder,
                              backgroundColor: isDarkTheme
                                ? 'rgba(255,255,255,0.06)'
                                : 'rgba(15,23,42,0.04)',
                            }}
                            className={`inline-flex items-center gap-1 max-w-full rounded-md border px-2 py-0.5 text-[11px] leading-tight tabular-nums ${
                              wrapCfg.isWrap ? '' : 'overflow-hidden'
                            }`}
                          >
                            <span className="opacity-65 shrink-0">{det.label}:</span>
                            <span className={`font-semibold ${resolveTextWrapClass(effectiveTextWrap, 'truncate')}`}>{det.value}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  {p.itemActionLabel !== '' && (
                    <button
                      type="button"
                      onClick={() => handleItemClick(widget, item, idx)}
                      style={{
                        backgroundColor: theme.accentColor,
                        color: accentInk,
                        borderColor: theme.accentColor,
                      }}
                      className={`mt-auto w-full px-3 py-2 border text-xs font-semibold transition-opacity hover:opacity-90 cursor-pointer ${
                        isPillCard ? 'rounded-full' : 'rounded-lg'
                      }`}
                    >
                      {p.itemActionLabel || 'Select'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        );
      }

      return (
        <div
          data-testid="runtime-data-list"
          data-item-layout="row"
          data-card-align={listAlignLayout.align}
          data-text-wrap={effectiveTextWrap || 'default'}
          className={`w-full min-w-0 max-w-full ${animClass}`}
          style={listGridStyle}
        >
          {items.map((item, idx) => {
            const titleKey = p.itemTitleKey?.trim();
            const subtitleKey = p.itemSubtitleKey?.trim();
            const badgeKey = p.itemBadgeKey?.trim();
            const metaKey = p.itemMetaKey?.trim();
            const imageKey = p.itemImageKey?.trim();
            const title = titleKey ? String(item[titleKey] ?? '') : String(item.name ?? `Item ${idx + 1}`);
            const subtitle = subtitleKey ? String(item[subtitleKey] ?? '') : '';
            const badgeText = badgeKey ? String(item[badgeKey] ?? '') : '';
            const rawMeta = metaKey ? item[metaKey] : undefined;
            const metaText =
              rawMeta == null
                ? ''
                : typeof rawMeta === 'number' && /fee|cost|salary|revenue|price|budget/i.test(metaKey ?? '')
                  ? formatMoney(rawMeta, project.monetaryConfig)
                  : String(rawMeta);
            const detailItems = extractRowDetailItems(
              item,
              p.itemDetailFields,
              project.monetaryConfig,
            );
            const rawImg = resolveListItemRawImage(item, imageKey, false);
            const imgSrc = rawImg ? resolveTemplateString(rawImg, state, project) : '';
            const isHighlighted =
              highlightExpected !== null &&
              p.highlightKey &&
              String(item[p.highlightKey] ?? '') === highlightExpected;
            const rowRadius = getRowCornerRadiusCss(p.itemRowShape, p.borderRadiusPx, themeRadius);
            const isPillRow = p.itemRowShape === 'pill';

            return (
              <div
                key={String(item.id ?? idx)}
                data-testid="runtime-row-item"
                data-row-shape={p.itemRowShape ?? 'default'}
                data-card-bg={listCardColors.cardBgColor}
                style={
                  {
                    ...listAlignLayout.itemStyle,
                    backgroundColor: isHighlighted ? themeAccentSoft : listCardColors.cardBgColor,
                    color: listCardColors.cardTextColor,
                    ...(glassActive || p.glassmorphism
                      ? getGlassSurfaceCssProps(isDarkTheme, listCardColors.cardBgColor, glassBlurPx)
                      : {}),
                    border: 'none',
                    ...(isHighlighted ? { backgroundColor: themeAccentSoft } : {}),
                    borderRadius: rowRadius,
                    '--sc-hover-accent': theme.accentColor,
                  } as React.CSSProperties
                }
                className={`border-0 py-3 flex items-center justify-between gap-3 transition-colors ${
                  isPillRow ? 'px-5' : 'px-3.5'
                } ${hoverClass}`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  {imgSrc && (() => {
                    const lDims = getImageDisplayDimensions(
                      p.imageOrientation,
                      'list',
                      undefined,
                      undefined,
                      p.imageWidth,
                      p.imageHeight,
                    );
                    const lRadius =
                      !p.rounded && isPillRow
                        ? '9999px'
                        : !p.rounded && p.itemRowShape === 'rounded'
                          ? '14px'
                          : getImageRadiusCss(p.rounded, 'md');
                    const lFit = getImageObjectFitCss(p.imageFit, 'cover');
                    const lPos = getImageObjectPositionCss(p.imagePosition, 'center');
                    return (
                      <div
                        data-testid="runtime-row-thumb"
                        data-image-orientation={lDims.orientation}
                        data-image-rounded={p.rounded ?? (isPillRow ? 'full' : 'md')}
                        data-image-fit={lFit}
                        data-image-position={p.imagePosition ?? 'center'}
                        style={{
                          width: `${lDims.widthPx}px`,
                          height: `${lDims.heightPx}px`,
                          borderRadius: lRadius,
                        }}
                        className="shrink-0 overflow-hidden border-0"
                      >
                        <SafeImage
                          src={imgSrc}
                          alt={title}
                          style={{ objectFit: lFit, objectPosition: lPos }}
                          className={`h-full w-full ${hoverClass ? 'sc-hover-img' : ''}`}
                        />
                      </div>
                    );
                  })()}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 min-w-0 w-full">
                      <AutoFitCardText
                        text={title}
                        maxPx={14}
                        minPx={9.5}
                        textWrap={effectiveTextWrap}
                        className="flex-1 min-w-0 font-semibold"
                      />
                      {badgeText && (
                        <span
                          className="px-1.5 py-0.5 rounded font-mono font-bold uppercase tracking-wider text-[10px] shrink-0"
                          style={{
                            backgroundColor: themeAccentSoft,
                            color: theme.accentColor,
                          }}
                        >
                          {badgeText}
                        </span>
                      )}
                    </div>
                    {subtitle && (
                      <AutoFitCardText
                        text={subtitle}
                        maxPx={12}
                        minPx={8.5}
                        textWrap={effectiveTextWrap}
                        className="w-full opacity-75"
                      />
                    )}
                    {metaText && (
                      <div
                        className="text-xs font-medium tabular-nums mt-0.5"
                        style={{ color: theme.accentColor }}
                      >
                        {metaText}
                      </div>
                    )}
                    {detailItems.length > 0 && (
                      <div
                        data-testid="runtime-row-details"
                        className="mt-1.5 flex flex-wrap items-center gap-1.5 max-w-full"
                      >
                        {detailItems.map((det) => (
                          <span
                            key={det.key}
                            style={{
                              borderColor: themeBorder,
                              backgroundColor: isDarkTheme
                                ? 'rgba(255,255,255,0.05)'
                                : 'rgba(15,23,42,0.04)',
                            }}
                            className={`inline-flex items-center gap-1 max-w-full rounded-md border px-2 py-0.5 text-[11px] leading-tight tabular-nums ${
                              wrapCfg.isWrap ? '' : 'overflow-hidden'
                            }`}
                          >
                            <span className="opacity-65 shrink-0">{det.label}:</span>
                            <span className={`font-semibold ${resolveTextWrapClass(effectiveTextWrap, 'truncate')}`}>{det.value}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {p.itemActionLabel !== '' && (
                  <button
                    type="button"
                    onClick={() => handleItemClick(widget, item, idx)}
                    style={
                      isHighlighted
                        ? { backgroundColor: theme.accentColor, color: accentInk, borderColor: theme.accentColor }
                        : { backgroundColor: theme.surfaceColor, color: theme.textColor, borderColor: themeBorder }
                    }
                    className={`shrink-0 py-1.5 border text-xs font-semibold transition-colors hover:brightness-95 cursor-pointer ${
                      isPillRow ? 'px-4 rounded-full' : 'px-3 rounded-lg'
                    }`}
                  >
                    {p.itemActionLabel || 'Select'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      );
      })();
      return wrapWithSearchAndPager(widget.id, p, listBodyNode, listPageInfo);
    }

    // ---- UNIVERSAL DATA TABLE ----
    if (widget.type === 'data_table') {
      let rows: DataRecord[] =
        p.extraDataSources && p.extraDataSources.length > 0
          ? resolveMultiArrayRecords(state.data.arrays, p.dataSource, p.extraDataSources)
          : (() => {
              const rawArr = p.dataSource ? resolvePathValue(p.dataSource, state, project) : [];
              return Array.isArray(rawArr) ? [...(rawArr as DataRecord[])] : [];
            })();

      rows = filterDataListItemsAdvanced(
        rows,
        {
          filterKey: p.filterKey,
          filterOperator: p.filterOperator,
          filterEqualsExpr: p.filterEqualsExpr,
          extraFilters: p.extraFilters,
          excludeArrayName: p.excludeArrayName,
          searchExpr: p.searchExpr,
          inlineSearchQuery: p.showSearchBar ? (widgetSearchQueries[widget.id] ?? '') : '',
          searchFields: p.searchFields,
        },
        state,
        project,
      );
      const effectiveSortByKey = resolveDynamicSortField(p.sortByKey, state, project);
      if (effectiveSortByKey) {
        rows = sortArrayRecords(
          rows,
          effectiveSortByKey,
          resolveDynamicSortDirection(p.sortDirection, p.sortByKey, widget.type, state, project),
        );
      }
      if (p.maxItems && p.maxItems > 0) {
        rows = rows.slice(0, p.maxItems);
      }
      const tablePageInfo = p.paginationEnabled
        ? paginateItems(rows, widgetPages[widget.id] ?? 1, p.pageSize, p.paginationStyle ?? 'pages')
        : null;
      const rankOffset =
        tablePageInfo && (p.paginationStyle ?? 'pages') === 'pages'
          ? (tablePageInfo.currentPage - 1) * tablePageInfo.pageSize
          : 0;
      const visibleTableRows = tablePageInfo ? tablePageInfo.visibleItems : rows;

      const cols = p.tableColumns ?? [];
      const thumbFieldKey = (p.itemImageKey ?? '').trim();
      const thumbDims = getDataTableThumbDimensions(p.imageOrientation);
      const isCompactTable = liveViewportMode === 'mobile_portrait';
      const thumbW = isCompactTable ? Math.max(24, Math.round(thumbDims.widthPx * 0.72)) : thumbDims.widthPx;
      const thumbH = isCompactTable ? Math.max(24, Math.round(thumbDims.heightPx * 0.72)) : thumbDims.heightPx;
      const thumbRadius = getImageRadiusCss(p.rounded, 'md');
      const thumbObjPos = thumbDims.orientation === 'portrait' ? 'center top' : 'center center';
      const cellPadClass = isCompactTable ? 'py-2 px-2' : 'py-2.5 px-4';

      return wrapWithSearchAndPager(
        widget.id,
        p,
        <div
          data-testid="runtime-data-table"
          data-compact-table={isCompactTable ? 'true' : 'false'}
          data-text-wrap={effectiveTextWrap || 'default'}
          className={`w-full min-w-0 max-w-full overflow-x-auto rounded-xl border ${animClass}`}
          style={{
            backgroundColor: p.bgColor || theme.surfaceColor,
            color: p.textColor || theme.textColor,
            borderColor: themeBorder,
            borderRadius: themeRadius,
            ...customStyle,
          }}
        >
          <table className={`w-full text-left border-collapse ${isCompactTable ? 'text-xs' : 'text-sm'}`}>
            <thead>
              <tr
                className={`border-b font-semibold uppercase tracking-wide opacity-75 ${isCompactTable ? 'text-[10px]' : 'text-xs'}`}
                style={{
                  borderColor: themeBorder,
                  backgroundColor: `color-mix(in srgb, ${theme.backgroundColor} 50%, ${theme.surfaceColor})`,
                }}
              >
                {p.showRankColumn && (
                  <th className={`${cellPadClass} ${isCompactTable ? 'w-10' : 'w-16'} whitespace-nowrap`}>
                    Rank
                  </th>
                )}
                {cols.map((col, colIdx) => {
                  const colLabel = col.label.includes('{{')
                    ? resolveTemplateString(col.label, state, project)
                    : col.label;
                  const isNumericCol = col.format === 'money' || col.format === 'number' || col.align === 'right';
                  return (
                    <th
                      key={`${col.key}-${colIdx}`}
                      className={`${cellPadClass} ${col.align === 'right' ? 'text-right' : 'text-left'} ${
                        isCompactTable
                          ? isNumericCol
                            ? 'whitespace-nowrap'
                            : 'min-w-[104px] whitespace-normal break-words'
                          : ''
                      }`}
                    >
                      {colLabel}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {visibleTableRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={cols.length + (p.showRankColumn ? 1 : 0)}
                    className="py-6 px-4 text-center text-xs opacity-65"
                  >
                    No entries available.
                  </td>
                </tr>
              ) : (
                visibleTableRows.map((row, idx) => {
                  const isHighlighted =
                    Boolean(p.highlightRowKey && p.highlightRowValue) &&
                    String(row[p.highlightRowKey!] ?? '') === p.highlightRowValue;
                  const rawThumb = thumbFieldKey
                    ? resolveListItemRawImage(row, thumbFieldKey, false)
                    : '';
                  const thumbSrc = rawThumb ? resolveTemplateString(rawThumb, state, project) : '';
                  const rowClickable = Boolean(
                    p.clickNavigateSceneId ||
                      p.clickSaveToVariable ||
                      hasItemClickEvent(widget.id, pfInstId),
                  );

                  return (
                    <tr
                      key={String(row.id ?? idx)}
                      data-testid="runtime-table-row"
                      data-clickable={rowClickable ? 'true' : 'false'}
                      role={rowClickable ? 'button' : undefined}
                      tabIndex={rowClickable ? 0 : undefined}
                      onClick={rowClickable ? () => handleItemClick(widget, row, rankOffset + idx) : undefined}
                      onKeyDown={
                        rowClickable
                          ? (e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleItemClick(widget, row, rankOffset + idx);
                              }
                            }
                          : undefined
                      }
                      style={{
                        borderTop: idx > 0 ? `1px solid ${themeBorder}` : undefined,
                        backgroundColor: isHighlighted ? themeAccentSoft : undefined,
                      }}
                      className={`${isHighlighted ? 'font-semibold' : ''} ${
                        rowClickable ? 'cursor-pointer hover:bg-blue-500/10 transition-colors' : ''
                      }`.trim() || undefined}
                    >
                      {p.showRankColumn && (
                        <td className={`${cellPadClass} font-mono text-xs font-bold tabular-nums opacity-70 whitespace-nowrap`}>
                          #{rankOffset + idx + 1}
                        </td>
                      )}
                      {cols.map((col, colIdx) => {
                        const resolvedColKey = resolveDynamicSortField(col.key, state, project) || col.key;
                        const val = resolveDataTableCellValue(row, resolvedColKey, effectiveSortByKey);
                        const display = formatDataTableCellValue(val, col.format, project);
                        const isNumericCell =
                          col.format === 'money' || col.format === 'number' || col.align === 'right';
                        return (
                          <td
                            key={`${col.key}-${colIdx}`}
                            style={{
                              ...(col.format === 'money' ? { color: theme.accentColor } : {}),
                              ...(wrapCfg.isCustom ? wrapCfg.cssProps : {}),
                            }}
                            className={`${cellPadClass} ${
                              wrapCfg.isWrap
                                ? 'whitespace-normal max-w-[260px] align-top break-words'
                                : wrapCfg.isNoWrap
                                  ? 'whitespace-nowrap max-w-[220px] truncate'
                                  : isCompactTable
                                    ? isNumericCell
                                      ? 'whitespace-nowrap'
                                      : 'whitespace-normal break-words'
                                    : ''
                            } ${
                              col.align === 'right' ? 'text-right tabular-nums' : 'text-left'
                            } ${col.format === 'money' ? 'font-mono font-semibold' : ''}`}
                          >
                            {colIdx === 0 && thumbSrc ? (
                              <div className={`inline-flex items-center ${isCompactTable ? 'gap-1.5' : 'gap-2.5'} min-w-0 max-w-full`}>
                                <div
                                  data-testid="runtime-table-row-thumb"
                                  className="shrink-0 overflow-hidden bg-slate-500/15"
                                  style={{
                                    width: `${thumbW}px`,
                                    height: `${thumbH}px`,
                                    borderRadius: thumbRadius,
                                  }}
                                >
                                  <SafeImage
                                    src={thumbSrc}
                                    alt=""
                                    className="w-full h-full object-cover block"
                                    style={{ objectPosition: thumbObjPos }}
                                  />
                                </div>
                                <span className={`min-w-0 ${resolveTextWrapClass(effectiveTextWrap, isCompactTable ? 'break-words' : '')}`}>
                                  {display}
                                </span>
                              </div>
                            ) : (
                              display
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>,
        tablePageInfo,
      );
    }

    // ---- STAT BAR / RADAR CHART ----
    if (widget.type === 'stat_chart') {
      const points = extractChartData(p, state, project);
      const chartTitle = p.chartTitle ? resolveTemplateString(p.chartTitle, state, project) : '';
      const isLegacyDefaultChartColor =
        p.chartColor === '#2563eb' && theme.accentColor !== '#2563eb';
      const accent = p.chartColor && !isLegacyDefaultChartColor ? p.chartColor : theme.accentColor;

      if (p.chartType === 'bar') {
        return (
          <div
            className={`w-full border p-4 space-y-3 ${animClass}`}
            style={{
              backgroundColor: p.bgColor || theme.surfaceColor,
              color: p.textColor || theme.textColor,
              borderColor: themeBorder,
              borderRadius: themeRadius,
              ...customStyle,
            }}
          >
            {chartTitle && <div className="text-sm font-bold">{chartTitle}</div>}
            <div className="space-y-2.5">
              {points.map((pt) => {
                const pct = Math.max(0, Math.min(100, Math.round((pt.value / Math.max(1, pt.max)) * 100)));
                return (
                  <div key={pt.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold">{pt.label}</span>
                      <span className="font-mono tabular-nums opacity-80">
                        {pt.value} / {pt.max}
                      </span>
                    </div>
                    <div
                      className="h-2.5 w-full rounded-full overflow-hidden"
                      style={{ backgroundColor: themeTrack }}
                    >
                      <div
                        data-testid="stat-chart-bar-fill"
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${pct}%`, backgroundColor: accent }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      }

      // SVG Radar Polygon Chart
      const count = Math.max(3, points.length);
      const cx = 120;
      const cy = 110;
      const radius = 74;
      const rings = [0.25, 0.5, 0.75, 1];
      const angleFor = (idx: number) => (Math.PI * 2 * idx) / count - Math.PI / 2;

      const dataPointsStr = points
        .map((pt, idx) => {
          const ratio = Math.max(0.05, Math.min(1, pt.value / Math.max(1, pt.max)));
          const a = angleFor(idx);
          return `${(cx + Math.cos(a) * radius * ratio).toFixed(1)},${(cy + Math.sin(a) * radius * ratio).toFixed(1)}`;
        })
        .join(' ');

      return (
        <div
          className={`w-full border border-slate-200 p-4 flex flex-col items-center gap-2 ${animClass}`}
          style={{
            backgroundColor: p.bgColor || theme.surfaceColor,
            color: p.textColor || theme.textColor,
            borderRadius: themeRadius,
            ...customStyle,
          }}
        >
          {chartTitle && <div className="text-sm font-bold self-start">{chartTitle}</div>}
          <svg viewBox="0 0 240 220" className="w-full max-w-[260px] h-auto" role="img" aria-label={chartTitle || 'Stat Radar Chart'}>
            {rings.map((r) => (
              <polygon
                key={r}
                points={Array.from({ length: count }, (_, idx) => {
                  const a = angleFor(idx);
                  return `${(cx + Math.cos(a) * radius * r).toFixed(1)},${(cy + Math.sin(a) * radius * r).toFixed(1)}`;
                }).join(' ')}
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.14"
                strokeWidth="1"
              />
            ))}
            {points.map((pt, idx) => {
              const a = angleFor(idx);
              const x2 = cx + Math.cos(a) * radius;
              const y2 = cy + Math.sin(a) * radius;
              const lx = cx + Math.cos(a) * (radius + 18);
              const ly = cy + Math.sin(a) * (radius + 16);
              return (
                <g key={pt.label}>
                  <line x1={cx} y1={cy} x2={x2} y2={y2} stroke="currentColor" strokeOpacity="0.14" strokeWidth="1" />
                  <text
                    x={lx}
                    y={ly}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="currentColor"
                    fontSize="10"
                    fontWeight="600"
                  >
                    {pt.label} ({pt.value})
                  </text>
                </g>
              );
            })}
            {points.length >= 3 && (
              <polygon
                points={dataPointsStr}
                fill={accent}
                fillOpacity="0.24"
                stroke={accent}
                strokeWidth="2.2"
              />
            )}
          </svg>
        </div>
      );
    }

    // ---- MULTI-CHARACTER STAGE ----
    if (widget.type === 'character_stage') {
      const slots = p.stageSlots ?? [];
      const stageState = state.stageStates?.[widget.id];
      const activeSpeakerId = stageState?.activeSpeakerSlotId ?? p.activeSpeakerSlotId ?? '';
      const bgSrc = p.stageBgUrl ? resolveTemplateString(p.stageBgUrl, state, project) : '';
      const stageH = Math.max(180, p.stageHeight ?? 300);
      const clickable = hasWidgetClickEvent(widget.id);

      const orderedPositions: Array<'left' | 'center' | 'right'> = ['left', 'center', 'right'];
      const slotByPos = (pos: 'left' | 'center' | 'right') => slots.find((s) => s.position === pos);

      return (
        <div
          role={clickable ? 'button' : undefined}
          tabIndex={clickable ? 0 : undefined}
          onClick={clickable ? () => handleWidgetClick(widget) : undefined}
          onMouseEnter={hoverHandler}
          onKeyDown={
            clickable
              ? (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleWidgetClick(widget);
                  }
                }
              : undefined
          }
          className={`relative w-full overflow-hidden border border-slate-200 bg-slate-900 text-white ${
            clickable ? 'cursor-pointer' : ''
          } ${animClass}`}
          style={{
            height: `${stageH}px`,
            borderRadius: themeRadius,
            ...customStyle,
          }}
        >
          {bgSrc && (
            <SafeImage
              src={bgSrc}
              alt=""
              className="absolute inset-0 w-full h-full object-cover opacity-80"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
          <div className="relative z-10 h-full grid grid-cols-3 items-end gap-2 px-4 pt-4 pb-3">
            {orderedPositions.map((pos) => {
              const slot = slotByPos(pos);
              if (!slot) return <div key={pos} />;
              const exprKey = stageState?.expressions?.[slot.id] || slot.activeExpression || 'neutral';
              const rawImg =
                slot.expressions?.[exprKey] ||
                slot.expressions?.neutral ||
                Object.values(slot.expressions ?? {})[0] ||
                '';
              const imgSrc = rawImg ? resolveTemplateString(rawImg, state, project) : '';
              const isSpeaking = !activeSpeakerId || activeSpeakerId === slot.id;
              return (
                <div
                  key={slot.id}
                  className={`flex flex-col items-center justify-end h-full transition-all duration-200 ${
                    isSpeaking ? 'scale-105 opacity-100' : 'scale-95 opacity-60'
                  }`}
                >
                  <div
                    className={`w-28 sm:w-36 overflow-hidden rounded-xl border-2 bg-slate-800/80 shadow-lg ${
                      isSpeaking ? 'border-blue-400' : 'border-white/15'
                    }`}
                    style={{ height: `${Math.max(110, stageH - 76)}px` }}
                  >
                    {imgSrc ? (
                      <SafeImage
                        src={imgSrc}
                        alt={slot.name}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-slate-300 font-semibold">
                        {slot.name}
                      </div>
                    )}
                  </div>
                  <div className="mt-1.5 flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-slate-950/80 border border-white/15 text-[11px] font-semibold">
                    <span className="truncate max-w-[110px]">{slot.name}</span>
                    <span className="text-[10px] text-blue-300 font-mono uppercase">{exprKey}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // ---- VISUAL BRANCHING DIALOGUE RUNNER ----
    if (widget.type === 'dialogue_runner') {
      const scripts = project.dialogueScripts ?? [];
      const dlgState = state.dialogueStates?.[widget.id];
      const activeScriptId = dlgState?.scriptId || p.scriptId || scripts[0]?.id || '';
      const script = scripts.find((s) => s.id === activeScriptId);
      const currentNodeId = dlgState ? dlgState.currentNodeId : script?.startNodeId ?? null;
      const node = script && currentNodeId ? script.nodes.find((n) => n.id === currentNodeId) : undefined;

      const commitDialogueState = (nextStateBase: GameRuntimeState) => {
        const autoRes = evaluateAutoAchievements(nextStateBase, project);
        stateRef.current = autoRes.nextState;
        setState(autoRes.nextState);
        if (autoRes.toasts.length > 0) {
          setToasts((prev) => [...prev, ...autoRes.toasts].slice(-4));
          for (const t of autoRes.toasts) {
            window.setTimeout(() => {
              setToasts((prev) => prev.filter((item) => item.id !== t.id));
            }, 4500);
          }
        }
        for (const sfx of autoRes.sfxCommands) {
          audioEngine.playSfx(sfx.preset ?? 'sfx_levelup');
        }
      };

      const syncStageForNode = (base: GameRuntimeState, targetNodeId: string | null): GameRuntimeState => {
        if (!script || !targetNodeId || !p.dialogueStageWidgetId) return base;
        const targetNode = script.nodes.find((n) => n.id === targetNodeId);
        if (!targetNode) return base;
        const stageWidget = (() => {
          const flat: SceneWidget[] = [];
          const walk = (ws: SceneWidget[]) => {
            for (const item of ws) {
              flat.push(item);
              if (item.children) walk(item.children);
            }
          };
          walk(resolvedWidgets);
          return flat.find((x) => x.id === p.dialogueStageWidgetId);
        })();
        if (!stageWidget || !stageWidget.props.stageSlots) return base;
        const matchedSlot = stageWidget.props.stageSlots.find(
          (sl) => sl.name.toLowerCase() === targetNode.speaker.toLowerCase(),
        );
        if (!matchedSlot) return base;
        const prevStage = base.stageStates?.[p.dialogueStageWidgetId] ?? { expressions: {} };
        return {
          ...base,
          stageStates: {
            ...(base.stageStates ?? {}),
            [p.dialogueStageWidgetId]: {
              activeSpeakerSlotId: matchedSlot.id,
              expressions: {
                ...prevStage.expressions,
                ...(targetNode.expression ? { [matchedSlot.id]: targetNode.expression } : {}),
              },
            },
          },
        };
      };

      const handlePickDialogueChoice = (choice: NonNullable<typeof node>['choices'] extends (infer U)[] | undefined ? U : never) => {
        if (!script) return;
        audioEngine.playSfx('click');
        let next = { ...stateRef.current };
        const tsNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const addedLogs: HistoryLogEntry[] = [];
        if (node) {
          addedLogs.push({
            id: `h_d_${Date.now().toString(36)}_a`,
            kind: 'dialogue',
            speaker: resolveTemplateString(node.speaker, next, project) || 'Narrator',
            text: resolveTemplateString(node.text, next, project),
            sceneName: currentScene?.name,
            timestamp: tsNow,
          });
        }
        addedLogs.push({
          id: `h_c_${Date.now().toString(36)}_b`,
          kind: 'choice',
          speaker: 'Player Choice',
          text: resolveTemplateString(choice.label, next, project),
          sceneName: currentScene?.name,
          timestamp: tsNow,
        });
        if (choice.setPath) {
          const resolvedVal = resolveTemplateString(choice.setValue ?? '', next, project);
          const parsedVal = resolvedVal !== '' && !Number.isNaN(Number(resolvedVal)) ? Number(resolvedVal) : resolvedVal;
          next = setPathValue(next, choice.setPath, parsedVal);
        }
        if (choice.addPath && typeof choice.addDelta === 'number') {
          const curNum = Number(resolvePathValue(choice.addPath, next, project) ?? 0) || 0;
          next = setPathValue(next, choice.addPath, curNum + choice.addDelta);
        }
        const nextNodeId = choice.nextNodeId || null;
        next = {
          ...next,
          dialogueStates: {
            ...(next.dialogueStates ?? {}),
            [widget.id]: { scriptId: script.id, currentNodeId: nextNodeId },
          },
          historyLog: [...(next.historyLog ?? []), ...addedLogs].slice(-120),
        };
        next = syncStageForNode(next, nextNodeId);
        commitDialogueState(next);
      };

      const handleAdvanceDialogue = () => {
        if (!script || !node) return;
        audioEngine.playSfx('click');
        let next = { ...stateRef.current };
        const tsNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const spokenEntry: HistoryLogEntry = {
          id: `h_d_${Date.now().toString(36)}`,
          kind: 'dialogue',
          speaker: resolveTemplateString(node.speaker, next, project) || 'Narrator',
          text: resolveTemplateString(node.text, next, project),
          sceneName: currentScene?.name,
          timestamp: tsNow,
        };
        if (node.nextNodeId) {
          next = {
            ...next,
            dialogueStates: {
              ...(next.dialogueStates ?? {}),
              [widget.id]: { scriptId: script.id, currentNodeId: node.nextNodeId },
            },
            historyLog: [...(next.historyLog ?? []), spokenEntry].slice(-120),
          };
          next = syncStageForNode(next, node.nextNodeId);
        } else if (node.endSceneId && project.scenes.some((s) => s.id === node.endSceneId)) {
          next = navigateToSceneInState(
            {
              ...next,
              dialogueStates: {
                ...(next.dialogueStates ?? {}),
                [widget.id]: { scriptId: script.id, currentNodeId: null },
              },
              historyLog: [...(next.historyLog ?? []), spokenEntry].slice(-120),
            },
            node.endSceneId,
            project,
          );
        } else {
          next = {
            ...next,
            dialogueStates: {
              ...(next.dialogueStates ?? {}),
              [widget.id]: { scriptId: script.id, currentNodeId: null },
            },
            historyLog: [...(next.historyLog ?? []), spokenEntry].slice(-120),
          };
        }
        commitDialogueState(next);
      };

      const handleRestartDialogue = () => {
        if (!script) return;
        audioEngine.playSfx('click');
        let next: GameRuntimeState = {
          ...stateRef.current,
          dialogueStates: {
            ...(stateRef.current.dialogueStates ?? {}),
            [widget.id]: { scriptId: script.id, currentNodeId: script.startNodeId },
          },
        };
        next = syncStageForNode(next, script.startNodeId);
        commitDialogueState(next);
      };

      if (!script) {
        return (
          <div
            className={`w-full rounded-xl border border-slate-200 p-4 text-xs opacity-70 ${animClass}`}
            style={{ backgroundColor: theme.surfaceColor, color: theme.textColor, borderRadius: themeRadius, ...customStyle }}
          >
            No dialogue script selected. Create one in Scene Editor → Dialogue.
          </div>
        );
      }

      if (!node) {
        return (
          <div
            className={`w-full rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-3 ${animClass}`}
            style={{ backgroundColor: theme.surfaceColor, color: theme.textColor, borderRadius: themeRadius, ...customStyle }}
          >
            <div>
              <div className="text-xs font-bold uppercase tracking-wider opacity-60">{script.name}</div>
              <div className="text-sm font-semibold mt-0.5">Conversation complete.</div>
            </div>
            <button
              type="button"
              onClick={handleRestartDialogue}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: theme.accentColor, color: accentInk }}
            >
              Replay Conversation
            </button>
          </div>
        );
      }

      const portraitSrc = node.portraitUrl ? resolveTemplateString(node.portraitUrl, state, project) : '';
      const speakerResolved = resolveTemplateString(node.speaker, state, project);
      const textResolved = resolveTemplateString(node.text, state, project);
      const validChoices = (node.choices ?? []).filter(
        (ch) =>
          !ch.condition ||
          (!ch.condition.leftPath && !isViewportConditionOperator(ch.condition.operator)) ||
          evaluateSingleCondition(ch.condition, state, project),
      );

      return (
        <div
          className={`w-full rounded-xl border border-slate-200/90 p-4 shadow-xs space-y-3 ${animClass}`}
          style={{
            backgroundColor: theme.surfaceColor,
            color: theme.textColor,
            borderRadius: themeRadius,
            ...customStyle,
          }}
        >
          <div className="flex items-start gap-3.5">
            {portraitSrc && (
              <div className="w-16 h-16 rounded-xl overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
                <SafeImage src={portraitSrc} alt={speakerResolved} className="w-full h-full object-cover object-top" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: customStyle.color || theme.accentColor }}
                >
                  {speakerResolved || 'Narrator'}
                </span>
                {node.expression && (
                  <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                    {node.expression}
                  </span>
                )}
              </div>
              <p className="text-sm leading-relaxed">{textResolved}</p>
            </div>
          </div>

          {validChoices.length > 0 ? (
            <div className="flex flex-col gap-2 pt-1">
              {validChoices.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => handlePickDialogueChoice(choice)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-sm font-semibold transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    isDarkTheme
                      ? 'border-slate-600 hover:border-blue-500 hover:bg-blue-950/50'
                      : 'border-slate-300/80 hover:border-blue-500 hover:bg-blue-50/40'
                  }`}
                >
                  <span>{resolveTemplateString(choice.label, state, project)}</span>
                  <span className="text-xs opacity-60">→</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAutoPlayDialogue((v) => !v)}
                  style={
                    autoPlayDialogue
                      ? { backgroundColor: theme.accentColor, color: accentInk, borderColor: theme.accentColor }
                      : { borderColor: themeBorder }
                  }
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[11px] font-semibold cursor-pointer ${
                    autoPlayDialogue ? '' : 'opacity-80 hover:opacity-100'
                  }`}
                >
                  <Play className="h-3 w-3" aria-hidden="true" />
                  Auto{autoPlayDialogue ? ' On' : ''}
                </button>
                <button
                  type="button"
                  onClick={() => setSkipDialogue((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[11px] font-semibold cursor-pointer ${
                    skipDialogue
                      ? 'border-amber-500 bg-amber-600 text-white'
                      : 'border-slate-300/60 hover:border-amber-500 opacity-80'
                  }`}
                >
                  <FastForward className="h-3 w-3" aria-hidden="true" />
                  Skip{skipDialogue ? ' On' : ''}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDrawer('history')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-300/60 hover:border-blue-500 text-[11px] font-semibold opacity-80 cursor-pointer"
                >
                  <BookOpen className="h-3 w-3" aria-hidden="true" />
                  Log
                </button>
              </div>
              <button
                type="button"
                onClick={handleAdvanceDialogue}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: theme.accentColor, color: accentInk }}
              >
                {node.nextNodeId ? 'Continue →' : node.endSceneId ? 'Continue to Scene →' : 'Finish'}
              </button>
            </div>
          )}
        </div>
      );
    }

    // ---- ACTIVITY FEED / NEWS LOG ----
    if (widget.type === 'activity_log') {
      const dsRaw = (p.dataSource || '').trim();
      const newestFirst = p.logNewestFirst !== false;
      const maxEntries = Math.max(1, Number(p.maxItems ?? 20) || 20);
      const maxH = Math.max(100, Number(p.maxHeight ?? 240) || 240);
      const titleKey = p.itemTitleKey || 'title';
      const subKey = p.itemSubtitleKey || 'detail';
      const badgeKey = p.itemBadgeKey || 'tag';
      const tsKey = p.logTimestampKey || 'date';

      interface LogRowView {
        id: string;
        title: string;
        detail: string;
        tag: string;
        ts: string;
      }

      let rows: LogRowView[] = [];
      if (dsRaw) {
        const arrVal = resolvePathValue(dsRaw, state, project);
        const list = Array.isArray(arrVal) ? arrVal : [];
        const ordered = newestFirst ? [...list].reverse() : list;
        rows = ordered.slice(0, maxEntries).map((item, idx) => {
          const rec = (item && typeof item === 'object' ? item : { title: String(item ?? '') }) as Record<
            string,
            unknown
          >;
          return {
            id: String(rec.id ?? idx),
            title: String(rec[titleKey] ?? rec.text ?? rec.name ?? ''),
            detail: String(rec[subKey] ?? ''),
            tag: String(rec[badgeKey] ?? ''),
            ts: String(rec[tsKey] ?? ''),
          };
        });
      } else {
        const list = state.historyLog ?? [];
        const ordered = newestFirst ? [...list].reverse() : list;
        rows = ordered.slice(0, maxEntries).map((h) => ({
          id: h.id,
          title: h.speaker ? `${h.speaker}: ${h.text}` : h.text,
          detail: h.sceneName ? `Scene: ${h.sceneName}` : '',
          tag: h.kind === 'achievement' ? 'Achievement' : h.kind === 'dialogue' ? 'Dialogue' : 'Event',
          ts: h.timestamp,
        }));
      }

      return (
        <div
          data-testid="runtime-activity-log"
          className={`w-full rounded-xl border p-4 space-y-3 ${animClass}`}
          style={{
            backgroundColor: theme.surfaceColor,
            color: theme.textColor,
            borderColor: themeBorder,
            borderRadius: themeRadius,
            ...themeGlassSurface,
            ...customStyle,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 shrink-0" style={{ color: theme.accentColor }} aria-hidden="true" />
              <span className="text-sm font-bold">
                {resolveTemplateString(p.fieldLabel || widget.name || 'Activity Log', state, project)}
              </span>
            </div>
            <span className="text-[11px] font-mono opacity-65 tabular-nums">{rows.length}</span>
          </div>
          <div
            className="overflow-y-auto pl-2 pr-1"
            style={{ maxHeight: `${maxH}px` }}
          >
            {rows.length === 0 ? (
              <div className="py-5 text-center text-xs opacity-60">
                {resolveTemplateString(p.emptyText || 'No activity recorded yet.', state, project)}
              </div>
            ) : (
              <div
                className="relative pl-4 border-l-2 space-y-2.5"
                style={{ borderColor: themeBorder }}
              >
                {rows.map((row) => (
                  <div key={row.id} className="relative" data-testid="runtime-activity-log-entry">
                    <span
                      className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: theme.accentColor,
                        boxShadow: `0 0 0 2px ${theme.surfaceColor}`,
                      }}
                    />
                    <div className="flex items-start justify-between gap-2 text-xs">
                      <span className="font-semibold leading-snug">{row.title}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {row.tag && (
                          <span
                            className="px-1.5 py-0.5 rounded text-[10px] font-semibold"
                            style={{ backgroundColor: themeAccentSoft, color: theme.accentColor }}
                          >
                            {row.tag}
                          </span>
                        )}
                        {row.ts && <span className="text-[10px] font-mono opacity-60">{row.ts}</span>}
                      </div>
                    </div>
                    {row.detail && (
                      <div className="text-[11px] opacity-75 leading-relaxed mt-0.5">{row.detail}</div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    }

    // ---- ACHIEVEMENTS & QUESTS GALLERY ----
    if (widget.type === 'achievements_list') {
      const allAchievements = project.achievements ?? [];
      const unlockedMap = state.unlockedAchievements ?? {};
      const activeFilter = achFilterByWidget[widget.id] ?? p.achievementFilter ?? 'all';
      const filtered =
        activeFilter === 'all'
          ? allAchievements
          : allAchievements.filter((a) => a.category === activeFilter);

      const unlockedCount = allAchievements.filter((a) => Boolean(unlockedMap[a.id])).length;
      const pct = allAchievements.length > 0 ? Math.round((unlockedCount / allAchievements.length) * 100) : 0;

      return (
        <div
          className={`w-full rounded-xl border border-slate-200 p-4 space-y-3 ${animClass}`}
          style={{
            backgroundColor: theme.surfaceColor,
            color: theme.textColor,
            borderRadius: themeRadius,
            ...customStyle,
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-500" aria-hidden="true" />
              <span className="text-sm font-bold">
                {resolveTemplateString(p.fieldLabel || widget.name || 'Achievements & Quests', state, project)}
              </span>
            </div>
            <div
              className={`flex items-center gap-1 rounded-lg border p-0.5 text-xs ${
                isDarkTheme
                  ? 'border-slate-700 bg-slate-800/80'
                  : 'border-slate-200 bg-slate-50/80'
              }`}
            >
              {(['all', 'achievement', 'quest'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setAchFilterByWidget((prev) => ({ ...prev, [widget.id]: tab }))}
                  style={
                    activeFilter === tab
                      ? { backgroundColor: theme.accentColor, color: accentInk }
                      : undefined
                  }
                  className={`px-2 py-0.5 rounded-md font-semibold cursor-pointer ${
                    activeFilter === tab ? '' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {tab === 'all' ? 'All' : tab === 'achievement' ? 'Achievements' : 'Quests'}
                </button>
              ))}
            </div>
          </div>

          {p.showAchievementProgress !== false && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
                <span>
                  {unlockedCount} / {allAchievements.length} Unlocked
                </span>
                <span>{pct}%</span>
              </div>
              <div
                className="w-full h-2 rounded-full overflow-hidden"
                style={{ backgroundColor: themeTrack }}
              >
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${pct}%`, backgroundColor: theme.accentColor }}
                />
              </div>
            </div>
          )}

          {filtered.length === 0 ? (
            <p className="text-xs opacity-65 py-2">No milestones configured in this category yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filtered.map((ach) => {
                const unlockedAt = unlockedMap[ach.id];
                const isUnlocked = Boolean(unlockedAt);
                return (
                  <div
                    key={ach.id}
                    className={`rounded-xl border p-3 flex items-start gap-2.5 ${
                      isUnlocked
                        ? isDarkTheme
                          ? 'border-emerald-700 bg-emerald-950/55 text-emerald-100'
                          : 'border-emerald-300 bg-emerald-50/70 text-slate-900'
                        : isDarkTheme
                          ? 'border-slate-700 bg-slate-800/70 text-slate-300 opacity-90'
                          : 'border-slate-200 bg-slate-50/60 text-slate-600 opacity-85'
                    }`}
                  >
                    <div
                      className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isUnlocked
                          ? 'bg-emerald-600 text-white'
                          : isDarkTheme
                            ? 'bg-slate-700 text-slate-300'
                            : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {isUnlocked ? (
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Lock className="h-4 w-4" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold truncate">{ach.title}</span>
                        <span className="text-[10px] uppercase font-mono opacity-70 shrink-0">
                          {ach.category}
                        </span>
                      </div>
                      <p className="text-[11px] mt-0.5 leading-snug opacity-80">
                        {!isUnlocked && ach.secret
                          ? 'Hidden milestone — keep playing to discover.'
                          : ach.description}
                      </p>
                      {ach.rewardText && (
                        <div className="mt-1 text-[10px] font-semibold text-amber-700">
                          Reward: {ach.rewardText}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    // ---- UNLOCKABLE CG GALLERY ----
    if (widget.type === 'cg_gallery') {
      const items = p.galleryItems ?? [];
      const unlockedCount = items.filter((it) => isUnlockableItemUnlocked(it, state, project)).length;
      const cols = Math.max(2, Math.min(4, p.galleryColumns ?? 3));
      const gridCls =
        cols === 2 ? 'grid-cols-1 sm:grid-cols-2' : cols === 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-1 sm:grid-cols-3';

      return (
        <div
          className={`w-full rounded-xl border ${isDarkTheme ? 'border-slate-700/80' : 'border-slate-200'} p-4 space-y-3 ${animClass}`}
          style={{
            backgroundColor: theme.surfaceColor,
            color: theme.textColor,
            borderRadius: themeRadius,
            ...customStyle,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm font-bold">
              <ImageIcon className="h-4 w-4" style={{ color: theme.accentColor }} aria-hidden="true" />
              {resolveTemplateString(p.galleryTitle || widget.name || 'CG Artwork Gallery', state, project)}
            </span>
            <span className="text-xs font-mono opacity-75 tabular-nums">
              {unlockedCount} / {items.length} Unlocked
            </span>
          </div>
          {items.length === 0 ? (
            <p className="text-xs opacity-65">No CG artwork added to this gallery yet.</p>
          ) : (
            <div className={`grid ${gridCls} gap-3`}>
              {items.map((item) => {
                const unlocked = isUnlockableItemUnlocked(item, state, project);
                return unlocked ? (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLightboxCg(item)}
                    className={`group text-left rounded-xl border overflow-hidden transition-colors cursor-pointer ${
                      isDarkTheme
                        ? 'border-slate-700 hover:border-blue-400 bg-slate-900/70'
                        : 'border-slate-200 hover:border-blue-500 bg-slate-50'
                    }`}
                  >
                    <div className="h-36 overflow-hidden bg-slate-900">
                      <SafeImage
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                    </div>
                    <div className="p-2.5">
                      <div className="text-xs font-bold truncate">{item.title}</div>
                      {item.caption && <div className="text-[11px] opacity-70 truncate mt-0.5">{item.caption}</div>}
                    </div>
                  </button>
                ) : (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-4 flex flex-col items-center justify-center text-center min-h-[188px] gap-2 ${
                      isDarkTheme
                        ? 'border-slate-800 bg-slate-950/70 text-slate-400'
                        : 'border-slate-200 bg-slate-100/80 text-slate-500'
                    }`}
                  >
                    <Lock className="h-5 w-5 opacity-70" aria-hidden="true" />
                    <div className="text-xs font-semibold">Locked Artwork</div>
                    <div className="text-[11px] opacity-80 leading-snug">
                      {item.lockedHint || 'Keep playing to unlock this CG.'}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    // ---- UNLOCKABLE MUSIC JUKEBOX ----
    if (widget.type === 'music_jukebox') {
      const tracks = p.jukeboxTracks ?? [];
      const unlockedCount = tracks.filter((t) => isUnlockableItemUnlocked(t, state, project)).length;
      return (
        <div
          className={`w-full rounded-xl border ${isDarkTheme ? 'border-slate-700/80' : 'border-slate-200'} p-4 space-y-3 ${animClass}`}
          style={{
            backgroundColor: theme.surfaceColor,
            color: theme.textColor,
            borderRadius: themeRadius,
            ...customStyle,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm font-bold">
              <Music className="h-4 w-4" style={{ color: theme.accentColor }} aria-hidden="true" />
              {resolveTemplateString(p.jukeboxTitle || widget.name || 'Soundtrack Jukebox', state, project)}
            </span>
            <span className="text-xs font-mono opacity-75 tabular-nums">
              {unlockedCount} / {tracks.length} Unlocked
            </span>
          </div>
          <div className="space-y-2">
            {tracks.map((tr) => {
              const unlocked = isUnlockableItemUnlocked(tr, state, project);
              const isPlaying = state.activeTrackId === tr.trackId;
              const audioDef = project.audioTracks.find((a) => a.id === tr.trackId);
              return (
                <div
                  key={tr.id}
                  className={`rounded-lg border px-3 py-2.5 flex items-center justify-between gap-3 ${
                    isDarkTheme
                      ? 'border-slate-700/80 bg-slate-900/60'
                      : 'border-slate-200 bg-slate-50/80'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">
                      {unlocked ? tr.title : 'Locked Track'}
                    </div>
                    <div className="text-[11px] opacity-70 truncate">
                      {unlocked
                        ? tr.subtitle || audioDef?.durationLabel || 'Soundtrack'
                        : tr.lockedHint || 'Keep playing to unlock this song.'}
                    </div>
                  </div>
                  {unlocked ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (isPlaying) {
                          audioEngine.stop();
                          setState((prev) => ({ ...prev, activeTrackId: null }));
                        } else if (audioDef) {
                          audioEngine.playTrack(audioDef);
                          setState((prev) => ({ ...prev, activeTrackId: audioDef.id }));
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer"
                      style={{
                        backgroundColor: isPlaying ? '#dc2626' : theme.accentColor,
                        color: isPlaying ? '#ffffff' : accentInk,
                      }}
                    >
                      {isPlaying ? (
                        <>
                          <Square className="h-3 w-3" aria-hidden="true" />
                          Stop
                        </>
                      ) : (
                        <>
                          <Play className="h-3 w-3" aria-hidden="true" />
                          Play
                        </>
                      )}
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] opacity-65 shrink-0">
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      Locked
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // ---- READING & ACCESSIBILITY CONTROLS ----
    if (widget.type === 'reading_controls') {
      const fontOptions = resolveSelectWidgetOptions('settings.fontFamily', undefined, project);
      return (
        <div
          className={`w-full rounded-xl border p-4 space-y-3.5 ${animClass}`}
          style={{
            backgroundColor: theme.surfaceColor,
            color: theme.textColor,
            borderColor: themeBorder,
            borderRadius: themeRadius,
            ...customStyle,
          }}
        >
          <div className="flex items-center gap-2 text-sm font-bold">
            <Sliders className="h-4 w-4" style={{ color: theme.accentColor }} aria-hidden="true" />
            {resolveTemplateString(p.readingTitle || 'Reading, Auto-Play & Accessibility', state, project)}
          </div>
          {p.showReadingAudio !== false && (
            <div className="space-y-2.5 text-xs">
              {(
                [
                  ['masterVolume', 'Master Volume'],
                  ['bgmVolume', 'Music Volume'],
                  ['sfxVolume', 'Sound Effects Volume'],
                ] as const
              ).map(([volKey, volLabel]) => (
                <div key={volKey} className="space-y-1">
                  <div className="flex items-center justify-between font-semibold">
                    <label htmlFor={`rc-${widget.id}-${volKey}`} className="opacity-80">
                      {volLabel}
                    </label>
                    <span className="font-mono tabular-nums" style={{ color: theme.accentColor }}>
                      {state.settings[volKey]}
                    </span>
                  </div>
                  <input
                    id={`rc-${widget.id}-${volKey}`}
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={state.settings[volKey]}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        settings: { ...prev.settings, [volKey]: Number(e.target.value) },
                      }))
                    }
                    style={{ accentColor: theme.accentColor }}
                    className="w-full cursor-pointer"
                  />
                </div>
              ))}
            </div>
          )}
          {p.showReadingDisplay !== false && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label htmlFor={`rc-${widget.id}-res`} className="block font-semibold opacity-80 mb-1">
                  Screen Resolution
                </label>
                <select
                  id={`rc-${widget.id}-res`}
                  data-testid={`rc-${widget.id}-res`}
                  value={
                    SCREEN_RESOLUTION_OPTIONS.some((o) => o.value === state.settings.resolution)
                      ? state.settings.resolution
                      : resolveBaselineResolutionPreset(project)
                  }
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      settings: {
                        ...prev.settings,
                        resolution: e.target.value as GameRuntimeState['settings']['resolution'],
                      },
                    }))
                  }
                  style={{
                    backgroundColor: theme.surfaceColor,
                    color: theme.textColor,
                    borderColor: themeBorder,
                  }}
                  className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2"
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
                <label htmlFor={`rc-${widget.id}-scale`} className="block font-semibold opacity-80 mb-1">
                  Screen Scaling
                </label>
                <select
                  id={`rc-${widget.id}-scale`}
                  data-testid={`rc-${widget.id}-scale`}
                  value={state.settings.screenScaleMode ?? stageCfg.scaleMode}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      settings: {
                        ...prev.settings,
                        screenScaleMode: e.target.value as GameRuntimeState['settings']['screenScaleMode'],
                      },
                    }))
                  }
                  style={{
                    backgroundColor: theme.surfaceColor,
                    color: theme.textColor,
                    borderColor: themeBorder,
                  }}
                  className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2"
                >
                  {SCREEN_SCALE_MODE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`rc-${widget.id}-font`} className="block font-semibold opacity-80 mb-1">
                  Font Type
                </label>
                <select
                  id={`rc-${widget.id}-font`}
                  value={state.settings.fontFamily}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      settings: {
                        ...prev.settings,
                        fontFamily: e.target.value as GameRuntimeState['settings']['fontFamily'],
                      },
                    }))
                  }
                  style={{
                    backgroundColor: theme.surfaceColor,
                    color: theme.textColor,
                    borderColor: themeBorder,
                  }}
                  className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2"
                >
                  {fontOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              {(() => {
                const deskZoomState = getDesktopUiScaleSliderState(
                  state.settings.desktopUiScale ?? project.exportPolish?.desktopUiScale,
                );
                const mobZoomState = getMobileUiScaleSliderState(
                  state.settings.mobileUiScale ?? project.exportPolish?.mobileUiScale,
                  stageCfg.width,
                );
                return (
                  <div className="sm:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <label htmlFor={`rc-${widget.id}-deskscale`} className="font-semibold opacity-80">
                          Desktop UI &amp; Font Zoom
                        </label>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono tabular-nums text-[11px]" data-testid={`rc-${widget.id}-deskscale-val`}>
                            {deskZoomState.displayLabel}
                          </span>
                          {!deskZoomState.isDefault && (
                            <button
                              type="button"
                              data-testid={`rc-${widget.id}-deskscale-reset`}
                              onClick={() =>
                                setState((prev) => ({
                                  ...prev,
                                  settings: { ...prev.settings, desktopUiScale: '1' },
                                }))
                              }
                              style={{ color: theme.accentColor }}
                              className="text-[11px] font-bold hover:underline cursor-pointer"
                            >
                              Reset
                            </button>
                          )}
                        </div>
                      </div>
                      <input
                        id={`rc-${widget.id}-deskscale`}
                        data-testid={`rc-${widget.id}-deskscale`}
                        type="range"
                        min={0.8}
                        max={2.2}
                        step={0.05}
                        value={deskZoomState.value}
                        onChange={(e) => {
                          const nv = Number(e.target.value);
                          const nextVal = Math.abs(nv - 1) < 0.001 ? '1' : nv.toFixed(2);
                          setState((prev) => ({
                            ...prev,
                            settings: { ...prev.settings, desktopUiScale: nextVal },
                          }));
                        }}
                        style={{ accentColor: theme.accentColor }}
                        className="w-full cursor-pointer"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <label htmlFor={`rc-${widget.id}-mobscale`} className="font-semibold opacity-80">
                          Mobile UI &amp; Font Zoom
                        </label>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono tabular-nums text-[11px]" data-testid={`rc-${widget.id}-mobscale-val`}>
                            {mobZoomState.displayLabel}
                          </span>
                          {!mobZoomState.isAuto && (
                            <button
                              type="button"
                              data-testid={`rc-${widget.id}-mobscale-reset`}
                              onClick={() =>
                                setState((prev) => ({
                                  ...prev,
                                  settings: { ...prev.settings, mobileUiScale: 'auto' },
                                }))
                              }
                              style={{ color: theme.accentColor }}
                              className="text-[11px] font-bold hover:underline cursor-pointer"
                            >
                              Auto
                            </button>
                          )}
                        </div>
                      </div>
                      <input
                        id={`rc-${widget.id}-mobscale`}
                        data-testid={`rc-${widget.id}-mobscale`}
                        type="range"
                        min={1}
                        max={2.5}
                        step={0.05}
                        value={mobZoomState.value}
                        onChange={(e) => {
                          const nv = Number(e.target.value);
                          const nextVal = Math.abs(nv - 1) < 0.001 ? '1' : nv.toFixed(2);
                          setState((prev) => ({
                            ...prev,
                            settings: { ...prev.settings, mobileUiScale: nextVal },
                          }));
                        }}
                        style={{ accentColor: theme.accentColor }}
                        className="w-full cursor-pointer"
                      />
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
          {availableThemes.length > 1 && (
            <div className="space-y-1.5 text-xs">
              <div className="font-semibold opacity-80">Color Theme</div>
              <div className="flex flex-wrap gap-1.5">
                {availableThemes.map((gt) => {
                  const isActive =
                    state.settings.activeThemeId === gt.id ||
                    (!state.settings.activeThemeId &&
                      gt.theme.accentColor === theme.accentColor &&
                      gt.theme.backgroundColor === theme.backgroundColor);
                  return (
                    <button
                      key={gt.id}
                      type="button"
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          settings: { ...prev.settings, activeThemeId: gt.id },
                        }))
                      }
                      style={
                        isActive
                          ? { backgroundColor: gt.theme.accentColor, color: getContrastTextColor(gt.theme.accentColor), borderColor: gt.theme.accentColor }
                          : undefined
                      }
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                        isActive
                          ? ''
                          : isDarkTheme
                            ? 'border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-700'
                            : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-black/20 shrink-0"
                        style={{
                          background: `linear-gradient(135deg, ${gt.theme.backgroundColor} 50%, ${gt.theme.accentColor} 50%)`,
                        }}
                        aria-hidden="true"
                      />
                      {gt.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold opacity-80 mb-1">Text Size</label>
              <div className="grid grid-cols-4 gap-1">
                {(
                  [
                    ['small', 'Small'],
                    ['medium', 'Normal'],
                    ['large', 'Large'],
                    ['xlarge', 'XL'],
                  ] as const
                ).map(([sz, lbl]) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() =>
                      setState((prev) => ({ ...prev, settings: { ...prev.settings, fontSize: sz } }))
                    }
                    style={
                      state.settings.fontSize === sz
                        ? { backgroundColor: theme.accentColor, color: accentInk, borderColor: theme.accentColor }
                        : { backgroundColor: theme.surfaceColor, color: theme.textColor, borderColor: themeBorder }
                    }
                    className="py-1.5 rounded-md border text-[11px] font-semibold cursor-pointer"
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            {p.showReadingAutoPlay !== false && (
              <div>
                <label className="block font-semibold opacity-80 mb-1">Dialogue Text Speed</label>
                <div className="grid grid-cols-4 gap-1">
                  {(
                    [
                      ['slow', 'Slow'],
                      ['normal', 'Normal'],
                      ['fast', 'Fast'],
                      ['instant', 'Instant'],
                    ] as const
                  ).map(([sp, lbl]) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() =>
                        setState((prev) => ({ ...prev, settings: { ...prev.settings, textSpeed: sp } }))
                      }
                      style={
                        (state.settings.textSpeed ?? 'normal') === sp
                          ? { backgroundColor: theme.accentColor, color: accentInk, borderColor: theme.accentColor }
                          : { backgroundColor: theme.surfaceColor, color: theme.textColor, borderColor: themeBorder }
                      }
                      className="py-1.5 rounded-md border text-[11px] font-semibold cursor-pointer"
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {p.showReadingAutoPlay !== false && (
            <div className="space-y-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold opacity-80">Auto-Play Advance Delay</span>
                <span className="font-mono tabular-nums opacity-75">
                  {(state.settings.autoPlayDelaySec ?? 2.5).toFixed(1)}s
                </span>
              </div>
              <input
                type="range"
                min={0.8}
                max={6}
                step={0.2}
                value={state.settings.autoPlayDelaySec ?? 2.5}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, autoPlayDelaySec: Number(e.target.value) },
                  }))
                }
                style={{ accentColor: theme.accentColor }}
                className="w-full cursor-pointer"
              />
            </div>
          )}

          {p.showReadingContrast !== false && (
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
              <label className="inline-flex items-center gap-2 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(state.settings.highContrast)}
                  style={{ accentColor: theme.accentColor }}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      settings: { ...prev.settings, highContrast: e.target.checked },
                    }))
                  }
                />
                High-Contrast Mode
              </label>
              <label className="inline-flex items-center gap-2 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(state.settings.reducedMotion)}
                  style={{ accentColor: theme.accentColor }}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      settings: { ...prev.settings, reducedMotion: e.target.checked },
                    }))
                  }
                />
                Reduce Motion & Particles
              </label>
            </div>
          )}
        </div>
      );
    }

    // ---- SAVE SLOTS ----
    if (widget.type === 'save_slots') {
      const count = Math.max(1, Math.min(12, p.slotCount ?? 6));
      const buildBackupPayload = () =>
        serializeSaveBackupPayload(
          project.id,
          project.title,
          stateRef.current,
          saveSlots.filter((s): s is SaveSlot => Boolean(s)),
          loadAutoSaveSlot(project),
        );
      const applyImportedBackupText = (rawText: string) => {
        const parsedBackup = parseAndValidateSaveBackup(rawText, project.id);
        if (parsedBackup.ok) {
          const { payload } = parsedBackup;
          // Persist restored slots
          for (const sl of payload.saveSlots) {
            writeSaveSlot(sl.slotId, sl.state, project);
          }
          if (payload.autoSave?.state) {
            writeAutoSaveSlot(payload.autoSave.state, project);
          }
          setSaveSlots(loadSaveSlots(project));
          const restoredState: GameRuntimeState = {
            ...JSON.parse(JSON.stringify(payload.currentState)),
            activeTabs: payload.currentState.activeTabs ?? {},
            openModals: payload.currentState.openModals ?? {},
            openSidebars: payload.currentState.openSidebars ?? {},
            openCollapsibles: payload.currentState.openCollapsibles ?? {},
            viewportMode: liveViewportModeRef.current,
          };
          if (p.afterLoadSceneId && project.scenes.some((s) => s.id === p.afterLoadSceneId)) {
            restoredState.currentSceneId = p.afterLoadSceneId;
          }
          lastSceneEnteredRef.current = null;
          stateRef.current = restoredState;
          setState(restoredState);
          setSaveCodeDraft('');
          setSaveCodeBoxOpen(false);
          setNotice(
            `Restored game progress${payload.saveSlots.length > 0 ? ` + ${payload.saveSlots.length} save slot(s)` : ''} from backup.`,
          );
          return;
        }
        // Fallback to legacy slot-array backup JSON
        const legacy = importSaveSlotsJson(rawText, project);
        if (legacy.ok) {
          setSaveSlots(legacy.slots);
          setNotice('Restored offline save slots from backup file.');
          return;
        }
        setNotice(parsedBackup.error);
      };

      return (
        <div className={`w-full space-y-3 ${animClass}`} style={customStyle}>
          {p.showSaveBackup !== false && (
            <div
              data-testid="runtime-save-backup-bar"
              className={`rounded-lg border px-3.5 py-2.5 text-xs space-y-2 ${
                isDarkTheme
                  ? 'border-slate-700 bg-slate-900/75 text-slate-200'
                  : 'border-slate-200 bg-white/90 text-slate-700'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold">Save Backup &amp; Transfer (.json / Save Code)</span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    data-testid="runtime-export-save-file"
                    onClick={() => {
                      const payload = buildBackupPayload();
                      const json = JSON.stringify(payload, null, 2);
                      const blob = new Blob([json], { type: 'application/json' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `${project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-save-backup.json`;
                      document.body.appendChild(a);
                      a.click();
                      document.body.removeChild(a);
                      window.setTimeout(() => URL.revokeObjectURL(url), 3000);
                      setNotice('Exported save backup file (.json).');
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border font-semibold cursor-pointer ${
                      isDarkTheme
                        ? 'border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700'
                        : 'border-slate-300 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <Download className="h-3 w-3" aria-hidden="true" />
                    Export File
                  </button>
                  <FileUploadButton
                    accept=".json,application/json,.txt,text/plain"
                    onSelectFile={(file) => {
                      const reader = new FileReader();
                      reader.onload = () => {
                        applyImportedBackupText(String(reader.result || ''));
                      };
                      reader.readAsText(file);
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border font-semibold cursor-pointer ${
                      isDarkTheme
                        ? 'border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700'
                        : 'border-slate-300 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <Upload className="h-3 w-3" aria-hidden="true" />
                    Import File
                  </FileUploadButton>
                  <button
                    type="button"
                    data-testid="runtime-copy-save-code"
                    onClick={() => {
                      const code = encodeSaveCode(buildBackupPayload());
                      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
                        navigator.clipboard.writeText(code).catch(() => {});
                      }
                      setSaveCodeDraft(code);
                      setSaveCodeBoxOpen(true);
                      setCopiedSaveCode(true);
                      window.setTimeout(() => setCopiedSaveCode(false), 1800);
                      setNotice('Save code generated and copied! Keep it safe to restore on any device.');
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border font-semibold cursor-pointer ${
                      isDarkTheme
                        ? 'border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700'
                        : 'border-slate-300 bg-white hover:bg-slate-50'
                    }`}
                  >
                    {copiedSaveCode ? (
                      <Check className="h-3 w-3 text-emerald-500" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3 w-3" aria-hidden="true" />
                    )}
                    {copiedSaveCode ? 'Copied Code!' : 'Copy Save Code'}
                  </button>
                  <button
                    type="button"
                    data-testid="runtime-toggle-paste-save-code"
                    onClick={() => setSaveCodeBoxOpen((v) => !v)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border font-semibold cursor-pointer ${
                      isDarkTheme
                        ? 'border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700'
                        : 'border-slate-300 bg-white hover:bg-slate-50'
                    }`}
                  >
                    {saveCodeBoxOpen ? 'Hide Code Box' : 'Paste Save Code'}
                  </button>
                </div>
              </div>
              {saveCodeBoxOpen && (
                <div className="space-y-1.5 pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                  <textarea
                    rows={3}
                    data-testid="runtime-save-code-textarea"
                    aria-label="Save backup code"
                    placeholder="Paste your OTGSAVE1:... save code or JSON backup here..."
                    value={saveCodeDraft}
                    onChange={(e) => setSaveCodeDraft(e.target.value)}
                    className={`w-full rounded-md border px-2.5 py-1.5 font-mono text-[11px] focus:outline-none focus:ring-2 focus:ring-blue-500/40 ${
                      isDarkTheme
                        ? 'border-slate-700 bg-slate-950 text-slate-100'
                        : 'border-slate-300 bg-slate-50 text-slate-900'
                    }`}
                  />
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSaveCodeDraft('');
                        setSaveCodeBoxOpen(false);
                      }}
                      className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-600 text-[11px] font-medium cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      data-testid="runtime-restore-save-code-btn"
                      onClick={() => applyImportedBackupText(saveCodeDraft)}
                      style={{ backgroundColor: theme.accentColor, color: accentInk }}
                      className="px-3 py-1 rounded text-[11px] font-semibold hover:brightness-95 cursor-pointer"
                    >
                      Restore Save Code
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
            {Array.from({ length: count }, (_, idx) => {
              const slotNum = idx + 1;
              const slot = saveSlots[idx];
              return (
                <div
                  key={slotNum}
                  style={{
                    backgroundColor: theme.surfaceColor,
                    color: theme.textColor,
                    borderColor: themeBorder,
                    borderRadius: themeRadius,
                  }}
                  className="rounded-xl border p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Slot {slotNum}
                      </div>
                      {slot ? (
                        <>
                          <div className={`text-sm font-bold mt-0.5 ${isDarkTheme ? 'text-slate-100' : 'text-slate-900'}`}>
                            {slot.title}
                          </div>
                          <div className={`text-xs mt-0.5 ${isDarkTheme ? 'text-slate-400' : 'text-slate-600'}`}>
                            {slot.subtitle}
                          </div>
                          <div className="text-[11px] text-slate-400 tabular-nums mt-1">
                            Date: {formatRealLifeDate(slot.inGameDateIso, project.dateConfig)}
                          </div>
                        </>
                      ) : (
                        <div className="text-sm text-slate-400 mt-1">Empty Save Slot</div>
                      )}
                    </div>
                    <HardDrive className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
                  </div>

                  <div className={`flex items-center gap-2 pt-2 border-t ${isDarkTheme ? 'border-slate-800' : 'border-slate-100'}`}>
                    {slot && (
                      <button
                        type="button"
                        onClick={() => {
                          const loadedState = JSON.parse(JSON.stringify(slot.state)) as GameRuntimeState;
                          loadedState.activeTabs = loadedState.activeTabs ?? {};
                          loadedState.openModals = loadedState.openModals ?? {};
                          loadedState.openSidebars = loadedState.openSidebars ?? {};
                          loadedState.openCollapsibles = loadedState.openCollapsibles ?? {};
                          if (p.afterLoadSceneId && project.scenes.some((s) => s.id === p.afterLoadSceneId)) {
                            loadedState.currentSceneId = p.afterLoadSceneId;
                          }
                          lastSceneEnteredRef.current = null;
                          stateRef.current = loadedState;
                          setState(loadedState);
                          setNotice(`Loaded Save Slot ${slotNum} (${slot.title}).`);
                        }}
                        style={{ backgroundColor: theme.accentColor, color: accentInk }}
                        className="flex-1 px-3 py-1.5 rounded-lg text-xs font-semibold hover:brightness-95 cursor-pointer"
                      >
                        Load Slot {slotNum}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const updated = writeSaveSlot(slotNum, stateRef.current, project);
                        setSaveSlots(updated);
                        setNotice(`Saved current game to Slot ${slotNum}.`);
                      }}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                        isDarkTheme
                          ? 'border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      Save Here
                    </button>
                    {slot && (
                      <button
                        type="button"
                        aria-label={`Delete Slot ${slotNum}`}
                        onClick={() => {
                          const updated = deleteSaveSlot(slotNum, project);
                          setSaveSlots(updated);
                          setNotice(`Cleared Save Slot ${slotNum}.`);
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-950/30 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // ---- AUDIO PLAYER ----
    if (widget.type === 'audio_player') {
      return (
        <div
          className={`w-full rounded-xl border ${animClass}`}
          style={{
            backgroundColor: theme.surfaceColor,
            color: theme.textColor,
            borderColor: themeBorder,
            borderRadius: themeRadius,
            ...customStyle,
          }}
        >
          {project.audioTracks.map((track, idx) => {
            const isPlaying = state.activeTrackId === track.id;
            return (
              <div
                key={track.id}
                style={{ borderTop: idx > 0 ? `1px solid ${themeBorder}` : undefined }}
                className="p-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Music className="h-4 w-4 shrink-0" style={{ color: theme.accentColor }} aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">
                      {track.name}
                    </div>
                    <div className="text-xs opacity-70">
                      {track.artist} · {track.durationLabel}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (isPlaying) {
                      audioEngine.stop();
                      setState((prev) => ({ ...prev, activeTrackId: null }));
                    } else {
                      audioEngine.playTrack(track);
                      setState((prev) => ({ ...prev, activeTrackId: track.id }));
                    }
                  }}
                  style={
                    isPlaying
                      ? { backgroundColor: theme.accentColor, color: accentInk, borderColor: theme.accentColor }
                      : { backgroundColor: theme.surfaceColor, color: theme.textColor, borderColor: themeBorder }
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold hover:brightness-95 cursor-pointer"
                >
                  {isPlaying ? (
                    <>
                      <Square className="h-3 w-3" aria-hidden="true" /> Stop
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" aria-hidden="true" /> Play
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      );
    }

    return null;
  };

  const formattedMoney = formatMoney(Number(state.data.variables.money ?? 0), project.monetaryConfig);
  const formattedDate = formatRealLifeDate(state.currentDateIso, project.dateConfig);

  const isExpandedShell = previewFrame === 'original' || hideToolbar;

  return (
    <div
      data-testid="game-runtime-shell"
      data-toolbar-hidden={hideToolbar ? 'true' : 'false'}
      className={`fixed inset-0 z-50 bg-slate-950/90 flex flex-col overflow-hidden ${
        isExpandedShell ? 'p-0' : 'p-3 sm:p-5'
      }`}
    >
      {hideToolbar && fullscreenHintVisible && (
        <div
          data-testid="playtest-fullscreen-hint"
          className="fixed top-3 left-1/2 -translate-x-1/2 z-[60] pointer-events-none rounded-lg bg-slate-900/90 border border-slate-700 px-3.5 py-1.5 text-xs font-medium text-slate-100 shadow-lg"
        >
          Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-600 font-mono text-[11px]">ESC</kbd> to restore Playtest toolbar
        </div>
      )}

      {/* Runtime Control Header */}
      {!hideToolbar && (
      <div
        data-testid="playtest-toolbar"
        className={`shrink-0 mx-auto w-full bg-slate-900 text-white px-4 py-2 flex flex-col gap-2 border-b border-slate-800 ${
          isExpandedShell ? 'max-w-none rounded-none' : 'max-w-7xl rounded-t-xl'
        }`}
      >
        {/* Top Row: Title, Scene Jump, Language, HUD & Pinned Exit */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-display font-bold text-sm tracking-tight truncate">
              {project.title}
            </span>
            <select
              aria-label="Jump to scene"
              value={currentScene?.id ?? ''}
              onChange={(e) => {
                lastSceneEnteredRef.current = null;
                setState((prev) => navigateToSceneInState(prev, e.target.value, project));
              }}
              className="rounded-md bg-slate-800 border border-slate-700 text-xs text-slate-100 px-2.5 py-1 max-w-[200px]"
            >
              {project.scenes.map((sc) => (
                <option key={sc.id} value={sc.id}>
                  {sc.name}
                </option>
              ))}
            </select>
            {localization.languages.length > 1 && (
              <label className="inline-flex items-center gap-1 rounded-md bg-slate-800 border border-slate-700 px-2 py-1 text-xs text-slate-200 shrink-0">
                <Globe className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                <select
                  aria-label="Game language"
                  value={state.settings.language ?? localization.defaultLang}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      settings: { ...prev.settings, language: e.target.value },
                    }))
                  }
                  className="bg-transparent text-xs text-slate-100 focus:outline-none cursor-pointer"
                >
                  {localization.languages.map((l) => (
                    <option key={l.code} value={l.code} className="text-slate-900">
                      {l.label}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs shrink-0">
            <span className="hidden md:inline-flex items-center gap-1.5 font-mono text-slate-200 tabular-nums">
              <Coins className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
              {formattedMoney}
            </span>
            <span className="hidden md:inline-flex items-center gap-1.5 font-mono text-slate-300 tabular-nums">
              <Calendar className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
              {formattedDate}
            </span>

            <button
              type="button"
              onClick={handleQuickSave}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] bg-slate-800 text-slate-200 hover:bg-slate-700 font-medium cursor-pointer"
            >
              <HardDrive className="h-3 w-3" aria-hidden="true" />
              Save
            </button>

            <button
              type="button"
              onClick={handleResetPlaytest}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] bg-slate-800 text-slate-200 hover:bg-slate-700 font-medium cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Reset
            </button>

            <button
              type="button"
              data-testid="playtest-fullscreen-btn"
              onClick={enterHideToolbarMode}
              title="Fullscreen / Hide Toolbar (Press ESC to restore)"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] bg-slate-800 text-slate-200 hover:bg-slate-700 font-medium cursor-pointer"
            >
              <Maximize2 className="h-3 w-3" aria-hidden="true" />
              Fullscreen
            </button>

            <button
              type="button"
              onClick={() => {
                clearPendingWaitTimers();
                audioEngine.stop();
                onClose();
              }}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-md text-[11px] bg-white text-slate-900 font-semibold hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-3 w-3" aria-hidden="true" />
              Exit
            </button>
          </div>
        </div>

        {/* Second Row: Viewport Presets, Speed & Inspector Drawers */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-800/80 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex flex-wrap items-center gap-1 rounded-md bg-slate-800 p-0.5 border border-slate-700">
              <Monitor className="h-3.5 w-3.5 text-slate-400 ml-1.5" aria-hidden="true" />
              {(
                [
                  ['original', `Original (${stageCfg.width}×${stageCfg.height})`],
                  ['full', 'Desktop'],
                  ['tablet', 'Tablet'],
                  ['mobile', 'Phone'],
                  ['portrait', 'Portrait 9:16'],
                  ['itch_1280', '1280×720'],
                ] as const
              ).map(([id, lbl]) => (
                <button
                  key={id}
                  type="button"
                  data-testid={`playtest-device-${id}`}
                  onClick={() => setPreviewFrame(id)}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium cursor-pointer ${
                    previewFrame === id
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {id === 'tablet' && <Tablet className="h-3 w-3" aria-hidden="true" />}
                  {(id === 'mobile' || id === 'portrait') && <Smartphone className="h-3 w-3" aria-hidden="true" />}
                  {lbl}
                </button>
              ))}
            </div>
            <span
              data-testid="playtest-scale-mode-label"
              className="hidden sm:inline-block font-mono text-[11px] text-slate-300 px-2 py-0.5 rounded bg-slate-800/80 border border-slate-700/80"
            >
              Scale:{' '}
              {stageCfg.scaleMode === 'fill'
                ? 'Fill'
                : stageCfg.scaleMode === 'stretch'
                  ? 'Stretch'
                  : stageCfg.scaleMode === 'scale'
                    ? 'Exact Scale'
                    : 'Fit'}
            </span>

            <div
              className="inline-flex items-center gap-0.5 rounded-md bg-slate-800 p-0.5 border border-slate-700"
              title="Playtest Timer Speed (Pause / 1x / 2x)"
            >
              {(
                [
                  [0, 'Pause'],
                  [1, '1×'],
                  [2, '2×'],
                ] as const
              ).map(([sc, lbl]) => (
                <button
                  key={sc}
                  type="button"
                  onClick={() => setTimerScale(sc)}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1 ${
                    timerScale === sc
                      ? sc === 0
                        ? 'bg-amber-600 text-white'
                        : 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {sc === 0 && <Pause className="h-3 w-3" aria-hidden="true" />}
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveDrawer((d) => (d === 'accessibility' ? 'none' : 'accessibility'))}
              title="Reading, Auto-Play & Accessibility Controls"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer ${
                activeDrawer === 'accessibility'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <Sliders className="h-3 w-3" aria-hidden="true" />
              Aa
            </button>

            <button
              type="button"
              onClick={() => setActiveDrawer((d) => (d === 'history' ? 'none' : 'history'))}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer ${
                activeDrawer === 'history'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <BookOpen className="h-3 w-3" aria-hidden="true" />
              Log{(state.historyLog?.length ?? 0) > 0 ? ` (${state.historyLog?.length})` : ''}
            </button>

            <button
              type="button"
              onClick={() => setActiveDrawer((d) => (d === 'debugger' ? 'none' : 'debugger'))}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer ${
                activeDrawer === 'debugger'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <Activity className="h-3 w-3" aria-hidden="true" />
              Events{traces.length > 0 ? ` (${traces.length})` : ''}
            </button>

            <button
              type="button"
              onClick={() => setActiveDrawer((d) => (d === 'data' ? 'none' : 'data'))}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer ${
                activeDrawer === 'data'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <Braces className="h-3 w-3" aria-hidden="true" />
              State Editor
            </button>
          </div>
        </div>
      </div>
      )}

      {/* Playable Game Viewport + Optional Right Drawer */}
      <div
        className={`flex-1 min-h-0 mx-auto w-full bg-slate-900/95 overflow-hidden flex relative ${
          isExpandedShell ? 'max-w-none rounded-none' : 'max-w-7xl rounded-b-xl'
        }`}
        style={isExpandedShell ? undefined : { maxHeight: 'calc(100vh - 116px)' }}
      >
        {/* Achievement / Reward Toasts */}
        {toasts.length > 0 && (
          <div
            aria-live="polite"
            className="absolute top-4 right-4 z-40 flex flex-col gap-2 w-72 pointer-events-none"
          >
            {toasts.map((t) => {
              const Icon =
                t.icon === 'star'
                  ? Star
                  : t.icon === 'sparkles'
                    ? Sparkles
                    : t.icon === 'coins'
                      ? Coins
                      : t.icon === 'check'
                        ? CheckCircle2
                        : Trophy;
              return (
                <div
                  key={t.id}
                  className="pointer-events-auto sc-anim-slide rounded-xl border border-amber-300/60 bg-slate-900 text-white px-3.5 py-3 shadow-lg flex items-start gap-2.5"
                >
                  <div className="h-8 w-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-white truncate">{t.title}</div>
                    {t.subtitle && (
                      <div className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                        {t.subtitle}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label="Dismiss toast"
                    onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
                    className="text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <div
          ref={stageContainerRef}
          onPointerDown={(e) => {
            const rect = stageContainerRef.current?.getBoundingClientRect();
            if (!rect || rect.width <= 0 || rect.height <= 0) return;
            lastPointerPctRef.current = {
              xPct: ((e.clientX - rect.left) / rect.width) * 100,
              yPct: ((e.clientY - rect.top) / rect.height) * 100,
            };
          }}
          className={`flex-1 min-h-0 relative flex ${
            previewFrame === 'original'
              ? stageCfg.scaleMode === 'stretch' || stageCfg.scaleMode === 'scale'
                ? 'overflow-hidden bg-slate-950'
                : stageCfg.scaleMode === 'fill'
                  ? 'overflow-hidden'
                  : 'overflow-auto items-start p-4 bg-slate-950'
              : previewFrame === 'full'
                ? 'overflow-hidden'
                : 'overflow-auto items-start p-4 bg-slate-950'
          }`}
        >
        {/* Floating Click Text Popups */}
        {floatingPopups.length > 0 && (
          <div
            aria-live="polite"
            data-testid="floating-text-layer"
            className="absolute inset-0 z-50 pointer-events-none overflow-hidden"
          >
            {floatingPopups.map((fp) => (
              <div
                key={fp.id}
                className={`sc-floating-text absolute font-display font-extrabold tracking-tight drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] select-none whitespace-nowrap ${
                  fp.size === 'lg' ? 'text-2xl' : fp.size === 'sm' ? 'text-sm' : 'text-lg'
                }`}
                style={{
                  left: `${fp.xPct}%`,
                  top: `${fp.yPct}%`,
                  color: fp.color,
                }}
              >
                {fp.text}
              </div>
            ))}
          </div>
        )}

        {/* Ambient Scene Weather & Event Particle Bursts */}
        <ParticleOverlay
          ambientEffect={currentScene?.weatherEffect}
          bursts={particleBursts}
          reducedMotion={Boolean(state.settings.reducedMotion)}
        />

        {/* Screen Flash Overlay */}
        {flashOverlay && !state.settings.reducedMotion && (
          <div
            key={flashOverlay.id}
            aria-hidden="true"
            className="absolute inset-0 z-40 pointer-events-none sc-flash-overlay"
            style={{
              backgroundColor: flashOverlay.color,
              animationDuration: `${flashOverlay.durationMs}ms`,
            }}
          />
        )}

          {(() => {
            const isOriginalFill = previewFrame === 'original' && stageCfg.scaleMode === 'fill';
            const isOriginalStretch = previewFrame === 'original' && stageCfg.scaleMode === 'stretch';
            const isOriginalScale = previewFrame === 'original' && stageCfg.scaleMode === 'scale';
            const isOriginalFit = previewFrame === 'original' && stageCfg.scaleMode === 'fit';
            const stretchScaleX =
              isOriginalStretch && stageViewportSize.width > 0
                ? Math.max(0.1, stageViewportSize.width / stageCfg.width)
                : 1;
            const stretchScaleY =
              isOriginalStretch && stageViewportSize.height > 0
                ? Math.max(0.1, stageViewportSize.height / stageCfg.height)
                : 1;
            const isMobilePreviewViewport =
              previewFrame === 'mobile' ||
              previewFrame === 'portrait' ||
              (previewFrame === 'original' &&
                stageViewportSize.width > 0 &&
                stageViewportSize.width <= 900);
            const mobZoom = resolveEffectiveMobileUiZoom(
              stageCfg.width,
              isOriginalScale && isMobilePreviewViewport,
              state.settings.mobileUiScale ?? project.exportPolish?.mobileUiScale,
            );
            const deskZoom = resolveEffectiveDesktopUiZoom(
              isMobilePreviewViewport,
              state.settings.desktopUiScale ?? project.exportPolish?.desktopUiScale,
            );
            const activeScaleUiZoom = isMobilePreviewViewport ? mobZoom : deskZoom;
            const effScaleW = Math.max(320, Math.round(stageCfg.width / activeScaleUiZoom));
            const effScaleH = Math.max(200, Math.round(stageCfg.height / activeScaleUiZoom));
            const uniformScale =
              isOriginalScale && stageViewportSize.width > 0 && stageViewportSize.height > 0
                ? Math.max(
                    0.1,
                    Math.min(
                      stageViewportSize.width / effScaleW,
                      stageViewportSize.height / effScaleH,
                    ),
                  )
                : 1;
            const stageFrameStyle: React.CSSProperties = isOriginalFill
              ? { width: '100%', height: '100%', minHeight: 0 }
              : isOriginalStretch
                ? {
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: `${stageCfg.width}px`,
                    height: `${stageCfg.height}px`,
                    transformOrigin: 'top left',
                    transform: `scale(${stretchScaleX}, ${stretchScaleY})`,
                  }
                : isOriginalScale
                  ? {
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      width: `${effScaleW}px`,
                      height: `${effScaleH}px`,
                      transformOrigin: 'center center',
                      transform: `translate(-50%, -50%) scale(${uniformScale})`,
                    }
                  : isOriginalFit
                    ? {
                        width: `${stageCfg.width}px`,
                        minWidth: `${stageCfg.width}px`,
                        height: `${stageCfg.height}px`,
                        minHeight: `${stageCfg.height}px`,
                      }
                    : previewFrame === 'itch_1280'
                      ? { width: '1280px', maxWidth: '100%', height: '720px', maxHeight: '100%' }
                      : previewFrame === 'tablet'
                        ? { width: '768px', maxWidth: '100%', height: '760px', maxHeight: '100%' }
                        : previewFrame === 'portrait'
                          ? { width: '480px', maxWidth: '100%', height: '820px', maxHeight: '100%' }
                          : previewFrame === 'mobile'
                            ? { width: '390px', maxWidth: '100%', height: '760px', maxHeight: '100%' }
                            : { width: '100%', height: '100%', minHeight: 0 };
            const innerMaxWidth =
              previewFrame === 'original' || stageCfg.scaleMode !== 'fit'
                ? 'none'
                : getResolutionMaxWidth(state.settings.resolution);
            const stageFrameClass =
              isOriginalFill || previewFrame === 'full'
                ? 'flex-1 w-full h-full min-h-0'
                : isOriginalStretch || isOriginalScale
                  ? 'shrink-0'
                  : 'mx-auto rounded-xl border border-slate-700 shadow-2xl shrink-0';

            const underlayImages: SceneWidget[] = [];
            const collectUnderlayImages = (list: SceneWidget[]) => {
              for (const w of list) {
                const ov = state.widgetOverrides[w.id] ?? {};
                const wp = { ...w.props, ...ov };
                if (wp.visible === false) continue;
                if (!isWidgetVisibleForViewport(wp.responsiveVisibility, liveViewportMode)) continue;
                if (
                  wp.visibleCondition &&
                  (wp.visibleCondition.leftPath || isViewportConditionOperator(wp.visibleCondition.operator)) &&
                  !evaluateSingleCondition(wp.visibleCondition, state, project)
                ) {
                  continue;
                }
                if (
                  w.type === 'image' &&
                  wp.imageScreenMode &&
                  wp.imageScreenMode !== 'default' &&
                  wp.imageAsUnderlay !== false
                ) {
                  underlayImages.push({ ...w, props: wp });
                }
                if (w.type !== 'modal' && w.type !== 'sidebar' && w.children?.length) {
                  collectUnderlayImages(w.children);
                }
              }
            };
            collectUnderlayImages(resolvedWidgets);

            return (
              <div
                ref={stageFrameRef}
                data-testid="game-runtime-stage"
                data-preview-frame={previewFrame}
                data-viewport-mode={liveViewportMode}
                data-scale-mode={stageCfg.scaleMode}
                data-glass-theme={glassActive ? 'true' : 'false'}
                className={`sc-stage-root isolate relative min-h-0 overflow-x-hidden overflow-y-auto ${state.settings.reducedMotion ? '' : shakeClass} ${
                  state.settings.highContrast ? 'sc-high-contrast' : ''
                } ${state.settings.reducedMotion ? 'sc-reduced-motion' : ''} ${stageFrameClass}`}
                style={
                  {
                    background: glassStageBg ?? theme.backgroundColor,
                    backgroundColor: theme.backgroundColor,
                    color: theme.textColor,
                    colorScheme: isDarkTheme ? 'dark' : 'light',
                    fontFamily: `"${state.settings.fontFamily}", sans-serif`,
                    '--sc-font-scale': String(getFontSizeScale(state.settings.fontSize)),
                    '--sc-accent': theme.accentColor,
                    '--sc-accent-ink': accentInk,
                    '--sc-bg': theme.backgroundColor,
                    '--sc-surface': theme.surfaceColor,
                    '--sc-text': theme.textColor,
                    '--sc-border': themeBorder,
                    '--sc-track': themeTrack,
                    '--sc-radius': themeRadius,
                    ...stageFrameStyle,
                  } as React.CSSProperties
                }
              >
                {/* Stage-Contained Slide-Out Sidebar Drawer Layer (stays strictly inside Game UI layout) */}
                {(() => {
                  const openSidebarWidgets: Array<{ widget: SceneWidget; effectiveWrap?: TextWrapMode }> = [];
                  const collectOpenSidebars = (list: SceneWidget[], inheritedWrap?: TextWrapMode) => {
                    for (const w of list) {
                      const ov = state.widgetOverrides[w.id] ?? {};
                      const wp = { ...w.props, ...ov };
                      if (wp.visible === false) continue;
                      if (!isWidgetVisibleForViewport(wp.responsiveVisibility, liveViewportMode)) continue;
                      if (
                        wp.visibleCondition &&
                        (wp.visibleCondition.leftPath || isViewportConditionOperator(wp.visibleCondition.operator)) &&
                        !evaluateSingleCondition(wp.visibleCondition, state, project)
                      ) {
                        continue;
                      }
                      const nextWrap: TextWrapMode | undefined = wp.textWrap ?? inheritedWrap;
                      if (w.type === 'sidebar') {
                        const isOpen = resolveSidebarOpenState(w.id, state.openSidebars, Boolean(wp.openByDefault));
                        if (isOpen) {
                          openSidebarWidgets.push({ widget: { ...w, props: wp }, effectiveWrap: nextWrap });
                        }
                      }
                      if (w.children?.length) {
                        collectOpenSidebars(w.children, nextWrap);
                      }
                    }
                  };
                  collectOpenSidebars(resolvedWidgets);
                  if (openSidebarWidgets.length === 0) return null;

                  return (
                    <div
                      data-testid="runtime-sidebar-stage-anchor"
                      className="sticky top-0 left-0 w-full h-0 overflow-visible z-[80] pointer-events-none"
                    >
                      {openSidebarWidgets.map(({ widget: sw, effectiveWrap }) => {
                        const sp = sw.props;
                        const resolvedSbWidth = resolveDynamicSidebarWidth(
                          sp.sidebarWidth,
                          state,
                          project,
                          300,
                        );
                        const sbCfg = resolveSidebarLayoutConfig(sp, resolvedSbWidth);
                        const sidebarTitle =
                          sp.sidebarTitle !== undefined
                            ? resolveTemplateString(sp.sidebarTitle, state, project)
                            : sw.name;
                        const sidebarCustomStyle = getCustomWidgetStyle(
                          sp,
                          { isDark: isDarkTheme, blurPx: glassBlurPx },
                          effectiveWrap,
                          true,
                        );
                        const closeSidebar = () => {
                          audioEngine.playSfx('click');
                          setState((prev) => ({
                            ...prev,
                            openSidebars: { ...(prev.openSidebars ?? {}), [sw.id]: false },
                          }));
                        };
                        return (
                          <div
                            key={`sidebar-portal-${sw.id}`}
                            data-testid="runtime-sidebar-backdrop"
                            data-sidebar-id={sw.id}
                            data-sidebar-side={sbCfg.side}
                            data-text-wrap={effectiveWrap || 'default'}
                            onClick={sbCfg.showBackdrop ? closeSidebar : undefined}
                            className={`absolute top-0 left-0 w-full overflow-hidden flex items-stretch ${sbCfg.justifyClass} ${
                              sbCfg.showBackdrop ? 'bg-slate-950/60 pointer-events-auto' : 'pointer-events-none'
                            }`}
                            style={{ height: 'var(--sc-stage-h, 100%)' }}
                          >
                            <aside
                              role="dialog"
                              aria-modal={sbCfg.showBackdrop ? 'true' : 'false'}
                              aria-label={sidebarTitle || sw.name}
                              data-testid="runtime-sidebar-panel"
                              data-sidebar-id={sw.id}
                              data-sidebar-side={sbCfg.side}
                              data-sidebar-width={sbCfg.widthPx}
                              onClick={(e) => e.stopPropagation()}
                              className={`${sbCfg.animClass} pointer-events-auto h-full flex flex-col shadow-2xl overflow-hidden ${
                                sbCfg.borderEdge === 'left' ? 'border-l' : 'border-r'
                              }`}
                              style={{
                                width: `${sbCfg.widthPx}px`,
                                maxWidth: '92%',
                                backgroundColor: theme.surfaceColor,
                                color: theme.textColor,
                                borderColor: themeBorder,
                                fontFamily: `"${state.settings.fontFamily}", sans-serif`,
                                '--sc-font-scale': String(getFontSizeScale(state.settings.fontSize)),
                                ...sidebarCustomStyle,
                              } as React.CSSProperties}
                            >
                              <div
                                className="px-4 py-3 border-b flex items-center justify-between gap-3 shrink-0"
                                style={{ borderColor: themeBorder }}
                              >
                                <h3 className="text-sm font-bold truncate">{sidebarTitle}</h3>
                                <button
                                  type="button"
                                  data-testid="runtime-sidebar-close"
                                  aria-label="Close sidebar"
                                  onClick={closeSidebar}
                                  className="p-1.5 rounded-md opacity-75 hover:opacity-100 cursor-pointer shrink-0"
                                >
                                  <X className="h-4 w-4" aria-hidden="true" />
                                </button>
                              </div>
                              <div
                                className="flex-1 overflow-y-auto flex flex-col min-h-0"
                                style={{ gap: `${sp.gap ?? 12}px`, padding: `${sp.padding ?? 16}px` }}
                              >
                                {(sw.children ?? []).map((child) => {
                                  const renderedChild = renderWidget(child, false, effectiveWrap);
                                  if (renderedChild === null) return null;
                                  return (
                                    <div key={child.id} className="w-full min-w-0">
                                      {renderedChild}
                                    </div>
                                  );
                                })}
                              </div>
                            </aside>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}

                {underlayImages.map((uw) => {
                  const up = uw.props;
                  const uSrc = resolveTemplateString(up.imageUrl, state, project);
                  const uMode = up.imageScreenMode ?? 'fill';
                  const uFit: React.CSSProperties['objectFit'] =
                    uMode === 'stretch' ? 'fill' : uMode === 'fit' ? 'contain' : 'cover';
                  const uPos = getImageObjectPositionCss(up.imagePosition, 'center');
                  const uFade = buildImageDirectionalFadeCss({
                    bottom: Boolean(up.imageFadeBottom),
                    left: Boolean(up.imageFadeLeft),
                    right: Boolean(up.imageFadeRight),
                    color: up.imageFadeColor || theme.backgroundColor,
                    strength: up.imageFadeStrength,
                  });
                  return (
                    <div
                      key={`underlay-${uw.id}`}
                      data-testid="runtime-image-underlay"
                      data-image-screen-mode={uMode}
                      data-image-fade={uFade ? 'true' : 'false'}
                      className="absolute inset-0 z-0 overflow-hidden pointer-events-none"
                    >
                      {uSrc && (
                        <SafeImage
                          src={uSrc}
                          alt={up.alt || uw.name}
                          style={{ objectFit: uFit, objectPosition: uPos }}
                          className="h-full w-full"
                        />
                      )}
                      {uFade && (
                        <div
                          aria-hidden="true"
                          data-testid="runtime-image-fade"
                          className="absolute inset-0 pointer-events-none"
                          style={{ background: uFade }}
                        />
                      )}
                    </div>
                  );
                })}

                {notice && (
                  <div
                    role="status"
                    className="relative z-10 mb-4 mx-auto rounded-lg border px-4 py-2.5 text-xs font-medium flex items-center justify-between gap-3"
                    style={{
                      maxWidth: innerMaxWidth,
                      borderColor: theme.accentColor,
                      backgroundColor: themeAccentSoft,
                      color: theme.textColor,
                    }}
                  >
                    <span>{notice}</span>
                    <button
                      type="button"
                      onClick={() => setNotice('')}
                      style={{ color: theme.accentColor }}
                      className="font-semibold hover:underline shrink-0 cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                )}

                <div
                  className="relative z-10 mx-auto w-full min-w-0 max-w-full"
                  style={{ maxWidth: innerMaxWidth }}
                >
                  <div
                    key={currentScene?.id ?? 'scene'}
                    data-testid="runtime-scene-content"
                    data-desktop-zoom={!isOriginalScale && Math.abs(deskZoom - 1) > 0.001 ? deskZoom.toFixed(2) : '1'}
                    className={`w-full min-w-0 max-w-full ${
                      liveViewportMode === 'mobile_portrait' ? 'p-3.5 space-y-3.5 pb-10' : 'p-5 sm:p-6 space-y-4 pb-10'
                    } ${
                      state.settings.reducedMotion ? '' : getSceneTransitionClass(currentScene?.transition)
                    }`}
                    style={
                      !isOriginalScale && Math.abs(deskZoom - 1) > 0.001
                        ? ({ zoom: deskZoom } as React.CSSProperties)
                        : undefined
                    }
                  >
                    {resolvedWidgets.map((w) => {
                      const rendered = renderWidget(w);
                      if (rendered === null) return null;
                      const rootStickyStyle = resolveStickyWidgetStyle(
                        w.props,
                        state.widgetOverrides[w.id],
                      );
                      return (
                        <div
                          key={w.id}
                          data-widget-id={w.id}
                          data-testid={`runtime-widget-${w.id}`}
                          data-sticky-position={
                            rootStickyStyle
                              ? (state.widgetOverrides[w.id]?.stickyPosition ?? w.props.stickyPosition)
                              : undefined
                          }
                          className="w-full min-w-0 max-w-full"
                          style={rootStickyStyle}
                        >
                          {rendered}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Full-Viewport Modal / Popup Box Overlay Portal (outside transformed/scrolling stage) */}
        {(() => {
          const openModalWidgets: Array<{ widget: SceneWidget; effectiveWrap?: TextWrapMode }> = [];
          const collectOpenModals = (list: SceneWidget[], inheritedWrap?: TextWrapMode) => {
            for (const w of list) {
              const ov = state.widgetOverrides[w.id] ?? {};
              const wp = { ...w.props, ...ov };
              if (wp.visible === false) continue;
              if (!isWidgetVisibleForViewport(wp.responsiveVisibility, liveViewportMode)) continue;
              if (
                wp.visibleCondition &&
                (wp.visibleCondition.leftPath || isViewportConditionOperator(wp.visibleCondition.operator)) &&
                !evaluateSingleCondition(wp.visibleCondition, state, project)
              ) {
                continue;
              }
              const nextWrap: TextWrapMode | undefined = wp.textWrap ?? inheritedWrap;
              if (w.type === 'modal') {
                const isOpen =
                  w.id in state.openModals ? state.openModals[w.id] : Boolean(wp.openByDefault);
                if (isOpen) {
                  openModalWidgets.push({ widget: { ...w, props: wp }, effectiveWrap: nextWrap });
                }
              }
              if (w.children?.length) {
                collectOpenModals(w.children, nextWrap);
              }
            }
          };
          collectOpenModals(resolvedWidgets);

          return openModalWidgets.map(({ widget: mw, effectiveWrap }) => {
            const mp = mw.props;
            const mAlign = mp.modalAlign ?? 'center';
            const alignClass =
              mAlign === 'top'
                ? 'items-start pt-10'
                : mAlign === 'bottom'
                  ? 'items-end pb-10'
                  : 'items-center';
            const modalCustomStyle = getCustomWidgetStyle(
              mp,
              { isDark: isDarkTheme, blurPx: glassBlurPx },
              effectiveWrap,
              true,
            );
            return (
              <div
                key={`modal-portal-${mw.id}`}
                role="dialog"
                aria-modal="true"
                aria-label={mp.modalTitle || mw.name}
                data-testid="runtime-modal-backdrop"
                data-modal-align={mAlign}
                data-text-wrap={effectiveWrap || 'default'}
                className={`fixed inset-0 z-[90] bg-slate-950/70 flex justify-center p-4 ${alignClass}`}
              >
                <div
                  data-testid="runtime-modal-card"
                  className="sc-anim-pop w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden"
                  style={{
                    backgroundColor: theme.surfaceColor,
                    color: theme.textColor,
                    borderColor: themeBorder,
                    borderRadius: themeRadius,
                    ...modalCustomStyle,
                  }}
                >
                  <div
                    className="px-5 py-3.5 border-b flex items-center justify-between gap-3"
                    style={{ borderColor: themeBorder }}
                  >
                    <h3 className="text-sm font-bold">{mp.modalTitle || mw.name}</h3>
                    <button
                      type="button"
                      aria-label="Close popup"
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          openModals: { ...prev.openModals, [mw.id]: false },
                        }))
                      }
                      className="p-1 rounded-md opacity-70 hover:opacity-100 cursor-pointer"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <div
                    className="flex flex-col max-h-[75vh] overflow-y-auto"
                    style={{ gap: `${mp.gap ?? 12}px`, padding: `${mp.padding ?? 20}px` }}
                  >
                    {(mw.children ?? []).map((child) => {
                      const renderedChild = renderWidget(child, false, effectiveWrap);
                      if (renderedChild === null) return null;
                      return (
                        <div key={child.id} className="w-full min-w-0">
                          {renderedChild}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          });
        })()}

        {/* Custom Theme-Styled Dropdown Popup Overlay */}
        {openSelectWidgetId && (() => {
          const findSelectWidget = (list: SceneWidget[]): SceneWidget | null => {
            for (const w of list) {
              if (w.id === openSelectWidgetId && w.type === 'select') return w;
              if (w.children?.length) {
                const nested = findSelectWidget(w.children);
                if (nested) return nested;
              }
            }
            return null;
          };
          const targetSelect = findSelectWidget(resolvedWidgets);
          if (!targetSelect) return null;
          const sp = { ...targetSelect.props, ...(state.widgetOverrides[targetSelect.id] ?? {}) };
          const normPath = normalizeBindPath(sp.bindPath);
          const curVal = String(
            (normPath
              ? resolvePathValue(normPath, state, project)
              : (localInputValues[targetSelect.id] ?? '')) ?? '',
          );
          const rawOpts = resolveDynamicSelectOptions(sp, state, project);
          const needsPlaceholder =
            curVal === '' && rawOpts.length > 0 && !rawOpts.some((opt) => opt.value === '');
          const optsList = needsPlaceholder
            ? [{ label: '— Select —', value: '' }, ...rawOpts]
            : rawOpts;
          const selectTitle = sp.fieldLabel || targetSelect.name || 'Select Option';
          return (
            <div
              role="presentation"
              data-testid="runtime-select-backdrop"
              onClick={() => setOpenSelectWidgetId(null)}
              className="fixed inset-0 z-[120] bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
            >
              <div
                role="listbox"
                aria-label={selectTitle}
                data-testid="runtime-select-popup"
                onClick={(e) => e.stopPropagation()}
                className="sc-anim-pop w-full max-w-md max-h-[78vh] flex flex-col border shadow-2xl overflow-hidden"
                style={{
                  backgroundColor: glassActive
                    ? applyBackgroundOpacity(theme.surfaceColor, isDarkTheme ? 82 : 88)
                    : theme.surfaceColor,
                  color: theme.textColor,
                  borderColor: themeBorder,
                  borderRadius: themeRadius,
                  fontFamily: `"${state.settings.fontFamily}", system-ui, sans-serif`,
                  ...(glassActive
                    ? { backdropFilter: `blur(${glassBlurPx}px)`, WebkitBackdropFilter: `blur(${glassBlurPx}px)` }
                    : {}),
                }}
              >
                <div
                  className="px-4 py-3 border-b flex items-center justify-between gap-2"
                  style={{ borderColor: themeBorder }}
                >
                  <span className="text-sm font-bold truncate">{selectTitle}</span>
                  <button
                    type="button"
                    onClick={() => setOpenSelectWidgetId(null)}
                    className="px-2 py-1 rounded-md text-xs font-semibold opacity-75 hover:opacity-100 cursor-pointer"
                  >
                    Close
                  </button>
                </div>
                <div className="p-2 flex flex-col gap-1 overflow-y-auto">
                  {optsList.map((opt, idx) => {
                    const isSelected = String(opt.value) === curVal;
                    return (
                      <button
                        key={`${opt.value}-${idx}`}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        data-testid={`runtime-select-option-${idx}`}
                        onClick={() => {
                          handleInputChange(targetSelect, opt.value);
                          setOpenSelectWidgetId(null);
                        }}
                        style={
                          isSelected
                            ? {
                                backgroundColor: theme.accentColor,
                                color: accentInk,
                                borderRadius: `calc(${themeRadius} - 2px)`,
                              }
                            : {
                                borderRadius: `calc(${themeRadius} - 2px)`,
                              }
                        }
                        className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 text-sm text-left cursor-pointer transition-colors ${
                          isSelected ? 'font-bold' : 'font-medium hover:bg-slate-500/15'
                        }`}
                      >
                        <span className="flex-1 min-w-0 break-words">{opt.label}</span>
                        {isSelected && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })()}

        {/* CG Gallery Full-Screen Lightbox */}
        {lightboxCg && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={lightboxCg.title}
            className="fixed inset-0 z-[95] bg-slate-950/90 flex items-center justify-center p-6"
            onClick={() => setLightboxCg(null)}
          >
            <div
              className="max-w-4xl w-full rounded-2xl border border-slate-700 bg-slate-900 text-slate-100 overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-bold truncate">{lightboxCg.title}</div>
                  {lightboxCg.caption && <div className="text-xs text-slate-400 truncate">{lightboxCg.caption}</div>}
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxCg(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                  aria-label="Close CG lightbox"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="bg-black flex items-center justify-center max-h-[75vh] overflow-hidden">
                <SafeImage
                  src={lightboxCg.imageUrl}
                  alt={lightboxCg.title}
                  className="max-h-[75vh] w-auto object-contain"
                />
              </div>
            </div>
          </div>
        )}

        {/* Reading & Accessibility Quick Drawer */}
        {activeDrawer === 'accessibility' && (
          <aside
            data-testid="accessibility-drawer"
            className="w-80 lg:w-96 shrink-0 border-l border-slate-800 bg-slate-950 text-slate-100 flex flex-col overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                Reading & Accessibility
              </span>
              <button
                type="button"
                onClick={() => setActiveDrawer('none')}
                className="text-slate-400 hover:text-white cursor-pointer"
                aria-label="Close accessibility drawer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
              {availableThemes.length > 1 && (
                <div data-testid="runtime-theme-switcher">
                  <div className="font-semibold text-slate-300 mb-1.5">Color Theme</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {availableThemes.map((gt) => {
                      const isActive =
                        state.settings.activeThemeId === gt.id ||
                        (!state.settings.activeThemeId &&
                          gt.theme.accentColor === theme.accentColor &&
                          gt.theme.backgroundColor === theme.backgroundColor);
                      return (
                        <button
                          key={gt.id}
                          type="button"
                          data-testid={`runtime-theme-opt-${gt.id}`}
                          onClick={() =>
                            setState((prev) => ({
                              ...prev,
                              settings: { ...prev.settings, activeThemeId: gt.id },
                            }))
                          }
                          style={
                            isActive
                              ? {
                                  backgroundColor: gt.theme.accentColor,
                                  color: getContrastTextColor(gt.theme.accentColor),
                                  borderColor: gt.theme.accentColor,
                                }
                              : undefined
                          }
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-[11px] font-semibold cursor-pointer truncate ${
                            isActive
                              ? ''
                              : 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                          }`}
                        >
                          <span
                            className="h-3 w-3 rounded-full border border-white/25 shrink-0"
                            style={{
                              background: `linear-gradient(135deg, ${gt.theme.backgroundColor} 50%, ${gt.theme.accentColor} 50%)`,
                            }}
                            aria-hidden="true"
                          />
                          <span className="truncate">{gt.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-2.5">
                <div>
                  <label htmlFor="a11y-drawer-font" className="block font-semibold text-slate-300 mb-1">
                    Font Type
                  </label>
                  <select
                    id="a11y-drawer-font"
                    value={state.settings.fontFamily}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        settings: {
                          ...prev.settings,
                          fontFamily: e.target.value as GameRuntimeState['settings']['fontFamily'],
                        },
                      }))
                    }
                    className="w-full rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-100"
                  >
                    {resolveSelectWidgetOptions('settings.fontFamily', undefined, project).map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="a11y-drawer-res" className="block font-semibold text-slate-300 mb-1">
                    Screen Resolution
                  </label>
                  <select
                    id="a11y-drawer-res"
                    data-testid="a11y-drawer-res"
                    value={
                      SCREEN_RESOLUTION_OPTIONS.some((o) => o.value === state.settings.resolution)
                        ? state.settings.resolution
                        : resolveBaselineResolutionPreset(project)
                    }
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        settings: {
                          ...prev.settings,
                          resolution: e.target.value as GameRuntimeState['settings']['resolution'],
                        },
                      }))
                    }
                    className="w-full rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-100"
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
                  <label htmlFor="a11y-drawer-scale" className="block font-semibold text-slate-300 mb-1">
                    Screen Scaling
                  </label>
                  <select
                    id="a11y-drawer-scale"
                    data-testid="a11y-drawer-scale"
                    value={state.settings.screenScaleMode ?? stageCfg.scaleMode}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        settings: {
                          ...prev.settings,
                          screenScaleMode: e.target.value as GameRuntimeState['settings']['screenScaleMode'],
                        },
                      }))
                    }
                    className="w-full rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-100"
                  >
                    {SCREEN_SCALE_MODE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                {(() => {
                  const deskZoomState = getDesktopUiScaleSliderState(
                    state.settings.desktopUiScale ?? project.exportPolish?.desktopUiScale,
                  );
                  const mobZoomState = getMobileUiScaleSliderState(
                    state.settings.mobileUiScale ?? project.exportPolish?.mobileUiScale,
                    stageCfg.width,
                  );
                  return (
                    <div className="space-y-2.5 pt-1">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <label htmlFor="a11y-drawer-deskscale" className="font-semibold text-slate-300">
                            Desktop UI &amp; Font Zoom
                          </label>
                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              data-testid="a11y-drawer-deskscale-val"
                              className="font-mono text-slate-300 tabular-nums text-[11px]"
                            >
                              {deskZoomState.displayLabel}
                            </span>
                            {!deskZoomState.isDefault && (
                              <button
                                type="button"
                                data-testid="a11y-drawer-deskscale-reset"
                                onClick={() =>
                                  setState((prev) => ({
                                    ...prev,
                                    settings: { ...prev.settings, desktopUiScale: '1' },
                                  }))
                                }
                                style={{ color: theme.accentColor }}
                                className="text-[11px] font-bold hover:underline cursor-pointer"
                              >
                                Reset
                              </button>
                            )}
                          </div>
                        </div>
                        <input
                          id="a11y-drawer-deskscale"
                          data-testid="a11y-drawer-deskscale"
                          type="range"
                          min={0.8}
                          max={2.2}
                          step={0.05}
                          value={deskZoomState.value}
                          onChange={(e) => {
                            const nv = Number(e.target.value);
                            const nextVal = Math.abs(nv - 1) < 0.001 ? '1' : nv.toFixed(2);
                            setState((prev) => ({
                              ...prev,
                              settings: { ...prev.settings, desktopUiScale: nextVal },
                            }));
                          }}
                          style={{ accentColor: theme.accentColor }}
                          className="w-full cursor-pointer"
                        />
                        <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 tabular-nums">
                          <span>0.80×</span>
                          <span>1.00×</span>
                          <span>1.50×</span>
                          <span>2.20×</span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <label htmlFor="a11y-drawer-mobscale" className="font-semibold text-slate-300">
                            Mobile UI &amp; Font Zoom
                          </label>
                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              data-testid="a11y-drawer-mobscale-val"
                              className="font-mono text-slate-300 tabular-nums text-[11px]"
                            >
                              {mobZoomState.displayLabel}
                            </span>
                            {!mobZoomState.isAuto && (
                              <button
                                type="button"
                                data-testid="a11y-drawer-mobscale-reset"
                                onClick={() =>
                                  setState((prev) => ({
                                    ...prev,
                                    settings: { ...prev.settings, mobileUiScale: 'auto' },
                                  }))
                                }
                                style={{ color: theme.accentColor }}
                                className="text-[11px] font-bold hover:underline cursor-pointer"
                              >
                                Auto
                              </button>
                            )}
                          </div>
                        </div>
                        <input
                          id="a11y-drawer-mobscale"
                          data-testid="a11y-drawer-mobscale"
                          type="range"
                          min={1}
                          max={2.5}
                          step={0.05}
                          value={mobZoomState.value}
                          onChange={(e) => {
                            const nv = Number(e.target.value);
                            const nextVal = Math.abs(nv - 1) < 0.001 ? '1' : nv.toFixed(2);
                            setState((prev) => ({
                              ...prev,
                              settings: { ...prev.settings, mobileUiScale: nextVal },
                            }));
                          }}
                          style={{ accentColor: theme.accentColor }}
                          className="w-full cursor-pointer"
                        />
                        <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 tabular-nums">
                          <span>1.00×</span>
                          <span>1.50×</span>
                          <span>2.00×</span>
                          <span>2.50×</span>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-800">
                {(
                  [
                    ['masterVolume', 'Master Volume'],
                    ['bgmVolume', 'Music Volume'],
                    ['sfxVolume', 'Sound Effects Volume'],
                  ] as const
                ).map(([volKey, volLabel]) => (
                  <div key={volKey} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label htmlFor={`a11y-drawer-${volKey}`} className="font-semibold text-slate-300">
                        {volLabel}
                      </label>
                      <span className="font-mono text-slate-400 tabular-nums">{state.settings[volKey]}</span>
                    </div>
                    <input
                      id={`a11y-drawer-${volKey}`}
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={state.settings[volKey]}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          settings: { ...prev.settings, [volKey]: Number(e.target.value) },
                        }))
                      }
                      style={{ accentColor: theme.accentColor }}
                      className="w-full cursor-pointer"
                    />
                  </div>
                ))}
              </div>

              <div>
                <div className="font-semibold text-slate-300 mb-1.5">Text Size</div>
                <div className="grid grid-cols-4 gap-1">
                  {(
                    [
                      ['small', 'Small'],
                      ['medium', 'Normal'],
                      ['large', 'Large'],
                      ['xlarge', 'XL'],
                    ] as const
                  ).map(([sz, lbl]) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() =>
                        setState((prev) => ({ ...prev, settings: { ...prev.settings, fontSize: sz } }))
                      }
                      style={
                        state.settings.fontSize === sz
                          ? { backgroundColor: theme.accentColor, color: accentInk }
                          : undefined
                      }
                      className={`py-1.5 rounded-md font-semibold cursor-pointer ${
                        state.settings.fontSize === sz
                          ? ''
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="font-semibold text-slate-300 mb-1.5">Dialogue Text Speed</div>
                <div className="grid grid-cols-4 gap-1">
                  {(
                    [
                      ['slow', 'Slow'],
                      ['normal', 'Normal'],
                      ['fast', 'Fast'],
                      ['instant', 'Instant'],
                    ] as const
                  ).map(([sp, lbl]) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() =>
                        setState((prev) => ({ ...prev, settings: { ...prev.settings, textSpeed: sp } }))
                      }
                      style={
                        (state.settings.textSpeed ?? 'normal') === sp
                          ? { backgroundColor: theme.accentColor, color: accentInk }
                          : undefined
                      }
                      className={`py-1.5 rounded-md font-semibold cursor-pointer ${
                        (state.settings.textSpeed ?? 'normal') === sp
                          ? ''
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-300">Auto-Play Advance Delay</span>
                  <span className="font-mono text-slate-400 tabular-nums">
                    {(state.settings.autoPlayDelaySec ?? 2.5).toFixed(1)}s
                  </span>
                </div>
                <input
                  type="range"
                  min={0.8}
                  max={6}
                  step={0.2}
                  value={state.settings.autoPlayDelaySec ?? 2.5}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      settings: { ...prev.settings, autoPlayDelaySec: Number(e.target.value) },
                    }))
                  }
                  style={{ accentColor: theme.accentColor }}
                  className="w-full cursor-pointer"
                />
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setAutoPlayDialogue((v) => !v)}
                    style={
                      autoPlayDialogue
                        ? { backgroundColor: theme.accentColor, color: accentInk }
                        : undefined
                    }
                    className={`flex-1 py-1.5 rounded-md font-semibold cursor-pointer ${
                      autoPlayDialogue ? '' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    Auto-Play: {autoPlayDialogue ? 'On' : 'Off'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSkipDialogue((v) => !v)}
                    className={`flex-1 py-1.5 rounded-md font-semibold cursor-pointer ${
                      skipDialogue ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    Skip: {skipDialogue ? 'On' : 'Off'}
                  </button>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800 space-y-2.5">
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="text-slate-200 font-medium">High-Contrast Mode</span>
                  <input
                    type="checkbox"
                    checked={Boolean(state.settings.highContrast)}
                    style={{ accentColor: theme.accentColor }}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        settings: { ...prev.settings, highContrast: e.target.checked },
                      }))
                    }
                  />
                </label>
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="text-slate-200 font-medium">Reduce Motion & Particles</span>
                  <input
                    type="checkbox"
                    checked={Boolean(state.settings.reducedMotion)}
                    style={{ accentColor: theme.accentColor }}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        settings: { ...prev.settings, reducedMotion: e.target.checked },
                      }))
                    }
                  />
                </label>
              </div>
            </div>
          </aside>
        )}

        {/* Interactive Playtest State Editor & JSON Inspector Drawer */}
        {activeDrawer === 'data' && (
          <aside
            data-testid="state-editor-drawer"
            className="w-80 lg:w-96 shrink-0 border-l border-slate-800 bg-slate-950 text-slate-100 flex flex-col overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                Playtest State Editor
              </span>
              <button
                type="button"
                onClick={() => setActiveDrawer('none')}
                className="text-slate-400 hover:text-white cursor-pointer"
                aria-label="Close state editor"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="px-3 py-2 border-b border-slate-800 flex items-center gap-1 text-[11px]">
              <button
                type="button"
                onClick={() => setDataInspectorTab('editor')}
                className={`px-2.5 py-1 rounded font-semibold cursor-pointer ${
                  dataInspectorTab === 'editor' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Live Editor
              </button>
              <button
                type="button"
                data-testid="checkpoints-tab"
                onClick={() => setDataInspectorTab('checkpoints')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded font-semibold cursor-pointer ${
                  dataInspectorTab === 'checkpoints' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Bookmark className="h-3 w-3" aria-hidden="true" />
                Checkpoints ({checkpoints.length})
              </button>
              <button
                type="button"
                onClick={() => setDataInspectorTab('json')}
                className={`px-2.5 py-1 rounded font-semibold cursor-pointer ${
                  dataInspectorTab === 'json' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Raw JSON
              </button>
            </div>

            {dataInspectorTab === 'editor' ? (
              <div className="flex-1 overflow-y-auto p-3.5 space-y-4 text-xs">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    <span>In-Game Date</span>
                    <span className="font-mono text-slate-200 tabular-nums">{state.currentDateIso}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      data-testid="playtest-advance-1-day"
                      onClick={() => {
                        const prev = stateRef.current;
                        const nextDate = advanceCalendarDay(prev.currentDateIso, 1);
                        const nextState = { ...prev, currentDateIso: nextDate };
                        stateRef.current = nextState;
                        setState(nextState);
                        fireTrigger('on_date_change', {}, nextState);
                      }}
                      className="flex-1 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer"
                    >
                      +1 Day
                    </button>
                    {project.offlineProgress?.enabled && (
                      <button
                        type="button"
                        data-testid="simulate-offline-1h-btn"
                        onClick={() => {
                          const nowMs = Date.now();
                          const calc = calculateOfflineProgress(
                            project,
                            stateRef.current,
                            nowMs - 3600 * 1000,
                            nowMs,
                          );
                          if (calc.eligible) {
                            setOfflineReward(calc);
                          } else {
                            setNotice('Offline earnings rate is currently 0 — check Systems & Export.');
                          }
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-blue-600/25 hover:bg-blue-600/40 text-blue-200 border border-blue-500/40 font-semibold cursor-pointer whitespace-nowrap"
                        title="Preview the Offline Idle Progress modal as if the player returned after 1 hour"
                      >
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        Simulate 1h Away
                      </button>
                    )}
                    <button
                      type="button"
                      data-testid="playtest-advance-7-days"
                      onClick={() => {
                        const prev = stateRef.current;
                        const nextDate = advanceCalendarDay(prev.currentDateIso, 7);
                        const nextState = { ...prev, currentDateIso: nextDate };
                        stateRef.current = nextState;
                        setState(nextState);
                        fireTrigger('on_date_change', {}, nextState);
                      }}
                      className="flex-1 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer"
                    >
                      +7 Days
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Live Variables (Edit to test unlock rules)
                  </div>
                  {Object.entries(state.data.variables).map(([key, val]) => (
                    <div key={key} className="rounded-lg border border-slate-800 bg-slate-900/70 p-2 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] text-blue-300 truncate">{key}</span>
                        {typeof val === 'number' && (
                          <button
                            type="button"
                            onClick={() => {
                              const next = {
                                ...state,
                                data: {
                                  ...state.data,
                                  variables: { ...state.data.variables, [key]: val + 1000 },
                                },
                              };
                              const autoAch = evaluateAutoAchievements(next, project);
                              setState(autoAch.nextState);
                              if (autoAch.toasts.length > 0) {
                                setToasts((prev) => [...prev, ...autoAch.toasts].slice(-4));
                              }
                            }}
                            className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-mono text-emerald-300 cursor-pointer"
                          >
                            +1000
                          </button>
                        )}
                      </div>
                      {typeof val === 'boolean' ? (
                        <button
                          type="button"
                          onClick={() => {
                            const next = {
                              ...state,
                              data: {
                                ...state.data,
                                variables: { ...state.data.variables, [key]: !val },
                              },
                            };
                            const autoAch = evaluateAutoAchievements(next, project);
                            setState(autoAch.nextState);
                          }}
                          className={`px-2.5 py-1 rounded text-[11px] font-mono font-semibold cursor-pointer ${
                            val ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {String(val)}
                        </button>
                      ) : (
                        <input
                          type={typeof val === 'number' ? 'number' : 'text'}
                          value={String(val)}
                          aria-label={`Edit variable ${key}`}
                          onChange={(e) => {
                            const raw = e.target.value;
                            const parsed = typeof val === 'number' ? (raw === '' ? 0 : Number(raw)) : raw;
                            const next = {
                              ...state,
                              data: {
                                ...state.data,
                                variables: { ...state.data.variables, [key]: parsed },
                              },
                            };
                            const autoAch = evaluateAutoAchievements(next, project);
                            setState(autoAch.nextState);
                            if (autoAch.toasts.length > 0) {
                              setToasts((prev) => [...prev, ...autoAch.toasts].slice(-4));
                            }
                          }}
                          className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] font-mono text-slate-100"
                        />
                      )}
                    </div>
                  ))}

                  <div className="pt-1 flex items-center gap-1.5">
                    <input
                      type="text"
                      value={newVarName}
                      onChange={(e) => setNewVarName(e.target.value)}
                      placeholder="newVar"
                      className="flex-1 min-w-0 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-mono text-slate-100"
                    />
                    <input
                      type="text"
                      value={newVarValue}
                      onChange={(e) => setNewVarValue(e.target.value)}
                      placeholder="value"
                      className="w-20 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-mono text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const cleanKey = newVarName.trim().replace(/[^a-zA-Z0-9_]/g, '');
                        if (!cleanKey) return;
                        const num = Number(newVarValue);
                        const castVal =
                          newVarValue === 'true'
                            ? true
                            : newVarValue === 'false'
                              ? false
                              : newVarValue.trim() !== '' && Number.isFinite(num)
                                ? num
                                : newVarValue;
                        setState((prev) => ({
                          ...prev,
                          data: {
                            ...prev.data,
                            variables: { ...prev.data.variables, [cleanKey]: castVal },
                          },
                        }));
                        setNewVarName('');
                        setNewVarValue('');
                      }}
                      className="p-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
                      aria-label="Add live variable"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {(project.achievements ?? []).length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      Achievements (Toggle Unlock)
                    </div>
                    {(project.achievements ?? []).map((ach) => {
                      const unlocked = Boolean(state.unlockedAchievements?.[ach.id]);
                      return (
                        <div
                          key={ach.id}
                          className="flex items-center justify-between gap-2 rounded border border-slate-800 bg-slate-900/60 px-2.5 py-1.5"
                        >
                          <span className="text-[11px] text-slate-200 truncate">{ach.title}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setState((prev) => {
                                const nextMap = { ...(prev.unlockedAchievements ?? {}) };
                                if (unlocked) {
                                  delete nextMap[ach.id];
                                } else {
                                  nextMap[ach.id] = new Date().toISOString();
                                }
                                return { ...prev, unlockedAchievements: nextMap };
                              })
                            }
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold shrink-0 cursor-pointer ${
                              unlocked ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                            }`}
                          >
                            {unlocked ? 'Unlocked' : 'Unlock'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : dataInspectorTab === 'checkpoints' ? (
              <div className="flex-1 overflow-y-auto p-3.5 space-y-4 text-xs" data-testid="checkpoints-panel">
                <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3 space-y-2.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-300">
                    Pin Playtest Checkpoint
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Snapshot the exact scene, variables, dialogue node, inventory, and achievements so you can jump back here anytime while testing branches.
                  </p>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      data-testid="checkpoint-name-input"
                      value={checkpointName}
                      onChange={(e) => setCheckpointName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          const cp = createPlaytestCheckpoint(checkpointName, state, project);
                          setCheckpoints(savePlaytestCheckpoint(project.id, cp));
                          setCheckpointName('');
                          setNotice(`Pinned checkpoint "${cp.name}".`);
                        }
                      }}
                      placeholder={`e.g., Before ${currentScene?.name ?? 'Choice'}`}
                      className="flex-1 min-w-0 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500"
                    />
                    <button
                      type="button"
                      data-testid="pin-checkpoint-btn"
                      onClick={() => {
                        const cp = createPlaytestCheckpoint(checkpointName, state, project);
                        setCheckpoints(savePlaytestCheckpoint(project.id, cp));
                        setCheckpointName('');
                        setNotice(`Pinned checkpoint "${cp.name}".`);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shrink-0 cursor-pointer"
                    >
                      <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                      Pin
                    </button>
                  </div>
                </div>

                {checkpoints.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-800 bg-slate-900/40 p-6 text-center text-[11px] text-slate-400">
                    No playtest checkpoints pinned yet. Pin a state snapshot above to test alternate dialogue choices and endings in one click.
                  </div>
                ) : (
                  <div className="space-y-2" data-testid="checkpoints-list">
                    {checkpoints.map((cp) => (
                      <div
                        key={cp.id}
                        data-testid={`checkpoint-item-${cp.id}`}
                        className="rounded-xl border border-slate-800 bg-slate-900/80 p-3 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-100 truncate">{cp.name}</div>
                            <div className="text-[11px] text-blue-300 mt-0.5 truncate">
                              Scene: {cp.sceneName}
                            </div>
                          </div>
                          <button
                            type="button"
                            aria-label={`Delete checkpoint ${cp.name}`}
                            onClick={() => setCheckpoints(deletePlaytestCheckpoint(project.id, cp.id))}
                            className="p-1 text-slate-500 hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <div className="text-[10px] font-mono text-slate-400 tabular-nums">
                          {cp.summary}
                        </div>
                        <button
                          type="button"
                          data-testid="restore-checkpoint-btn"
                          onClick={() => {
                            clearPendingWaitTimers();
                            const restored = JSON.parse(JSON.stringify(cp.state)) as GameRuntimeState;
                            lastSceneEnteredRef.current = restored.currentSceneId;
                            setState(restored);
                            setNotice(`Restored checkpoint "${cp.name}" (${cp.sceneName}).`);
                          }}
                          className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-emerald-600/90 hover:bg-emerald-500 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          <RotateCcw className="h-3 w-3" aria-hidden="true" />
                          Jump to Checkpoint
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <pre className="flex-1 overflow-auto p-4 text-[11px] font-mono leading-relaxed text-emerald-300">
                {JSON.stringify(
                  {
                    currentSceneId: state.currentSceneId,
                    currentDateIso: state.currentDateIso,
                    variables: state.data.variables,
                    arrays: Object.fromEntries(
                      Object.entries(state.data.arrays).map(([k, v]) => [k, `${v.length} items`]),
                    ),
                    playerGroup: state.data.arrays.playerGroup ?? [],
                    dictionaries: state.data.dictionaries,
                    unlockedAchievements: state.unlockedAchievements ?? {},
                    activeTabs: state.activeTabs,
                    openModals: state.openModals,
                    openSidebars: state.openSidebars ?? {},
                    openCollapsibles: state.openCollapsibles ?? {},
                  },
                  null,
                  2,
                )}
              </pre>
            )}
          </aside>
        )}

        {/* Live Visual Event Debugger Drawer */}
        {activeDrawer === 'debugger' && (
          <aside
            data-testid="event-debugger-drawer"
            className="w-80 lg:w-96 shrink-0 border-l border-slate-200 bg-slate-950 text-slate-100 flex flex-col overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                Visual Event Debugger
              </span>
              <div className="flex items-center gap-2">
                {traces.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setTraces([])}
                    className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveDrawer('none')}
                  className="text-slate-400 hover:text-white cursor-pointer"
                  aria-label="Close event debugger"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-slate-800/80">
              {traces.length === 0 ? (
                <div className="p-5 text-xs text-slate-400 leading-relaxed">
                  Click buttons, images, list items, or press shortcut keys (like{' '}
                  <span className="font-mono text-slate-200">Escape</span>) to watch scene and
                  global Event Sheet rules fire in real time.
                </div>
              ) : (
                traces.map((tr) => (
                  <div key={tr.id} className="px-4 py-3 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span
                        className={`font-semibold uppercase tracking-wide ${
                          tr.scope === 'global' ? 'text-amber-400' : 'text-blue-400'
                        }`}
                      >
                        {tr.scope}
                      </span>
                      <span className="font-mono text-slate-500 tabular-nums">{tr.timestamp}</span>
                    </div>
                    <div className="text-xs font-semibold text-white">{tr.eventName}</div>
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-slate-400 truncate">{tr.triggerLabel}</span>
                      <span
                        className={`font-mono font-semibold shrink-0 ${
                          tr.outcome === 'ran_then'
                            ? 'text-emerald-400'
                            : tr.outcome === 'ran_else'
                              ? 'text-amber-400'
                              : 'text-slate-500'
                        }`}
                      >
                        {tr.outcome === 'ran_then'
                          ? 'PASS'
                          : tr.outcome === 'ran_else'
                            ? 'ELSE'
                            : 'SKIP'}
                      </span>
                    </div>
                    {tr.actionsSummary.length > 0 && (
                      <div className="pt-1 text-[11px] font-mono text-slate-300 space-y-0.5">
                        {tr.actionsSummary.map((act, idx) => (
                          <div key={idx} className="truncate">
                            → {act}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </aside>
        )}

        {/* Player Dialogue Backlog & Activity History Drawer */}
        {activeDrawer === 'history' && (
          <aside
            data-testid="history-log-drawer"
            className="w-80 lg:w-96 shrink-0 border-l border-slate-200 bg-slate-950 text-slate-100 flex flex-col overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                Dialogue &amp; Activity Log
              </span>
              <div className="flex items-center gap-2">
                {(state.historyLog?.length ?? 0) > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setState((prev) => {
                        const next = { ...prev, historyLog: [] };
                        stateRef.current = next;
                        return next;
                      })
                    }
                    className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveDrawer('none')}
                  className="text-slate-400 hover:text-white cursor-pointer"
                  aria-label="Close history log"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="px-3 py-2 border-b border-slate-800 flex items-center gap-1 text-[11px]">
              {(['all', 'dialogue', 'events'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setHistoryFilter(tab)}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                    historyFilter === tab
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab === 'all' ? 'All' : tab === 'dialogue' ? 'Dialogue' : 'Notices & Rewards'}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-slate-800/80">
              {(() => {
                const entries = (state.historyLog ?? [])
                  .filter((e) =>
                    historyFilter === 'all'
                      ? true
                      : historyFilter === 'dialogue'
                        ? e.kind === 'dialogue' || e.kind === 'choice'
                        : e.kind === 'notice' || e.kind === 'achievement',
                  )
                  .slice()
                  .reverse();
                if (entries.length === 0) {
                  return (
                    <div className="p-5 text-xs text-slate-400 leading-relaxed">
                      Spoken dialogue lines, player choices, notifications, and unlocked achievements will appear here automatically.
                    </div>
                  );
                }
                return entries.map((entry) => (
                  <div key={entry.id} className="px-4 py-3 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[10px]">
                      <span
                        className={`font-bold uppercase tracking-wide ${
                          entry.kind === 'dialogue'
                            ? 'text-blue-400'
                            : entry.kind === 'choice'
                              ? 'text-emerald-400'
                              : entry.kind === 'achievement'
                                ? 'text-amber-400'
                                : 'text-slate-400'
                        }`}
                      >
                        {entry.speaker || entry.kind}
                      </span>
                      <span className="font-mono text-slate-500 tabular-nums">{entry.timestamp}</span>
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed">{entry.text}</p>
                    {entry.sceneName && (
                      <div className="text-[10px] text-slate-500">{entry.sceneName}</div>
                    )}
                  </div>
                ));
              })()}
            </div>
          </aside>
        )}
      </div>

      {/* Offline Idle Progress ("Earned While Away") Modal */}
      {offlineReward && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="offline-progress-modal-title"
          data-testid="offline-progress-modal"
          className="fixed inset-0 z-[95] flex items-center justify-center bg-slate-950/80 p-4"
        >
          <div className="w-full max-w-sm rounded-2xl border border-slate-700 bg-slate-900 p-6 text-center shadow-2xl space-y-4">
            <div className="mx-auto h-11 w-11 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center">
              <Clock className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Offline Earnings
              </div>
              <h3
                id="offline-progress-modal-title"
                className="font-display text-xl font-bold text-white"
              >
                {offlineReward.welcomeTitle}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                You were away for <strong className="text-white">{offlineReward.formattedDuration}</strong>
                {offlineReward.wasCapped ? ' (offline cap reached)' : ''} at{' '}
                <span className="font-mono text-slate-200">
                  {offlineReward.currencyPrefix}
                  {offlineReward.ratePerSecond}/s
                </span>
                .
              </p>
            </div>
            <div className="rounded-xl bg-slate-950/90 border border-slate-800 py-3 px-4">
              <div className="font-display text-3xl font-extrabold text-emerald-400 tabular-nums">
                +{offlineReward.currencyPrefix}
                {offlineReward.earned.toLocaleString()}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 font-mono">
                → variables.{offlineReward.targetVariable}
              </div>
            </div>
            <button
              type="button"
              data-testid="collect-offline-earnings-btn"
              onClick={() => {
                const reward = offlineReward;
                setState((prev) => applyOfflineProgressToState(prev, reward));
                setOfflineReward(null);
                setNotice(
                  `Collected +${reward.currencyPrefix}${reward.earned.toLocaleString()} offline earnings!`,
                );
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Collect Earnings
            </button>
          </div>
        </div>
      )}

      {activeConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="runtime-confirm-title"
          data-testid="runtime-confirm-dialog"
          className="fixed inset-0 z-[105] flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4"
        >
          <div
            style={{
              backgroundColor: theme.surfaceColor,
              color: theme.textColor,
              borderColor: themeBorder,
              borderRadius: themeRadius,
            }}
            className="w-full max-w-sm border p-6 shadow-2xl space-y-4 text-center"
          >
            <div className="space-y-1.5">
              <h3 id="runtime-confirm-title" className="font-display text-lg font-bold">
                {activeConfirm.title}
              </h3>
              <p className="text-xs opacity-85 leading-relaxed whitespace-pre-wrap">
                {activeConfirm.message}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                data-testid="runtime-confirm-cancel"
                onClick={() => {
                  if (activeConfirm.onCancel) activeConfirm.onCancel();
                  else setActiveConfirm(null);
                }}
                style={{
                  borderColor: themeBorder,
                  color: theme.textColor,
                }}
                className="py-2.5 px-4 rounded-xl border text-xs font-semibold hover:opacity-85 transition-opacity cursor-pointer"
              >
                {activeConfirm.cancelLabel}
              </button>
              <button
                type="button"
                data-testid="runtime-confirm-ok"
                onClick={() => activeConfirm.onConfirm()}
                style={{
                  backgroundColor: theme.accentColor,
                  color: accentInk,
                }}
                className="py-2.5 px-4 rounded-xl text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                {activeConfirm.okLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {activePrompt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="runtime-prompt-title"
          data-testid="runtime-prompt-dialog"
          className="fixed inset-0 z-[106] flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              activePrompt.onSubmit(promptInputValue);
            }}
            style={{
              backgroundColor: theme.surfaceColor,
              color: theme.textColor,
              borderColor: themeBorder,
              borderRadius: themeRadius,
            }}
            className="w-full max-w-sm border p-6 shadow-2xl space-y-4"
          >
            <div className="space-y-1.5 text-center">
              <h3 id="runtime-prompt-title" className="font-display text-lg font-bold">
                {activePrompt.title}
              </h3>
              {activePrompt.message && (
                <p className="text-xs opacity-85 leading-relaxed whitespace-pre-wrap">
                  {activePrompt.message}
                </p>
              )}
            </div>
            <input
              type="text"
              autoFocus
              aria-label={activePrompt.title}
              data-testid="runtime-prompt-input"
              value={promptInputValue}
              onChange={(e) => setPromptInputValue(e.target.value)}
              placeholder={activePrompt.placeholder}
              style={{
                borderColor: themeBorder,
                backgroundColor: isDarkTheme ? 'rgba(15,23,42,0.7)' : 'rgba(255,255,255,0.9)',
                color: theme.textColor,
              }}
              className="w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2"
            />
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                data-testid="runtime-prompt-cancel"
                onClick={() => {
                  if (activePrompt.onCancel) activePrompt.onCancel();
                  else setActivePrompt(null);
                }}
                style={{
                  borderColor: themeBorder,
                  color: theme.textColor,
                }}
                className="py-2.5 px-4 rounded-xl border text-xs font-semibold hover:opacity-85 transition-opacity cursor-pointer"
              >
                {activePrompt.cancelLabel}
              </button>
              <button
                type="submit"
                data-testid="runtime-prompt-ok"
                style={{
                  backgroundColor: theme.accentColor,
                  color: accentInk,
                }}
                className="py-2.5 px-4 rounded-xl text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                {activePrompt.okLabel}
              </button>
            </div>
          </form>
        </div>
      )}

      {exitConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="exit-confirm-title"
          data-testid="mobile-exit-confirm-modal"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4"
        >
          <div
            style={{
              backgroundColor: theme.surfaceColor,
              color: theme.textColor,
              borderColor: themeBorder,
              borderRadius: themeRadius,
            }}
            className="w-full max-w-sm border p-6 shadow-2xl space-y-4 text-center"
          >
            <div className="space-y-1.5">
              <h3 id="exit-confirm-title" className="font-display text-lg font-bold">
                Exit Game?
              </h3>
              <p className="text-xs opacity-80 leading-relaxed">
                Are you sure you want to exit the game? Unsaved progress may be lost.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                data-testid="exit-confirm-stay"
                onClick={() => setExitConfirmOpen(false)}
                style={{
                  borderColor: themeBorder,
                  color: theme.textColor,
                }}
                className="py-2.5 px-4 rounded-xl border text-xs font-semibold hover:opacity-85 transition-opacity cursor-pointer"
              >
                Stay in Game
              </button>
              <button
                type="button"
                data-testid="exit-confirm-leave"
                onClick={() => {
                  setExitConfirmOpen(false);
                  onClose();
                }}
                style={{
                  backgroundColor: theme.accentColor,
                  color: accentInk,
                }}
                className="py-2.5 px-4 rounded-xl text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                Exit Game
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
