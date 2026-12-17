import type {
  AchievementDef,
  ArrayRowFolder,
  ArrayRowGroupingConfig,
  ArrayStatOperator,
  BuiltInFontFamily,
  ConditionOperator,
  DataFilterOperator,
  DataFilterRule,
  DataRecord,
  DateConfig,
  DesktopUiScaleOption,
  DevicePreviewMode,
  DialogueScript,
  EventAction,
  EventCondition,
  EventTraceEntry,
  EventTriggerType,
  ExportPolishConfig,
  GameEvent,
  GameProject,
  GameRuntimeState,
  GameScene,
  GameThemeConfig,
  LocalizationConfig,
  MonetaryConfig,
  NamedGameTheme,
  OfflineProgressConfig,
  PrimitiveValue,
  ResolutionPresetOption,
  ResponsiveVisibilityMode,
  RuntimeViewportMode,
  SaveBackupPayload,
  SaveSlot,
  SceneWidget,
  ScreenOrientation,
  ScreenScaleMode,
  SfxPresetId,
  SidebarSide,
  StatusBadgeRule,
  TableColumnDef,
  ThemePresetId,
  ToastNotification,
  WeightedChoiceDef,
  WidgetProps,
  WidgetStickyPosition,
} from './types';
import type { CSSProperties } from 'react';

export const BUILT_IN_FONTS: Array<{ value: BuiltInFontFamily; label: string; styleHint: string }> = [
  { value: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans', styleHint: 'Display' },
  { value: 'DM Sans', label: 'DM Sans', styleHint: 'Clean UI' },
  { value: 'Inter', label: 'Inter', styleHint: 'Modern UI' },
  { value: 'Space Grotesk', label: 'Space Grotesk', styleHint: 'Geometric Tech' },
  { value: 'Lora', label: 'Lora', styleHint: 'Editorial Serif' },
  { value: 'JetBrains Mono', label: 'JetBrains Mono', styleHint: 'Monospace' },
];

export const DEFAULT_EXPORT_POLISH: ExportPolishConfig = {
  faviconUrl: '',
  splashEnabled: false,
  splashTitle: '',
  splashSubtitle: 'Click below to start with audio enabled.',
  splashButtonLabel: 'Start Game',
  aspectRatioMode: 'responsive',
  screenScaleMode: 'fit',
  mobileLandscapeMode: 'responsive',
  mobileUiScale: 'auto',
  desktopUiScale: '1',
  hapticFeedback: false,
  lockPinchZoom: true,
  confirmExitOnBack: true,
};

export function resolveEffectiveMobileUiZoom(
  virtualWidth: number,
  isMobileViewport: boolean,
  setting?: ExportPolishConfig['mobileUiScale'],
): number {
  if (!isMobileViewport) return 1;
  const raw = String(setting ?? 'auto').trim();
  if (raw === '1') return 1;
  if (raw !== '' && raw !== 'auto') {
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed >= 1) {
      return Number(Math.min(2.5, Math.max(1, parsed)).toFixed(2));
    }
  }
  const w = Number(virtualWidth) || 1280;
  if (w >= 1600) return 1.85;
  if (w >= 1100) return 1.4;
  return 1.15;
}

export function getMobileUiScaleSliderState(
  setting: ExportPolishConfig['mobileUiScale'] | undefined,
  virtualWidth: number,
): { isAuto: boolean; value: number; displayLabel: string } {
  const raw = String(setting ?? 'auto').trim();
  const autoValue = resolveEffectiveMobileUiZoom(virtualWidth, true, 'auto');
  if (!raw || raw === 'auto') {
    return {
      isAuto: true,
      value: autoValue,
      displayLabel: `${autoValue.toFixed(2)}× (Auto)`,
    };
  }
  const value = resolveEffectiveMobileUiZoom(virtualWidth, true, raw);
  return {
    isAuto: false,
    value,
    displayLabel: value === 1 ? '1.00× (Exact)' : `${value.toFixed(2)}×`,
  };
}

export function resolveEffectiveDesktopUiZoom(
  isMobileViewport: boolean,
  setting?: DesktopUiScaleOption,
): number {
  if (isMobileViewport) return 1;
  const raw = String(setting ?? '1').trim();
  if (!raw || raw === '1' || raw === 'auto') return 1;
  const parsed = Number(raw);
  if (Number.isFinite(parsed) && parsed > 0) {
    return Number(Math.min(2.5, Math.max(0.75, parsed)).toFixed(2));
  }
  return 1;
}

export function getDesktopUiScaleSliderState(
  setting?: DesktopUiScaleOption,
): { isDefault: boolean; value: number; displayLabel: string } {
  const value = resolveEffectiveDesktopUiZoom(false, setting);
  const isDefault = Math.abs(value - 1) < 0.001;
  return {
    isDefault,
    value,
    displayLabel: isDefault ? '1.00× (Default)' : `${value.toFixed(2)}×`,
  };
}

export const SCENE_NAV_PREV = '__prev_scene__';
export const SCENE_NAV_NEXT = '__next_scene__';

export interface ScreenResolutionOptionDef {
  value: ResolutionPresetOption;
  label: string;
  portraitLabel: string;
  width: number;
  height: number;
  portraitWidth: number;
  portraitHeight: number;
  orientation: 'landscape' | 'portrait';
}

export const SCREEN_RESOLUTION_OPTIONS: ScreenResolutionOptionDef[] = [
  {
    value: '960x540',
    label: '540p Landscape (960 × 540)',
    portraitLabel: '540p Landscape (960 × 540)',
    width: 960,
    height: 540,
    portraitWidth: 540,
    portraitHeight: 960,
    orientation: 'landscape',
  },
  {
    value: '1280x720',
    label: '720p Landscape (1280 × 720)',
    portraitLabel: '720p Landscape (1280 × 720)',
    width: 1280,
    height: 720,
    portraitWidth: 720,
    portraitHeight: 1280,
    orientation: 'landscape',
  },
  {
    value: '1920x1080',
    label: '1080p Landscape (1920 × 1080)',
    portraitLabel: '1080p Landscape (1920 × 1080)',
    width: 1920,
    height: 1080,
    portraitWidth: 1080,
    portraitHeight: 1920,
    orientation: 'landscape',
  },
  {
    value: '2560x1440',
    label: '2K Landscape (2560 × 1440)',
    portraitLabel: '2K Landscape (2560 × 1440)',
    width: 2560,
    height: 1440,
    portraitWidth: 1440,
    portraitHeight: 2560,
    orientation: 'landscape',
  },
  {
    value: '540x960',
    label: '540p Portrait (540 × 960)',
    portraitLabel: '540p Portrait (540 × 960)',
    width: 540,
    height: 960,
    portraitWidth: 540,
    portraitHeight: 960,
    orientation: 'portrait',
  },
  {
    value: '720x1280',
    label: '720p Portrait (720 × 1280)',
    portraitLabel: '720p Portrait (720 × 1280)',
    width: 720,
    height: 1280,
    portraitWidth: 720,
    portraitHeight: 1280,
    orientation: 'portrait',
  },
  {
    value: '1080x1920',
    label: '1080p Portrait (1080 × 1920)',
    portraitLabel: '1080p Portrait (1080 × 1920)',
    width: 1080,
    height: 1920,
    portraitWidth: 1080,
    portraitHeight: 1920,
    orientation: 'portrait',
  },
  {
    value: '1440x2560',
    label: '2K Portrait (1440 × 2560)',
    portraitLabel: '2K Portrait (1440 × 2560)',
    width: 1440,
    height: 2560,
    portraitWidth: 1440,
    portraitHeight: 2560,
    orientation: 'portrait',
  },
];

export const SCREEN_SCALE_MODE_OPTIONS: Array<{ value: ScreenScaleMode; label: string }> = [
  { value: 'fit', label: 'Fit Window' },
  { value: 'fill', label: 'Fill (Full Screen)' },
  { value: 'stretch', label: 'Stretch (Scale to Fill)' },
  { value: 'scale', label: 'Exact Virtual Scale (Keep Ratio)' },
];

function isScaleModeToken(value: string | undefined | null): value is ScreenScaleMode {
  const norm = String(value ?? '').trim().toLowerCase();
  return norm === 'fit' || norm === 'fill' || norm === 'stretch' || norm === 'scale';
}

function isPresetResolutionToken(value: string | undefined | null): value is ResolutionPresetOption {
  const norm = String(value ?? '').trim().toLowerCase();
  return (
    norm === '960x540' ||
    norm === '1280x720' ||
    norm === '1920x1080' ||
    norm === '2560x1440' ||
    norm === '540x960' ||
    norm === '720x1280' ||
    norm === '1080x1920' ||
    norm === '1440x2560'
  );
}

export function resolveBaselineResolutionPreset(
  project: Pick<GameProject, 'itchWidth' | 'itchHeight' | 'defaultSettings'> &
    Partial<Pick<GameProject, 'screenOrientation' | 'exportPolish'>>,
): ResolutionPresetOption {
  const projectIsPortrait =
    project.screenOrientation === 'portrait' || project.exportPolish?.aspectRatioMode === '9:16';
  const defRes = String(project.defaultSettings?.resolution ?? '').trim().toLowerCase();
  const rawW = Number(project.itchWidth) || 0;
  const rawH = Number(project.itchHeight) || 0;
  const pickPortraitPresetFromDims = (): ResolutionPresetOption => {
    const shortest = rawW > 0 && rawH > 0 ? Math.min(rawW, rawH) : 720;
    if (shortest <= 600) return '540x960';
    if (shortest >= 1350) return '1440x2560';
    if (shortest >= 980) return '1080x1920';
    return '720x1280';
  };
  if (isPresetResolutionToken(defRes)) {
    if (projectIsPortrait && defRes === '1280x720' && rawW > 0 && rawH > rawW) {
      return pickPortraitPresetFromDims();
    }
    return defRes;
  }
  if (defRes === '1024x768') return projectIsPortrait ? '720x1280' : '1280x720';
  if (defRes === '1600x900') return projectIsPortrait ? '1080x1920' : '1920x1080';
  if (projectIsPortrait) return pickPortraitPresetFromDims();
  if (rawW > 0 && rawH > 0) {
    const shortest = Math.min(rawW, rawH);
    if (shortest <= 600) return '960x540';
    if (shortest >= 1350) return '2560x1440';
    if (shortest >= 980) return '1920x1080';
  }
  return '1280x720';
}

export function resolveInitialScreenScaleMode(
  project: Pick<GameProject, 'exportPolish' | 'defaultSettings'>,
): ScreenScaleMode {
  const polishMode = project.exportPolish?.screenScaleMode;
  if (polishMode === 'fill' || polishMode === 'stretch' || polishMode === 'scale') {
    return polishMode;
  }
  const settingMode = project.defaultSettings?.screenScaleMode;
  if (settingMode === 'fill' || settingMode === 'stretch' || settingMode === 'scale') {
    return settingMode;
  }
  const legacyRes = String(project.defaultSettings?.resolution ?? '').trim().toLowerCase();
  if (legacyRes === 'fill' || legacyRes === 'stretch' || legacyRes === 'scale') {
    return legacyRes;
  }
  return 'fit';
}

export interface ResolvedGameStageConfig {
  width: number;
  height: number;
  aspectRatio: string;
  scaleMode: 'fit' | 'fill' | 'stretch' | 'scale';
  isPortrait: boolean;
}

export function resolveGameStageConfig(
  project: Pick<GameProject, 'itchWidth' | 'itchHeight' | 'screenOrientation' | 'exportPolish' | 'defaultSettings'>,
  runtimeResolution?: string,
  runtimeScaleMode?: string,
): ResolvedGameStageConfig {
  const polish = project.exportPolish ?? DEFAULT_EXPORT_POLISH;
  const projectScaleMode = resolveInitialScreenScaleMode(project);
  const scaleNorm = String(runtimeScaleMode ?? '').trim().toLowerCase();
  const resNorm = String(runtimeResolution ?? '').trim().toLowerCase();
  const scaleMode: ScreenScaleMode = isScaleModeToken(scaleNorm)
    ? scaleNorm
    : isScaleModeToken(resNorm)
      ? resNorm
      : projectScaleMode;

  const projectIsPortrait =
    project.screenOrientation === 'portrait' || polish.aspectRatioMode === '9:16';
  const rawW = Number(project.itchWidth) || 0;
  const rawH = Number(project.itchHeight) || 0;
  const baselineRes = resolveBaselineResolutionPreset(project);
  const defaultRes = String(project.defaultSettings?.resolution ?? '').trim();
  const hasExplicitRuntimeRes = Boolean(resNorm && !isScaleModeToken(resNorm));
  const activeRes = !hasExplicitRuntimeRes
    ? (isScaleModeToken(defaultRes) ? '' : defaultRes)
    : String(runtimeResolution ?? '').trim();
  const rm = /^(\d+)x(\d+)$/.exec(activeRes);
  const rmW = rm ? Number(rm[1]) : 0;
  const rmH = rm ? Number(rm[2]) : 0;
  const explicitPortraitRes = Boolean(rm && rmH > rmW);
  const explicitLandscapeRes = Boolean(rm && rmW > rmH);
  const runtimeChangedRes = Boolean(
    hasExplicitRuntimeRes &&
      rm &&
      ((defaultRes && !isScaleModeToken(defaultRes) && activeRes.toLowerCase() !== defaultRes.toLowerCase()) ||
        activeRes.toLowerCase() !== baselineRes),
  );

  let isPortrait = explicitPortraitRes
    ? true
    : runtimeChangedRes && explicitLandscapeRes
      ? false
      : projectIsPortrait;
  let width = 1280;
  let height = 720;
  let aspectRatio = '16 / 9';

  if (explicitPortraitRes) {
    width = rmW;
    height = rmH;
    isPortrait = true;
    aspectRatio = `${width} / ${height}`;
  } else if (isPortrait) {
    const hasPortraitDims = rawW > 0 && (rawH > rawW || rawW <= 600);
    width = hasPortraitDims ? Math.round(rawW) : 480;
    height =
      hasPortraitDims && rawH >= 500
        ? Math.round(rawH)
        : Math.round((width * 16) / 9);
    aspectRatio = `${width} / ${height}`;
  } else if (polish.aspectRatioMode === '4:3') {
    if (runtimeChangedRes && rm) {
      if (isPresetResolutionToken(activeRes.toLowerCase())) {
        height = rmH;
        width = Math.round((rmH * 4) / 3);
      } else {
        width = rmW;
        height = rmH;
      }
    } else if (rawW > 0 && (rawW !== 1280 || rawH !== 720)) {
      width = Math.round(rawW);
      height = rawH > 0 ? Math.round(rawH) : Math.round((width * 3) / 4);
    } else if (rm) {
      width = rmW;
      height = rmH;
    } else {
      width = 1024;
      height = 768;
    }
    aspectRatio = '4 / 3';
  } else {
    if (runtimeChangedRes && rm) {
      width = rmW;
      height = rmH;
    } else if (rawW > 0 && rawH > 0 && (rawW !== 1280 || rawH !== 720)) {
      width = Math.round(rawW);
      height = Math.round(rawH);
    } else if (rm) {
      width = rmW;
      height = rmH;
    } else {
      width = rawW > 0 ? Math.round(rawW) : 1280;
      height = rawH > 0 ? Math.round(rawH) : 720;
    }
    aspectRatio =
      polish.aspectRatioMode === '16:9' && !isPortrait ? '16 / 9' : `${width} / ${height}`;
  }

  return {
    width,
    height,
    aspectRatio,
    scaleMode,
    isPortrait,
  };
}

export interface ResolvedStageViewportCssConfig {
  htmlCss: string;
  bodyCss: string;
  frameCss: string;
}

/**
 * Resolves viewport CSS rules for html, body, and #stage-frame across fit / fill / stretch / scale.
 * In `fill` mode (including portrait 540x960 inside itch.io `scrolling="no"` iframes & fullscreen),
 * html & body are locked to `height: 100%; overflow: hidden;` while `#stage-frame` fills 100% height
 * with `min-height: 0; max-height: 100%; overflow-y: auto;` so content always scrolls inside `#stage-frame`.
 */
export function resolveStageViewportCssConfig(
  stageCfg: Pick<ResolvedGameStageConfig, 'scaleMode' | 'width' | 'height' | 'aspectRatio'>,
): ResolvedStageViewportCssConfig {
  const { scaleMode, width, height, aspectRatio } = stageCfg;
  if (scaleMode === 'fill') {
    return {
      htmlCss: 'height: 100%; overflow: hidden;',
      bodyCss:
        'display: flex; flex-direction: column; justify-content: stretch; align-items: stretch; padding: 0; margin: 0; width: 100%; height: 100%; min-height: 100%; overflow: hidden;',
      frameCss:
        'flex: 1 1 0%; width: 100%; max-width: none; height: 100%; min-height: 0; max-height: 100%; aspect-ratio: auto; border-radius: 0; box-shadow: none; overflow-y: auto; overflow-x: hidden;',
    };
  }
  if (scaleMode === 'stretch') {
    return {
      htmlCss: 'height: 100%; overflow: hidden;',
      bodyCss: 'display: block; padding: 0; margin: 0; width: 100vw; height: 100vh; overflow: hidden;',
      frameCss: `width: ${width}px; height: ${height}px; min-height: ${height}px; max-width: none; max-height: none; aspect-ratio: auto; border-radius: 0; box-shadow: none; transform-origin: top left; overflow-y: auto;`,
    };
  }
  if (scaleMode === 'scale') {
    return {
      htmlCss: 'height: 100%; overflow: hidden;',
      bodyCss:
        'display: block; padding: 0; margin: 0; width: 100vw; height: 100dvh; min-height: 100dvh; overflow: hidden;',
      frameCss: `position: fixed; left: 50%; top: 50%; width: ${width}px; height: ${height}px; min-height: ${height}px; max-width: none; max-height: none; aspect-ratio: auto; border-radius: 0; box-shadow: 0 24px 60px rgba(0,0,0,0.45); transform-origin: center center; overflow-y: auto;`,
    };
  }
  return {
    htmlCss: 'min-height: 100vh;',
    bodyCss: 'display: flex; justify-content: center; align-items: center; padding: 16px; min-height: 100vh;',
    frameCss: `max-width: ${width}px; aspect-ratio: ${aspectRatio}; width: min(100%, ${width}px, calc((100vh - 32px) * ${width} / ${height})); max-height: calc(100vh - 32px); min-height: auto; border-radius: 14px; box-shadow: 0 24px 60px rgba(0,0,0,0.38); overflow-y: auto;`,
  };
}

export function navigateToSceneInState(
  state: GameRuntimeState,
  targetSceneId: string,
  project: Pick<GameProject, 'scenes'>,
): GameRuntimeState {
  const rawHistory =
    Array.isArray(state.sceneHistory) && state.sceneHistory.length > 0
      ? [...state.sceneHistory]
      : [state.currentSceneId];
  const curIdx =
    typeof state.sceneHistoryIndex === 'number' &&
    state.sceneHistoryIndex >= 0 &&
    state.sceneHistoryIndex < rawHistory.length
      ? state.sceneHistoryIndex
      : rawHistory.length - 1;

  if (targetSceneId === SCENE_NAV_PREV) {
    if (curIdx <= 0) return state;
    const nextIdx = curIdx - 1;
    const prevId = rawHistory[nextIdx];
    if (!project.scenes.some((s) => s.id === prevId)) return state;
    return {
      ...state,
      currentSceneId: prevId,
      sceneHistory: rawHistory,
      sceneHistoryIndex: nextIdx,
    };
  }

  if (targetSceneId === SCENE_NAV_NEXT) {
    if (curIdx >= rawHistory.length - 1) return state;
    const nextIdx = curIdx + 1;
    const fwdId = rawHistory[nextIdx];
    if (!project.scenes.some((s) => s.id === fwdId)) return state;
    return {
      ...state,
      currentSceneId: fwdId,
      sceneHistory: rawHistory,
      sceneHistoryIndex: nextIdx,
    };
  }

  if (!targetSceneId || !project.scenes.some((s) => s.id === targetSceneId)) {
    return state;
  }

  if (targetSceneId === state.currentSceneId) {
    return {
      ...state,
      sceneHistory: rawHistory,
      sceneHistoryIndex: curIdx,
    };
  }

  const nextHistory = [...rawHistory.slice(0, curIdx + 1), targetSceneId].slice(-50);
  return {
    ...state,
    currentSceneId: targetSceneId,
    sceneHistory: nextHistory,
    sceneHistoryIndex: nextHistory.length - 1,
  };
}

export const DEFAULT_OFFLINE_PROGRESS: OfflineProgressConfig = {
  enabled: false,
  targetVariable: 'money',
  ratePerSecondExpr: '10',
  maxOfflineHours: 8,
  minAwaySeconds: 60,
  welcomeTitle: 'Welcome Back!',
  currencyPrefix: '$',
};

export const DEFAULT_ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'ach_first_recruit',
    title: 'First Signing',
    description: 'Recruit your very first member into the playerGroup roster.',
    category: 'quest',
    icon: 'star',
    rewardText: 'Unlocks Group Roster management',
    sfxPreset: 'sfx_levelup',
    condition: { id: 'ac_1', leftPath: 'arrays.playerGroup', operator: 'array_length_gte', rightValue: '1' },
  },
  {
    id: 'ach_billionaire',
    title: 'Billion-Dollar Agency',
    description: 'Reach $1.50B or more in agency funds.',
    category: 'achievement',
    icon: 'coins',
    rewardText: 'Elite Executive Badge',
    sfxPreset: 'sfx_coin',
    condition: { id: 'ac_2', leftPath: 'variables.money', operator: 'gte', rightValue: '1500000000' },
  },
  {
    id: 'ach_full_squad',
    title: 'Full Lineup',
    description: 'Build an active squad of at least 3 members.',
    category: 'quest',
    icon: 'trophy',
    secret: false,
    rewardText: 'Ready for Arena Tour',
    sfxPreset: 'sfx_levelup',
    condition: { id: 'ac_3', leftPath: 'arrays.playerGroup', operator: 'array_length_gte', rightValue: '3' },
  },
];

export const DEFAULT_DIALOGUE_SCRIPTS: DialogueScript[] = [
  {
    id: 'dlg_audition_intro',
    name: 'Studio Audition Conversation',
    startNodeId: 'n_greet',
    nodes: [
      {
        id: 'n_greet',
        speaker: 'Hana Sato',
        portraitUrl: 'asset:ast_hana',
        expression: 'happy',
        text: 'Welcome to Studio A! The rehearsal lighting is set and our group is ready to debut. How should we open tonight’s showcase?',
        choices: [
          {
            id: 'ch_acoustic',
            label: 'Open with an acoustic vocal ballad (+$15M sponsor bonus)',
            nextNodeId: 'n_acoustic',
            addPath: 'variables.money',
            addDelta: 15000000,
          },
          {
            id: 'ch_dance',
            label: 'Launch straight into the high-energy dance medley',
            nextNodeId: 'n_dance',
          },
        ],
      },
      {
        id: 'n_acoustic',
        speaker: 'Hana Sato',
        portraitUrl: 'asset:ast_hana',
        expression: 'happy',
        text: 'Perfect call! Letting the harmonies breathe in the opening minute always wins over the crowd—and sponsors loved the preview.',
        nextNodeId: 'n_wrap',
      },
      {
        id: 'n_dance',
        speaker: 'Ren Takahashi',
        portraitUrl: 'asset:ast_ren',
        expression: 'surprised',
        text: 'Bold choice! We will bring full-throttle choreography from bar one. Let’s light up the arena!',
        nextNodeId: 'n_wrap',
      },
      {
        id: 'n_wrap',
        speaker: 'Hana Sato',
        portraitUrl: 'asset:ast_hana',
        expression: 'neutral',
        text: 'We are locked in and ready whenever you give the cue!',
        endSceneId: 'scene_home',
      },
    ],
  },
];

export const DEFAULT_LOCALIZATION: LocalizationConfig = {
  defaultLang: 'en',
  languages: [
    { code: 'en', label: 'English' },
    { code: 'ja', label: '日本語 (Japanese)' },
    { code: 'id', label: 'Bahasa Indonesia' },
  ],
  entries: {
    btn_new_game: { en: 'New Game', ja: 'はじめから', id: 'Permainan Baru' },
    btn_load_game: { en: 'Load Game', ja: 'つづきから', id: 'Muat Permainan' },
    btn_settings: { en: 'Settings', ja: '設定', id: 'Pengaturan' },
    lbl_welcome: { en: 'Welcome back!', ja: 'おかえりなさい！', id: 'Selamat datang kembali!' },
  },
};

export function resolveLocalizedText(
  key: string,
  lang: string | undefined,
  project: GameProject,
): string {
  const loc = project.localization;
  if (!loc || !loc.entries) return key;
  const row = loc.entries[key];
  if (!row) return key;
  const activeLang = lang || loc.defaultLang || 'en';
  if (row[activeLang] !== undefined && row[activeLang] !== '') return row[activeLang];
  if (loc.defaultLang && row[loc.defaultLang] !== undefined) return row[loc.defaultLang];
  const firstVal = Object.values(row).find((v) => v !== '');
  return firstVal ?? key;
}

export interface ChartDatum {
  label: string;
  value: number;
  max: number;
}

export function extractChartData(
  props: WidgetProps,
  state: GameRuntimeState,
  project: GameProject,
): ChartDatum[] {
  const maxVal = Math.max(1, Number(props.chartMax ?? 100));
  const rawSource = props.chartSourcePath
    ? resolvePathValue(props.chartSourcePath, state, project)
    : undefined;
  const keysStr = (props.chartKeys ?? 'vocal,dance,charm,stamina').trim();

  if (Array.isArray(rawSource)) {
    const [labelKey = 'name', valKey = 'score'] = keysStr.includes(':')
      ? keysStr.split(':').map((s) => s.trim())
      : ['name', keysStr.split(',')[0]?.trim() || 'score'];
    return rawSource.slice(0, 8).map((item, idx) => {
      const rec = (item && typeof item === 'object' ? item : {}) as DataRecord;
      const val = Number(rec[valKey] ?? 0);
      return {
        label: String(rec[labelKey] ?? `Item ${idx + 1}`),
        value: Number.isFinite(val) ? val : 0,
        max: maxVal,
      };
    });
  }

  const obj =
    rawSource && typeof rawSource === 'object' ? (rawSource as DataRecord) : undefined;
  const fields = keysStr
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (fields.length === 0) return [];
  return fields.map((field) => {
    const rawVal = obj ? obj[field] : state.data.variables[field];
    const num = Number(rawVal ?? 0);
    const niceLabel = field.charAt(0).toUpperCase() + field.slice(1);
    return {
      label: niceLabel,
      value: Number.isFinite(num) ? num : 0,
      max: maxVal,
    };
  });
}

export interface UnlockRuleInput {
  unlockAchievementId?: string;
  unlockConditionPath?: string;
  unlockConditionOp?: ConditionOperator;
  unlockConditionValue?: string;
}

/**
 * Pure unlock evaluator shared by CG Gallery items & Music Jukebox tracks.
 * If neither achievement nor condition is configured, the item is unlocked by default.
 */
export function isUnlockableItemUnlocked(
  rule: UnlockRuleInput,
  state: GameRuntimeState,
  project: GameProject,
): boolean {
  const hasAch = Boolean(rule.unlockAchievementId && rule.unlockAchievementId.trim());
  const hasCond = Boolean(rule.unlockConditionPath && rule.unlockConditionPath.trim());
  if (!hasAch && !hasCond) return true;
  if (hasAch && !state.unlockedAchievements?.[rule.unlockAchievementId!]) {
    return false;
  }
  if (hasCond) {
    return evaluateSingleCondition(
      {
        leftPath: rule.unlockConditionPath!,
        operator: rule.unlockConditionOp ?? 'gte',
        rightValue: rule.unlockConditionValue ?? '1',
      },
      state,
      project,
    );
  }
  return true;
}

export function getTypewriterMsForSpeed(
  speed: 'slow' | 'normal' | 'fast' | 'instant' | undefined,
  baseSpeedMs = 22,
): number {
  if (speed === 'instant') return 0;
  if (speed === 'fast') return Math.max(4, Math.round(baseSpeedMs * 0.45));
  if (speed === 'slow') return Math.round(baseSpeedMs * 1.9);
  return baseSpeedMs;
}

// ============================================================
// Theme Presets (Shared across Studio, Playtest & itch.io Export)
// ============================================================

export const DEFAULT_THEME_PRESETS: Record<ThemePresetId, GameThemeConfig> = {
  light: {
    preset: 'light',
    accentColor: '#2563eb',
    backgroundColor: '#f1f5f9',
    surfaceColor: '#ffffff',
    textColor: '#0f172a',
    borderRadius: 'rounded',
  },
  dark: {
    preset: 'dark',
    accentColor: '#3b82f6',
    backgroundColor: '#0f172a',
    surfaceColor: '#1e293b',
    textColor: '#f8fafc',
    borderRadius: 'rounded',
  },
  warm: {
    preset: 'warm',
    accentColor: '#b45309',
    backgroundColor: '#f5f0e6',
    surfaceColor: '#fffdf9',
    textColor: '#292524',
    borderRadius: 'rounded',
  },
  cotton_candy: {
    preset: 'cotton_candy',
    accentColor: '#db2777',
    backgroundColor: '#fdf2f8',
    surfaceColor: '#ffffff',
    textColor: '#2e1042',
    borderRadius: 'pill',
  },
  cyberpunk_volt: {
    preset: 'cyberpunk_volt',
    accentColor: '#d9ff00',
    backgroundColor: '#070812',
    surfaceColor: '#13162b',
    textColor: '#f8fafc',
    borderRadius: 'sharp',
  },
  glass_frost: {
    preset: 'glass_frost',
    accentColor: '#38bdf8',
    backgroundColor: '#0b1024',
    surfaceColor: '#1e2948',
    textColor: '#f8fafc',
    borderRadius: 'pill',
    glassmorphism: true,
    glassBlurPx: 16,
  },
  glass_aurora: {
    preset: 'glass_aurora',
    accentColor: '#6366f1',
    backgroundColor: '#e0ecff',
    surfaceColor: '#ffffff',
    textColor: '#0f172a',
    borderRadius: 'pill',
    glassmorphism: true,
    glassBlurPx: 16,
  },
  dark_edge: {
    preset: 'dark_edge',
    accentColor: '#405273',
    secondaryAccentColor: '#6c81a1',
    backgroundColor: '#0a0c0e',
    surfaceColor: '#13171c',
    textColor: '#EEEEEE',
    borderRadius: 'sharp',
  },
  twilight_amber: {
    preset: 'twilight_amber',
    accentColor: '#F6B17A',
    secondaryAccentColor: '#424769',
    backgroundColor: '#2D3250',
    surfaceColor: '#424769',
    textColor: '#E2E6F5',
    borderRadius: 'rounded',
  },
};

export const THEME_PRESET_LABELS: Record<ThemePresetId, string> = {
  light: 'Clean Light',
  dark: 'Midnight Dark',
  warm: 'Warm Paper',
  cotton_candy: 'Cotton Candy',
  cyberpunk_volt: 'Cyberpunk Volt',
  glass_frost: 'Frosted Glass (Dark)',
  glass_aurora: 'Aurora Glass (Light)',
  dark_edge: 'Dark Edge',
  twilight_amber: 'Twilight Amber',
};

function parseHexColorRgb(hex: string): [number, number, number] | null {
  const clean = String(hex || '').trim().replace(/^#/, '');
  if (clean.length === 3 && /^[0-9a-f]{3}$/i.test(clean)) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  if (clean.length === 6 && /^[0-9a-f]{6}$/i.test(clean)) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  return null;
}

function getRelativeLuminance(hex: string): number | null {
  const rgb = parseHexColorRgb(hex);
  if (!rgb) return null;
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(rgb[0]) + 0.7152 * toLinear(rgb[1]) + 0.0722 * toLinear(rgb[2]);
}

/**
 * Returns WCAG-legible foreground ink ('#0f172a' or '#ffffff') for any solid background hex color.
 * Fixes bright accents like Cyberpunk Volt lime (#d9ff00) or Velvet Gold (#eab308) automatically.
 */
export function getContrastTextColor(hexColor: string): '#0f172a' | '#ffffff' {
  const lum = getRelativeLuminance(hexColor);
  if (lum === null) return '#ffffff';
  return lum > 0.42 ? '#0f172a' : '#ffffff';
}

export function isDarkGameTheme(theme: GameThemeConfig): boolean {
  const lum = getRelativeLuminance(theme.backgroundColor);
  if (lum !== null) return lum < 0.35;
  return (
    theme.preset === 'dark' ||
    theme.preset === 'cyberpunk_volt' ||
    theme.preset === 'glass_frost' ||
    theme.preset === 'dark_edge' ||
    theme.preset === 'twilight_amber'
  );
}

export function getProjectThemes(project: GameProject): NamedGameTheme[] {
  if (Array.isArray(project.gameThemes) && project.gameThemes.length > 0) {
    return project.gameThemes;
  }
  const base = project.theme ?? DEFAULT_THEME_PRESETS.dark;
  return [
    {
      id: base.preset || 'default',
      name: THEME_PRESET_LABELS[base.preset] || 'Default Theme',
      theme: base,
    },
  ];
}

export const ALL_PRESET_THEME_IDS: ThemePresetId[] = Object.keys(
  DEFAULT_THEME_PRESETS,
) as ThemePresetId[];

function matchesBuiltInPresetEntry(entry: NamedGameTheme, presetId: ThemePresetId): boolean {
  if (entry.id === `thm_${presetId}`) return true;
  const preset = DEFAULT_THEME_PRESETS[presetId];
  return (
    entry.theme?.preset === presetId &&
    entry.theme.accentColor?.toLowerCase() === preset.accentColor.toLowerCase() &&
    entry.theme.backgroundColor?.toLowerCase() === preset.backgroundColor.toLowerCase() &&
    entry.theme.surfaceColor?.toLowerCase() === preset.surfaceColor.toLowerCase()
  );
}

export function isPresetThemeSaved(
  existing: NamedGameTheme[] | undefined,
  presetId: ThemePresetId,
): boolean {
  return (existing ?? []).some((entry) => matchesBuiltInPresetEntry(entry, presetId));
}

export function addAllPresetThemes(
  existing: NamedGameTheme[] | undefined,
): NamedGameTheme[] {
  const list = [...(existing ?? [])];
  for (const presetId of ALL_PRESET_THEME_IDS) {
    if (!isPresetThemeSaved(list, presetId)) {
      list.push({
        id: `thm_${presetId}`,
        name: THEME_PRESET_LABELS[presetId] || presetId,
        theme: { ...DEFAULT_THEME_PRESETS[presetId] },
      });
    }
  }
  return list;
}

export function togglePresetInGameThemes(
  existing: NamedGameTheme[] | undefined,
  presetId: ThemePresetId,
): NamedGameTheme[] {
  const list = [...(existing ?? [])];
  if (isPresetThemeSaved(list, presetId)) {
    return list.filter((entry) => !matchesBuiltInPresetEntry(entry, presetId));
  }
  return [
    ...list,
    {
      id: `thm_${presetId}`,
      name: THEME_PRESET_LABELS[presetId] || presetId,
      theme: { ...DEFAULT_THEME_PRESETS[presetId] },
    },
  ];
}

export function resolveActiveGameTheme(
  project: GameProject,
  activeThemeId?: string,
): GameThemeConfig {
  const base = project.theme ?? DEFAULT_THEME_PRESETS.dark;
  const key = (activeThemeId ?? '').trim();
  if (!key) return base;
  const saved = (project.gameThemes ?? []).find(
    (t) => t.id === key || t.name.toLowerCase() === key.toLowerCase(),
  );
  if (saved) return saved.theme;
  if (key in DEFAULT_THEME_PRESETS) {
    return DEFAULT_THEME_PRESETS[key as ThemePresetId];
  }
  return base;
}

export function getFontSizeScale(size?: string): number {
  if (size === 'small') return 0.875;
  if (size === 'large') return 1.2;
  if (size === 'xlarge') return 1.38;
  return 1;
}

export function resolveSelectWidgetOptions(
  bindPath: string | undefined,
  configuredOptions: Array<{ label: string; value: string }> | undefined,
  project: GameProject,
): Array<{ label: string; value: string }> {
  const base = configuredOptions ?? [];
  if ((bindPath ?? '').trim() !== 'settings.fontFamily') {
    return base;
  }
  const customLabelByValue = new Map<string, string>();
  for (const opt of base) {
    const key = opt.value.trim().toLowerCase();
    if (key && opt.label) customLabelByValue.set(key, opt.label);
  }
  const seen = new Set<string>();
  const merged: Array<{ label: string; value: string }> = [];
  const pushUnique = (value: string, label: string) => {
    const key = value.trim().toLowerCase();
    if (!key || seen.has(key)) return;
    seen.add(key);
    merged.push({ value, label });
  };
  for (const f of BUILT_IN_FONTS) {
    const key = f.value.toLowerCase();
    pushUnique(f.value, customLabelByValue.get(key) || `${f.label} (${f.styleHint})`);
  }
  for (const cf of project.customFonts ?? []) {
    if (cf.fontFamily) {
      pushUnique(cf.fontFamily, `${cf.name || cf.fontFamily} (Custom)`);
    }
  }
  for (const opt of base) {
    pushUnique(opt.value, opt.label || opt.value);
  }
  return merged;
}

// ============================================================
// Monetary & Real-Life Date Pure Formatters
// ============================================================

const MONEY_SUFFIXES: Array<{ value: number; suffix: string }> = [
  { value: 1e15, suffix: 'Qa' },
  { value: 1e12, suffix: 'T' },
  { value: 1e9, suffix: 'B' },
  { value: 1e6, suffix: 'M' },
  { value: 1e3, suffix: 'K' },
];

export function formatMoney(amount: number, config: MonetaryConfig): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const isNegative = safeAmount < 0;
  const abs = Math.abs(safeAmount);
  const sign = isNegative ? '-' : '';
  const sym = config.currencySymbol || '$';

  if (config.abbreviateEnabled && abs >= config.abbreviationThreshold) {
    for (const tier of MONEY_SUFFIXES) {
      if (abs >= tier.value) {
        const scaled = abs / tier.value;
        const decimals = Math.max(0, Math.min(3, config.decimals));
        return `${sign}${sym}${scaled.toFixed(decimals)}${tier.suffix}`;
      }
    }
  }

  return `${sign}${sym}${Math.round(abs).toLocaleString('en-US')}`;
}

export function getTodayIsoDate(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoDateParts(iso: string): { year: number; month: number; day: number } | null {
  const raw = String(iso || '').trim();
  const isoMatch = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(raw);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    const day = Number(isoMatch[3]);
    if (month < 1 || month > 12 || day < 1 || day > 31) return null;
    return { year, month, day };
  }
  const dmyMatch = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/.exec(raw);
  if (dmyMatch) {
    const day = Number(dmyMatch[1]);
    const month = Number(dmyMatch[2]);
    const year = Number(dmyMatch[3]);
    if (month < 1 || month > 12 || day < 1 || day > 31) return null;
    return { year, month, day };
  }
  return null;
}

export function formatDateAsDdMmYyyy(dateStr: string): string {
  const parts = parseIsoDateParts(dateStr);
  if (!parts) return String(dateStr ?? '');
  return `${String(parts.day).padStart(2, '0')}-${String(parts.month).padStart(2, '0')}-${parts.year}`;
}

export function toHtmlDateInputValue(dateStr: string): string {
  const parts = parseIsoDateParts(dateStr);
  if (!parts) return String(dateStr ?? '');
  return `${parts.year}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`;
}

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function formatRealLifeDate(isoDate: string, config: DateConfig): string {
  const parts = parseIsoDateParts(isoDate);
  if (!parts) return isoDate;
  const { year, month, day } = parts;

  if (config.format === 'DD-MM-YYYY') {
    return `${String(day).padStart(2, '0')}-${String(month).padStart(2, '0')}-${year}`;
  }

  if (config.format === 'YYYY-MM-DD') {
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  if (config.format === 'full') {
    const dt = new Date(Date.UTC(year, month - 1, day));
    const weekday = WEEKDAYS[dt.getUTCDay()];
    return `${weekday}, ${MONTH_LONG[month - 1]} ${day}, ${year}`;
  }

  return `${MONTH_SHORT[month - 1]} ${day}, ${year}`;
}

export function advanceCalendarDay(isoDate: string, days = 1): string {
  const parts = parseIsoDateParts(isoDate);
  if (!parts) return getTodayIsoDate();
  const dt = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
  dt.setUTCDate(dt.getUTCDate() + days);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calculateAgeFromDob(dobIso: string, referenceIso: string): number | null {
  const dob = parseIsoDateParts(dobIso);
  const ref = parseIsoDateParts(referenceIso);
  if (!dob || !ref) return null;
  let age = ref.year - dob.year;
  if (ref.month < dob.month || (ref.month === dob.month && ref.day < dob.day)) {
    age -= 1;
  }
  return age >= 0 ? age : null;
}

export function extractMonthDay(dateStr: string): string | null {
  const raw = String(dateStr ?? '').trim();
  if (!raw) return null;
  const parts = parseIsoDateParts(raw);
  if (parts) {
    return `${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`;
  }
  const shortMatch = /^(\d{1,2})[-/.](\d{1,2})$/.exec(raw);
  if (!shortMatch) return null;
  const first = Number(shortMatch[1]);
  const second = Number(shortMatch[2]);
  // If first > 12 (e.g. 18-04), it is unambiguously DD-MM; otherwise support MM-DD or DD-MM cleanly
  const month = first > 12 ? second : first;
  const day = first > 12 ? first : second;
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return `${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function isBirthdayOnDate(dobStr: string, referenceIso: string): boolean {
  const dobMd = extractMonthDay(dobStr);
  const refMd = extractMonthDay(referenceIso);
  if (!dobMd || !refMd) return false;
  return dobMd === refMd;
}

export function findBirthdayItemsInArray(
  records: DataRecord[],
  referenceIso: string,
  dobField = 'dob',
): DataRecord[] {
  if (!Array.isArray(records) || records.length === 0) return [];
  const fieldKey = String(dobField || 'dob').trim() || 'dob';
  return records.filter((item) => {
    if (!item || typeof item !== 'object') return false;
    return isBirthdayOnDate(String(item[fieldKey] ?? ''), referenceIso);
  });
}

// ============================================================
// Safe Pure Recursive-Descent Math Expression Parser (No eval!)
// ============================================================

type MathToken =
  | { kind: 'num'; val: number }
  | { kind: 'op'; val: string }
  | { kind: 'ident'; val: string }
  | { kind: 'lparen' }
  | { kind: 'rparen' }
  | { kind: 'comma' };

function tokenizeMath(input: string): MathToken[] {
  const tokens: MathToken[] = [];
  let i = 0;
  while (i < input.length) {
    const ch = input[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      while (i < input.length && /[0-9.]/.test(input[i])) {
        numStr += input[i++];
      }
      const val = Number(numStr);
      tokens.push({ kind: 'num', val: Number.isFinite(val) ? val : 0 });
      continue;
    }
    if (/[a-zA-Z_]/.test(ch)) {
      let ident = '';
      while (i < input.length && /[a-zA-Z0-9_]/.test(input[i])) {
        ident += input[i++];
      }
      tokens.push({ kind: 'ident', val: ident.toLowerCase() });
      continue;
    }
    if ('+-*/%'.includes(ch)) {
      tokens.push({ kind: 'op', val: ch });
      i++;
      continue;
    }
    if (ch === '(') {
      tokens.push({ kind: 'lparen' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ kind: 'rparen' });
      i++;
      continue;
    }
    if (ch === ',') {
      tokens.push({ kind: 'comma' });
      i++;
      continue;
    }
    i++;
  }
  return tokens;
}

export function evaluateMathExpression(expr: string): number {
  const tokens = tokenizeMath(expr);
  if (tokens.length === 0) return 0;
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  const parseAddSub = (): number => {
    let left = parseMulDiv();
    while (peek()?.kind === 'op' && (peek() as { val: string }).val.match(/^[+-]$/)) {
      const op = (consume() as { val: string }).val;
      const right = parseMulDiv();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  };

  const parseMulDiv = (): number => {
    let left = parseUnary();
    while (peek()?.kind === 'op' && (peek() as { val: string }).val.match(/^[*/%]$/)) {
      const op = (consume() as { val: string }).val;
      const right = parseUnary();
      if (op === '*') left *= right;
      else if (op === '/') left = right === 0 ? 0 : left / right;
      else left = right === 0 ? 0 : left % right;
    }
    return left;
  };

  const parseUnary = (): number => {
    if (peek()?.kind === 'op' && ((peek() as { val: string }).val === '-' || (peek() as { val: string }).val === '+')) {
      const op = (consume() as { val: string }).val;
      const val = parseUnary();
      return op === '-' ? -val : val;
    }
    return parsePrimary();
  };

  const parsePrimary = (): number => {
    const tok = peek();
    if (!tok) return 0;
    if (tok.kind === 'num') {
      consume();
      return tok.val;
    }
    if (tok.kind === 'lparen') {
      consume();
      const val = parseAddSub();
      if (peek()?.kind === 'rparen') consume();
      return val;
    }
    if (tok.kind === 'ident') {
      consume();
      const fnName = tok.val;
      const args: number[] = [];
      if (peek()?.kind === 'lparen') {
        consume();
        while (peek() && peek()?.kind !== 'rparen') {
          args.push(parseAddSub());
          if (peek()?.kind === 'comma') consume();
          else break;
        }
        if (peek()?.kind === 'rparen') consume();
      }
      if (fnName === 'min') return args.length ? Math.min(...args) : 0;
      if (fnName === 'max') return args.length ? Math.max(...args) : 0;
      if (fnName === 'clamp') {
        const val = args[0] ?? 0;
        const lo = args[1] ?? val;
        const hi = args[2] ?? val;
        const minBound = Math.min(lo, hi);
        const maxBound = Math.max(lo, hi);
        return Math.min(maxBound, Math.max(minBound, val));
      }
      if (fnName === 'round') return Math.round(args[0] ?? 0);
      if (fnName === 'floor') return Math.floor(args[0] ?? 0);
      if (fnName === 'ceil') return Math.ceil(args[0] ?? 0);
      if (fnName === 'abs') return Math.abs(args[0] ?? 0);
      return 0;
    }
    consume();
    return 0;
  };

  const result = parseAddSub();
  return Number.isFinite(result) ? Math.round(result * 10000) / 10000 : 0;
}

export function pickWeightedChoice(
  choices: WeightedChoiceDef[],
  rng: () => number = Math.random,
): WeightedChoiceDef | null {
  if (!choices || choices.length === 0) return null;
  const totalWeight = choices.reduce((sum, c) => sum + Math.max(0, Number(c.weight) || 0), 0);
  if (totalWeight <= 0) return choices[0];
  let roll = rng() * totalWeight;
  for (const ch of choices) {
    const w = Math.max(0, Number(ch.weight) || 0);
    if (roll < w) return ch;
    roll -= w;
  }
  return choices[choices.length - 1];
}

// ============================================================
// Universal Data Path Resolver & Template Interpolation
// ============================================================

export interface EventContext {
  clickedItem?: DataRecord;
  clickedIndex?: number;
  inputValue?: PrimitiveValue;
  hotspotId?: string;
  hotspotLabel?: string;
  pressedKey?: string;
  loopItem?: DataRecord;
  choiceId?: string;
  choiceLabel?: string;
  choiceValue?: string;
  repeatIndex?: number;
  achievementId?: string;
  achievementTitle?: string;
  changedVariablePath?: string;
  previousValue?: unknown;
  newValue?: unknown;
}

export const WIDGET_STYLE_PROP_KEYS = [
  'bgColor',
  'bgOpacity',
  'textColor',
  'fontFamily',
  'opacity',
  'borderColor',
  'borderWidth',
  'borderOff',
  'borderRadiusPx',
  'shadow',
  'textAlign',
  'textWrap',
  'fontSizePx',
  'fontWeight',
  'padding',
  'surface',
  'enterAnimation',
  'hoverEffect',
  'glassmorphism',
] as const;

export function extractWidgetStyleProps(props: WidgetProps): Partial<WidgetProps> {
  const out: Partial<WidgetProps> = {};
  for (const key of WIDGET_STYLE_PROP_KEYS) {
    if (props[key] !== undefined) {
      (out as Record<string, unknown>)[key] = props[key];
    }
  }
  return out;
}

export function clampNumberStepperValue(
  current: unknown,
  deltaSteps: number,
  min?: number,
  max?: number,
  step?: number,
): number {
  const safeStep = Number.isFinite(Number(step)) && Number(step) > 0 ? Number(step) : 1;
  const base = Number.isFinite(Number(current)) ? Number(current) : Number.isFinite(Number(min)) ? Number(min) : 0;
  let next = base + deltaSteps * safeStep;
  // Avoid IEEE-754 decimal drift for fractional steps (e.g. 0.1 + 0.2)
  next = Math.round(next * 1e6) / 1e6;
  if (min !== undefined && Number.isFinite(Number(min))) {
    next = Math.max(Number(min), next);
  }
  if (max !== undefined && Number.isFinite(Number(max))) {
    next = Math.min(Number(max), next);
  }
  return next;
}

export function resolveStarRatingValue(
  props: Pick<WidgetProps, 'bindPath' | 'valueExpr' | 'starMax'>,
  state: GameRuntimeState,
  project: GameProject,
): { value: number; max: number } {
  const maxRaw = Math.round(Number(props.starMax ?? 5));
  const max = Number.isFinite(maxRaw) ? Math.max(1, Math.min(10, maxRaw)) : 5;
  let rawVal: unknown = 0;
  if (props.valueExpr && String(props.valueExpr).trim() !== '') {
    rawVal = resolveTemplateString(String(props.valueExpr), state, project);
  } else if (props.bindPath && String(props.bindPath).trim() !== '') {
    rawVal = resolvePathValue(String(props.bindPath), state, project);
  }
  const parsed = Number(rawVal);
  const clamped = Number.isFinite(parsed) ? Math.max(0, Math.min(max, parsed)) : 0;
  return { value: clamped, max };
}

function getNestedProperty(obj: unknown, parts: string[]): unknown {
  let cur: unknown = obj;
  for (const part of parts) {
    if (cur == null || typeof cur !== 'object') return undefined;
    cur = (cur as Record<string, unknown>)[part];
  }
  return cur;
}

export function isViewportConditionOperator(op?: ConditionOperator | string): boolean {
  return op === 'is_desktop_landscape' || op === 'is_mobile_portrait';
}

export function resolveRuntimeViewportMode(opts: {
  width?: number;
  height?: number;
  previewFrame?: 'original' | 'full' | 'tablet' | 'mobile' | 'itch_1280' | 'portrait';
  stageOrientation?: ScreenOrientation;
  scaleMode?: ScreenScaleMode;
  isRotatedLandscape?: boolean;
}): RuntimeViewportMode {
  if (opts.previewFrame === 'mobile' || opts.previewFrame === 'portrait') {
    return 'mobile_portrait';
  }
  if (opts.previewFrame === 'itch_1280') {
    return 'desktop_landscape';
  }
  if (opts.isRotatedLandscape) {
    return 'desktop_landscape';
  }
  if (
    opts.previewFrame === 'original' &&
    opts.stageOrientation === 'portrait' &&
    opts.scaleMode !== 'fill'
  ) {
    return 'mobile_portrait';
  }
  const w = Number(opts.width);
  const h = Number(opts.height);
  if (Number.isFinite(w) && w > 0 && Number.isFinite(h) && h > 0) {
    if (h > w || w < 768) return 'mobile_portrait';
    return 'desktop_landscape';
  }
  return opts.stageOrientation === 'portrait' ? 'mobile_portrait' : 'desktop_landscape';
}

export function getStateViewportMode(
  state: Pick<GameRuntimeState, 'viewportMode'>,
  project?: Pick<GameProject, 'screenOrientation' | 'itchWidth' | 'itchHeight'>,
): RuntimeViewportMode {
  if (state.viewportMode === 'desktop_landscape' || state.viewportMode === 'mobile_portrait') {
    return state.viewportMode;
  }
  if (project?.screenOrientation === 'portrait') return 'mobile_portrait';
  if (
    project &&
    Number(project.itchHeight) > 0 &&
    Number(project.itchWidth) > 0 &&
    Number(project.itchHeight) > Number(project.itchWidth)
  ) {
    return 'mobile_portrait';
  }
  return 'desktop_landscape';
}

const MAX_LINKED_VAR_DEPTH = 6;
const PURE_VAR_TOKEN_RE = /^\{\{\s*([^{}]+?)\s*\}\}$/;

function canonicalVarVisitKeys(path: string): string[] {
  const clean = path.trim();
  if (!clean) return [];
  if (clean.startsWith('variables.')) {
    const shortName = clean.slice('variables.'.length).trim();
    return shortName ? [clean, shortName] : [clean];
  }
  if (!clean.includes('.') && !clean.includes(':') && !clean.includes('(')) {
    return [clean, `variables.${clean}`];
  }
  return [clean];
}

function expandLinkedRuntimeValue(
  val: unknown,
  state: GameRuntimeState,
  project: GameProject,
  ctx: EventContext | undefined,
  depth: number,
  visited: Set<string>,
): unknown {
  if (typeof val !== 'string' || !val.includes('{{') || depth >= MAX_LINKED_VAR_DEPTH) {
    return val;
  }
  const trimmed = val.trim();
  const pureMatch = PURE_VAR_TOKEN_RE.exec(trimmed);
  if (pureMatch) {
    const innerExpr = pureMatch[1].trim();
    const innerKeys = canonicalVarVisitKeys(innerExpr);
    if (innerKeys.some((k) => visited.has(k))) return '';
    const nextVisited = new Set(visited);
    innerKeys.forEach((k) => nextVisited.add(k));
    return resolvePathValueInternal(innerExpr, state, project, ctx, depth + 1, nextVisited);
  }
  return resolveTemplateStringInternal(val, state, project, ctx, depth + 1, visited);
}

function resolvePathValueInternal(
  path: string,
  state: GameRuntimeState,
  project: GameProject,
  ctx: EventContext | undefined,
  depth: number,
  visited: Set<string>,
): unknown {
  const clean = path.trim();
  if (!clean) return '';

  // Special built-in tokens
  if (clean === 'date' || clean === 'formattedDate') {
    return formatRealLifeDate(state.currentDateIso, project.dateConfig);
  }
  if (clean === 'isoDate') return state.currentDateIso;
  if (clean === 'monthDay') return extractMonthDay(state.currentDateIso) ?? '';
  if (clean === 'currentMonth') return parseIsoDateParts(state.currentDateIso)?.month ?? 0;
  if (clean === 'currentDay') return parseIsoDateParts(state.currentDateIso)?.day ?? 0;
  if (clean === 'currentYear') return parseIsoDateParts(state.currentDateIso)?.year ?? 0;
  if (clean === 'time') {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }
  if (clean === 'money' || clean === 'formattedMoney') {
    const rawVal = resolvePathValueInternal('variables.money', state, project, ctx, depth + 1, visited);
    const raw = Number(rawVal ?? 0);
    return formatMoney(Number.isFinite(raw) ? raw : 0, project.monetaryConfig);
  }
  if (clean === 'playerAge') {
    const dob = String(state.data.dictionaries.playerProfile?.dob ?? state.data.variables.playerDob ?? '');
    const age = calculateAgeFromDob(dob, state.currentDateIso);
    return age !== null ? `${age}` : '—';
  }
  if (clean === 'system.viewport') {
    return getStateViewportMode(state, project);
  }

  // Event context values
  if (clean === '@clickedItem') return ctx?.clickedItem;
  if (clean.startsWith('@clickedItem.')) {
    return getNestedProperty(ctx?.clickedItem, clean.slice('@clickedItem.'.length).split('.'));
  }
  if (clean === '@item') return ctx?.loopItem;
  if (clean.startsWith('@item.')) {
    return getNestedProperty(ctx?.loopItem, clean.slice('@item.'.length).split('.'));
  }
  if (clean === '@clickedIndex') return ctx?.clickedIndex;
  if (clean === '@inputValue') return ctx?.inputValue;
  if (clean === '@hotspotId') return ctx?.hotspotId ?? '';
  if (clean === '@hotspotLabel') return ctx?.hotspotLabel ?? '';
  if (clean === '@key') return ctx?.pressedKey ?? '';
  if (clean === '@choiceId') return ctx?.choiceId ?? '';
  if (clean === '@choiceLabel') return ctx?.choiceLabel ?? '';
  if (clean === '@choiceValue') return ctx?.choiceValue ?? '';
  if (clean === '@repeatIndex') return ctx?.repeatIndex ?? 0;
  if (clean === '@achievementId') return ctx?.achievementId ?? '';
  if (clean === '@achievementTitle') return ctx?.achievementTitle ?? '';
  if (clean === '@changedVar') return ctx?.changedVariablePath ?? '';
  if (clean === '@previousValue') return ctx?.previousValue ?? '';
  if (clean === '@newValue') return ctx?.newValue ?? '';

  // Localization helper: t:key
  if (clean.startsWith('t:')) {
    const locKey = clean.slice('t:'.length).trim();
    return resolveLocalizedText(locKey, state.settings.language, project);
  }

  // Asset Library helper: asset:assetId (also accepts asset name)
  if (clean.startsWith('asset:')) {
    const aid = clean.slice('asset:'.length).trim();
    const aidLower = aid.toLowerCase();
    return (
      (project.imageAssets ?? []).find(
        (a) => a.id === aid || a.name === aid || a.name.toLowerCase() === aidLower,
      )?.dataUrl ?? ''
    );
  }

  // Dynamic dictionary lookup helper: lookup:dictName:keyVarPath:field
  if (clean.startsWith('lookup:')) {
    const rest = clean.slice('lookup:'.length);
    const [dictName, keyVarPath, ...fieldParts] = rest.split(':');
    const keyVal = String(resolvePathValueInternal(keyVarPath, state, project, ctx, depth + 1, visited) ?? '');
    const entry = state.data.dictionaries[dictName]?.[keyVal];
    const rawLookup = fieldParts.length === 0 ? entry : getNestedProperty(entry, fieldParts.join('.').split('.'));
    const nextVisited = new Set(visited);
    nextVisited.add(clean);
    return expandLinkedRuntimeValue(rawLookup, state, project, ctx, depth, nextVisited);
  }

  // Formatted money wrapper: money(variables.money)
  if (clean.startsWith('money(') && clean.endsWith(')')) {
    const inner = clean.slice(6, -1);
    const val = Number(resolvePathValueInternal(inner, state, project, ctx, depth + 1, visited) ?? 0);
    return formatMoney(Number.isFinite(val) ? val : 0, project.monetaryConfig);
  }

  // Array length helper: count(playerGroup)
  if (clean.startsWith('count(') && clean.endsWith(')')) {
    const arrName = clean.slice(6, -1).trim();
    return state.data.arrays[arrName]?.length ?? 0;
  }

  // Age helper for any DOB path: age(dictionaries.playerProfile.dob) or age(@item.dob)
  if (clean.startsWith('age(') && clean.endsWith(')')) {
    const inner = clean.slice(4, -1).trim();
    const rawDob = String(resolvePathValueInternal(inner, state, project, ctx, depth + 1, visited) ?? '');
    const age = calculateAgeFromDob(rawDob, state.currentDateIso);
    return age !== null ? `${age}` : '—';
  }

  // Birthday member helpers: birthdayNames(arrayName) or birthdayNames(arrayName:dobField)
  if (clean.startsWith('birthdayNames(') && clean.endsWith(')')) {
    const inner = clean.slice('birthdayNames('.length, -1).trim();
    const [arrNameRaw, dobFieldRaw] = inner.split(':');
    const arrName = (arrNameRaw ?? '').trim().replace(/^arrays\./, '');
    const dobField = (dobFieldRaw ?? 'dob').trim() || 'dob';
    const matches = findBirthdayItemsInArray(state.data.arrays[arrName] ?? [], state.currentDateIso, dobField);
    return matches
      .map((item) => String(item.name ?? item.title ?? item.id ?? '').trim())
      .filter(Boolean)
      .join(', ');
  }

  // Birthday count helper: birthdayCount(arrayName) or birthdayCount(arrayName:dobField)
  if (clean.startsWith('birthdayCount(') && clean.endsWith(')')) {
    const inner = clean.slice('birthdayCount('.length, -1).trim();
    const [arrNameRaw, dobFieldRaw] = inner.split(':');
    const arrName = (arrNameRaw ?? '').trim().replace(/^arrays\./, '');
    const dobField = (dobFieldRaw ?? 'dob').trim() || 'dob';
    return findBirthdayItemsInArray(state.data.arrays[arrName] ?? [], state.currentDateIso, dobField).length;
  }

  const nextVisited = new Set(visited);
  canonicalVarVisitKeys(clean).forEach((k) => nextVisited.add(k));

  const parts = clean.split('.');
  const root = parts[0];

  if (root === 'variables') {
    const rawVal = getNestedProperty(state.data.variables, parts.slice(1));
    return expandLinkedRuntimeValue(rawVal, state, project, ctx, depth, nextVisited);
  }
  if (root === 'arrays') {
    return getNestedProperty(state.data.arrays, parts.slice(1));
  }
  if (root === 'dictionaries') {
    const rawVal = getNestedProperty(state.data.dictionaries, parts.slice(1));
    return expandLinkedRuntimeValue(rawVal, state, project, ctx, depth, nextVisited);
  }
  if (root === 'settings') {
    return getNestedProperty(state.settings, parts.slice(1));
  }

  if (root in state.data.variables && parts.length === 1) {
    return expandLinkedRuntimeValue(state.data.variables[root], state, project, ctx, depth, nextVisited);
  }
  if (root in state.data.dictionaries) {
    const rawVal = getNestedProperty(state.data.dictionaries, parts);
    return expandLinkedRuntimeValue(rawVal, state, project, ctx, depth, nextVisited);
  }
  if (root in state.data.arrays) {
    return getNestedProperty(state.data.arrays, parts);
  }

  return undefined;
}

export function resolvePathValue(
  path: string,
  state: GameRuntimeState,
  project: GameProject,
  ctx?: EventContext,
): unknown {
  return resolvePathValueInternal(path, state, project, ctx, 0, new Set());
}

function resolveTemplateStringInternal(
  template: string | undefined,
  state: GameRuntimeState,
  project: GameProject,
  ctx: EventContext | undefined,
  depth: number,
  visited: Set<string>,
): string {
  if (!template) return '';
  if ((template.startsWith('@') || template.startsWith('asset:')) && !template.includes('{{')) {
    const val = resolvePathValueInternal(template, state, project, ctx, depth, visited);
    return val == null ? '' : String(val);
  }
  if (depth >= MAX_LINKED_VAR_DEPTH) return template;
  const replaced = template.replace(/\{\{([^}]+)\}\}/g, (_match, expr: string) => {
    const trimmedExpr = expr.trim();
    const keys = canonicalVarVisitKeys(trimmedExpr);
    if (keys.some((k) => visited.has(k))) return '';
    const nextVisited = new Set(visited);
    keys.forEach((k) => nextVisited.add(k));
    const val = resolvePathValueInternal(trimmedExpr, state, project, ctx, depth + 1, nextVisited);
    return val == null ? '' : String(val);
  });
  const trimmedReplaced = replaced.trim();
  if (trimmedReplaced.startsWith('asset:') && !trimmedReplaced.includes(' ')) {
    const assetVal = resolvePathValueInternal(trimmedReplaced, state, project, ctx, depth + 1, visited);
    return assetVal == null ? replaced : String(assetVal);
  }
  return replaced;
}

export function resolveTemplateString(
  template: string | undefined,
  state: GameRuntimeState,
  project: GameProject,
  ctx?: EventContext,
): string {
  return resolveTemplateStringInternal(template, state, project, ctx, 0, new Set());
}

export function setPathValue(
  state: GameRuntimeState,
  path: string,
  value: unknown,
): GameRuntimeState {
  const clean = path.trim();
  if (!clean) return state;
  const parts = clean.split('.');
  const root = parts[0];

  if (root === 'settings' && parts[1]) {
    const key = parts[1] as keyof GameRuntimeState['settings'];
    const coerced =
      key === 'masterVolume' || key === 'bgmVolume' || key === 'sfxVolume'
        ? Number(value)
        : value;
    return {
      ...state,
      settings: {
        ...state.settings,
        [key]: coerced,
      },
    };
  }

  if (root === 'variables' && parts[1]) {
    return {
      ...state,
      data: {
        ...state.data,
        variables: {
          ...state.data.variables,
          [parts[1]]: value as PrimitiveValue,
        },
      },
    };
  }

  if (root === 'dictionaries' && parts.length >= 3) {
    const dictName = parts[1];
    const key = parts[2];
    const existingDict = state.data.dictionaries[dictName] ?? {};
    if (parts.length === 3) {
      return {
        ...state,
        data: {
          ...state.data,
          dictionaries: {
            ...state.data.dictionaries,
            [dictName]: {
              ...existingDict,
              [key]: value as DataRecord | PrimitiveValue,
            },
          },
        },
      };
    }
    const existingEntry =
      existingDict[key] && typeof existingDict[key] === 'object'
        ? { ...(existingDict[key] as DataRecord) }
        : {};
    existingEntry[parts[3]] = value;
    return {
      ...state,
      data: {
        ...state.data,
        dictionaries: {
          ...state.data.dictionaries,
          [dictName]: {
            ...existingDict,
            [key]: existingEntry,
          },
        },
      },
    };
  }

  return {
    ...state,
    data: {
      ...state.data,
      variables: {
        ...state.data.variables,
        [clean]: value as PrimitiveValue,
      },
    },
  };
}

// ============================================================
// GDevelop-Style Condition Evaluator (AND / OR + Var-to-Var)
// ============================================================

function resolveConditionRightOperand(
  rawRight: string,
  state: GameRuntimeState,
  project: GameProject,
  ctx?: EventContext,
): string {
  const trimmed = String(rawRight ?? '').trim();
  if (!trimmed) return '';
  if (
    !trimmed.includes('{{') &&
    (trimmed.startsWith('variables.') ||
      trimmed.startsWith('dictionaries.') ||
      trimmed.startsWith('settings.') ||
      trimmed.startsWith('count(') ||
      trimmed.startsWith('lookup:'))
  ) {
    const v = resolvePathValue(trimmed, state, project, ctx);
    return v == null ? '' : String(v);
  }
  return resolveTemplateString(rawRight, state, project, ctx);
}

export function evaluateSingleCondition(
  cond: Pick<EventCondition, 'leftPath' | 'operator' | 'rightValue'>,
  state: GameRuntimeState,
  project: GameProject,
  ctx?: EventContext,
): boolean {
  const leftVal = resolvePathValue(cond.leftPath, state, project, ctx);
  const rightStr = resolveConditionRightOperand(cond.rightValue, state, project, ctx);

  switch (cond.operator) {
    case 'equals':
      return String(leftVal ?? '') === rightStr;
    case 'not_equals':
      return String(leftVal ?? '') !== rightStr;
    case 'contains':
      return String(leftVal ?? '').toLowerCase().includes(rightStr.toLowerCase());
    case 'not_contains':
      return !String(leftVal ?? '').toLowerCase().includes(rightStr.toLowerCase());
    case 'starts_with':
      return String(leftVal ?? '').trim().toLowerCase().startsWith(rightStr.trim().toLowerCase());
    case 'ends_with':
      return String(leftVal ?? '').trim().toLowerCase().endsWith(rightStr.trim().toLowerCase());
    case 'between':
      return isNumberBetweenRange(leftVal, rightStr);
    case 'gte':
      return Number(leftVal ?? 0) >= Number(rightStr);
    case 'lte':
      return Number(leftVal ?? 0) <= Number(rightStr);
    case 'gt':
      return Number(leftVal ?? 0) > Number(rightStr);
    case 'lt':
      return Number(leftVal ?? 0) < Number(rightStr);
    case 'not_empty':
      return leftVal != null && String(leftVal).trim() !== '';
    case 'is_empty':
      return leftVal == null || String(leftVal).trim() === '';
    case 'array_contains_id': {
      const arr = Array.isArray(leftVal) ? (leftVal as DataRecord[]) : [];
      return arr.some((item) => String(item.id ?? '') === rightStr);
    }
    case 'array_not_contains_id': {
      const arr = Array.isArray(leftVal) ? (leftVal as DataRecord[]) : [];
      return !arr.some((item) => String(item.id ?? '') === rightStr);
    }
    case 'array_contains_field':
    case 'array_not_contains_field': {
      const rawLeft = (cond.leftPath ?? '').trim();
      let arr: DataRecord[] = [];
      let field = '';
      let expected = rightStr;
      const parts = rawLeft.split('.');
      if (parts[0] === 'arrays' && parts.length >= 3) {
        arr = Array.isArray(state.data.arrays[parts[1]]) ? state.data.arrays[parts[1]] : [];
        field = parts.slice(2).join('.');
      } else if (Array.isArray(leftVal)) {
        arr = leftVal as DataRecord[];
        const eqIdx = rightStr.indexOf('=');
        if (eqIdx > 0) {
          field = rightStr.slice(0, eqIdx).trim();
          expected = rightStr.slice(eqIdx + 1).trim();
        }
      }
      const found = arrayHasMatchingField(arr, field, expected);
      return cond.operator === 'array_contains_field' ? found : !found;
    }
    case 'array_length_gte': {
      const arr = Array.isArray(leftVal) ? (leftVal as DataRecord[]) : [];
      return arr.length >= Number(rightStr);
    }
    case 'array_length_lte': {
      const arr = Array.isArray(leftVal) ? (leftVal as DataRecord[]) : [];
      return arr.length <= Number(rightStr);
    }
    case 'array_is_empty': {
      const arr = Array.isArray(leftVal) ? (leftVal as DataRecord[]) : [];
      return arr.length === 0;
    }
    case 'array_not_empty': {
      const arr = Array.isArray(leftVal) ? (leftVal as DataRecord[]) : [];
      return arr.length > 0;
    }
    case 'dict_has_key': {
      const dict =
        leftVal && typeof leftVal === 'object' ? (leftVal as Record<string, unknown>) : {};
      return rightStr in dict;
    }
    case 'dict_not_has_key': {
      const dict =
        leftVal && typeof leftVal === 'object' ? (leftVal as Record<string, unknown>) : {};
      return !(rightStr in dict);
    }
    case 'achievement_unlocked': {
      const achId = (rightStr.trim() || (cond.leftPath ?? '').trim());
      return Boolean(achId && state.unlockedAchievements?.[achId]);
    }
    case 'is_birthday_today': {
      return isBirthdayOnDate(String(leftVal ?? ''), state.currentDateIso);
    }
    case 'array_has_birthday_today': {
      const arr = Array.isArray(leftVal) ? (leftVal as DataRecord[]) : [];
      const dobField = rightStr.trim() || 'dob';
      return findBirthdayItemsInArray(arr, state.currentDateIso, dobField).length > 0;
    }
    case 'is_desktop_landscape': {
      return getStateViewportMode(state, project) === 'desktop_landscape';
    }
    case 'is_mobile_portrait': {
      return getStateViewportMode(state, project) === 'mobile_portrait';
    }
  }
}

export function evaluateConditions(
  conditions: EventCondition[],
  state: GameRuntimeState,
  project: GameProject,
  ctx?: EventContext,
  conditionLogic: 'all' | 'any' = 'all',
): boolean {
  if (!conditions || conditions.length === 0) return true;
  if (conditionLogic === 'any') {
    return conditions.some((cond) => evaluateSingleCondition(cond, state, project, ctx));
  }
  return conditions.every((cond) => evaluateSingleCondition(cond, state, project, ctx));
}

export interface DelayedContinuation {
  delayMs: number;
  remainingActions: EventAction[];
  ctx?: EventContext;
  eventName: string;
  scope: 'scene' | 'global';
}

export interface SfxCommand {
  trackId?: string;
  preset?: SfxPresetId;
}

export interface ScreenEffectCommand {
  type: 'shake' | 'flash' | 'particles';
  intensity?: 'light' | 'medium' | 'heavy';
  color?: string;
  particleEffect?: 'confetti' | 'rain' | 'snow' | 'sparkles' | 'petals';
  durationMs: number;
}

export interface FloatingTextCommand {
  id: string;
  text: string;
  color: string;
  size: 'sm' | 'md' | 'lg';
}

export interface PendingConfirmPrompt {
  title: string;
  message: string;
  okLabel: string;
  cancelLabel: string;
  remainingActions: EventAction[];
  ctx?: EventContext;
  eventName: string;
  scope: 'scene' | 'global';
  cancelEventName?: string;
}

export interface ScrollCommand {
  targetWidgetId?: string;
}

export interface ClipboardCommand {
  text: string;
  feedback?: string;
}

export interface CountdownControlCommand {
  widgetId: string;
  action: 'start' | 'pause' | 'reset' | 'restart';
  durationSec?: number;
}

export function matchesArrayFieldFilter(
  item: DataRecord,
  field: string,
  operator: DataFilterOperator | undefined,
  expected: string,
): boolean {
  const key = (field ?? '').trim();
  if (!key) return false;
  const rawVal = item[key];
  const actualStr = rawVal === undefined || rawVal === null ? '' : String(rawVal);
  const expectedStr = String(expected ?? '');
  const op: DataFilterOperator = operator ?? 'equals';

  switch (op) {
    case 'equals':
      return actualStr.trim().toLowerCase() === expectedStr.trim().toLowerCase();
    case 'not_equals':
      return actualStr.trim().toLowerCase() !== expectedStr.trim().toLowerCase();
    case 'contains':
      return actualStr.toLowerCase().includes(expectedStr.toLowerCase());
    case 'not_contains':
      return !actualStr.toLowerCase().includes(expectedStr.toLowerCase());
    case 'gte': {
      const a = Number(rawVal);
      const b = Number(expectedStr);
      return Number.isFinite(a) && Number.isFinite(b) && a >= b;
    }
    case 'lte': {
      const a = Number(rawVal);
      const b = Number(expectedStr);
      return Number.isFinite(a) && Number.isFinite(b) && a <= b;
    }
    default:
      return actualStr.trim().toLowerCase() === expectedStr.trim().toLowerCase();
  }
}

export interface PendingPromptDialog {
  title: string;
  message: string;
  placeholder: string;
  defaultValue: string;
  okLabel: string;
  cancelLabel: string;
  targetPath: string;
  remainingActions: EventAction[];
  ctx?: EventContext;
  eventName: string;
  scope: 'scene' | 'global';
  cancelEventName?: string;
}

export function arrayHasMatchingField(
  arr: DataRecord[],
  field: string,
  expected: string,
): boolean {
  if (!Array.isArray(arr) || arr.length === 0) return false;
  const f = (field ?? '').trim();
  const exp = String(expected ?? '').trim().toLowerCase();
  if (!f) {
    return arr.some((row) =>
      row && typeof row === 'object'
        ? Object.values(row).some((v) => String(v ?? '').trim().toLowerCase() === exp)
        : false,
    );
  }
  return arr.some((row) => {
    if (!row || typeof row !== 'object') return false;
    const val = row[f];
    return String(val ?? '').trim().toLowerCase() === exp;
  });
}

export function sliceArrayRecords(
  items: DataRecord[],
  mode: 'first' | 'last' | 'range',
  count: number,
  start = 0,
): DataRecord[] {
  const safeList = Array.isArray(items) ? items : [];
  const safeCount = Math.max(0, Math.floor(Number.isFinite(count) ? count : 0));
  let sliced: DataRecord[];
  if (mode === 'last') {
    sliced = safeCount === 0 ? [] : safeList.slice(-safeCount);
  } else if (mode === 'range') {
    const safeStart = Math.max(0, Math.floor(Number.isFinite(start) ? start : 0));
    sliced = safeList.slice(safeStart, safeStart + safeCount);
  } else {
    sliced = safeList.slice(0, safeCount);
  }
  return sliced.map((row) => JSON.parse(JSON.stringify(row)) as DataRecord);
}

export function applyTextTransform(
  op: 'uppercase' | 'lowercase' | 'trim' | 'capitalize' | 'replace' | 'join_array',
  input: string,
  opts?: {
    searchText?: string;
    replaceText?: string;
    items?: DataRecord[];
    itemField?: string;
    separator?: string;
  },
): string {
  const str = String(input ?? '');
  switch (op) {
    case 'uppercase':
      return str.toUpperCase();
    case 'lowercase':
      return str.toLowerCase();
    case 'trim':
      return str.trim();
    case 'capitalize':
      return str.replace(/\b\w/g, (ch) => ch.toUpperCase());
    case 'replace': {
      const find = String(opts?.searchText ?? '');
      if (!find) return str;
      return str.split(find).join(String(opts?.replaceText ?? ''));
    }
    case 'join_array': {
      const list = Array.isArray(opts?.items) ? opts.items : [];
      const fld = (opts?.itemField ?? '').trim() || 'name';
      const sep = opts?.separator !== undefined ? opts.separator : ', ';
      return list
        .map((row) => {
          if (!row || typeof row !== 'object') return '';
          const v = row[fld];
          return v === undefined || v === null ? '' : String(v);
        })
        .filter((s) => s !== '')
        .join(sep);
    }
    default:
      return str;
  }
}

export function isNumberBetweenRange(value: unknown, rangeExpr: string): boolean {
  const num = Number(value);
  if (!Number.isFinite(num)) return false;
  const raw = String(rangeExpr ?? '').trim();
  if (!raw) return false;
  let aStr = '';
  let bStr = '';
  const dotOrComma = raw.match(/^(.+?)\s*(?:\.\.|,)\s*(.+)$/);
  if (dotOrComma) {
    aStr = dotOrComma[1].trim();
    bStr = dotOrComma[2].trim();
  } else {
    const hyphen = raw.match(/^(-?\d+(?:\.\d+)?)\s*-\s*(-?\d+(?:\.\d+)?)$/);
    if (!hyphen) return false;
    aStr = hyphen[1];
    bStr = hyphen[2];
  }
  const a = Number(aStr);
  const b = Number(bStr);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  return num >= lo && num <= hi;
}

export function clampChancePercent(raw: unknown): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, n));
}

export function deduplicateArrayRecords(
  items: DataRecord[],
  field = 'id',
  keep: 'first' | 'last' = 'first',
): DataRecord[] {
  const safeList = Array.isArray(items) ? items : [];
  const fld = (field ?? '').trim() || 'id';
  if (keep === 'last') {
    const seen = new Set<string>();
    const keptRev: DataRecord[] = [];
    for (let i = safeList.length - 1; i >= 0; i--) {
      const row = safeList[i];
      const rawKey = row && typeof row === 'object' ? row[fld] : undefined;
      const key = rawKey === undefined || rawKey === null ? '' : String(rawKey).trim();
      if (!key) {
        keptRev.push(JSON.parse(JSON.stringify(row)) as DataRecord);
      } else if (!seen.has(key)) {
        seen.add(key);
        keptRev.push(JSON.parse(JSON.stringify(row)) as DataRecord);
      }
    }
    return keptRev.reverse();
  }
  const seen = new Set<string>();
  const kept: DataRecord[] = [];
  for (const row of safeList) {
    const rawKey = row && typeof row === 'object' ? row[fld] : undefined;
    const key = rawKey === undefined || rawKey === null ? '' : String(rawKey).trim();
    if (!key) {
      kept.push(JSON.parse(JSON.stringify(row)) as DataRecord);
    } else if (!seen.has(key)) {
      seen.add(key);
      kept.push(JSON.parse(JSON.stringify(row)) as DataRecord);
    }
  }
  return kept;
}

export interface EventExecutionResult {
  nextState: GameRuntimeState;
  notices: string[];
  toasts: ToastNotification[];
  floatingTexts: FloatingTextCommand[];
  audioCommand?: { type: 'play'; trackId: string } | { type: 'stop' };
  sfxCommands: SfxCommand[];
  screenEffects: ScreenEffectCommand[];
  scrollCommands: ScrollCommand[];
  clipboardCommands: ClipboardCommand[];
  countdownCommands: CountdownControlCommand[];
  saveSlotId?: number;
  autoSave?: boolean;
  loadSlotId?: number;
  loadAutoSave?: boolean;
  loadAfterSceneId?: string;
  deleteSlotId?: number;
  deleteAutoSave?: boolean;
  resetGame?: boolean;
  traces: EventTraceEntry[];
  delayedContinuations: DelayedContinuation[];
  pendingConfirm?: PendingConfirmPrompt;
  pendingPrompt?: PendingPromptDialog;
  newlyUnlockedAchievementIds?: string[];
}

function resolveExpression(
  expr: string | undefined,
  state: GameRuntimeState,
  project: GameProject,
  ctx?: EventContext,
): unknown {
  if (expr == null) return '';
  const trimmed = expr.trim();
  if (trimmed === '@clickedItem') return ctx?.clickedItem;
  if (trimmed === '@inputValue') return ctx?.inputValue;
  if (trimmed === '@item') return ctx?.loopItem;
  if (trimmed === '@changedVar') return ctx?.changedVariablePath ?? '';
  if (trimmed === '@previousValue') return ctx?.previousValue ?? '';
  if (trimmed === '@newValue') return ctx?.newValue ?? '';
  if (trimmed.startsWith('@clickedItem.') || trimmed.startsWith('@item.') || trimmed.startsWith('lookup:')) {
    return resolvePathValue(trimmed, state, project, ctx);
  }
  return resolveTemplateString(trimmed, state, project, ctx);
}

export const CARD_LAYOUT_STYLE_OPTIONS: ReadonlyArray<{
  value: NonNullable<WidgetProps['itemLayout']>;
  label: string;
}> = [
  { value: 'row', label: 'Horizontal Row' },
  { value: 'portrait_card', label: 'Portrait Photo Card (Showcase)' },
  { value: 'wide_photo_bars', label: 'Photo Banner + Label Bars' },
  { value: 'split_banner_row', label: 'Split Photo Banner Row' },
  { value: 'vertical_typo_poster', label: 'Vertical Typography Poster' },
  { value: 'profile_grid', label: 'Square Profile Grid (Avatar + Stats)' },
  { value: 'gradient_row', label: 'Gradient Fade Banner Row' },
  { value: 'card', label: 'Card Grid' },
];

export type CardLayoutPresetId =
  | 'row'
  | 'portrait_card'
  | 'wide_photo_bars'
  | 'split_banner_row'
  | 'vertical_typo_poster'
  | 'profile_grid'
  | 'gradient_row'
  | 'card';

/** Permanent editorial serif font enforced for Vertical Typography Poster cards regardless of Inspector/Theme font settings. */
export const VERTICAL_TYPO_POSTER_FONT_FAMILY = "'Lora', Georgia, serif";

const VALID_CARD_LAYOUT_SET = new Set<string>(CARD_LAYOUT_STYLE_OPTIONS.map((o) => o.value));
const CARD_LAYOUT_LOWER_MAP = new Map<string, CardLayoutPresetId>(
  CARD_LAYOUT_STYLE_OPTIONS.map((o) => [o.value.toLowerCase(), o.value as CardLayoutPresetId]),
);

export function isValidCardLayoutPreset(value: string | undefined | null): value is CardLayoutPresetId {
  return VALID_CARD_LAYOUT_SET.has(String(value ?? '').trim());
}

export function isDynamicCardLayoutExpr(rawItemLayout: string | undefined | null): boolean {
  const raw = String(rawItemLayout ?? '').trim();
  if (!raw) return false;
  if (VALID_CARD_LAYOUT_SET.has(raw)) return false;
  return (
    raw.includes('{{') ||
    raw.startsWith('variables.') ||
    raw.startsWith('dictionaries.') ||
    raw.startsWith('settings.') ||
    raw.startsWith('lookup:') ||
    raw.startsWith('@')
  );
}

export function normalizeCardLayoutValue(
  rawValue: string | undefined | null,
  fallback: CardLayoutPresetId = 'row',
): CardLayoutPresetId {
  const cleaned = String(rawValue ?? '').trim().toLowerCase();
  return CARD_LAYOUT_LOWER_MAP.get(cleaned) ?? fallback;
}

export function resolveDynamicCardLayout(
  rawItemLayout: string | undefined,
  state: GameRuntimeState,
  project: GameProject,
  fallback: CardLayoutPresetId = 'row',
): CardLayoutPresetId {
  const raw = String(rawItemLayout ?? '').trim();
  if (!raw) return fallback;
  if (VALID_CARD_LAYOUT_SET.has(raw)) return raw as CardLayoutPresetId;
  let resolved = raw;
  if (raw.includes('{{')) {
    resolved = resolveTemplateString(raw, state, project).trim();
  } else if (
    raw.startsWith('variables.') ||
    raw.startsWith('dictionaries.') ||
    raw.startsWith('settings.') ||
    raw.startsWith('lookup:')
  ) {
    const val = resolvePathValue(raw, state, project);
    resolved = val === undefined || val === null ? '' : String(val).trim();
  }
  return normalizeCardLayoutValue(resolved, fallback);
}

export function resolveDynamicCardLayoutFromData(
  rawItemLayout: string | undefined,
  data: GameProject['data'] | undefined,
  fallback: CardLayoutPresetId = 'row',
): CardLayoutPresetId {
  const raw = String(rawItemLayout ?? '').trim();
  if (!raw) return fallback;
  if (VALID_CARD_LAYOUT_SET.has(raw)) return raw as CardLayoutPresetId;
  const resolved = resolveDynamicSortFieldFromData(raw, data);
  return normalizeCardLayoutValue(resolved, fallback);
}

export const MAX_CARD_COLUMNS = 9;

export function coerceWidgetPropOverride(
  propName: NonNullable<EventAction['propName']>,
  rawValue: string,
): unknown {
  if (propName === 'visible') {
    return rawValue !== 'false' && rawValue !== '0';
  }
  if (propName === 'itemColumns' || propName === 'itemColumnsMobile') {
    return parseColumnCountValue(rawValue, MAX_CARD_COLUMNS) ?? 2;
  }
  if (propName === 'itemLayout') {
    const trimmed = rawValue.trim();
    const matched = CARD_LAYOUT_LOWER_MAP.get(trimmed.toLowerCase());
    return matched ?? (trimmed || 'row');
  }
  if (propName === 'itemImageKey' || propName === 'sortByKey') {
    return rawValue.trim();
  }
  if (propName === 'sortDirection') {
    const lower = rawValue.trim().toLowerCase();
    return lower === 'asc' || lower === 'ascending' || lower === 'a-z' || lower === 'low'
      ? 'asc'
      : 'desc';
  }
  if (propName === 'sidebarWidth') {
    return normalizeSidebarWidth(rawValue, 300);
  }
  return rawValue;
}

export function isValidCardColumnsPreset(value: number | string | undefined | null): boolean {
  if (typeof value === 'number') {
    return Number.isFinite(value) && Number.isInteger(value) && value >= 1 && value <= MAX_CARD_COLUMNS;
  }
  const trimmed = String(value ?? '').trim();
  return /^[1-9]$/.test(trimmed);
}

export function isDynamicCardColumnsExpr(rawItemColumns: number | string | undefined | null): boolean {
  if (rawItemColumns === undefined || rawItemColumns === null || typeof rawItemColumns === 'number') {
    return false;
  }
  const raw = String(rawItemColumns).trim();
  if (!raw || /^[1-9]$/.test(raw)) return false;
  return (
    raw.includes('{{') ||
    raw.startsWith('variables.') ||
    raw.startsWith('dictionaries.') ||
    raw.startsWith('settings.') ||
    raw.startsWith('lookup:') ||
    raw.startsWith('@')
  );
}

export function parseColumnCountValue(rawValue: unknown, maxCols = MAX_CARD_COLUMNS): number | undefined {
  if (rawValue === undefined || rawValue === null) return undefined;
  if (typeof rawValue === 'number') {
    if (!Number.isFinite(rawValue) || rawValue <= 0) return undefined;
    return Math.max(1, Math.min(maxCols, Math.round(rawValue)));
  }
  const trimmed = String(rawValue).trim();
  if (!trimmed) return undefined;
  const direct = Number(trimmed);
  if (Number.isFinite(direct) && direct > 0) {
    return Math.max(1, Math.min(maxCols, Math.round(direct)));
  }
  const m = /^(\d+)/.exec(trimmed);
  if (m) {
    const parsed = Number(m[1]);
    if (Number.isFinite(parsed) && parsed > 0) {
      return Math.max(1, Math.min(maxCols, Math.round(parsed)));
    }
  }
  return undefined;
}

export function resolveDynamicCardColumns(
  rawItemColumns: number | string | undefined,
  state: GameRuntimeState,
  project: GameProject,
  maxCols = MAX_CARD_COLUMNS,
): number | undefined {
  if (rawItemColumns === undefined || rawItemColumns === null || rawItemColumns === '') return undefined;
  if (typeof rawItemColumns === 'number') return parseColumnCountValue(rawItemColumns, maxCols);
  const raw = String(rawItemColumns).trim();
  if (!raw) return undefined;
  let resolved: unknown = raw;
  if (raw.includes('{{')) {
    resolved = resolveTemplateString(raw, state, project).trim();
  } else if (
    raw.startsWith('variables.') ||
    raw.startsWith('dictionaries.') ||
    raw.startsWith('settings.') ||
    raw.startsWith('lookup:')
  ) {
    resolved = resolvePathValue(raw, state, project);
  }
  return parseColumnCountValue(resolved, maxCols);
}

export function resolveDynamicCardColumnsFromData(
  rawItemColumns: number | string | undefined,
  data: GameProject['data'] | undefined,
  maxCols = MAX_CARD_COLUMNS,
): number | undefined {
  if (rawItemColumns === undefined || rawItemColumns === null || rawItemColumns === '') return undefined;
  if (typeof rawItemColumns === 'number') return parseColumnCountValue(rawItemColumns, maxCols);
  const raw = String(rawItemColumns).trim();
  if (!raw) return undefined;
  const resolved = isDynamicCardColumnsExpr(raw) ? resolveDynamicSortFieldFromData(raw, data) : raw;
  return parseColumnCountValue(resolved, maxCols);
}

export function resolveEffectiveListColumns(
  layout: WidgetProps['itemLayout'],
  baseColumns: number | string | undefined,
  overrideLayout: unknown,
  overrideColumns: unknown,
  maxCols = MAX_CARD_COLUMNS,
  isDynamicLayout = false,
  resolvedDynamicBaseColumns?: number,
): number {
  const defaultCols =
    layout === 'portrait_card' ||
    layout === 'wide_photo_bars' ||
    layout === 'vertical_typo_poster'
      ? 4
      : layout === 'card' || layout === 'profile_grid'
        ? 2
        : 1;

  if (overrideColumns != null) {
    const parsed = parseColumnCountValue(overrideColumns, maxCols);
    return Math.max(1, Math.min(maxCols, parsed ?? defaultCols));
  }

  if (resolvedDynamicBaseColumns !== undefined && Number.isFinite(resolvedDynamicBaseColumns)) {
    return Math.max(1, Math.min(maxCols, Math.round(resolvedDynamicBaseColumns)));
  }

  const numericBaseCols = parseColumnCountValue(baseColumns, maxCols);
  const hasLayoutOverride =
    isDynamicLayout || (typeof overrideLayout === 'string' && overrideLayout.trim().length > 0);
  if (hasLayoutOverride) {
    if (defaultCols >= 2 && (!numericBaseCols || numericBaseCols <= 1)) {
      return Math.max(1, Math.min(maxCols, defaultCols));
    }
    if (defaultCols === 1) {
      return 1;
    }
  }

  return Math.max(1, Math.min(maxCols, numericBaseCols ?? defaultCols));
}

export const SCROLL_BOX_MAX_HEIGHT_MIN = 80;
export const SCROLL_BOX_MAX_HEIGHT_MAX = 1100;
export const SCROLL_BOX_MAX_WIDTH_MIN = 120;
export const SCROLL_BOX_MAX_WIDTH_MAX = 2400;

export function normalizeScrollBoxMaxHeight(rawValue: unknown, fallback = 240): number {
  const n = Number(rawValue);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.max(SCROLL_BOX_MAX_HEIGHT_MIN, Math.min(SCROLL_BOX_MAX_HEIGHT_MAX, Math.round(n)));
}

export function normalizeScrollBoxMaxWidth(rawValue: unknown): number | undefined {
  if (rawValue === undefined || rawValue === null || rawValue === '') return undefined;
  const n = Number(rawValue);
  if (!Number.isFinite(n) || n <= 0) return undefined;
  return Math.max(SCROLL_BOX_MAX_WIDTH_MIN, Math.min(SCROLL_BOX_MAX_WIDTH_MAX, Math.round(n)));
}

function formatActionLimitSuffix(action: Pick<EventAction, 'minVal' | 'maxVal'>): string {
  const hasMin = typeof action.minVal === 'number' && Number.isFinite(action.minVal);
  const hasMax = typeof action.maxVal === 'number' && Number.isFinite(action.maxVal);
  if (!hasMin && !hasMax) return '';
  if (hasMin && hasMax) return ` [min ${action.minVal}, max ${action.maxVal}]`;
  if (hasMin) return ` [min ${action.minVal}]`;
  return ` [max ${action.maxVal}]`;
}

export function applyActionNumericLimits(
  value: number,
  minVal?: number,
  maxVal?: number,
  defaultFloorZero = false,
): number {
  if (!Number.isFinite(value)) return 0;
  const hasMin = typeof minVal === 'number' && Number.isFinite(minVal);
  const hasMax = typeof maxVal === 'number' && Number.isFinite(maxVal);
  let lo = hasMin ? minVal! : defaultFloorZero ? 0 : undefined;
  let hi = hasMax ? maxVal! : undefined;
  if (lo !== undefined && hi !== undefined && lo > hi) {
    const tmp = lo;
    lo = hi;
    hi = tmp;
  }
  let res = value;
  if (lo !== undefined) res = Math.max(lo, res);
  if (hi !== undefined) res = Math.min(hi, res);
  return res;
}

function summarizeAction(action: EventAction): string {
  const limitSuffix = formatActionLimitSuffix(action);
  switch (action.type) {
    case 'go_to_scene':
      if (action.targetSceneId === SCENE_NAV_PREV) return 'Go to Previous Scene (Back)';
      if (action.targetSceneId === SCENE_NAV_NEXT) return 'Go to Next Scene (Forward)';
      return `Go to ${action.targetSceneId ?? 'scene'}`;
    case 'go_back_scene':
      return action.fallbackSceneId
        ? `Go Back Scene (fallback: ${action.fallbackSceneId})`
        : 'Go Back to Previous Scene';
    case 'confirm_dialog':
      return `Confirm: "${action.confirmTitle || 'Are you sure?'}"`;
    case 'set_value':
      return `Set ${action.targetPath ?? 'var'}${limitSuffix}`;
    case 'add_number':
      return `Add ${action.deltaExpr ?? '0'} to ${action.targetPath ?? 'var'}${limitSuffix}`;
    case 'compute_math':
      return `Math ${action.targetPath ?? 'var'} = ${action.formulaExpr ?? ''}${limitSuffix}`;
    case 'set_random_number':
      return `Random(${action.minVal ?? 1}..${action.maxVal ?? 100}) → ${action.targetPath ?? 'var'}`;
    case 'weighted_choice':
      return `Weighted Choice → ${action.targetPath ?? 'var'}`;
    case 'for_each_array':
      return `For-Each arrays.${action.arrayName ?? '?'} (${action.itemField ?? 'item'})${limitSuffix}`;
    case 'update_array_items':
      return `Update arrays.${action.arrayName ?? '?'} where ${action.matchField || 'all'}=${action.matchValueExpr ?? '*'} (${action.itemField ?? 'field'})${limitSuffix}`;
    case 'sort_array':
      return `Sort arrays.${action.arrayName ?? '?'} by ${action.itemField ?? 'name'} (${action.sortDirection === 'desc' ? 'Z→A / High→Low' : 'A→Z / Low→High'})`;
    case 'shuffle_array':
      return `Shuffle arrays.${action.arrayName ?? '?'}`;
    case 'clear_array':
      return `Clear arrays.${action.arrayName ?? '?'}`;
    case 'pick_random_from_array':
      return `Pick Random from arrays.${action.arrayName ?? '?'}${action.targetPath ? ` → ${action.targetPath}` : ''}${action.targetArrayName ? ` + copy to arrays.${action.targetArrayName}` : ''}`;
    case 'compute_array_stat':
      return `${String(action.statOp ?? 'sum').toUpperCase()}(arrays.${action.arrayName ?? '?'}${action.itemField ? `.${action.itemField}` : ''}) → ${action.targetPath ?? 'var'}`;
    case 'merge_arrays': {
      const sources = (action.sourceArrays ?? []).filter(Boolean).map((s) => `arrays.${s.replace(/^arrays\./, '')}`);
      const target = action.targetArrayName ? `arrays.${action.targetArrayName.replace(/^arrays\./, '')}` : 'arrays.?';
      const sortSuffix = action.itemField
        ? ` sorted by ${action.itemField} (${action.sortDirection === 'desc' ? 'High→Low' : 'Low→High'})`
        : '';
      return `Merge [${sources.join(' + ') || 'none'}] → ${target}${sortSuffix}`;
    }
    case 'open_modal':
      return `Open Modal ${action.targetWidgetId ?? ''}`;
    case 'close_modal':
      return `Close Modal ${action.targetWidgetId ?? ''}`;
    case 'open_sidebar':
      return `Open Sidebar ${action.targetWidgetId ?? ''}`;
    case 'close_sidebar':
      return `Close Sidebar ${action.targetWidgetId ?? ''}`;
    case 'toggle_sidebar':
      return `Toggle Sidebar ${action.targetWidgetId ?? ''}`;
    case 'expand_collapsible':
      return `Expand Foldable ${action.targetWidgetId ?? ''}`;
    case 'collapse_collapsible':
      return `Collapse Foldable ${action.targetWidgetId ?? ''}`;
    case 'toggle_collapsible':
      return `Toggle Foldable ${action.targetWidgetId ?? ''}`;
    case 'set_active_tab':
      return `Switch Tab #${(action.tabIndex ?? 0) + 1}`;
    case 'wait':
      return `Wait ${action.delaySec ?? 1}s`;
    case 'trigger_event':
      return `Link → ${action.eventName ?? 'event'}`;
    case 'repeat_event':
      return `Repeat ${action.eventName ?? 'event'} × ${action.repeatCountExpr ?? '1'}`;
    case 'copy_item_to_array':
      return `Copy to arrays.${action.arrayName ?? ''}`;
    case 'move_item_between_arrays':
      return `Move arrays.${action.arrayName ?? ''} → arrays.${action.targetArrayName ?? ''}`;
    case 'lookup_array_item':
      return `Lookup arrays.${action.arrayName ?? ''} where ${action.matchField || 'id'} = ${action.matchValueExpr || ''}`;
    case 'reset_array':
      return `Reset arrays.${action.arrayName ?? ''} to default`;
    case 'clone_array':
      return `Clone arrays.${action.arrayName ?? ''} → arrays.${action.targetArrayName ?? ''}`;
    case 'remove_item_from_array':
      return `Remove from arrays.${action.arrayName ?? ''}`;
    case 'set_dict_entry':
      return `Set dictionaries.${action.dictName ?? ''}`;
    case 'delete_dict_entry':
      return `Delete key in dictionaries.${action.dictName ?? ''}`;
    case 'append_record_to_array':
      return `Append record to arrays.${action.arrayName ?? ''}`;
    case 'set_widget_prop': {
      if (action.propName === 'itemLayout') {
        const label =
          CARD_LAYOUT_STYLE_OPTIONS.find((o) => o.value === action.propValueExpr)?.label ??
          action.propValueExpr ??
          'row';
        return `Card Layout → ${label}`;
      }
      if (action.propName === 'itemColumns') {
        return `Card Columns → ${action.propValueExpr ?? '2'}`;
      }
      if (action.propName === 'itemColumnsMobile') {
        return `Mobile Columns → ${action.propValueExpr ?? '1'}`;
      }
      if (action.propName === 'itemImageKey') {
        return `Card Image Field → ${action.propValueExpr || 'photo'}`;
      }
      if (action.propName === 'sortByKey') {
        return `Sort Field → ${action.propValueExpr || 'name'}`;
      }
      if (action.propName === 'sortDirection') {
        return `Sort Direction → ${action.propValueExpr || 'desc'}`;
      }
      if (action.propName === 'sidebarWidth') {
        return `Sidebar Width → ${action.propValueExpr || '300'}px`;
      }
      return `Update widget.${action.propName ?? 'prop'}`;
    }
    case 'advance_date':
      return `Advance date +${action.days ?? 1}d`;
    case 'sync_real_date':
      return `Sync real date`;
    case 'play_audio':
      return `Play BGM ${action.trackId ?? ''}`;
    case 'stop_audio':
      return `Stop BGM`;
    case 'play_sfx':
      return `Play SFX ${action.sfxTrackId || action.sfxPreset || 'click'}`;
    case 'screen_shake':
      return `Screen Shake (${action.shakeIntensity ?? 'medium'})`;
    case 'screen_flash':
      return `Screen Flash (${action.flashColor ?? '#ffffff'})`;
    case 'screen_particles':
      return `Particles (${action.particleEffect ?? 'confetti'})`;
    case 'set_character_expression':
      return `Stage Expression (${action.slotIdStr ?? 'slot'} → ${action.expressionName ?? 'neutral'})`;
    case 'unlock_achievement':
      return `Unlock Achievement (${action.achievementId ?? ''})`;
    case 'start_dialogue':
      return `Start Dialogue (${action.scriptId ?? ''})`;
    case 'save_slot':
      return `Save Slot ${action.slotId ?? 1}`;
    case 'auto_save':
      return `Auto-Save Game`;
    case 'load_slot':
      return `Load Slot ${action.slotId ?? 1}${action.targetSceneId ? ` → ${action.targetSceneId}` : ''}`;
    case 'load_auto_save':
      return `Load Auto-Save Game${action.targetSceneId ? ` → ${action.targetSceneId}` : ''}`;
    case 'reset_game':
      return `Reset Game State`;
    case 'show_toast':
      return `Toast: ${action.toastTitle ?? 'Reward'}`;
    case 'show_notice':
      return `Notice`;
    case 'floating_text':
      return `Floating Text: ${action.floatingTextExpr ?? '+1'}`;
    case 'set_game_theme':
      return `Switch Theme → ${action.themeId ?? 'default'}`;
    case 'toggle_boolean':
      return `Toggle ${action.targetPath || 'variable'} (true ↔ false)`;
    case 'filter_array':
      return `Filter arrays.${action.arrayName ?? ''} (${action.matchField || 'field'} ${action.filterOperator ?? 'equals'} ${action.matchValueExpr ?? ''}) → arrays.${action.targetArrayName ?? ''}`;
    case 'remove_matching_array_items':
      return `Remove matching from arrays.${action.arrayName ?? ''} (${action.matchField || 'field'} ${action.filterOperator ?? 'equals'} ${action.matchValueExpr ?? ''})`;
    case 'scroll_to_widget':
      return action.targetWidgetId ? `Scroll to widget (${action.targetWidgetId})` : `Scroll to Top`;
    case 'copy_to_clipboard':
      return `Copy to Clipboard: ${action.valueExpr ?? ''}`;
    case 'control_countdown':
      return `Countdown (${action.countdownAction ?? 'start'})${action.durationSec ? ` ${action.durationSec}s` : ''}`;
    case 'prompt_input_dialog':
      return `Ask Input: "${action.confirmTitle || 'Enter Value'}" → ${action.targetPath || 'variable'}`;
    case 'slice_array':
      return `Slice arrays.${action.arrayName ?? ''} (${action.sliceMode ?? 'first'} ${action.sliceCountExpr ?? '5'})${action.targetArrayName ? ` → arrays.${action.targetArrayName}` : ''}`;
    case 'transform_text':
      return `Transform Text (${action.textOp ?? 'uppercase'}) → ${action.targetPath || 'variable'}`;
    case 'chance_branch':
      return `Chance ${action.chancePctExpr || '50'}% → ${action.eventName || 'success'}${action.failEventName ? ` / else ${action.failEventName}` : ''}`;
    case 'deduplicate_array':
      return `Deduplicate arrays.${action.arrayName ?? ''} by ${action.matchField || 'id'} (keep ${action.dedupeKeep === 'last' ? 'last' : 'first'})`;
    case 'clear_dictionary':
      return `Clear dictionaries.${action.dictName ?? ''}`;
    case 'set_language':
      return `Switch Language → ${action.languageCode || 'en'}`;
    case 'delete_save_slot':
      return Number(action.slotId ?? 1) === 0 ? 'Delete Auto-Save Slot' : `Delete Save Slot ${action.slotId ?? 1}`;
    default:
      return action.type;
  }
}

export function evaluateAutoAchievements(
  state: GameRuntimeState,
  project: GameProject,
): {
  nextState: GameRuntimeState;
  toasts: ToastNotification[];
  sfxCommands: SfxCommand[];
  unlockedIds: string[];
} {
  const defs = project.achievements ?? [];
  if (defs.length === 0) return { nextState: state, toasts: [], sfxCommands: [], unlockedIds: [] };

  const currentUnlocked = state.unlockedAchievements ?? {};
  let mutated = false;
  const nextUnlocked: Record<string, string> = { ...currentUnlocked };
  const toasts: ToastNotification[] = [];
  const sfxCommands: SfxCommand[] = [];
  const unlockedIds: string[] = [];

  for (const def of defs) {
    if (nextUnlocked[def.id] || !def.condition || !def.condition.leftPath) continue;
    if (evaluateSingleCondition(def.condition, state, project)) {
      nextUnlocked[def.id] = new Date().toISOString();
      mutated = true;
      unlockedIds.push(def.id);
      toasts.push({
        id: `ach_toast_${def.id}_${Date.now().toString(36)}`,
        title: `${def.category === 'quest' ? 'Quest Complete' : 'Achievement Unlocked'}: ${def.title}`,
        subtitle: def.rewardText || def.description,
        icon: def.icon || 'trophy',
      });
      sfxCommands.push({ preset: def.sfxPreset ?? 'sfx_levelup' });
    }
  }

  if (!mutated) return { nextState: state, toasts: [], sfxCommands: [], unlockedIds: [] };
  return {
    nextState: {
      ...state,
      unlockedAchievements: nextUnlocked,
    },
    toasts,
    sfxCommands,
    unlockedIds,
  };
}

function nowTimeStr(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
}

export function executeEventActions(
  actions: EventAction[],
  state: GameRuntimeState,
  project: GameProject,
  sceneEvents: GameEvent[],
  ctx?: EventContext,
  depth = 0,
  rng: () => number = Math.random,
  meta?: { eventName: string; scope: 'scene' | 'global' },
): EventExecutionResult {
  if (depth > 6) {
    return {
      nextState: state,
      notices: [],
      toasts: [],
      floatingTexts: [],
      sfxCommands: [],
      screenEffects: [],
      scrollCommands: [],
      clipboardCommands: [],
      countdownCommands: [],
      traces: [],
      delayedContinuations: [],
    };
  }

  let nextState = state;
  const notices: string[] = [];
  const toasts: ToastNotification[] = [];
  const floatingTexts: FloatingTextCommand[] = [];
  const sfxCommands: SfxCommand[] = [];
  const screenEffects: ScreenEffectCommand[] = [];
  const scrollCommands: ScrollCommand[] = [];
  const clipboardCommands: ClipboardCommand[] = [];
  const countdownCommands: CountdownControlCommand[] = [];
  const newlyUnlockedAchievementIds: string[] = [];
  const traces: EventTraceEntry[] = [];
  const delayedContinuations: DelayedContinuation[] = [];
  let audioCommand: EventExecutionResult['audioCommand'];
  let saveSlotId: number | undefined;
  let autoSave = false;
  let loadSlotId: number | undefined;
  let loadAutoSave = false;
  let loadAfterSceneId: string | undefined;
  let deleteSlotId: number | undefined;
  let deleteAutoSave = false;
  let resetGame = false;

  for (let i = 0; i < actions.length; i++) {
    const action = actions[i];
    switch (action.type) {
      case 'wait': {
        const remaining = actions.slice(i + 1);
        if (remaining.length > 0) {
          delayedContinuations.push({
            delayMs: Math.max(50, Math.round((Number(action.delaySec) || 1) * 1000)),
            remainingActions: remaining,
            ctx,
            eventName: meta?.eventName ?? 'Delayed Action',
            scope: meta?.scope ?? 'scene',
          });
        }
        return {
          nextState,
          notices,
          toasts,
          floatingTexts,
          audioCommand,
          sfxCommands,
          screenEffects,
          scrollCommands,
          clipboardCommands,
          countdownCommands,
          saveSlotId,
          autoSave,
          loadSlotId,
          loadAutoSave,
          loadAfterSceneId,
          deleteSlotId,
          deleteAutoSave,
          resetGame,
          traces,
          delayedContinuations,
        };
      }

      case 'go_to_scene': {
        if (action.targetSceneId) {
          const prevSceneId = nextState.currentSceneId;
          nextState = navigateToSceneInState(nextState, action.targetSceneId, project);
          if (nextState.currentSceneId !== prevSceneId) {
            const target = project.scenes.find((s) => s.id === nextState.currentSceneId);
            if (target?.bgmTrackId) {
              audioCommand = { type: 'play', trackId: target.bgmTrackId };
              nextState = { ...nextState, activeTrackId: target.bgmTrackId };
            }
          }
        }
        break;
      }

      case 'go_back_scene': {
        const prevSceneId = nextState.currentSceneId;
        const backed = navigateToSceneInState(nextState, SCENE_NAV_PREV, project);
        if (backed.currentSceneId !== prevSceneId) {
          nextState = backed;
        } else if (action.fallbackSceneId) {
          nextState = navigateToSceneInState(nextState, action.fallbackSceneId, project);
        }
        if (nextState.currentSceneId !== prevSceneId) {
          const target = project.scenes.find((s) => s.id === nextState.currentSceneId);
          if (target?.bgmTrackId) {
            audioCommand = { type: 'play', trackId: target.bgmTrackId };
            nextState = { ...nextState, activeTrackId: target.bgmTrackId };
          }
        }
        break;
      }

      case 'confirm_dialog': {
        const remaining = actions.slice(i + 1);
        const title = resolveTemplateString(action.confirmTitle || 'Confirm Action', nextState, project, ctx);
        const message = resolveTemplateString(action.confirmMessage || 'Are you sure you want to continue?', nextState, project, ctx);
        const okLabel = resolveTemplateString(action.confirmOkLabel || 'Confirm', nextState, project, ctx);
        const cancelLabel = resolveTemplateString(action.confirmCancelLabel || 'Cancel', nextState, project, ctx);
        return {
          nextState,
          notices,
          toasts,
          floatingTexts,
          audioCommand,
          sfxCommands,
          screenEffects,
          scrollCommands,
          clipboardCommands,
          countdownCommands,
          saveSlotId,
          autoSave,
          loadSlotId,
          loadAutoSave,
          loadAfterSceneId,
          deleteSlotId,
          deleteAutoSave,
          resetGame,
          traces,
          delayedContinuations,
          pendingConfirm: {
            title,
            message,
            okLabel,
            cancelLabel,
            remainingActions: remaining,
            ctx,
            eventName: meta?.eventName ?? 'Confirm Action',
            scope: meta?.scope ?? 'scene',
            cancelEventName: action.cancelEventName?.trim() || undefined,
          },
          newlyUnlockedAchievementIds,
        };
      }

      case 'prompt_input_dialog': {
        const remaining = actions.slice(i + 1);
        const title = resolveTemplateString(action.confirmTitle || 'Enter Value', nextState, project, ctx);
        const message = resolveTemplateString(action.confirmMessage || 'Please enter a value below:', nextState, project, ctx);
        const placeholder = resolveTemplateString(action.promptPlaceholder || 'Type here...', nextState, project, ctx);
        const defaultValue = action.valueExpr
          ? resolveTemplateString(action.valueExpr, nextState, project, ctx)
          : '';
        const okLabel = resolveTemplateString(action.confirmOkLabel || 'Submit', nextState, project, ctx);
        const cancelLabel = resolveTemplateString(action.confirmCancelLabel || 'Cancel', nextState, project, ctx);
        return {
          nextState,
          notices,
          toasts,
          floatingTexts,
          audioCommand,
          sfxCommands,
          screenEffects,
          scrollCommands,
          clipboardCommands,
          countdownCommands,
          saveSlotId,
          autoSave,
          loadSlotId,
          loadAutoSave,
          loadAfterSceneId,
          deleteSlotId,
          deleteAutoSave,
          resetGame,
          traces,
          delayedContinuations,
          newlyUnlockedAchievementIds,
          pendingPrompt: {
            title,
            message,
            placeholder,
            defaultValue,
            okLabel,
            cancelLabel,
            targetPath: (action.targetPath || 'variables.playerInput').trim(),
            remainingActions: remaining,
            ctx,
            eventName: meta?.eventName ?? 'Ask Input',
            scope: meta?.scope ?? 'scene',
            cancelEventName: action.cancelEventName?.trim() || undefined,
          },
        };
      }

      case 'reset_game': {
        const fresh = createInitialRuntimeState(project);
        if (action.targetSceneId && project.scenes.some((s) => s.id === action.targetSceneId)) {
          fresh.currentSceneId = action.targetSceneId;
        }
        nextState = fresh;
        resetGame = true;
        notices.push('Game state reset.');
        break;
      }

      case 'auto_save': {
        autoSave = true;
        if (action.messageExpr) {
          const msg = resolveTemplateString(action.messageExpr, nextState, project, ctx);
          if (msg) notices.push(msg);
        }
        break;
      }

      case 'show_toast': {
        const title = resolveTemplateString(action.toastTitle ?? 'Achievement Unlocked!', nextState, project, ctx);
        const subtitle = action.toastSubtitle
          ? resolveTemplateString(action.toastSubtitle, nextState, project, ctx)
          : undefined;
        toasts.push({
          id: `toast_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
          title,
          subtitle,
          icon: action.toastIcon ?? 'trophy',
        });
        break;
      }

      case 'set_value': {
        if (action.targetPath) {
          let resolved = resolveExpression(action.valueExpr, nextState, project, ctx);
          if (typeof action.minVal === 'number' || typeof action.maxVal === 'number') {
            const asNum =
              typeof resolved === 'number'
                ? resolved
                : typeof resolved === 'string' && resolved.trim() !== ''
                  ? Number(resolved)
                  : NaN;
            if (Number.isFinite(asNum)) {
              resolved = applyActionNumericLimits(asNum, action.minVal, action.maxVal, false);
            }
          }
          nextState = setPathValue(nextState, action.targetPath, resolved);
        }
        break;
      }

      case 'toggle_boolean': {
        if (action.targetPath) {
          const cur = resolvePathValue(action.targetPath, nextState, project, ctx);
          const isTruthy =
            cur === true ||
            cur === 1 ||
            String(cur ?? '').trim().toLowerCase() === 'true' ||
            String(cur ?? '').trim() === '1';
          nextState = setPathValue(nextState, action.targetPath, !isTruthy);
        }
        break;
      }

      case 'add_number': {
        if (action.targetPath) {
          const currentNum = Number(resolvePathValue(action.targetPath, nextState, project, ctx) ?? 0);
          const rawDelta = resolveTemplateString(action.deltaExpr ?? '0', nextState, project, ctx);
          const delta = Number(rawDelta);
          if (Number.isFinite(delta)) {
            const bounded = applyActionNumericLimits(
              currentNum + delta,
              action.minVal,
              action.maxVal,
              true,
            );
            nextState = setPathValue(nextState, action.targetPath, bounded);
          }
        }
        break;
      }

      case 'compute_math': {
        if (action.targetPath && action.formulaExpr) {
          const resolvedFormula = resolveTemplateString(action.formulaExpr, nextState, project, ctx);
          const computed = evaluateMathExpression(resolvedFormula);
          const bounded = applyActionNumericLimits(
            computed,
            action.minVal,
            action.maxVal,
            false,
          );
          nextState = setPathValue(nextState, action.targetPath, bounded);
        }
        break;
      }

      case 'set_random_number': {
        if (action.targetPath) {
          const lo = Math.min(Number(action.minVal ?? 1), Number(action.maxVal ?? 100));
          const hi = Math.max(Number(action.minVal ?? 1), Number(action.maxVal ?? 100));
          const rolled = Math.floor(rng() * (hi - lo + 1)) + lo;
          nextState = setPathValue(nextState, action.targetPath, rolled);
        }
        break;
      }

      case 'weighted_choice': {
        const picked = pickWeightedChoice(action.choices ?? [], rng);
        if (picked) {
          if (action.targetPath) {
            const num = Number(picked.value);
            const val: PrimitiveValue =
              picked.value.trim() !== '' && Number.isFinite(num) ? num : picked.value;
            nextState = setPathValue(nextState, action.targetPath, val);
          }
          if (action.messageExpr) {
            const msg = resolveTemplateString(action.messageExpr, nextState, project, {
              ...ctx,
              choiceLabel: picked.label,
              choiceValue: picked.value,
            });
            if (msg) notices.push(msg);
          }
        }
        break;
      }

      case 'for_each_array': {
        const arrName = action.arrayName;
        if (!arrName) break;
        const list = nextState.data.arrays[arrName] ?? [];
        if (list.length === 0) break;

        if (action.itemField) {
          const updatedList = list.map((row) => {
            const itemCtx: EventContext = { ...ctx, loopItem: row };
            const resolvedVal = resolveTemplateString(
              action.valueExpr ?? action.deltaExpr ?? '0',
              nextState,
              project,
              itemCtx,
            );
            const nextRow = { ...row };
            const curNum = Number(row[action.itemField!] ?? 0);
            const valNum = Number(resolvedVal);

            if (action.loopOp === 'add' && Number.isFinite(valNum)) {
              nextRow[action.itemField!] = applyActionNumericLimits(
                curNum + valNum,
                action.minVal,
                action.maxVal,
                false,
              );
            } else if (action.loopOp === 'multiply' && Number.isFinite(valNum)) {
              nextRow[action.itemField!] = applyActionNumericLimits(
                Math.round(curNum * valNum * 100) / 100,
                action.minVal,
                action.maxVal,
                false,
              );
            } else {
              nextRow[action.itemField!] =
                resolvedVal.trim() !== '' && Number.isFinite(valNum)
                  ? applyActionNumericLimits(valNum, action.minVal, action.maxVal, false)
                  : resolvedVal;
            }
            return nextRow;
          });

          nextState = {
            ...nextState,
            data: {
              ...nextState.data,
              arrays: {
                ...nextState.data.arrays,
                [arrName]: updatedList,
              },
            },
          };
        } else if (action.targetPath) {
          let acc = Number(resolvePathValue(action.targetPath, nextState, project, ctx) ?? 0);
          for (const row of list) {
            const itemCtx: EventContext = { ...ctx, loopItem: row };
            const valNum = Number(
              resolveTemplateString(
                action.valueExpr ?? action.deltaExpr ?? '0',
                nextState,
                project,
                itemCtx,
              ),
            );
            if (Number.isFinite(valNum)) acc += valNum;
          }
          nextState = setPathValue(
            nextState,
            action.targetPath,
            applyActionNumericLimits(acc, action.minVal, action.maxVal, true),
          );
        }
        break;
      }

      case 'update_array_items': {
        const arrName = action.arrayName;
        const targetField = (action.itemField ?? '').trim();
        if (!arrName || !targetField) break;
        const list = nextState.data.arrays[arrName] ?? [];
        if (list.length === 0) break;

        const matchField = (action.matchField ?? '').trim();
        const matchVal = matchField
          ? String(resolveExpression(action.matchValueExpr ?? '', nextState, project, ctx) ?? '')
          : '';
        const op = action.loopOp ?? 'set';

        const updatedList = updateMatchingArrayRecords(list, {
          matchField,
          matchValue: matchVal,
          itemField: targetField,
          op,
          minVal: action.minVal,
          maxVal: action.maxVal,
          resolveValue: (row) =>
            resolveTemplateString(action.valueExpr ?? action.deltaExpr ?? '', nextState, project, {
              ...ctx,
              loopItem: row,
            }),
        });

        nextState = {
          ...nextState,
          data: {
            ...nextState.data,
            arrays: {
              ...nextState.data.arrays,
              [arrName]: updatedList,
            },
          },
        };
        break;
      }

      case 'filter_array': {
        const srcName = (action.arrayName ?? '').trim();
        const dstName = (action.targetArrayName ?? '').trim();
        const matchField = (action.matchField ?? '').trim();
        if (!srcName || !dstName || !matchField) break;
        const srcList = nextState.data.arrays[srcName] ?? [];
        const expected = String(resolveExpression(action.matchValueExpr ?? '', nextState, project, ctx) ?? '');
        const filtered = srcList
          .filter((row) => matchesArrayFieldFilter(row, matchField, action.filterOperator, expected))
          .map((row) => JSON.parse(JSON.stringify(row)) as DataRecord);
        nextState = {
          ...nextState,
          data: {
            ...nextState.data,
            arrays: {
              ...nextState.data.arrays,
              [dstName]: filtered,
            },
          },
        };
        break;
      }

      case 'remove_matching_array_items': {
        const arrName = (action.arrayName ?? '').trim();
        const matchField = (action.matchField ?? '').trim();
        if (!arrName || !matchField) break;
        const list = nextState.data.arrays[arrName] ?? [];
        const expected = String(resolveExpression(action.matchValueExpr ?? '', nextState, project, ctx) ?? '');
        const kept = list.filter((row) => !matchesArrayFieldFilter(row, matchField, action.filterOperator, expected));
        nextState = {
          ...nextState,
          data: {
            ...nextState.data,
            arrays: {
              ...nextState.data.arrays,
              [arrName]: kept,
            },
          },
        };
        break;
      }

      case 'sort_array': {
        const arrName = action.arrayName;
        const sortField = resolveDynamicSortField(action.itemField ?? 'name', nextState, project);
        if (!arrName || !sortField) break;
        const list = nextState.data.arrays[arrName] ?? [];
        if (list.length <= 1) break;
        const dir = action.sortDirection === 'desc' ? 'desc' : 'asc';
        const sorted = sortArrayRecords(list, sortField, dir);
        nextState = {
          ...nextState,
          data: {
            ...nextState.data,
            arrays: {
              ...nextState.data.arrays,
              [arrName]: sorted,
            },
          },
        };
        break;
      }

      case 'shuffle_array': {
        const arrName = (action.arrayName ?? '').trim().replace(/^arrays\./, '');
        if (!arrName) break;
        const list = nextState.data.arrays[arrName] ?? [];
        if (list.length <= 1) break;
        nextState = {
          ...nextState,
          data: {
            ...nextState.data,
            arrays: {
              ...nextState.data.arrays,
              [arrName]: shuffleArrayCopy(list, rng),
            },
          },
        };
        break;
      }

      case 'clear_array': {
        const arrName = (action.arrayName ?? '').trim().replace(/^arrays\./, '');
        if (!arrName) break;
        nextState = {
          ...nextState,
          data: {
            ...nextState.data,
            arrays: {
              ...nextState.data.arrays,
              [arrName]: [],
            },
          },
        };
        break;
      }

      case 'pick_random_from_array': {
        const arrName = (action.arrayName ?? '').trim().replace(/^arrays\./, '');
        if (!arrName) break;
        const list = nextState.data.arrays[arrName] ?? [];
        const matchVal = action.matchField && action.matchValueExpr
          ? resolveFilterExpectedValue(action.matchValueExpr, nextState, project)
          : undefined;
        const targetArrName = (action.targetArrayName ?? '').trim().replace(/^arrays\./, '');
        const explicitExcludeName = (action.excludeArrayName ?? '').trim().replace(/^arrays\./, '');
        const excludeIds = new Set<string>();
        for (const exName of [explicitExcludeName, action.preventDuplicates ? targetArrName : '']) {
          if (!exName) continue;
          for (const rec of nextState.data.arrays[exName] ?? []) {
            if (rec?.id != null) excludeIds.add(String(rec.id));
          }
        }
        const picked = pickRandomRecordFromArray(list, {
          matchField: action.matchField?.trim() || undefined,
          matchValue: matchVal,
          excludeIds: excludeIds.size > 0 ? excludeIds : undefined,
          rng,
        });
        if (!picked) break;
        if (action.targetPath) {
          const fieldKey = (action.itemField ?? 'id').trim() || 'id';
          const rawVal = picked[fieldKey] ?? picked.id ?? picked.name ?? '';
          const valToSave: PrimitiveValue =
            typeof rawVal === 'number' || typeof rawVal === 'boolean' ? rawVal : String(rawVal ?? '');
          nextState = setPathValue(nextState, action.targetPath, valToSave);
        }
        if (targetArrName && targetArrName !== arrName) {
          const cloned = JSON.parse(JSON.stringify(picked)) as DataRecord;
          const existing = nextState.data.arrays[targetArrName] ?? [];
          const duplicate =
            action.preventDuplicates &&
            cloned.id != null &&
            existing.some((item) => String(item.id) === String(cloned.id));
          if (!duplicate) {
            nextState = {
              ...nextState,
              data: {
                ...nextState.data,
                arrays: {
                  ...nextState.data.arrays,
                  [targetArrName]: [...existing, cloned],
                },
              },
            };
          }
        }
        if (action.removeFromSource) {
          const currentSource = nextState.data.arrays[arrName] ?? [];
          const pickedIdx =
            picked.id != null
              ? currentSource.findIndex((item) => item?.id != null && String(item.id) === String(picked.id))
              : currentSource.indexOf(picked);
          const filteredSource =
            pickedIdx >= 0
              ? currentSource.filter((_, idx) => idx !== pickedIdx)
              : currentSource.filter((item) => item !== picked);
          nextState = {
            ...nextState,
            data: {
              ...nextState.data,
              arrays: {
                ...nextState.data.arrays,
                [arrName]: filteredSource,
              },
            },
          };
        }
        break;
      }

      case 'compute_array_stat': {
        const arrName = (action.arrayName ?? '').trim().replace(/^arrays\./, '');
        if (!arrName || !action.targetPath) break;
        const list = nextState.data.arrays[arrName] ?? [];
        const matchVal = action.matchField && action.matchValueExpr
          ? resolveFilterExpectedValue(action.matchValueExpr, nextState, project)
          : undefined;
        const statVal = computeArrayAggregateStat(
          list,
          action.statOp ?? 'sum',
          action.itemField?.trim() || undefined,
          action.matchField?.trim() || undefined,
          matchVal,
        );
        const clamped = applyActionNumericLimits(statVal, action.minVal, action.maxVal, false);
        nextState = setPathValue(nextState, action.targetPath, clamped);
        break;
      }

      case 'merge_arrays': {
        const targetRaw = (action.targetArrayName ?? action.arrayName ?? '').trim();
        const targetName = targetRaw.replace(/^arrays\./, '');
        const sources = (action.sourceArrays ?? [])
          .map((s) => String(s ?? '').trim().replace(/^arrays\./, ''))
          .filter(Boolean);
        if (!targetName || sources.length === 0) break;

        let merged = resolveMultiArrayRecords(
          nextState.data.arrays,
          sources[0],
          sources.slice(1),
          Boolean(action.preventDuplicates),
        ).map((item) => JSON.parse(JSON.stringify(item)) as DataRecord);

        const sortField = resolveDynamicSortField(action.itemField ?? '', nextState, project);
        if (sortField && merged.length > 1) {
          const dir = action.sortDirection === 'desc' ? 'desc' : 'asc';
          merged = sortArrayRecords(merged, sortField, dir);
        }

        nextState = {
          ...nextState,
          data: {
            ...nextState.data,
            arrays: {
              ...nextState.data.arrays,
              [targetName]: merged,
            },
          },
        };
        break;
      }

      case 'copy_item_to_array': {
        const arrName = action.arrayName;
        if (!arrName) break;
        const sourceVal = resolveExpression(action.sourceExpr || '@clickedItem', nextState, project, ctx);
        if (sourceVal && typeof sourceVal === 'object') {
          const cloned = JSON.parse(JSON.stringify(sourceVal)) as DataRecord;
          const existing = nextState.data.arrays[arrName] ?? [];
          const duplicate =
            action.preventDuplicates &&
            cloned.id != null &&
            existing.some((item) => String(item.id) === String(cloned.id));
          if (!duplicate) {
            nextState = {
              ...nextState,
              data: {
                ...nextState.data,
                arrays: {
                  ...nextState.data.arrays,
                  [arrName]: [...existing, cloned],
                },
              },
            };
          }
        }
        break;
      }

      case 'move_item_between_arrays': {
        const srcArrName = (action.arrayName ?? '').trim().replace(/^arrays\./, '');
        const destArrName = (action.targetArrayName ?? '').trim().replace(/^arrays\./, '');
        if (!srcArrName) break;
        const rawResolved = resolveExpression(action.itemIdExpr || '@clickedItem.id', nextState, project, ctx);
        const moveId =
          rawResolved && typeof rawResolved === 'object' && 'id' in rawResolved
            ? String((rawResolved as DataRecord).id ?? '')
            : String(rawResolved ?? '');
        if (!moveId) break;
        const srcList = nextState.data.arrays[srcArrName] ?? [];
        const matched = srcList.find((item) => String(item?.id ?? '') === moveId);
        const fallbackClicked =
          !matched && ctx?.clickedItem && String(ctx.clickedItem.id ?? '') === moveId
            ? ctx.clickedItem
            : undefined;
        const recordToMove = matched ?? fallbackClicked;
        const nextArrays = { ...nextState.data.arrays };
        nextArrays[srcArrName] = srcList.filter((item) => String(item?.id ?? '') !== moveId);
        if (destArrName && destArrName !== srcArrName && recordToMove) {
          const cloned = JSON.parse(JSON.stringify(recordToMove)) as DataRecord;
          const destList = nextArrays[destArrName] ?? [];
          const preventDup = action.preventDuplicates !== false;
          const duplicate =
            preventDup &&
            cloned.id != null &&
            destList.some((item) => String(item?.id ?? '') === String(cloned.id));
          if (!duplicate) {
            nextArrays[destArrName] = [...destList, cloned];
          }
        }
        nextState = {
          ...nextState,
          data: {
            ...nextState.data,
            arrays: nextArrays,
          },
        };
        break;
      }

      case 'lookup_array_item': {
        const srcArrName = (action.arrayName ?? '').trim().replace(/^arrays\./, '');
        if (!srcArrName) break;
        const matchField = (action.matchField ?? 'id').trim() || 'id';
        const matchVal = String(
          resolveExpression(action.matchValueExpr ?? '', nextState, project, ctx) ?? '',
        );
        const list = nextState.data.arrays[srcArrName] ?? [];
        const matched = list.find((item) => String(item?.[matchField] ?? '') === matchVal);
        if (!matched) break;
        const cloned = JSON.parse(JSON.stringify(matched)) as DataRecord;

        // Optional: save a single field into a variable/dictionary path
        const targetPath = (action.targetPath ?? '').trim();
        if (targetPath) {
          const itemField = (action.itemField ?? '').trim();
          const extracted = itemField ? cloned[itemField] : (cloned.name ?? cloned.id ?? '');
          nextState = setPathValue(
            nextState,
            targetPath,
            extracted !== undefined && extracted !== null ? (extracted as PrimitiveValue) : '',
          );
        }

        // Optional: save full matched record into a dictionary
        const dictName = (action.dictName ?? '').trim().replace(/^dictionaries\./, '');
        if (dictName) {
          const dictKeyRaw = (action.dictKeyExpr ?? '').trim();
          const existingDict = nextState.data.dictionaries[dictName] ?? {};
          if (dictKeyRaw) {
            const resolvedKey = String(resolveExpression(dictKeyRaw, nextState, project, ctx) ?? '');
            if (resolvedKey) {
              nextState = {
                ...nextState,
                data: {
                  ...nextState.data,
                  dictionaries: {
                    ...nextState.data.dictionaries,
                    [dictName]: {
                      ...existingDict,
                      [resolvedKey]: cloned,
                    },
                  },
                },
              };
            }
          } else {
            // Write each field of the matched record directly into dictionaries[dictName]
            // so templates can use {{dictionaries.selectedMember.name}} immediately.
            const flattened: Record<string, DataRecord | PrimitiveValue> = {};
            for (const [k, v] of Object.entries(cloned)) {
              if (v !== undefined && v !== null) {
                flattened[k] = typeof v === 'object' ? (v as DataRecord) : (v as PrimitiveValue);
              }
            }
            nextState = {
              ...nextState,
              data: {
                ...nextState.data,
                dictionaries: {
                  ...nextState.data.dictionaries,
                  [dictName]: flattened,
                },
              },
            };
          }
        }
        break;
      }

      case 'reset_array': {
        const arrName = (action.arrayName ?? '').trim().replace(/^arrays\./, '');
        if (!arrName) break;
        const initialList = project.data.arrays[arrName] ?? [];
        const clonedList = JSON.parse(JSON.stringify(initialList)) as DataRecord[];
        nextState = {
          ...nextState,
          data: {
            ...nextState.data,
            arrays: {
              ...nextState.data.arrays,
              [arrName]: clonedList,
            },
          },
        };
        break;
      }

      case 'clone_array': {
        const srcArrName = (action.arrayName ?? '').trim().replace(/^arrays\./, '');
        const destArrName = (action.targetArrayName ?? '').trim().replace(/^arrays\./, '');
        if (!srcArrName || !destArrName) break;
        const srcList = nextState.data.arrays[srcArrName] ?? [];
        const clonedList = JSON.parse(JSON.stringify(srcList)) as DataRecord[];
        nextState = {
          ...nextState,
          data: {
            ...nextState.data,
            arrays: {
              ...nextState.data.arrays,
              [destArrName]: clonedList,
            },
          },
        };
        break;
      }

      case 'remove_item_from_array': {
        const arrName = action.arrayName;
        if (!arrName) break;
        const removeId = String(resolveExpression(action.itemIdExpr || '@clickedItem.id', nextState, project, ctx) ?? '');
        const existing = nextState.data.arrays[arrName] ?? [];
        nextState = {
          ...nextState,
          data: {
            ...nextState.data,
            arrays: {
              ...nextState.data.arrays,
              [arrName]: existing.filter((item) => String(item.id ?? '') !== removeId),
            },
          },
        };
        break;
      }

      case 'set_dict_entry': {
        const dictName = action.dictName;
        if (!dictName) break;
        const key = String(resolveExpression(action.dictKeyExpr || '@clickedItem.id', nextState, project, ctx) ?? '');
        if (!key) break;
        const val = resolveExpression(action.sourceExpr || '@clickedItem', nextState, project, ctx);
        const cloned = val && typeof val === 'object' ? (JSON.parse(JSON.stringify(val)) as DataRecord) : (val as PrimitiveValue);
        const existingDict = nextState.data.dictionaries[dictName] ?? {};
        nextState = {
          ...nextState,
          data: {
            ...nextState.data,
            dictionaries: {
              ...nextState.data.dictionaries,
              [dictName]: {
                ...existingDict,
                [key]: cloned,
              },
            },
          },
        };
        break;
      }

      case 'delete_dict_entry': {
        const dictName = action.dictName;
        if (!dictName) break;
        const key = String(resolveExpression(action.dictKeyExpr || '@clickedItem.id', nextState, project, ctx) ?? '');
        const existingDict = { ...(nextState.data.dictionaries[dictName] ?? {}) };
        delete existingDict[key];
        nextState = {
          ...nextState,
          data: {
            ...nextState.data,
            dictionaries: {
              ...nextState.data.dictionaries,
              [dictName]: existingDict,
            },
          },
        };
        break;
      }

      case 'append_record_to_array': {
        const arrName = action.arrayName;
        if (!arrName) break;
        const rec: DataRecord = {
          id: `rec_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        };
        for (const [k, expr] of Object.entries(action.recordTemplate ?? {})) {
          rec[k] = resolveTemplateString(expr, nextState, project, ctx);
        }
        const existing = nextState.data.arrays[arrName] ?? [];
        nextState = {
          ...nextState,
          data: {
            ...nextState.data,
            arrays: {
              ...nextState.data.arrays,
              [arrName]: [rec, ...existing].slice(0, 120),
            },
          },
        };
        break;
      }

      case 'set_widget_prop': {
        if (action.targetWidgetId && action.propName) {
          const expr = String(action.propValueExpr ?? '').trim();
          let raw: string;
          if (!expr.includes('{{') && /^(variables|dictionaries|settings)\.|^lookup:|^@/.test(expr)) {
            const pathVal = resolvePathValue(expr, nextState, project, ctx);
            raw = pathVal === undefined || pathVal === null ? '' : String(pathVal);
          } else {
            raw = resolveTemplateString(action.propValueExpr ?? '', nextState, project, ctx);
          }
          const coerced = coerceWidgetPropOverride(action.propName, raw);
          nextState = {
            ...nextState,
            widgetOverrides: {
              ...nextState.widgetOverrides,
              [action.targetWidgetId]: {
                ...(nextState.widgetOverrides[action.targetWidgetId] ?? {}),
                [action.propName]: coerced,
              },
            },
          };
        }
        break;
      }

      case 'open_modal': {
        if (action.targetWidgetId) {
          nextState = {
            ...nextState,
            openModals: {
              ...nextState.openModals,
              [action.targetWidgetId]: true,
            },
          };
        }
        break;
      }

      case 'close_modal': {
        if (action.targetWidgetId) {
          nextState = {
            ...nextState,
            openModals: {
              ...nextState.openModals,
              [action.targetWidgetId]: false,
            },
          };
        }
        break;
      }

      case 'open_sidebar': {
        if (action.targetWidgetId) {
          nextState = {
            ...nextState,
            openSidebars: {
              ...(nextState.openSidebars ?? {}),
              [action.targetWidgetId]: true,
            },
          };
        }
        break;
      }

      case 'close_sidebar': {
        if (action.targetWidgetId) {
          nextState = {
            ...nextState,
            openSidebars: {
              ...(nextState.openSidebars ?? {}),
              [action.targetWidgetId]: false,
            },
          };
        }
        break;
      }

      case 'toggle_sidebar': {
        if (action.targetWidgetId) {
          const curMap = nextState.openSidebars ?? {};
          const findWidgetOpenDefault = (list: SceneWidget[]): boolean => {
            for (const item of list) {
              if (item.id === action.targetWidgetId) {
                const ov = nextState.widgetOverrides[item.id] ?? {};
                return Boolean(ov.openByDefault ?? item.props.openByDefault);
              }
              if (item.children?.length) {
                const found = findWidgetOpenDefault(item.children);
                if (found) return true;
              }
            }
            return false;
          };
          const activeScene = project.scenes.find((s) => s.id === nextState.currentSceneId);
          const defaultOpen = activeScene ? findWidgetOpenDefault(activeScene.widgets) : false;
          const currentlyOpen = resolveSidebarOpenState(action.targetWidgetId, curMap, defaultOpen);
          nextState = {
            ...nextState,
            openSidebars: {
              ...curMap,
              [action.targetWidgetId]: !currentlyOpen,
            },
          };
        }
        break;
      }

      case 'expand_collapsible': {
        if (action.targetWidgetId) {
          nextState = {
            ...nextState,
            openCollapsibles: {
              ...(nextState.openCollapsibles ?? {}),
              [action.targetWidgetId]: true,
            },
          };
        }
        break;
      }

      case 'collapse_collapsible': {
        if (action.targetWidgetId) {
          nextState = {
            ...nextState,
            openCollapsibles: {
              ...(nextState.openCollapsibles ?? {}),
              [action.targetWidgetId]: false,
            },
          };
        }
        break;
      }

      case 'toggle_collapsible': {
        if (action.targetWidgetId) {
          const curMap = nextState.openCollapsibles ?? {};
          const findFoldDefault = (list: SceneWidget[]): boolean | undefined => {
            for (const item of list) {
              if (item.id === action.targetWidgetId) {
                const ov = nextState.widgetOverrides[item.id] ?? {};
                const rawDef = ov.collapsibleDefaultOpen ?? item.props.collapsibleDefaultOpen;
                return rawDef !== false;
              }
              if (item.children?.length) {
                const found = findFoldDefault(item.children);
                if (found !== undefined) return found;
              }
            }
            return undefined;
          };
          const activeScene = project.scenes.find((s) => s.id === nextState.currentSceneId);
          const defaultOpen = (activeScene ? findFoldDefault(activeScene.widgets) : undefined) ?? true;
          const currentlyOpen = resolveCollapsibleOpenState(action.targetWidgetId, curMap, defaultOpen);
          nextState = {
            ...nextState,
            openCollapsibles: {
              ...curMap,
              [action.targetWidgetId]: !currentlyOpen,
            },
          };
        }
        break;
      }

      case 'set_active_tab': {
        if (action.targetWidgetId) {
          nextState = {
            ...nextState,
            activeTabs: {
              ...nextState.activeTabs,
              [action.targetWidgetId]: Math.max(0, Number(action.tabIndex ?? 0)),
            },
          };
        }
        break;
      }

      case 'trigger_event': {
        if (action.eventName) {
          const chained = triggerAllEvents(
            sceneEvents,
            project.globalEvents ?? [],
            'on_custom_event',
            { eventName: action.eventName },
            nextState,
            project,
            ctx,
            depth + 1,
            rng,
          );
          nextState = chained.nextState;
          notices.push(...chained.notices);
          toasts.push(...chained.toasts);
          floatingTexts.push(...chained.floatingTexts);
          sfxCommands.push(...chained.sfxCommands);
          screenEffects.push(...chained.screenEffects);
          scrollCommands.push(...chained.scrollCommands);
          clipboardCommands.push(...chained.clipboardCommands);
          countdownCommands.push(...chained.countdownCommands);
          traces.push(...chained.traces);
          delayedContinuations.push(...chained.delayedContinuations);
          if (chained.audioCommand) audioCommand = chained.audioCommand;
          if (chained.saveSlotId) saveSlotId = chained.saveSlotId;
          if (chained.autoSave) autoSave = true;
          if (chained.loadSlotId) loadSlotId = chained.loadSlotId;
          if (chained.loadAutoSave) loadAutoSave = true;
          if (chained.loadAfterSceneId) loadAfterSceneId = chained.loadAfterSceneId;
          if (chained.deleteSlotId) deleteSlotId = chained.deleteSlotId;
          if (chained.deleteAutoSave) deleteAutoSave = true;
          if (chained.resetGame) resetGame = true;
        }
        break;
      }

      case 'repeat_event': {
        if (action.eventName && depth < 6) {
          const rawCount = Number(
            resolveExpression(action.repeatCountExpr ?? '1', nextState, project, ctx) ?? 0,
          );
          const count = Number.isFinite(rawCount)
            ? Math.max(0, Math.min(100, Math.floor(rawCount)))
            : 0;
          for (let iter = 1; iter <= count; iter++) {
            const iterCtx: EventContext = { ...(ctx ?? {}), repeatIndex: iter };
            const chained = triggerAllEvents(
              sceneEvents,
              project.globalEvents ?? [],
              'on_custom_event',
              { eventName: action.eventName },
              nextState,
              project,
              iterCtx,
              depth + 1,
              rng,
            );
            nextState = chained.nextState;
            notices.push(...chained.notices);
            toasts.push(...chained.toasts);
            floatingTexts.push(...chained.floatingTexts);
            sfxCommands.push(...chained.sfxCommands);
            screenEffects.push(...chained.screenEffects);
            scrollCommands.push(...chained.scrollCommands);
            clipboardCommands.push(...chained.clipboardCommands);
            countdownCommands.push(...chained.countdownCommands);
            traces.push(...chained.traces);
            delayedContinuations.push(...chained.delayedContinuations);
            if (chained.audioCommand) audioCommand = chained.audioCommand;
            if (chained.saveSlotId) saveSlotId = chained.saveSlotId;
            if (chained.autoSave) autoSave = true;
            if (chained.loadSlotId) loadSlotId = chained.loadSlotId;
            if (chained.loadAutoSave) loadAutoSave = true;
            if (chained.loadAfterSceneId) loadAfterSceneId = chained.loadAfterSceneId;
            if (chained.deleteSlotId) deleteSlotId = chained.deleteSlotId;
            if (chained.deleteAutoSave) deleteAutoSave = true;
            if (chained.resetGame) resetGame = true;
          }
        }
        break;
      }

      case 'advance_date': {
        const prevDate = nextState.currentDateIso;
        const nextDate = advanceCalendarDay(prevDate, action.days ?? 1);
        nextState = {
          ...nextState,
          currentDateIso: nextDate,
        };
        notices.push(`Date advanced to ${formatRealLifeDate(nextDate, project.dateConfig)}.`);
        if (nextDate !== prevDate && depth < 5) {
          const chained = triggerAllEvents(
            sceneEvents,
            project.globalEvents ?? [],
            'on_date_change',
            {},
            nextState,
            project,
            ctx,
            depth + 1,
            rng,
          );
          nextState = chained.nextState;
          notices.push(...chained.notices);
          toasts.push(...chained.toasts);
          floatingTexts.push(...chained.floatingTexts);
          sfxCommands.push(...chained.sfxCommands);
          screenEffects.push(...chained.screenEffects);
          scrollCommands.push(...chained.scrollCommands);
          clipboardCommands.push(...chained.clipboardCommands);
          countdownCommands.push(...chained.countdownCommands);
          traces.push(...chained.traces);
          delayedContinuations.push(...chained.delayedContinuations);
          if (chained.audioCommand) audioCommand = chained.audioCommand;
          if (chained.saveSlotId) saveSlotId = chained.saveSlotId;
          if (chained.autoSave) autoSave = true;
          if (chained.loadSlotId) loadSlotId = chained.loadSlotId;
          if (chained.loadAutoSave) loadAutoSave = true;
          if (chained.loadAfterSceneId) loadAfterSceneId = chained.loadAfterSceneId;
          if (chained.resetGame) resetGame = true;
        }
        break;
      }

      case 'sync_real_date': {
        const prevDate = nextState.currentDateIso;
        const today = getTodayIsoDate();
        nextState = {
          ...nextState,
          currentDateIso: today,
        };
        notices.push(`Synced to real-world date: ${formatRealLifeDate(today, project.dateConfig)}.`);
        if (today !== prevDate && depth < 5) {
          const chained = triggerAllEvents(
            sceneEvents,
            project.globalEvents ?? [],
            'on_date_change',
            {},
            nextState,
            project,
            ctx,
            depth + 1,
            rng,
          );
          nextState = chained.nextState;
          notices.push(...chained.notices);
          toasts.push(...chained.toasts);
          floatingTexts.push(...chained.floatingTexts);
          sfxCommands.push(...chained.sfxCommands);
          screenEffects.push(...chained.screenEffects);
          scrollCommands.push(...chained.scrollCommands);
          clipboardCommands.push(...chained.clipboardCommands);
          countdownCommands.push(...chained.countdownCommands);
          traces.push(...chained.traces);
          delayedContinuations.push(...chained.delayedContinuations);
          if (chained.audioCommand) audioCommand = chained.audioCommand;
          if (chained.saveSlotId) saveSlotId = chained.saveSlotId;
          if (chained.autoSave) autoSave = true;
          if (chained.loadSlotId) loadSlotId = chained.loadSlotId;
          if (chained.loadAutoSave) loadAutoSave = true;
          if (chained.loadAfterSceneId) loadAfterSceneId = chained.loadAfterSceneId;
          if (chained.resetGame) resetGame = true;
        }
        break;
      }

      case 'play_audio': {
        if (action.trackId) {
          audioCommand = { type: 'play', trackId: action.trackId };
          nextState = { ...nextState, activeTrackId: action.trackId };
        }
        break;
      }

      case 'stop_audio': {
        audioCommand = { type: 'stop' };
        nextState = { ...nextState, activeTrackId: null };
        break;
      }

      case 'play_sfx': {
        sfxCommands.push({
          trackId: action.sfxTrackId || undefined,
          preset: action.sfxPreset ?? 'sfx_coin',
        });
        break;
      }

      case 'screen_shake': {
        screenEffects.push({
          type: 'shake',
          intensity: action.shakeIntensity ?? 'medium',
          durationMs: Math.max(120, Math.min(2000, Number(action.durationMs ?? 360))),
        });
        break;
      }

      case 'screen_flash': {
        screenEffects.push({
          type: 'flash',
          color: action.flashColor || '#ffffff',
          durationMs: Math.max(100, Math.min(1500, Number(action.durationMs ?? 320))),
        });
        break;
      }

      case 'screen_particles': {
        screenEffects.push({
          type: 'particles',
          particleEffect: action.particleEffect ?? 'confetti',
          durationMs: Math.max(600, Math.min(8000, Number(action.durationMs ?? 2400))),
        });
        break;
      }

      case 'set_character_expression': {
        if (action.targetWidgetId && action.slotIdStr) {
          const prevStages = nextState.stageStates ?? {};
          const prevStage = prevStages[action.targetWidgetId] ?? { expressions: {} };
          const expr = resolveTemplateString(action.expressionName ?? 'neutral', nextState, project, ctx) || 'neutral';
          nextState = {
            ...nextState,
            stageStates: {
              ...prevStages,
              [action.targetWidgetId]: {
                activeSpeakerSlotId:
                  action.setActiveSpeaker === false ? prevStage.activeSpeakerSlotId : action.slotIdStr,
                expressions: {
                  ...prevStage.expressions,
                  [action.slotIdStr]: expr,
                },
              },
            },
          };
        }
        break;
      }

      case 'unlock_achievement': {
        if (action.achievementId) {
          const def = (project.achievements ?? []).find((a) => a.id === action.achievementId);
          const prevUnlocked = nextState.unlockedAchievements ?? {};
          if (!prevUnlocked[action.achievementId]) {
            nextState = {
              ...nextState,
              unlockedAchievements: {
                ...prevUnlocked,
                [action.achievementId]: new Date().toISOString(),
              },
            };
            toasts.push({
              id: `ach_manual_${action.achievementId}_${Date.now().toString(36)}`,
              title: def
                ? `${def.category === 'quest' ? 'Quest Complete' : 'Achievement Unlocked'}: ${def.title}`
                : `Achievement Unlocked`,
              subtitle: def?.rewardText || def?.description || '',
              icon: def?.icon ?? 'trophy',
            });
            sfxCommands.push({ preset: def?.sfxPreset ?? 'sfx_levelup' });
            newlyUnlockedAchievementIds.push(action.achievementId);
          }
        }
        break;
      }

      case 'start_dialogue': {
        if (action.targetWidgetId && action.scriptId) {
          const script = (project.dialogueScripts ?? []).find((s) => s.id === action.scriptId);
          if (script) {
            nextState = {
              ...nextState,
              dialogueStates: {
                ...(nextState.dialogueStates ?? {}),
                [action.targetWidgetId]: {
                  scriptId: script.id,
                  currentNodeId: action.startNodeId || script.startNodeId || script.nodes[0]?.id || null,
                },
              },
            };
          }
        }
        break;
      }

      case 'save_slot': {
        saveSlotId = action.slotId ?? 1;
        notices.push(`Saved game to Slot ${saveSlotId}.`);
        break;
      }

      case 'load_slot': {
        loadSlotId = Math.max(1, Math.min(6, Number(action.slotId ?? 1) || 1));
        loadAutoSave = false;
        loadAfterSceneId = action.targetSceneId || undefined;
        break;
      }

      case 'load_auto_save': {
        loadAutoSave = true;
        loadSlotId = undefined;
        loadAfterSceneId = action.targetSceneId || undefined;
        break;
      }

      case 'show_notice': {
        const msg = resolveTemplateString(action.messageExpr ?? '', nextState, project, ctx);
        if (msg) notices.push(msg);
        break;
      }

      case 'floating_text': {
        const text = resolveTemplateString(action.floatingTextExpr ?? '+1', nextState, project, ctx).trim();
        if (text) {
          floatingTexts.push({
            id: `flt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
            text,
            color: action.floatingColor || '#22c55e',
            size: action.floatingSize ?? 'md',
          });
        }
        break;
      }

      case 'set_game_theme': {
        const targetId = resolveTemplateString(action.themeId ?? '', nextState, project, ctx).trim();
        nextState = {
          ...nextState,
          settings: {
            ...nextState.settings,
            activeThemeId: targetId || undefined,
          },
        };
        break;
      }

      case 'scroll_to_widget': {
        const targetId = (action.targetWidgetId ?? '').trim();
        scrollCommands.push({
          targetWidgetId: targetId && targetId !== '__top__' ? targetId : undefined,
        });
        break;
      }

      case 'copy_to_clipboard': {
        const text = resolveTemplateString(action.valueExpr ?? '', nextState, project, ctx);
        const feedback = action.messageExpr
          ? resolveTemplateString(action.messageExpr, nextState, project, ctx).trim()
          : '';
        clipboardCommands.push({
          text,
          feedback: feedback || undefined,
        });
        if (feedback) {
          notices.push(feedback);
        }
        break;
      }

      case 'control_countdown': {
        const widgetId = (action.targetWidgetId ?? '').trim();
        if (widgetId) {
          const dur =
            typeof action.durationSec === 'number' && Number.isFinite(action.durationSec) && action.durationSec > 0
              ? Math.floor(action.durationSec)
              : undefined;
          countdownCommands.push({
            widgetId,
            action: action.countdownAction ?? 'start',
            durationSec: dur,
          });
        }
        break;
      }

      case 'slice_array': {
        const srcName = (action.arrayName ?? '').trim().replace(/^arrays\./, '');
        if (!srcName) break;
        const dstName = (action.targetArrayName ?? '').trim().replace(/^arrays\./, '') || srcName;
        const list = nextState.data.arrays[srcName] ?? [];
        const rawCount = Number(resolveExpression(action.sliceCountExpr ?? '5', nextState, project, ctx) ?? 0);
        const rawStart = Number(resolveExpression(action.sliceStartExpr ?? '0', nextState, project, ctx) ?? 0);
        const sliced = sliceArrayRecords(
          list,
          action.sliceMode ?? 'first',
          rawCount,
          rawStart,
        );
        nextState = {
          ...nextState,
          data: {
            ...nextState.data,
            arrays: {
              ...nextState.data.arrays,
              [dstName]: sliced,
            },
          },
        };
        break;
      }

      case 'transform_text': {
        const target = (action.targetPath ?? '').trim();
        if (!target) break;
        const op = action.textOp ?? 'uppercase';
        const srcText = resolveTemplateString(action.valueExpr ?? '', nextState, project, ctx);
        const searchResolved = action.searchText
          ? resolveTemplateString(action.searchText, nextState, project, ctx)
          : '';
        const replaceResolved = action.replaceText
          ? resolveTemplateString(action.replaceText, nextState, project, ctx)
          : '';
        const arrName = (action.arrayName ?? '').trim().replace(/^arrays\./, '');
        const items = arrName ? (nextState.data.arrays[arrName] ?? []) : [];
        const transformed = applyTextTransform(op, srcText, {
          searchText: searchResolved,
          replaceText: replaceResolved,
          items,
          itemField: action.itemField,
          separator: action.separator,
        });
        nextState = setPathValue(nextState, target, transformed);
        break;
      }

      case 'chance_branch': {
        if (depth < 6) {
          const rawPct = resolveExpression(action.chancePctExpr ?? '50', nextState, project, ctx);
          const pct = clampChancePercent(rawPct);
          const passed = pct >= 100 ? true : pct <= 0 ? false : rng() * 100 < pct;
          const targetEvent = (passed ? action.eventName : action.failEventName)?.trim();
          if (targetEvent) {
            const chained = triggerAllEvents(
              sceneEvents,
              project.globalEvents ?? [],
              'on_custom_event',
              { eventName: targetEvent },
              nextState,
              project,
              ctx,
              depth + 1,
              rng,
            );
            nextState = chained.nextState;
            notices.push(...chained.notices);
            toasts.push(...chained.toasts);
            floatingTexts.push(...chained.floatingTexts);
            sfxCommands.push(...chained.sfxCommands);
            screenEffects.push(...chained.screenEffects);
            scrollCommands.push(...chained.scrollCommands);
            clipboardCommands.push(...chained.clipboardCommands);
            countdownCommands.push(...chained.countdownCommands);
            if (chained.newlyUnlockedAchievementIds?.length) {
              newlyUnlockedAchievementIds.push(...chained.newlyUnlockedAchievementIds);
            }
            traces.push(...chained.traces);
            delayedContinuations.push(...chained.delayedContinuations);
            if (chained.audioCommand) audioCommand = chained.audioCommand;
            if (chained.saveSlotId) saveSlotId = chained.saveSlotId;
            if (chained.autoSave) autoSave = true;
            if (chained.loadSlotId) loadSlotId = chained.loadSlotId;
            if (chained.loadAutoSave) loadAutoSave = true;
            if (chained.loadAfterSceneId) loadAfterSceneId = chained.loadAfterSceneId;
            if (chained.deleteSlotId) deleteSlotId = chained.deleteSlotId;
            if (chained.deleteAutoSave) deleteAutoSave = true;
            if (chained.resetGame) resetGame = true;
          }
        }
        break;
      }

      case 'deduplicate_array': {
        const arrName = (action.arrayName ?? '').trim().replace(/^arrays\./, '');
        if (!arrName) break;
        const field = (action.matchField ?? '').trim() || 'id';
        const keep = action.dedupeKeep === 'last' ? 'last' : 'first';
        const deduped = deduplicateArrayRecords(nextState.data.arrays[arrName] ?? [], field, keep);
        nextState = {
          ...nextState,
          data: {
            ...nextState.data,
            arrays: {
              ...nextState.data.arrays,
              [arrName]: deduped,
            },
          },
        };
        break;
      }

      case 'clear_dictionary': {
        const dictName = (action.dictName ?? '').trim().replace(/^dictionaries\./, '');
        if (!dictName) break;
        nextState = {
          ...nextState,
          data: {
            ...nextState.data,
            dictionaries: {
              ...nextState.data.dictionaries,
              [dictName]: {},
            },
          },
        };
        break;
      }

      case 'set_language': {
        const lang = resolveTemplateString(action.languageCode ?? '', nextState, project, ctx).trim();
        if (lang) {
          nextState = {
            ...nextState,
            settings: {
              ...nextState.settings,
              language: lang,
            },
          };
        }
        break;
      }

      case 'delete_save_slot': {
        const rawSlot = Number(action.slotId ?? 1);
        if (rawSlot === 0) {
          deleteAutoSave = true;
          notices.push('Deleted Auto-Save slot.');
        } else {
          const clampedSlot = Math.max(1, Math.min(12, Math.floor(rawSlot) || 1));
          deleteSlotId = clampedSlot;
          notices.push(`Deleted Save Slot ${clampedSlot}.`);
        }
        break;
      }
    }
  }

  return {
    nextState,
    notices,
    toasts,
    floatingTexts,
    audioCommand,
    sfxCommands,
    screenEffects,
    scrollCommands,
    clipboardCommands,
    countdownCommands,
    saveSlotId,
    autoSave,
    loadSlotId,
    loadAutoSave,
    loadAfterSceneId,
    deleteSlotId,
    deleteAutoSave,
    resetGame,
    traces,
    delayedContinuations,
    newlyUnlockedAchievementIds,
  };
}

export interface EventMatcher {
  widgetId?: string;
  prefabInstanceId?: string;
  hotspotId?: string;
  choiceId?: string;
  key?: string;
  eventId?: string;
  eventName?: string;
  achievementId?: string;
  variablePath?: string;
}

function triggerDisplayLabel(triggerType: EventTriggerType, matcher: EventMatcher): string {
  switch (triggerType) {
    case 'on_widget_click':
      return `Click (${matcher.widgetId ?? 'widget'})`;
    case 'on_item_click':
      return `Item Click (${matcher.widgetId ?? 'list'})`;
    case 'on_choice_click':
      return `Choice (${matcher.choiceId ?? 'any'})`;
    case 'on_countdown_end':
      return `Countdown Ended (${matcher.widgetId ?? 'timer'})`;
    case 'on_input_change':
      return `Input Change (${matcher.widgetId ?? 'input'})`;
    case 'on_widget_hover':
      return `Hover (${matcher.widgetId ?? 'widget'})`;
    case 'on_hotspot_click':
      return `Hotspot (${matcher.hotspotId ?? 'any'})`;
    case 'on_key_press':
      return `Key (${matcher.key ?? 'any'})`;
    case 'on_timer':
      return `Timer Tick`;
    case 'on_game_start':
      return `Game Start (Once)`;
    case 'on_scene_start':
      return `Scene Start`;
    case 'on_date_change':
      return `Calendar Date Changed`;
    case 'on_achievement_unlock':
      return `Achievement Unlocked (${matcher.achievementId ?? 'any'})`;
    case 'on_custom_event':
      return `Linked (${matcher.eventName ?? 'event'})`;
    case 'on_viewport_change':
      return `Screen / Orientation Changed`;
    case 'on_variable_change':
      return `Variable Changed (${matcher.variablePath ?? 'any'})`;
  }
}

export function triggerAllEvents(
  sceneEvents: GameEvent[],
  globalEvents: GameEvent[],
  triggerType: EventTriggerType,
  matcher: EventMatcher,
  state: GameRuntimeState,
  project: GameProject,
  ctx?: EventContext,
  depth = 0,
  rng: () => number = Math.random,
): EventExecutionResult {
  let nextState = state;
  const notices: string[] = [];
  const toasts: ToastNotification[] = [];
  const floatingTexts: FloatingTextCommand[] = [];
  const sfxCommands: SfxCommand[] = [];
  const screenEffects: ScreenEffectCommand[] = [];
  const scrollCommands: ScrollCommand[] = [];
  const clipboardCommands: ClipboardCommand[] = [];
  const countdownCommands: CountdownControlCommand[] = [];
  const newlyUnlockedAchievementIds: string[] = [];
  const traces: EventTraceEntry[] = [];
  const delayedContinuations: DelayedContinuation[] = [];
  let audioCommand: EventExecutionResult['audioCommand'];
  let saveSlotId: number | undefined;
  let autoSave = false;
  let loadSlotId: number | undefined;
  let loadAutoSave = false;
  let loadAfterSceneId: string | undefined;
  let deleteSlotId: number | undefined;
  let deleteAutoSave = false;
  let resetGame = false;
  let pendingConfirm: PendingConfirmPrompt | undefined;
  let pendingPrompt: PendingPromptDialog | undefined;

  const prevVariablesSnapshot: Record<string, PrimitiveValue> =
    depth === 0 && triggerType !== 'on_variable_change' ? { ...state.data.variables } : {};

  const combined: Array<{ ev: GameEvent; scope: 'scene' | 'global' }> = [
    ...sceneEvents.map((ev) => ({ ev, scope: 'scene' as const })),
    ...globalEvents.map((ev) => ({ ev, scope: 'global' as const })),
  ];

  const matchesWidgetId = (targetId: string | undefined): boolean => {
    if (!targetId) return false;
    if (matcher.widgetId && targetId === matcher.widgetId) return true;
    if (matcher.prefabInstanceId && targetId === matcher.prefabInstanceId) return true;
    return false;
  };

  const matching = combined.filter(({ ev }) => {
    if (!ev.enabled) return false;
    if (ev.trigger.type !== triggerType) return false;
    if (matcher.eventId && ev.id !== matcher.eventId) return false;
    if ((matcher.widgetId || matcher.prefabInstanceId) && ev.trigger.widgetId && !matchesWidgetId(ev.trigger.widgetId)) {
      return false;
    }
    if (
      (triggerType === 'on_widget_click' ||
        triggerType === 'on_item_click' ||
        triggerType === 'on_choice_click' ||
        triggerType === 'on_countdown_end' ||
        triggerType === 'on_input_change' ||
        triggerType === 'on_widget_hover' ||
        triggerType === 'on_hotspot_click') &&
      !matchesWidgetId(ev.trigger.widgetId)
    ) {
      return false;
    }
    if (triggerType === 'on_hotspot_click' && ev.trigger.hotspotId && ev.trigger.hotspotId !== matcher.hotspotId) {
      return false;
    }
    if (triggerType === 'on_choice_click' && ev.trigger.choiceId && ev.trigger.choiceId !== matcher.choiceId) {
      return false;
    }
    if (triggerType === 'on_key_press') {
      const targetKey = (ev.trigger.key ?? '').trim().toLowerCase();
      const pressed = (matcher.key ?? '').trim().toLowerCase();
      if (!targetKey || targetKey !== pressed) return false;
    }
    if (triggerType === 'on_achievement_unlock' && ev.trigger.achievementId && ev.trigger.achievementId !== matcher.achievementId) {
      return false;
    }
    if (triggerType === 'on_variable_change') {
      const targetVar = (ev.trigger.variablePath ?? '').trim().replace(/^variables\./, '');
      const changedVar = (matcher.variablePath ?? '').trim().replace(/^variables\./, '');
      if (targetVar && targetVar !== changedVar) return false;
    }
    if (matcher.eventName && ev.trigger.eventName !== matcher.eventName) return false;
    return true;
  });

  const label = triggerDisplayLabel(triggerType, matcher);

  for (const { ev, scope } of matching) {
    const passed = evaluateConditions(
      ev.conditions,
      nextState,
      project,
      ctx,
      ev.conditionLogic ?? 'all',
    );
    const branchActions = passed ? ev.actions : ev.elseActions ?? [];

    traces.push({
      id: `tr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: nowTimeStr(),
      scope,
      eventName: ev.name,
      triggerLabel: label,
      outcome: passed ? 'ran_then' : branchActions.length > 0 ? 'ran_else' : 'skipped',
      actionsSummary: branchActions.map(summarizeAction),
    });

    if (branchActions.length === 0) continue;

    const res = executeEventActions(
      branchActions,
      nextState,
      project,
      sceneEvents,
      ctx,
      depth,
      rng,
      { eventName: ev.name, scope },
    );
    nextState = res.nextState;
    notices.push(...res.notices);
    toasts.push(...res.toasts);
    floatingTexts.push(...res.floatingTexts);
    sfxCommands.push(...res.sfxCommands);
    screenEffects.push(...res.screenEffects);
    scrollCommands.push(...res.scrollCommands);
    clipboardCommands.push(...res.clipboardCommands);
    countdownCommands.push(...res.countdownCommands);
    if (res.newlyUnlockedAchievementIds?.length) {
      newlyUnlockedAchievementIds.push(...res.newlyUnlockedAchievementIds);
    }
    traces.push(...res.traces);
    delayedContinuations.push(...res.delayedContinuations);
    if (res.audioCommand) audioCommand = res.audioCommand;
    if (res.saveSlotId) saveSlotId = res.saveSlotId;
    if (res.autoSave) autoSave = true;
    if (res.loadSlotId) loadSlotId = res.loadSlotId;
    if (res.loadAutoSave) loadAutoSave = true;
    if (res.loadAfterSceneId) loadAfterSceneId = res.loadAfterSceneId;
    if (res.deleteSlotId) deleteSlotId = res.deleteSlotId;
    if (res.deleteAutoSave) deleteAutoSave = true;
    if (res.resetGame) resetGame = true;
    if (res.pendingConfirm && !pendingConfirm) pendingConfirm = res.pendingConfirm;
    if (res.pendingPrompt && !pendingPrompt) pendingPrompt = res.pendingPrompt;
  }

  if (depth === 0 && !resetGame && triggerType !== 'on_variable_change') {
    const allVarKeys = new Set([
      ...Object.keys(prevVariablesSnapshot),
      ...Object.keys(nextState.data.variables),
    ]);
    for (const key of allVarKeys) {
      const prevVal = prevVariablesSnapshot[key];
      const nextVal = nextState.data.variables[key];
      if (prevVal !== nextVal) {
        const varPath = `variables.${key}`;
        const varRes = triggerAllEvents(
          sceneEvents,
          globalEvents,
          'on_variable_change',
          { variablePath: varPath },
          nextState,
          project,
          { ...(ctx ?? {}), changedVariablePath: varPath, previousValue: prevVal, newValue: nextVal },
          depth + 1,
          rng,
        );
        nextState = varRes.nextState;
        notices.push(...varRes.notices);
        toasts.push(...varRes.toasts);
        floatingTexts.push(...varRes.floatingTexts);
        sfxCommands.push(...varRes.sfxCommands);
        screenEffects.push(...varRes.screenEffects);
        scrollCommands.push(...varRes.scrollCommands);
        clipboardCommands.push(...varRes.clipboardCommands);
        countdownCommands.push(...varRes.countdownCommands);
        if (varRes.newlyUnlockedAchievementIds?.length) {
          newlyUnlockedAchievementIds.push(...varRes.newlyUnlockedAchievementIds);
        }
        traces.push(...varRes.traces);
        delayedContinuations.push(...varRes.delayedContinuations);
        if (varRes.audioCommand) audioCommand = varRes.audioCommand;
        if (varRes.saveSlotId) saveSlotId = varRes.saveSlotId;
        if (varRes.autoSave) autoSave = true;
        if (varRes.loadSlotId) loadSlotId = varRes.loadSlotId;
        if (varRes.loadAutoSave) loadAutoSave = true;
        if (varRes.loadAfterSceneId) loadAfterSceneId = varRes.loadAfterSceneId;
        if (varRes.deleteSlotId) deleteSlotId = varRes.deleteSlotId;
        if (varRes.deleteAutoSave) deleteAutoSave = true;
        if (varRes.resetGame) resetGame = true;
        if (varRes.pendingConfirm && !pendingConfirm) pendingConfirm = varRes.pendingConfirm;
        if (varRes.pendingPrompt && !pendingPrompt) pendingPrompt = varRes.pendingPrompt;
      }
    }
  }

  if (depth === 0 && !resetGame) {
    const autoAch = evaluateAutoAchievements(nextState, project);
    nextState = autoAch.nextState;
    toasts.push(...autoAch.toasts);
    sfxCommands.push(...autoAch.sfxCommands);
    if (autoAch.unlockedIds.length > 0) {
      newlyUnlockedAchievementIds.push(...autoAch.unlockedIds);
    }
    if (triggerType !== 'on_achievement_unlock' && newlyUnlockedAchievementIds.length > 0) {
      const uniqueIds = Array.from(new Set(newlyUnlockedAchievementIds));
      for (const achId of uniqueIds) {
        const def = (project.achievements ?? []).find((a) => a.id === achId);
        const achRes = triggerAllEvents(
          sceneEvents,
          globalEvents,
          'on_achievement_unlock',
          { achievementId: achId },
          nextState,
          project,
          { ...(ctx ?? {}), achievementId: achId, achievementTitle: def?.title ?? achId },
          depth + 1,
          rng,
        );
        nextState = achRes.nextState;
        notices.push(...achRes.notices);
        toasts.push(...achRes.toasts);
        floatingTexts.push(...achRes.floatingTexts);
        sfxCommands.push(...achRes.sfxCommands);
        screenEffects.push(...achRes.screenEffects);
        scrollCommands.push(...achRes.scrollCommands);
        clipboardCommands.push(...achRes.clipboardCommands);
        countdownCommands.push(...achRes.countdownCommands);
        traces.push(...achRes.traces);
        delayedContinuations.push(...achRes.delayedContinuations);
        if (achRes.audioCommand) audioCommand = achRes.audioCommand;
        if (achRes.saveSlotId) saveSlotId = achRes.saveSlotId;
        if (achRes.autoSave) autoSave = true;
        if (achRes.loadSlotId) loadSlotId = achRes.loadSlotId;
        if (achRes.loadAutoSave) loadAutoSave = true;
        if (achRes.loadAfterSceneId) loadAfterSceneId = achRes.loadAfterSceneId;
        if (achRes.deleteSlotId) deleteSlotId = achRes.deleteSlotId;
        if (achRes.deleteAutoSave) deleteAutoSave = true;
        if (achRes.resetGame) resetGame = true;
        if (achRes.pendingConfirm && !pendingConfirm) pendingConfirm = achRes.pendingConfirm;
        if (achRes.pendingPrompt && !pendingPrompt) pendingPrompt = achRes.pendingPrompt;
      }
    }
  }

  return {
    nextState,
    notices,
    toasts,
    floatingTexts,
    audioCommand,
    sfxCommands,
    screenEffects,
    scrollCommands,
    clipboardCommands,
    countdownCommands,
    saveSlotId,
    autoSave,
    loadSlotId,
    loadAutoSave,
    loadAfterSceneId,
    deleteSlotId,
    deleteAutoSave,
    resetGame,
    traces,
    delayedContinuations,
    pendingConfirm,
    pendingPrompt,
    newlyUnlockedAchievementIds,
  };
}

export function triggerSceneEvents(
  sceneEvents: GameEvent[],
  triggerType: EventTriggerType,
  matcher: EventMatcher,
  state: GameRuntimeState,
  project: GameProject,
  ctx?: EventContext,
  depth = 0,
  rng: () => number = Math.random,
): EventExecutionResult {
  return triggerAllEvents(
    sceneEvents,
    project.globalEvents ?? [],
    triggerType,
    matcher,
    state,
    project,
    ctx,
    depth,
    rng,
  );
}

export function createInitialRuntimeState(project: GameProject): GameRuntimeState {
  const todayIso =
    project.dateConfig.mode === 'realtime'
      ? getTodayIsoDate()
      : project.dateConfig.startDateIso || getTodayIsoDate();
  const initialResolution = resolveBaselineResolutionPreset(project);
  const initialScaleMode = resolveInitialScreenScaleMode(project);

  return {
    currentSceneId: project.startSceneId,
    sceneHistory: [project.startSceneId],
    sceneHistoryIndex: 0,
    currentDateIso: todayIso,
    data: JSON.parse(JSON.stringify(project.data)),
    settings: {
      textSpeed: 'normal',
      autoPlayDelaySec: 2.5,
      highContrast: false,
      reducedMotion: false,
      mobileUiScale: project.exportPolish?.mobileUiScale ?? 'auto',
      desktopUiScale: project.exportPolish?.desktopUiScale ?? '1',
      ...project.defaultSettings,
      resolution: initialResolution,
      screenScaleMode: initialScaleMode,
    },
    widgetOverrides: {},
    activeTabs: {},
    openModals: {},
    openSidebars: {},
    openCollapsibles: {},
    activeTrackId: null,
    unlockedAchievements: {},
    stageStates: {},
    dialogueStates: {},
    historyLog: [],
  };
}

export interface DialogueGraphNodeLayout {
  node: DialogueScript['nodes'][number];
  level: number;
  row: number;
  x: number;
  y: number;
  width: number;
  height: number;
  isStart: boolean;
  reachable: boolean;
  isTerminal: boolean;
}

export interface DialogueGraphEdge {
  id: string;
  fromId: string;
  toId: string;
  kind: 'choice' | 'next';
  label: string;
  isBackEdge: boolean;
}

export interface DialogueGraphLayout {
  nodes: DialogueGraphNodeLayout[];
  edges: DialogueGraphEdge[];
  width: number;
  height: number;
  unreachableCount: number;
}

export function computeDialogueGraph(script: DialogueScript | null | undefined): DialogueGraphLayout {
  if (!script || !Array.isArray(script.nodes) || script.nodes.length === 0) {
    return { nodes: [], edges: [], width: 640, height: 320, unreachableCount: 0 };
  }

  const CARD_W = 244;
  const CARD_H = 116;
  const COL_GAP = 152;
  const ROW_GAP = 32;
  const PAD_X = 28;
  const PAD_Y = 28;

  const nodeMap = new Map(script.nodes.map((n) => [n.id, n]));
  const startId = nodeMap.has(script.startNodeId) ? script.startNodeId : script.nodes[0].id;

  const rawEdges: Array<{ id: string; fromId: string; toId: string; kind: 'choice' | 'next'; label: string }> = [];
  const adjacency = new Map<string, string[]>();

  for (const node of script.nodes) {
    const targets: string[] = [];
    const choices = node.choices ?? [];
    if (choices.length > 0) {
      choices.forEach((ch, idx) => {
        if (ch.nextNodeId && nodeMap.has(ch.nextNodeId)) {
          targets.push(ch.nextNodeId);
          rawEdges.push({
            id: `${node.id}__ch_${ch.id || idx}__${ch.nextNodeId}`,
            fromId: node.id,
            toId: ch.nextNodeId,
            kind: 'choice',
            label: ch.label || `Choice ${idx + 1}`,
          });
        }
      });
    } else if (node.nextNodeId && nodeMap.has(node.nextNodeId)) {
      targets.push(node.nextNodeId);
      rawEdges.push({
        id: `${node.id}__next__${node.nextNodeId}`,
        fromId: node.id,
        toId: node.nextNodeId,
        kind: 'next',
        label: 'Next',
      });
    }
    adjacency.set(node.id, targets);
  }

  // BFS from startId to compute depth column & reachability
  const levels = new Map<string, number>();
  const queue: string[] = [startId];
  levels.set(startId, 0);

  while (queue.length > 0) {
    const cur = queue.shift()!;
    const curLevel = levels.get(cur) ?? 0;
    for (const nextId of adjacency.get(cur) ?? []) {
      if (!levels.has(nextId)) {
        levels.set(nextId, curLevel + 1);
        queue.push(nextId);
      }
    }
  }

  let maxReachableLevel = 0;
  for (const lvl of levels.values()) {
    if (lvl > maxReachableLevel) maxReachableLevel = lvl;
  }

  const columns = new Map<number, DialogueScript['nodes']>();
  let unreachableCount = 0;

  for (const node of script.nodes) {
    const reachable = levels.has(node.id);
    if (!reachable) unreachableCount += 1;
    const col = reachable ? levels.get(node.id)! : maxReachableLevel + 1;
    const list = columns.get(col) ?? [];
    list.push(node);
    columns.set(col, list);
  }

  const positionedNodes: DialogueGraphNodeLayout[] = [];
  const levelByNode = new Map<string, number>();
  let maxCol = 0;
  let maxRowsInCol = 1;

  const sortedCols = Array.from(columns.keys()).sort((a, b) => a - b);
  for (const col of sortedCols) {
    const colNodes = columns.get(col) ?? [];
    if (col > maxCol) maxCol = col;
    if (colNodes.length > maxRowsInCol) maxRowsInCol = colNodes.length;
    colNodes.forEach((node, row) => {
      const reachable = levels.has(node.id);
      const outgoing = adjacency.get(node.id) ?? [];
      levelByNode.set(node.id, col);
      positionedNodes.push({
        node,
        level: col,
        row,
        x: PAD_X + col * (CARD_W + COL_GAP),
        y: PAD_Y + row * (CARD_H + ROW_GAP),
        width: CARD_W,
        height: CARD_H,
        isStart: node.id === startId,
        reachable,
        isTerminal: outgoing.length === 0,
      });
    });
  }

  const edges: DialogueGraphEdge[] = rawEdges.map((e) => {
    const fromCol = levelByNode.get(e.fromId) ?? 0;
    const toCol = levelByNode.get(e.toId) ?? 0;
    return {
      ...e,
      isBackEdge: toCol <= fromCol,
    };
  });

  const width = Math.max(640, PAD_X * 2 + (maxCol + 1) * CARD_W + maxCol * COL_GAP);
  const height = Math.max(320, PAD_Y * 2 + maxRowsInCol * CARD_H + Math.max(0, maxRowsInCol - 1) * ROW_GAP);

  return {
    nodes: positionedNodes,
    edges,
    width,
    height,
    unreachableCount,
  };
}

export function removeFieldFromArrayRecords(
  records: DataRecord[],
  fieldName: string,
): DataRecord[] {
  const clean = fieldName.trim();
  if (!clean || clean === 'id') return records;
  return records.map((row) => {
    if (!(clean in row)) return row;
    const next = { ...row };
    delete next[clean];
    return next;
  });
}

/**
 * Renames a field key across all records in an array while preserving
 * exact key order and every existing row value. Protects the reserved `id` key.
 */
export function renameFieldInArrayRecords(
  records: DataRecord[],
  oldField: string,
  newField: string,
): DataRecord[] {
  const from = oldField.trim();
  const to = newField.trim();
  if (!from || !to || from === 'id' || to === 'id' || from === to) return records;
  return records.map((row) => {
    if (!(from in row)) return row;
    const rebuilt: DataRecord = { id: row.id };
    for (const [k, v] of Object.entries(row)) {
      if (k === 'id') continue;
      rebuilt[k === from ? to : k] = v;
    }
    return rebuilt;
  });
}

/**
 * Reorders field keys across every record in an array while keeping `id` pinned first
 * and preserving all values (including any extra sparse keys not listed in `orderedFields`).
 */
export function reorderArrayRecordFields(
  records: DataRecord[],
  orderedFields: string[],
): DataRecord[] {
  if (!Array.isArray(records) || records.length === 0) return records;
  const cleanOrder: string[] = [];
  const seen = new Set<string>(['id']);
  for (const raw of orderedFields) {
    const key = raw.trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    cleanOrder.push(key);
  }
  return records.map((row) => {
    const rebuilt: DataRecord = { id: row.id };
    for (const key of cleanOrder) {
      if (key in row) {
        rebuilt[key] = row[key];
      }
    }
    for (const [k, v] of Object.entries(row)) {
      if (k === 'id' || k in rebuilt) continue;
      rebuilt[k] = v;
    }
    return rebuilt;
  });
}

/**
 * Automatically sorts all non-`id` field keys across every record in an array
 * alphabetically A→Z (`asc`) or Z→A (`desc`), keeping `id` pinned first.
 */
export function sortArrayRecordFields(
  records: DataRecord[],
  direction: 'asc' | 'desc' = 'asc',
): DataRecord[] {
  if (!Array.isArray(records) || records.length === 0) return records;
  const allNonIdKeys = Array.from(
    new Set(records.flatMap((row) => Object.keys(row)).filter((k) => k !== 'id')),
  );
  const sorted = [...allNonIdKeys].sort((a, b) => {
    const cmp = a.localeCompare(b, undefined, { sensitivity: 'base', numeric: true });
    return direction === 'desc' ? -cmp : cmp;
  });
  return reorderArrayRecordFields(records, sorted);
}

export function getArrayFieldKeys(
  arrays: Record<string, DataRecord[]>,
  dataSource?: string,
): string[] {
  return getMultiArrayFieldKeys(arrays, dataSource);
}

/** Normalizes 'arrays.girlgroups' or 'girlgroups' into 'girlgroups'. */
export function normalizeArraySourceName(source?: string): string {
  return (source ?? '').trim().replace(/^arrays\./, '');
}

/** Returns a deduplicated ordered list of clean array names from primary + optional extra sources. */
export function getCombinedArraySources(
  primary?: string,
  extras?: string[],
): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  const push = (raw?: string) => {
    const clean = normalizeArraySourceName(raw);
    if (!clean || seen.has(clean)) return;
    seen.add(clean);
    out.push(clean);
  };
  push(primary);
  if (Array.isArray(extras)) {
    for (const ex of extras) push(ex);
  }
  return out;
}

/**
 * Combines records from one or more arrays (Multi-Array Data List, Data Table, Dropdown, or Merge Action).
 * When 2+ arrays are combined, each item receives a non-destructive `_sourceArray` tag (unless already present)
 * so authors can optionally display or filter by origin array without mutating the original source arrays.
 */
export function resolveMultiArrayRecords(
  arrays: Record<string, DataRecord[]> | undefined,
  primary?: string,
  extras?: string[],
  deduplicateById = false,
): DataRecord[] {
  if (!arrays) return [];
  const sourceNames = getCombinedArraySources(primary, extras);
  if (sourceNames.length === 0) return [];
  if (sourceNames.length === 1) {
    const single = arrays[sourceNames[0]];
    if (!Array.isArray(single)) return [];
    if (!deduplicateById) return single;
    const seenIds = new Set<string>();
    return single.filter((row) => {
      if (!row || typeof row !== 'object') return false;
      const idKey = row.id != null ? String(row.id) : '';
      if (!idKey) return true;
      if (seenIds.has(idKey)) return false;
      seenIds.add(idKey);
      return true;
    });
  }

  const combined: DataRecord[] = [];
  const seenIds = new Set<string>();
  for (const arrName of sourceNames) {
    const rows = arrays[arrName];
    if (!Array.isArray(rows)) continue;
    for (const row of rows) {
      if (!row || typeof row !== 'object') continue;
      if (deduplicateById && row.id != null && String(row.id) !== '') {
        const idKey = String(row.id);
        if (seenIds.has(idKey)) continue;
        seenIds.add(idKey);
      }
      if ('_sourceArray' in row) {
        combined.push(row);
      } else {
        combined.push({ ...row, _sourceArray: arrName });
      }
    }
  }
  return combined;
}

/** Returns the union of all field keys across one or more array sources. */
export function getMultiArrayFieldKeys(
  arrays: Record<string, DataRecord[]>,
  primary?: string,
  extras?: string[],
): string[] {
  const sourceNames = getCombinedArraySources(primary, extras);
  if (sourceNames.length === 0) return [];
  const keys = new Set<string>();
  for (const cleanName of sourceNames) {
    const rows = arrays[cleanName];
    if (!Array.isArray(rows) || rows.length === 0) continue;
    for (const row of rows) {
      if (!row || typeof row !== 'object') continue;
      for (const key of Object.keys(row)) {
        keys.add(key);
      }
    }
  }
  return Array.from(keys);
}

export type ImageOrientation = 'square' | 'portrait' | 'landscape';
export type ImageRoundedOption = 'none' | 'md' | 'xl' | 'full';
export type ImageFitOption = 'cover' | 'contain';
export type ImagePositionOption = 'center' | 'top' | 'bottom';

export interface ImageDisplayDimensions {
  orientation: ImageOrientation;
  widthPx: number;
  heightPx: number;
  isCustomSize: boolean;
  label: string;
}

function clampPx(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(val)));
}

export function getImageDisplayDimensions(
  orientation: ImageOrientation | undefined,
  context: 'list' | 'grid' | 'image',
  baseHeightPx?: number,
  fallbackAspectRatio?: '1:1' | '16:9' | '4:3' | 'auto',
  customWidthPx?: number,
  customHeightPx?: number,
): ImageDisplayDimensions {
  const resolvedOrientation: ImageOrientation =
    orientation ??
    (context === 'image' && (fallbackAspectRatio === '16:9' || fallbackAspectRatio === '4:3')
      ? 'landscape'
      : 'square');

  const label =
    resolvedOrientation === 'portrait'
      ? 'Portrait'
      : resolvedOrientation === 'landscape'
        ? 'Landscape'
        : 'Square';

  const hasCustomW = typeof customWidthPx === 'number' && Number.isFinite(customWidthPx) && customWidthPx > 0;
  const hasCustomH = typeof customHeightPx === 'number' && Number.isFinite(customHeightPx) && customHeightPx > 0;

  if (hasCustomW && hasCustomH) {
    return {
      orientation: resolvedOrientation,
      widthPx: clampPx(customWidthPx, 16, 1200),
      heightPx: clampPx(customHeightPx, 16, 800),
      isCustomSize: true,
      label,
    };
  }

  if (hasCustomW) {
    const w = clampPx(customWidthPx, 16, 1200);
    const h =
      resolvedOrientation === 'portrait'
        ? clampPx((w * 4) / 3, 16, 800)
        : resolvedOrientation === 'landscape'
          ? clampPx((w * 9) / 16, 16, 800)
          : clampPx(w, 16, 800);
    return { orientation: resolvedOrientation, widthPx: w, heightPx: h, isCustomSize: true, label };
  }

  if (hasCustomH) {
    const h = clampPx(customHeightPx, 16, 800);
    const w =
      resolvedOrientation === 'portrait'
        ? clampPx((h * 3) / 4, 16, 1200)
        : resolvedOrientation === 'landscape'
          ? clampPx((h * 16) / 9, 16, 1200)
          : clampPx(h, 16, 1200);
    return { orientation: resolvedOrientation, widthPx: w, heightPx: h, isCustomSize: true, label };
  }

  if (context === 'list') {
    if (resolvedOrientation === 'portrait') {
      return { orientation: 'portrait', widthPx: 42, heightPx: 56, isCustomSize: false, label };
    }
    if (resolvedOrientation === 'landscape') {
      return { orientation: 'landscape', widthPx: 84, heightPx: 48, isCustomSize: false, label };
    }
    return { orientation: 'square', widthPx: 48, heightPx: 48, isCustomSize: false, label };
  }

  if (context === 'grid') {
    if (resolvedOrientation === 'portrait') {
      return { orientation: 'portrait', widthPx: 54, heightPx: 72, isCustomSize: false, label };
    }
    if (resolvedOrientation === 'landscape') {
      return { orientation: 'landscape', widthPx: 88, heightPx: 52, isCustomSize: false, label };
    }
    return { orientation: 'square', widthPx: 56, heightPx: 56, isCustomSize: false, label };
  }

  const h = clampPx(baseHeightPx ?? 140, 40, 600);
  if (resolvedOrientation === 'portrait') {
    return {
      orientation: 'portrait',
      widthPx: Math.round((h * 3) / 4),
      heightPx: h,
      isCustomSize: false,
      label,
    };
  }
  if (resolvedOrientation === 'landscape') {
    return {
      orientation: 'landscape',
      widthPx: Math.round((h * 16) / 9),
      heightPx: h,
      isCustomSize: false,
      label,
    };
  }
  return { orientation: 'square', widthPx: h, heightPx: h, isCustomSize: false, label };
}

export function getDataTableThumbDimensions(
  orientation: ImageOrientation | undefined,
): { widthPx: number; heightPx: number; orientation: ImageOrientation } {
  const mode: ImageOrientation =
    orientation === 'portrait' || orientation === 'landscape' ? orientation : 'square';
  if (mode === 'portrait') {
    return { orientation: 'portrait', widthPx: 42, heightPx: 56 };
  }
  if (mode === 'landscape') {
    return { orientation: 'landscape', widthPx: 64, heightPx: 40 };
  }
  return { orientation: 'square', widthPx: 48, heightPx: 48 };
}

export function getImageRadiusCss(
  rounded: ImageRoundedOption | undefined,
  defaultRounded: ImageRoundedOption = 'md',
): string {
  const mode = rounded ?? defaultRounded;
  if (mode === 'none') return '0px';
  if (mode === 'xl') return '16px';
  if (mode === 'full') return '9999px';
  return '8px';
}

export function getImageObjectFitCss(
  fit: ImageFitOption | undefined,
  defaultFit: ImageFitOption = 'cover',
): 'cover' | 'contain' {
  return (fit ?? defaultFit) === 'contain' ? 'contain' : 'cover';
}

export function getImageObjectPositionCss(
  position: ImagePositionOption | undefined,
  defaultPosition: ImagePositionOption = 'center',
): string {
  const pos = position ?? defaultPosition;
  if (pos === 'top') return 'center top';
  if (pos === 'bottom') return 'center bottom';
  return 'center center';
}

export function moveItemInList<T>(list: T[], index: number, direction: 'up' | 'down'): T[] {
  const targetIndex = direction === 'up' ? index - 1 : index + 1;
  if (index < 0 || index >= list.length || targetIndex < 0 || targetIndex >= list.length) {
    return list;
  }
  const next = [...list];
  const [moved] = next.splice(index, 1);
  next.splice(targetIndex, 0, moved);
  return next;
}

export function duplicateEventWithNewIds(
  ev: GameEvent,
  makeId: (prefix: string) => string,
): GameEvent {
  const cloned = JSON.parse(JSON.stringify(ev)) as GameEvent;
  cloned.id = makeId('ev');
  cloned.name = cloned.name.endsWith(' (Copy)') ? cloned.name : `${cloned.name} (Copy)`;
  cloned.conditions = (cloned.conditions ?? []).map((c) => ({ ...c, id: makeId('cond') }));
  cloned.actions = (cloned.actions ?? []).map((a) => ({
    ...a,
    id: makeId('act'),
    choices: a.choices ? a.choices.map((ch) => ({ ...ch, id: makeId('ch') })) : undefined,
  }));
  if (cloned.elseActions) {
    cloned.elseActions = cloned.elseActions.map((a) => ({
      ...a,
      id: makeId('act'),
      choices: a.choices ? a.choices.map((ch) => ({ ...ch, id: makeId('ch') })) : undefined,
    }));
  }
  return cloned;
}

export function duplicateArrayRecordWithNewId(
  row: DataRecord,
  existingIds: string[],
  makeId: (prefix: string) => string,
): DataRecord {
  const cloned = JSON.parse(JSON.stringify(row)) as DataRecord;
  const taken = new Set(existingIds.map((x) => String(x)));
  const baseId = String(cloned.id ?? '').trim();
  let candidate = baseId ? `${baseId}_copy` : makeId('item');
  let suffix = 2;
  while (taken.has(candidate)) {
    candidate = baseId ? `${baseId}_copy_${suffix}` : makeId('item');
    suffix += 1;
  }
  cloned.id = candidate;
  if (typeof cloned.name === 'string' && cloned.name.trim() !== '') {
    cloned.name = cloned.name.endsWith(' (Copy)') ? cloned.name : `${cloned.name} (Copy)`;
  } else if (typeof cloned.title === 'string' && cloned.title.trim() !== '') {
    cloned.title = cloned.title.endsWith(' (Copy)') ? cloned.title : `${cloned.title} (Copy)`;
  }
  return cloned;
}

export function duplicateSceneWithNewIds(
  scene: GameScene,
  existingSceneIds: string[],
  makeId: (prefix: string) => string,
): GameScene {
  const cloned = JSON.parse(JSON.stringify(scene)) as GameScene;
  const taken = new Set(existingSceneIds);
  let newSceneId = makeId('scene');
  while (taken.has(newSceneId)) {
    newSceneId = makeId('scene');
  }
  cloned.id = newSceneId;
  cloned.name = cloned.name.endsWith(' (Copy)') ? cloned.name : `${cloned.name} (Copy)`;

  const widgetIdMap = new Map<string, string>();
  const remapWidgets = (nodes: SceneWidget[]): SceneWidget[] =>
    nodes.map((node) => {
      const nextId = makeId(node.type.slice(0, 4) || 'w');
      widgetIdMap.set(node.id, nextId);
      return {
        ...node,
        id: nextId,
        children: node.children ? remapWidgets(node.children) : undefined,
      };
    });

  cloned.widgets = remapWidgets(cloned.widgets ?? []);

  const remapActionWidget = (a: EventAction): EventAction => ({
    ...a,
    targetWidgetId:
      a.targetWidgetId && widgetIdMap.has(a.targetWidgetId)
        ? widgetIdMap.get(a.targetWidgetId)
        : a.targetWidgetId,
  });

  cloned.events = (cloned.events ?? []).map((ev) => {
    const dupEv = duplicateEventWithNewIds(ev, makeId);
    // Keep original event names clean inside a duplicated scene (avoid noisy "(Copy)" on every event)
    dupEv.name = ev.name;
    if (dupEv.trigger.widgetId && widgetIdMap.has(dupEv.trigger.widgetId)) {
      dupEv.trigger = {
        ...dupEv.trigger,
        widgetId: widgetIdMap.get(dupEv.trigger.widgetId),
      };
    }
    dupEv.actions = dupEv.actions.map(remapActionWidget);
    if (dupEv.elseActions) {
      dupEv.elseActions = dupEv.elseActions.map(remapActionWidget);
    }
    return dupEv;
  });

  return cloned;
}

export function duplicateDialogueScriptWithNewIds(
  script: import('./types').DialogueScript,
  existingScriptIds: string[],
  makeId: (prefix: string) => string,
): import('./types').DialogueScript {
  const cloned = JSON.parse(JSON.stringify(script)) as import('./types').DialogueScript;
  const taken = new Set(existingScriptIds);
  let newId = makeId('dlg');
  while (taken.has(newId)) {
    newId = makeId('dlg');
  }
  cloned.id = newId;
  cloned.name = cloned.name.endsWith(' (Copy)') ? cloned.name : `${cloned.name} (Copy)`;

  const nodeMap = new Map<string, string>();
  for (const node of cloned.nodes) {
    nodeMap.set(node.id, makeId('n'));
  }

  cloned.startNodeId = nodeMap.get(cloned.startNodeId) ?? cloned.startNodeId;
  cloned.nodes = cloned.nodes.map((node) => ({
    ...node,
    id: nodeMap.get(node.id) ?? node.id,
    nextNodeId: node.nextNodeId ? (nodeMap.get(node.nextNodeId) ?? node.nextNodeId) : undefined,
    choices: (node.choices ?? []).map((ch) => ({
      ...ch,
      id: makeId('ch'),
      nextNodeId: ch.nextNodeId ? (nodeMap.get(ch.nextNodeId) ?? ch.nextNodeId) : undefined,
    })),
  }));

  return cloned;
}

export function copyEventToTarget(
  project: GameProject,
  event: GameEvent,
  targetSceneId: string,
  makeId: (prefix: string) => string,
): GameProject {
  const cloned = duplicateEventWithNewIds(event, makeId);
  cloned.name = event.name;

  if (targetSceneId === '__global__') {
    return {
      ...project,
      globalEvents: [...(project.globalEvents ?? []), cloned],
    };
  }

  const exists = project.scenes.some((s) => s.id === targetSceneId);
  if (!exists) return project;

  return {
    ...project,
    scenes: project.scenes.map((scene) =>
      scene.id === targetSceneId
        ? { ...scene, events: [...scene.events, cloned] }
        : scene,
    ),
  };
}

export interface MediaAssetUsageCounts {
  images: Record<string, number>;
  audio: Record<string, number>;
  fonts: Record<string, number>;
}

export function countMediaAssetUsage(project: GameProject): MediaAssetUsageCounts {
  const images: Record<string, number> = {};
  const audio: Record<string, number> = {};
  const fonts: Record<string, number> = {};

  for (const img of project.imageAssets ?? []) images[img.id] = 0;
  for (const track of project.audioTracks ?? []) audio[track.id] = 0;
  for (const font of project.customFonts ?? []) fonts[font.fontFamily] = 0;

  const markImageRef = (val: unknown) => {
    if (typeof val !== 'string' || !val) return;
    if (val.startsWith('asset:')) {
      const id = val.slice(6).trim();
      if (id in images) images[id] += 1;
    }
  };

  const markAudioRef = (val: unknown) => {
    if (typeof val !== 'string' || !val) return;
    if (val in audio) audio[val] += 1;
  };

  const markFontRef = (val: unknown) => {
    if (typeof val !== 'string' || !val) return;
    if (val in fonts) fonts[val] += 1;
  };

  const scanWidgets = (widgets: SceneWidget[]) => {
    for (const w of widgets) {
      const p = w.props;
      markImageRef(p.imageUrl);
      markImageRef(p.stageBgUrl);
      markFontRef(p.fontFamily);
      if (Array.isArray(p.stageSlots)) {
        for (const slot of p.stageSlots) {
          for (const exprUrl of Object.values(slot.expressions ?? {})) {
            markImageRef(exprUrl);
          }
        }
      }
      if (Array.isArray(p.galleryItems)) {
        for (const g of p.galleryItems) {
          markImageRef(g.imageUrl);
        }
      }
      if (Array.isArray(p.jukeboxTracks)) {
        for (const jt of p.jukeboxTracks) {
          markAudioRef(jt.trackId);
        }
      }
      if (Array.isArray(w.children) && w.children.length > 0) {
        scanWidgets(w.children);
      }
    }
  };

  const scanActions = (actions?: EventAction[]) => {
    for (const a of actions ?? []) {
      markAudioRef(a.trackId);
      markImageRef(a.valueExpr);
      markImageRef(a.messageExpr);
    }
  };

  const scanEvents = (events?: GameEvent[]) => {
    for (const ev of events ?? []) {
      scanActions(ev.actions);
      scanActions(ev.elseActions);
    }
  };

  for (const scene of project.scenes) {
    markAudioRef(scene.bgmTrackId);
    markImageRef(scene.backgroundImage);
    scanWidgets(scene.widgets ?? []);
    scanEvents(scene.events);
  }

  scanEvents(project.globalEvents);

  for (const prefab of project.prefabs ?? []) {
    scanWidgets([prefab.rootWidget]);
  }

  for (const script of project.dialogueScripts ?? []) {
    for (const node of script.nodes ?? []) {
      markImageRef(node.portraitUrl);
    }
  }

  for (const val of Object.values(project.data?.variables ?? {})) {
    markImageRef(val);
  }

  for (const rows of Object.values(project.data?.arrays ?? {})) {
    for (const row of rows ?? []) {
      for (const val of Object.values(row)) {
        markImageRef(val);
      }
    }
  }

  for (const dict of Object.values(project.data?.dictionaries ?? {})) {
    for (const val of Object.values(dict ?? {})) {
      markImageRef(val);
    }
  }

  markFontRef(project.defaultSettings?.fontFamily);

  return { images, audio, fonts };
}

export function isWidgetDisabled(
  props: WidgetProps,
  state: GameRuntimeState,
  project: GameProject,
  ctx?: EventContext,
): boolean {
  if (!props.disabledCondition?.leftPath) return false;
  return evaluateSingleCondition(
    {
      leftPath: props.disabledCondition.leftPath,
      operator: props.disabledCondition.operator,
      rightValue: props.disabledCondition.rightValue,
    },
    state,
    project,
    ctx,
  );
}

export interface GameScreenFrameConfig {
  maxWidthPx: number | null;
  minHeightPx: number;
  label: string;
  isPortrait: boolean;
}

export function getGameScreenFrameConfig(
  orientation: ScreenOrientation | undefined,
  previewMode: DevicePreviewMode,
): GameScreenFrameConfig {
  const isPortrait = orientation === 'portrait';
  if (previewMode === 'phone') {
    return {
      maxWidthPx: 390,
      minHeightPx: 660,
      label: isPortrait ? 'Phone · Portrait (390px)' : 'Phone (390px)',
      isPortrait: true,
    };
  }
  if (previewMode === 'tablet') {
    return {
      maxWidthPx: isPortrait ? 540 : 768,
      minHeightPx: isPortrait ? 760 : 540,
      label: isPortrait ? 'Tablet · Portrait (540px)' : 'Tablet (768px)',
      isPortrait,
    };
  }
  if (isPortrait) {
    return {
      maxWidthPx: 480,
      minHeightPx: 760,
      label: 'Portrait (9:16)',
      isPortrait: true,
    };
  }
  return {
    maxWidthPx: null,
    minHeightPx: 500,
    label: 'Landscape (16:9)',
    isPortrait: false,
  };
}

export function clampHotspotRect(
  xPct: number,
  yPct: number,
  wPct: number,
  hPct: number,
): { xPct: number; yPct: number; wPct: number; hPct: number } {
  const safeW = Math.max(4, Math.min(100, Math.round(Number.isFinite(wPct) ? wPct : 20)));
  const safeH = Math.max(4, Math.min(100, Math.round(Number.isFinite(hPct) ? hPct : 20)));
  const safeX = Math.max(0, Math.min(100 - safeW, Math.round(Number.isFinite(xPct) ? xPct : 0)));
  const safeY = Math.max(0, Math.min(100 - safeH, Math.round(Number.isFinite(yPct) ? yPct : 0)));
  return { xPct: safeX, yPct: safeY, wPct: safeW, hPct: safeH };
}

export function formatElapsedAwayDuration(totalSeconds: number): string {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const remSec = sec % 60;
  if (hours > 0) {
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }
  if (mins > 0) {
    return remSec > 0 && mins < 10 ? `${mins}m ${remSec}s` : `${mins}m`;
  }
  return `${remSec}s`;
}

export interface OfflineProgressResult {
  eligible: boolean;
  elapsedSeconds: number;
  cappedSeconds: number;
  wasCapped: boolean;
  ratePerSecond: number;
  earned: number;
  targetVariable: string;
  formattedDuration: string;
  welcomeTitle: string;
  currencyPrefix: string;
}

export function calculateOfflineProgress(
  project: GameProject,
  state: GameRuntimeState,
  lastActiveAtMs: number | null | undefined,
  nowMs: number = Date.now(),
): OfflineProgressResult {
  const cfg: OfflineProgressConfig = {
    ...DEFAULT_OFFLINE_PROGRESS,
    ...(project.offlineProgress ?? {}),
  };
  const targetVariable = cfg.targetVariable.trim() || 'money';
  const minAway = Math.max(5, Number(cfg.minAwaySeconds) || 60);
  const maxHours = Math.max(0.1, Number(cfg.maxOfflineHours) || 8);
  const maxSeconds = Math.floor(maxHours * 3600);

  if (!cfg.enabled || !lastActiveAtMs || !Number.isFinite(lastActiveAtMs)) {
    return {
      eligible: false,
      elapsedSeconds: 0,
      cappedSeconds: 0,
      wasCapped: false,
      ratePerSecond: 0,
      earned: 0,
      targetVariable,
      formattedDuration: '0s',
      welcomeTitle: cfg.welcomeTitle || 'Welcome Back!',
      currencyPrefix: cfg.currencyPrefix ?? '',
    };
  }

  const elapsedSeconds = Math.max(0, Math.floor((nowMs - lastActiveAtMs) / 1000));
  if (elapsedSeconds < minAway) {
    return {
      eligible: false,
      elapsedSeconds,
      cappedSeconds: elapsedSeconds,
      wasCapped: false,
      ratePerSecond: 0,
      earned: 0,
      targetVariable,
      formattedDuration: formatElapsedAwayDuration(elapsedSeconds),
      welcomeTitle: cfg.welcomeTitle || 'Welcome Back!',
      currencyPrefix: cfg.currencyPrefix ?? '',
    };
  }

  const cappedSeconds = Math.min(elapsedSeconds, maxSeconds);
  const wasCapped = elapsedSeconds > maxSeconds;
  const templateResolved = resolveTemplateString(cfg.ratePerSecondExpr || '0', state, project);
  const pathResolved = templateResolved.replace(
    /\b(?:variables|arrays|dictionaries)\.[A-Za-z0-9_.]+\b/g,
    (pathToken) => {
      const val = resolvePathValue(pathToken, state, project);
      const num = Number(val);
      return Number.isFinite(num) ? String(num) : '0';
    },
  );
  const rawRate = evaluateMathExpression(pathResolved);
  const ratePerSecond = Number.isFinite(rawRate) && rawRate > 0 ? rawRate : 0;
  const earned = Math.floor(ratePerSecond * cappedSeconds);

  return {
    eligible: earned > 0,
    elapsedSeconds,
    cappedSeconds,
    wasCapped,
    ratePerSecond,
    earned,
    targetVariable,
    formattedDuration: formatElapsedAwayDuration(cappedSeconds),
    welcomeTitle: cfg.welcomeTitle || 'Welcome Back!',
    currencyPrefix: cfg.currencyPrefix ?? '',
  };
}

export function applyOfflineProgressToState(
  state: GameRuntimeState,
  result: OfflineProgressResult,
  nowMs: number = Date.now(),
): GameRuntimeState {
  if (!result.eligible || result.earned <= 0) {
    return { ...state, lastActiveAtMs: nowMs };
  }
  const currentVal = Number(state.data.variables[result.targetVariable] ?? 0) || 0;
  return {
    ...state,
    lastActiveAtMs: nowMs,
    data: {
      ...state.data,
      variables: {
        ...state.data.variables,
        [result.targetVariable]: currentVal + result.earned,
      },
    },
  };
}

export const HOVER_ANIMATION_OPTIONS: Array<{
  id: import('./types').HoverAnimationType;
  label: string;
}> = [
  { id: 'none', label: 'None' },
  { id: 'lift_zoom', label: 'Lift + Photo Zoom + Glow (Showcase)' },
  { id: 'zoom', label: 'Smooth Photo Zoom' },
  { id: 'lift', label: 'Card Lift + Shadow' },
  { id: 'glow', label: 'Accent Border Glow' },
];

export function getHoverEffectClass(effect?: import('./types').HoverAnimationType): string {
  switch (effect) {
    case 'lift_zoom':
      return 'sc-hover-lift-zoom';
    case 'zoom':
      return 'sc-hover-zoom';
    case 'lift':
      return 'sc-hover-lift';
    case 'glow':
      return 'sc-hover-glow';
    default:
      return '';
  }
}

/**
 * Applies background/underlay opacity (0..100%) to any CSS color without
 * fading child text or buttons inside a container (VBox / HBox / Panel / Grid).
 */
export function applyBackgroundOpacity(color: string, bgOpacity?: number): string {
  const trimmed = (color ?? '').trim();
  if (!trimmed) return '';
  if (bgOpacity == null || !Number.isFinite(bgOpacity)) return trimmed;
  const pct = Math.max(0, Math.min(100, Math.round(bgOpacity)));
  if (pct >= 100) return trimmed;
  if (pct <= 0) return 'transparent';
  return `color-mix(in srgb, ${trimmed} ${pct}%, transparent)`;
}

/**
 * Resolves effective horizontal alignment for a Stat Counter widget (both inside
 * HBox rows and standalone), prioritizing explicit statAlign over textAlign fallback.
 */
export function resolveStatCounterAlign(
  statAlign?: 'left' | 'center' | 'right',
  textAlign?: 'left' | 'center' | 'right',
): 'left' | 'center' | 'right' {
  if (statAlign === 'left' || statAlign === 'center' || statAlign === 'right') {
    return statAlign;
  }
  if (textAlign === 'center' || textAlign === 'right') {
    return textAlign;
  }
  return 'left';
}

/**
 * Resolves a single HBox child widget's effective horizontal alignment so multiple
 * right-aligned siblings can be grouped together cleanly on the right edge via a single ml-auto.
 */
export function resolveHboxChildAlign(
  widget: Pick<SceneWidget, 'type' | 'props'>,
): 'left' | 'center' | 'right' {
  const p = widget.props;
  if (widget.type === 'button' && !p.fullWidth) {
    return (
      p.buttonAlign ??
      (p.textAlign === 'center' || p.textAlign === 'right' ? p.textAlign : 'left')
    );
  }
  if (widget.type === 'image') {
    return (
      p.imageAlign ??
      (p.textAlign === 'center' || p.textAlign === 'right' ? p.textAlign : 'left')
    );
  }
  if (widget.type === 'select' && !p.fullWidth) {
    return p.textAlign === 'center' || p.textAlign === 'right' ? p.textAlign : 'left';
  }
  if (widget.type === 'stat_counter') {
    return resolveStatCounterAlign(p.statAlign, p.textAlign);
  }
  return 'left';
}

export interface ResolvedSpacerConfig {
  direction: 'horizontal' | 'vertical';
  isVertical: boolean;
  heightPx: number;
  widthPx: number;
  showDivider: boolean;
}

/**
 * Resolves Spacer / Divider direction, clamped dimensions, and divider visibility
 * so horizontal and vertical spacers behave consistently across Canvas, Runtime, and HTML5 export.
 */
export function resolveSpacerConfig(
  props: Partial<WidgetProps> | undefined,
  defaultHeight = 16,
  defaultWidth = 24,
): ResolvedSpacerConfig {
  const direction: 'horizontal' | 'vertical' =
    props?.spacerDirection === 'vertical' ? 'vertical' : 'horizontal';
  const rawH = Number(props?.spacerHeight);
  const rawW = Number(props?.spacerWidth);
  const heightPx = Number.isFinite(rawH) && rawH > 0
    ? Math.max(4, Math.min(600, Math.round(rawH)))
    : defaultHeight;
  const widthPx = Number.isFinite(rawW) && rawW > 0
    ? Math.max(4, Math.min(800, Math.round(rawW)))
    : defaultWidth;
  return {
    direction,
    isVertical: direction === 'vertical',
    heightPx,
    widthPx,
    showDivider: Boolean(props?.showDivider),
  };
}

/**
 * Button size class presets (Small / Medium / Large / Extra Large).
 */
export function getButtonSizeClasses(size?: 'sm' | 'md' | 'lg' | 'xl'): string {
  if (size === 'sm') return 'px-3 py-1.5 text-xs';
  if (size === 'lg') return 'px-6 py-3.5 text-base';
  if (size === 'xl') return 'px-8 py-4 text-lg';
  return 'px-4 py-2.5 text-sm';
}

/**
 * Icon-only button padding class presets matching Button Size (sm / md / lg / xl).
 */
export function getButtonIconOnlyPadClass(size?: 'sm' | 'md' | 'lg' | 'xl'): string {
  if (size === 'sm') return 'p-1.5';
  if (size === 'lg') return 'p-3.5';
  if (size === 'xl') return 'p-4';
  return 'p-2.5';
}

export interface ResolvedTextWrapConfig {
  mode: 'default' | 'wrap' | 'break_all' | 'nowrap';
  isCustom: boolean;
  isWrap: boolean;
  isBreakAll: boolean;
  isNoWrap: boolean;
  inlineCssText: string;
  cssProps: {
    whiteSpace?: 'normal' | 'nowrap';
    overflowWrap?: 'break-word' | 'anywhere';
    wordBreak?: 'normal' | 'break-word';
    overflow?: 'hidden';
    textOverflow?: 'ellipsis';
  };
}

/**
 * Resolves universal text wrapping CSS properties & inline style text so widgets
 * and containers behave consistently across Studio Canvas, Live Playtest, and HTML5 export.
 */
export function resolveTextWrapConfig(
  textWrap?: string,
  options?: { isContainer?: boolean },
): ResolvedTextWrapConfig {
  const isContainer = Boolean(options?.isContainer);
  if (textWrap === 'wrap') {
    return {
      mode: 'wrap',
      isCustom: true,
      isWrap: true,
      isBreakAll: false,
      isNoWrap: false,
      inlineCssText: 'white-space:normal;overflow-wrap:break-word;word-break:normal;',
      cssProps: {
        whiteSpace: 'normal',
        overflowWrap: 'break-word',
        wordBreak: 'normal',
      },
    };
  }
  if (textWrap === 'break_all') {
    return {
      mode: 'break_all',
      isCustom: true,
      isWrap: true,
      isBreakAll: true,
      isNoWrap: false,
      inlineCssText: 'white-space:normal;overflow-wrap:anywhere;word-break:break-word;',
      cssProps: {
        whiteSpace: 'normal',
        overflowWrap: 'anywhere',
        wordBreak: 'break-word',
      },
    };
  }
  if (textWrap === 'nowrap') {
    return {
      mode: 'nowrap',
      isCustom: true,
      isWrap: false,
      isBreakAll: false,
      isNoWrap: true,
      inlineCssText: isContainer
        ? 'white-space:nowrap;'
        : 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;',
      cssProps: isContainer
        ? { whiteSpace: 'nowrap' }
        : {
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          },
    };
  }
  return {
    mode: 'default',
    isCustom: false,
    isWrap: false,
    isBreakAll: false,
    isNoWrap: false,
    inlineCssText: '',
    cssProps: {},
  };
}

/**
 * Resolves utility classes for elements that otherwise hardcode single-line `truncate`.
 */
export function resolveTextWrapClass(
  textWrap?: string,
  defaultClass = 'truncate',
): string {
  if (textWrap === 'wrap') return 'whitespace-normal break-words';
  if (textWrap === 'break_all') return 'whitespace-normal break-all';
  if (textWrap === 'nowrap') return 'truncate whitespace-nowrap';
  return defaultClass;
}

export function normalizeStickyOffsetPx(offset?: number): number {
  const n = Number(offset);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(120, Math.round(n)));
}

export function resolveStickyPosition(
  props?: Partial<WidgetProps>,
  override?: Partial<WidgetProps>,
  options?: { inHbox?: boolean; horizontalScroll?: boolean },
): WidgetStickyPosition {
  if (options?.inHbox || options?.horizontalScroll) return 'none';
  const pos = override?.stickyPosition ?? props?.stickyPosition;
  return pos === 'top' || pos === 'bottom' ? pos : 'none';
}

export function resolveStickyWidgetStyle(
  props?: Partial<WidgetProps>,
  override?: Partial<WidgetProps>,
  options?: { inHbox?: boolean; horizontalScroll?: boolean },
): CSSProperties | undefined {
  const pos = resolveStickyPosition(props, override, options);
  if (pos === 'none') return undefined;
  const offset = normalizeStickyOffsetPx(override?.stickyOffsetPx ?? props?.stickyOffsetPx);
  return pos === 'top'
    ? { position: 'sticky', top: `${offset}px`, zIndex: 40 }
    : { position: 'sticky', bottom: `${offset}px`, zIndex: 40 };
}

export function resolveStickyWidgetCssText(
  props?: Partial<WidgetProps>,
  override?: Partial<WidgetProps>,
  options?: { inHbox?: boolean; horizontalScroll?: boolean },
): string {
  const pos = resolveStickyPosition(props, override, options);
  if (pos === 'none') return '';
  const offset = normalizeStickyOffsetPx(override?.stickyOffsetPx ?? props?.stickyOffsetPx);
  return pos === 'top'
    ? `position:sticky;top:${offset}px;z-index:40;`
    : `position:sticky;bottom:${offset}px;z-index:40;`;
}

/**
 * Button shape corner radius override (Square / Rounded / Pill / Theme Default).
 */
export function getButtonShapeRadius(
  shape?: 'theme' | 'square' | 'rounded' | 'pill',
  themeRadius = '12px',
): string {
  if (shape === 'square') return '0px';
  if (shape === 'rounded') return '12px';
  if (shape === 'pill') return '9999px';
  return themeRadius;
}

/**
 * Normalizes a widget bindPath so accidental template braces like "{{variables.name}}"
 * still bind and update cleanly during Playtest and standalone HTML exports.
 */
export function normalizeBindPath(raw?: string): string {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed) return '';
  const match = trimmed.match(/^\{\{\s*([^}]+?)\s*\}\}$/);
  return match ? match[1].trim() : trimmed;
}

/**
 * Resolves a Data List / Item Grid filter target expression.
 * Accepts "{{variables.selectedGroupId}}", bare "variables.selectedGroupId",
 * "dictionaries.*", "settings.*", or a plain literal value.
 */
export function resolveFilterExpectedValue(
  expr: string,
  state: GameRuntimeState,
  project: GameProject,
): string {
  const trimmed = String(expr ?? '').trim();
  if (!trimmed) return '';
  if (
    !trimmed.includes('{{') &&
    (trimmed.startsWith('variables.') ||
      trimmed.startsWith('dictionaries.') ||
      trimmed.startsWith('settings.') ||
      trimmed.startsWith('lookup:'))
  ) {
    const val = resolvePathValue(trimmed, state, project);
    return val == null ? '' : String(val);
  }
  return resolveTemplateString(trimmed, state, project);
}

/**
 * Filters an array of records for Data List / Item Grid widgets.
 * Supports template expressions, bare variable paths, case-insensitive equality,
 * and cross-array id <-> name/title aliases (so saving a parent group's `id` or
 * `name` into a variable matches child items whether their `groupId` stores the
 * parent group's id or its display name).
 */
export function filterDataListItems(
  items: DataRecord[],
  filterKey: string | undefined,
  filterEqualsExpr: string | undefined,
  state: GameRuntimeState,
  project: GameProject,
): DataRecord[] {
  const key = (filterKey ?? '').trim();
  const expr = (filterEqualsExpr ?? '').trim();
  if (!key || !expr) return items;
  const expected = resolveFilterExpectedValue(expr, state, project).trim();
  const expectedLower = expected.toLowerCase();

  const acceptedLowers = new Set<string>([expectedLower]);
  if (expectedLower) {
    for (const arr of Object.values(state.data.arrays ?? {})) {
      if (!Array.isArray(arr)) continue;
      for (const rec of arr) {
        if (!rec || typeof rec !== 'object') continue;
        const recId = String(rec.id ?? '').trim().toLowerCase();
        const recName = String(rec.name ?? '').trim().toLowerCase();
        const recTitle = String(rec.title ?? '').trim().toLowerCase();
        if (
          (recId && recId === expectedLower) ||
          (recName && recName === expectedLower) ||
          (recTitle && recTitle === expectedLower)
        ) {
          if (recId) acceptedLowers.add(recId);
          if (recName) acceptedLowers.add(recName);
          if (recTitle) acceptedLowers.add(recTitle);
        }
      }
    }
  }

  return items.filter((it) => {
    const val = String(it[key] ?? '').trim().toLowerCase();
    return acceptedLowers.has(val);
  });
}

const FALLBACK_IMAGE_KEYS = [
  'photo',
  'photo1',
  'photo2',
  'photo3',
  'foto',
  'foto1',
  'image',
  'portrait',
  'avatar',
  'logoImage',
  'logo',
  'icon',
  'picture',
  'img',
];

/**
 * Resolves the raw image string (e.g. "asset:asset_123" or "data:image/...")
 * from a Data List / Item Grid record. If the configured `itemImageKey` is empty
 * on that specific record, falls back to common photo/image keys or any field
 * on the record holding an `asset:` or `data:image/` URL.
 */
export function resolveListItemRawImage(
  item: DataRecord | undefined,
  itemImageKey: string | undefined,
  allowFallbackWhenKeyUnset = false,
): string {
  if (!item || typeof item !== 'object') return '';
  const trimmedKey = (itemImageKey ?? '').trim();
  if (!trimmedKey && !allowFallbackWhenKeyUnset) return '';

  if (trimmedKey) {
    const direct = String(item[trimmedKey] ?? '').trim();
    if (direct) return direct;
  }

  for (const k of FALLBACK_IMAGE_KEYS) {
    const v = String(item[k] ?? '').trim();
    if (v) return v;
  }

  for (const val of Object.values(item)) {
    if (typeof val === 'string') {
      const s = val.trim();
      if (s.startsWith('asset:') || s.startsWith('data:image/') || /^https?:\/\/.+/i.test(s)) {
        return s;
      }
    }
  }

  return '';
}

/**
 * Converts a camelCase or snake_case array field key into a readable label
 * (e.g. "skillPoints" -> "Skill Points", "group_id" -> "Group ID").
 */
export function humanizeFieldKey(key: string): string {
  let raw = key.trim();
  if (raw.startsWith('{{') && raw.endsWith('}}')) {
    raw = raw.slice(2, -2).trim();
  }
  if (/^(variables|dictionaries|settings)\./.test(raw)) {
    const parts = raw.split('.');
    raw = parts[parts.length - 1] || raw;
  }
  const cleaned = raw
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  return cleaned
    .split(' ')
    .map((word) => {
      const upper = word.toUpperCase();
      if (['ID', 'HP', 'MP', 'XP', 'SP', 'ATK', 'DEF', 'LV', 'LVL'].includes(upper)) {
        return upper;
      }
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

export interface ItemDetailFieldSpec {
  label: string;
  key: string;
}

/**
 * Parses a comma- or newline-separated detail field list into { label, key } pairs.
 * Supports both bare keys ("vocal, skillPoints") and custom labels ("Skill Points:skillPoints").
 */
export function parseItemDetailFields(spec?: string): ItemDetailFieldSpec[] {
  const raw = String(spec ?? '').trim();
  if (!raw) return [];
  const entries = raw.split(/[,\n]+/);
  const result: ItemDetailFieldSpec[] = [];
  const seen = new Set<string>();
  for (const entry of entries) {
    const token = entry.trim();
    if (!token) continue;
    const colonIdx = token.indexOf(':');
    let label = '';
    let key = '';
    if (colonIdx !== -1) {
      label = token.slice(0, colonIdx).trim();
      key = token.slice(colonIdx + 1).trim();
      if (!key) continue;
      if (!label) label = humanizeFieldKey(key);
    } else {
      key = token;
      label = humanizeFieldKey(key);
    }
    if (seen.has(key)) continue;
    seen.add(key);
    result.push({ label, key });
  }
  return result;
}

export interface ExtractedRowDetailItem {
  label: string;
  key: string;
  value: string;
}

/**
 * Extracts formatted detail key/value pairs for a single Data List row item.
 */
export function extractRowDetailItems(
  item: Record<string, unknown>,
  spec?: string,
  monetaryConfig?: MonetaryConfig,
): ExtractedRowDetailItem[] {
  const fields = parseItemDetailFields(spec);
  const out: ExtractedRowDetailItem[] = [];
  for (const field of fields) {
    const val = item[field.key];
    if (val === undefined || val === null) continue;
    const str =
      typeof val === 'number' &&
      monetaryConfig &&
      /fee|cost|salary|revenue|price|budget/i.test(field.key)
        ? formatMoney(val, monetaryConfig)
        : String(val).trim();
    if (!str) continue;
    out.push({ label: field.label, key: field.key, value: str });
  }
  return out;
}

/**
 * Toggles a field key inside a comma-separated itemDetailFields string.
 */
export function toggleItemDetailField(currentSpec: string | undefined, fieldKey: string): string {
  const trimmedKey = fieldKey.trim();
  if (!trimmedKey) return currentSpec ?? '';
  const entries = String(currentSpec ?? '')
    .split(/[,\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const matchIdx = entries.findIndex((entry) => {
    const colonIdx = entry.indexOf(':');
    const keyPart = colonIdx !== -1 ? entry.slice(colonIdx + 1).trim() : entry;
    return keyPart === trimmedKey;
  });
  if (matchIdx !== -1) {
    entries.splice(matchIdx, 1);
  } else {
    entries.push(trimmedKey);
  }
  return entries.join(', ');
}

/**
 * Resolves the corner radius CSS value for Horizontal Row, Card Grid, and Compact list items.
 * When isTallCard is true (vertical Card Grid), 'pill' caps at 28px so card content isn't clipped.
 */
export function getRowCornerRadiusCss(
  rowShape: WidgetProps['itemRowShape'],
  customBorderRadius: number | undefined,
  fallbackRadius = '12px',
  isTallCard = false,
): string {
  if (rowShape === 'pill') return isTallCard ? '28px' : '9999px';
  if (rowShape === 'rounded') return '20px';
  if (rowShape === 'square') return '4px';
  if (typeof customBorderRadius === 'number' && Number.isFinite(customBorderRadius)) {
    return `${Math.max(0, customBorderRadius)}px`;
  }
  return fallbackRadius;
}

/**
 * Computes the hover scale multiplier for a Button given its base size and hoverButtonSize.
 */
export function getButtonHoverScale(
  baseSize?: 'sm' | 'md' | 'lg' | 'xl',
  hoverSize?: '' | 'sm' | 'md' | 'lg' | 'xl',
): number {
  if (!hoverSize) return 1;
  const baseRank = baseSize === 'sm' ? 1 : baseSize === 'lg' ? 3 : baseSize === 'xl' ? 4 : 2;
  const targetRank =
    hoverSize === 'sm' ? 1 : hoverSize === 'md' ? 2 : hoverSize === 'lg' ? 3 : 4;
  if (targetRank === baseRank) {
    return hoverSize === 'sm' ? 0.94 : hoverSize === 'lg' ? 1.07 : hoverSize === 'xl' ? 1.09 : 1;
  }
  const diff = targetRank - baseRank;
  return Math.round((1 + diff * 0.075) * 1000) / 1000;
}

export interface ButtonHoverCssVars {
  hasCustomHover: boolean;
  vars: Record<string, string>;
}

/**
 * Builds CSS custom properties for smooth custom Button hover color, size, and shape transitions.
 */
export function getButtonHoverStyleVars(
  props: Pick<
    WidgetProps,
    | 'buttonSize'
    | 'buttonShape'
    | 'hoverBgColor'
    | 'hoverTextColor'
    | 'hoverButtonSize'
    | 'hoverButtonShape'
  >,
  fallbackRadius = '12px',
): ButtonHoverCssVars {
  const vars: Record<string, string> = {};
  let hasCustomHover = false;

  if (props.hoverBgColor?.trim()) {
    vars['--sc-btn-hover-bg'] = props.hoverBgColor.trim();
    hasCustomHover = true;
  }
  if (props.hoverTextColor?.trim()) {
    vars['--sc-btn-hover-text'] = props.hoverTextColor.trim();
    hasCustomHover = true;
  }
  if (props.hoverButtonShape) {
    vars['--sc-btn-hover-radius'] = getButtonShapeRadius(props.hoverButtonShape, fallbackRadius);
    hasCustomHover = true;
  }
  if (props.hoverButtonSize) {
    vars['--sc-btn-hover-scale'] = String(
      getButtonHoverScale(props.buttonSize, props.hoverButtonSize),
    );
    hasCustomHover = true;
  }

  return { hasCustomHover, vars };
}

/**
 * Checks whether a GameThemeConfig has Glassmorphism enabled.
 */
export function isGlassTheme(theme?: GameThemeConfig): boolean {
  if (!theme) return false;
  return Boolean(
    theme.glassmorphism || theme.preset === 'glass_frost' || theme.preset === 'glass_aurora',
  );
}

/**
 * Returns frosted-glass CSS properties for surfaces when Glassmorphism is enabled
 * (either via the active Game Theme or a per-widget glassmorphism toggle).
 */
export function getGlassSurfaceCssProps(
  isDark: boolean,
  baseColor?: string,
  blurPx = 14,
): {
  backgroundColor: string;
  backdropFilter: string;
  WebkitBackdropFilter: string;
  borderColor: string;
  boxShadow: string;
} {
  const safeBlur = Math.max(4, Math.min(32, Math.round(blurPx)));
  const filter = `blur(${safeBlur}px) saturate(165%)`;
  const fill = baseColor
    ? `color-mix(in srgb, ${baseColor} ${isDark ? 32 : 58}%, transparent)`
    : isDark
      ? 'rgba(255, 255, 255, 0.09)'
      : 'rgba(255, 255, 255, 0.56)';
  return {
    backgroundColor: fill,
    backdropFilter: filter,
    WebkitBackdropFilter: filter,
    borderColor: isDark ? 'rgba(255, 255, 255, 0.20)' : 'rgba(255, 255, 255, 0.72)',
    boxShadow: isDark
      ? '0 8px 32px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.16)'
      : '0 8px 30px rgba(15, 23, 42, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.85)',
  };
}

/**
 * Returns an atmospheric radial gradient backdrop for Glassmorphism game themes so
 * frosted panels visibly refract color and depth even without a custom background image.
 */
export function getGlassStageBackdrop(theme: GameThemeConfig): string | undefined {
  if (!isGlassTheme(theme)) return undefined;
  const dark = isDarkGameTheme(theme);
  if (dark) {
    return `radial-gradient(circle at 14% 18%, color-mix(in srgb, ${theme.accentColor} 36%, transparent) 0%, transparent 48%), radial-gradient(circle at 86% 22%, rgba(139, 92, 246, 0.34) 0%, transparent 50%), radial-gradient(circle at 52% 88%, rgba(14, 165, 233, 0.26) 0%, transparent 52%), ${theme.backgroundColor}`;
  }
  return `radial-gradient(circle at 16% 18%, color-mix(in srgb, ${theme.accentColor} 30%, transparent) 0%, transparent 50%), radial-gradient(circle at 84% 16%, rgba(236, 72, 153, 0.24) 0%, transparent 48%), radial-gradient(circle at 50% 88%, rgba(56, 189, 248, 0.28) 0%, transparent 54%), ${theme.backgroundColor}`;
}

export interface CardTextAlignStyles {
  align: 'left' | 'center' | 'right';
  textClass: 'text-left' | 'text-center' | 'text-right';
  itemsClass: 'items-start' | 'items-center' | 'items-end';
  justifyClass: 'justify-start' | 'justify-center' | 'justify-end';
  ctaJustifyClass: 'justify-center' | 'justify-end';
  cssTextAlign: 'left' | 'center' | 'right';
  cssJustifyContent: 'flex-start' | 'center' | 'flex-end';
  cssCtaJustifyContent: 'center' | 'flex-end';
}

/**
 * Maps WidgetProps.textAlign ('left' | 'center' | 'right') to consistent alignment
 * classes and CSS properties for Portrait Photo Cards and Data List cards.
 * Keeps the Portrait Photo Card action link right-aligned on 'left' (and 'right')
 * and centered when 'center' is explicitly chosen.
 */
export function getCardTextAlignStyles(
  align?: 'left' | 'center' | 'right',
): CardTextAlignStyles {
  if (align === 'center') {
    return {
      align: 'center',
      textClass: 'text-center',
      itemsClass: 'items-center',
      justifyClass: 'justify-center',
      ctaJustifyClass: 'justify-center',
      cssTextAlign: 'center',
      cssJustifyContent: 'center',
      cssCtaJustifyContent: 'center',
    };
  }
  if (align === 'right') {
    return {
      align: 'right',
      textClass: 'text-right',
      itemsClass: 'items-end',
      justifyClass: 'justify-end',
      ctaJustifyClass: 'justify-end',
      cssTextAlign: 'right',
      cssJustifyContent: 'flex-end',
      cssCtaJustifyContent: 'flex-end',
    };
  }
  return {
    align: 'left',
    textClass: 'text-left',
    itemsClass: 'items-start',
    justifyClass: 'justify-start',
    ctaJustifyClass: 'justify-end',
    cssTextAlign: 'left',
    cssJustifyContent: 'flex-start',
    cssCtaJustifyContent: 'flex-end',
  };
}

/**
 * Returns the horizontal fade-to-transparent CSS mask gradient used on the
 * Gradient Fade Banner Row card photo so it blends smoothly into any card surface.
 */
export function getGradientBannerMaskCss(): string {
  return 'linear-gradient(to right, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 1) 54%, rgba(0, 0, 0, 0.48) 80%, rgba(0, 0, 0, 0) 100%)';
}

const IMAGE_LIKE_KEY_PATTERN = /(image|photo|portrait|avatar|logo|icon|banner|cover|thumb|url)$/i;

const VERBOSE_KEY_PATTERN = /(bio|description|notes|summary|story|lore)$/i;

/**
 * Extracts detail items for Square Profile Grid and Gradient Fade Banner Row cards.
 * Uses explicit `itemDetailFields` when configured; otherwise gracefully auto-picks
 * up to `autoLimit` concise scalar fields (excluding id, image keys, and already-shown header keys)
 * so the layout looks populated and balanced out of the box.
 */
export function getProfileCardDetailItems(
  record: DataRecord,
  detailSpec: string | undefined,
  excludeKeys: Array<string | undefined>,
  monetaryConfig?: MonetaryConfig,
  autoLimit = 6,
): ExtractedRowDetailItem[] {
  const explicit = extractRowDetailItems(record, detailSpec, monetaryConfig);
  if (String(detailSpec ?? '').trim()) {
    return explicit;
  }
  const excluded = new Set(
    excludeKeys
      .map((k) => (k ?? '').trim())
      .filter(Boolean)
      .concat(['id']),
  );
  const shortKeys: string[] = [];
  const secondaryKeys: string[] = [];
  for (const key of Object.keys(record)) {
    if (excluded.has(key) || IMAGE_LIKE_KEY_PATTERN.test(key)) continue;
    const raw = record[key];
    if (raw == null || typeof raw === 'object') continue;
    const str = String(raw).trim();
    if (!str || str.startsWith('asset:') || str.startsWith('data:') || str.startsWith('http')) {
      continue;
    }
    const isInternalId = /Id$/i.test(key);
    const isVerbose = VERBOSE_KEY_PATTERN.test(key) || str.length > 32;
    if (isVerbose || isInternalId) {
      secondaryKeys.push(key);
    } else {
      shortKeys.push(key);
    }
  }
  const autoKeys = [...shortKeys, ...secondaryKeys].slice(0, autoLimit);
  if (autoKeys.length === 0) return [];
  return extractRowDetailItems(record, autoKeys.join(', '), monetaryConfig);
}

export interface ResolvedCardSurfaceColors {
  cardBgColor: string;
  cardTextColor: string;
  hasCustomCardBg: boolean;
}

/**
 * Resolves the background and foreground text color for Data List / Item Grid cards.
 * Supports dedicated `itemCardBgColor` (leaving the outer grid wrapper transparent)
 * with automatic WCAG contrast ink when `textColor` is not explicitly set.
 * For frameless photo+bar layouts (`wide_photo_bars`), defaults
 * the label bars to matte charcoal `#24262b` with crisp white text.
 */
export function resolveCardSurfaceColors(
  props: Pick<WidgetProps, 'itemCardBgColor' | 'bgColor' | 'textColor'>,
  themeSurfaceColor: string,
  themeTextColor: string,
  isBarLayout: boolean | string = false,
): ResolvedCardSurfaceColors {
  const customCardBg = (props.itemCardBgColor ?? '').trim();
  const widgetBg = (props.bgColor ?? '').trim();
  const explicitText = (props.textColor ?? '').trim();

  if (isBarLayout) {
    const defaultDarkBg = typeof isBarLayout === 'string' && isBarLayout.trim() ? isBarLayout.trim() : '#24262b';
    const cardBgColor = customCardBg || widgetBg || defaultDarkBg;
    const cardTextColor = explicitText || getContrastTextColor(cardBgColor);
    return {
      cardBgColor,
      cardTextColor,
      hasCustomCardBg: Boolean(customCardBg || widgetBg),
    };
  }

  const cardBgColor = customCardBg || widgetBg || themeSurfaceColor;
  const cardTextColor =
    explicitText || (customCardBg ? getContrastTextColor(customCardBg) : themeTextColor);
  return {
    cardBgColor,
    cardTextColor,
    hasCustomCardBg: Boolean(customCardBg),
  };
}

/**
 * Joins editorial eyebrow segments (e.g. Group Name + Position) with a clean
 * ` | ` separator, removing blank and case-insensitive duplicate segments.
 */
export function buildSplitBannerEyebrow(
  subtitle?: string | null,
  badge?: string | null,
  meta?: string | null,
): string {
  const seen = new Set<string>();
  const parts: string[] = [];
  for (const raw of [subtitle, badge, meta]) {
    const cleaned = String(raw ?? '').trim();
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    parts.push(cleaned);
  }
  return parts.join(' | ');
}

export interface VerticalPosterTypography {
  titleCqw: number;
  subtitleCqw: number;
  positionCqw: number;
  titleFontCss: string;
  subtitleFontCss: string;
  positionFontCss: string;
}

function measureUprightVerticalUnits(text: string): number {
  const cleaned = String(text ?? '').trim();
  if (!cleaned) return 1;
  let units = 0;
  for (const ch of cleaned) {
    units += /\s/.test(ch) ? 0.58 : 1.12;
  }
  return Math.max(1, units);
}

/**
 * Computes responsive container-query font sizes for the `vertical_typo_poster`
 * card layout (`2:3` aspect ratio) so upright vertical titles and secondary
 * vertical labels scale cleanly with both card width and text length without clipping.
 */
export function computeVerticalPosterTypography(
  title: string,
  _subtitle?: string | null,
  compactPreview = false,
): VerticalPosterTypography {
  const titleUnits = measureUprightVerticalUnits(title);
  const titleCqw = Number(Math.max(4.4, Math.min(10.6, 114 / titleUnits)).toFixed(2));
  const positionCqw = 5.2;
  const subtitleCqw = positionCqw;

  const titleMin = compactPreview ? 6.5 : 8.5;
  const titleMax = compactPreview ? 15 : 28;
  const posMin = compactPreview ? 6 : 8.5;
  const posMax = compactPreview ? 11 : 15;
  const labelFontCss = `clamp(${posMin}px, ${positionCqw}cqw, ${posMax}px)`;

  return {
    titleCqw,
    subtitleCqw,
    positionCqw,
    titleFontCss: `clamp(${titleMin}px, ${titleCqw}cqw, ${titleMax}px)`,
    subtitleFontCss: labelFontCss,
    positionFontCss: labelFontCss,
  };
}

export interface AutoFitFontResult {
  fontSizePx: number;
  needsWrap: boolean;
}

/**
 * Pure heuristic font-size calculator for card layout text that scales text down
 * proportionally when it exceeds the available width, clamping at `minPx` and
 * signaling `needsWrap` if even `minPx` would still overflow a single line.
 */
export function computeAutoFitFontSize(
  text: string,
  maxPx: number,
  minPx: number,
  availableWidthPx: number,
  options?: { uppercase?: boolean; letterSpacingEm?: number; charWidthRatio?: number },
): AutoFitFontResult {
  const safeMax = Math.max(6, Number.isFinite(maxPx) ? maxPx : 14);
  const safeMin = Math.max(6, Math.min(safeMax, Number.isFinite(minPx) ? minPx : 9));
  const trimmed = (text ?? '').trim();
  if (!trimmed || !Number.isFinite(availableWidthPx) || availableWidthPx <= 0) {
    return { fontSizePx: safeMax, needsWrap: false };
  }
  const baseRatio = options?.charWidthRatio ?? (options?.uppercase ? 0.68 : 0.58);
  const tracking = Math.max(0, options?.letterSpacingEm ?? 0);
  const charFactor = baseRatio + tracking;
  const estimatedAtMax = trimmed.length * safeMax * charFactor;
  if (estimatedAtMax <= availableWidthPx) {
    return { fontSizePx: safeMax, needsWrap: false };
  }
  const idealPx = availableWidthPx / (trimmed.length * charFactor);
  const snappedPx = Math.floor(idealPx * 2) / 2;
  if (snappedPx >= safeMin) {
    return { fontSizePx: Math.min(safeMax, snappedPx), needsWrap: false };
  }
  return { fontSizePx: safeMin, needsWrap: true };
}

// ============================================================
// Reference-Safe Array & Dictionary Renaming
// ============================================================

export function sanitizeDataIdentifier(raw: string): string {
  return raw
    .trim()
    .replace(/[^a-zA-Z0-9_]/g, '_')
    .replace(/^(\d)/, '_$1');
}

function escapeRegExpLiteral(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function deepRewriteProjectStrings<T>(
  node: T,
  transformString: (value: string, key?: string) => string,
  currentKey?: string,
): T {
  if (typeof node === 'string') {
    if (node.startsWith('data:')) return node;
    return transformString(node, currentKey) as unknown as T;
  }
  if (Array.isArray(node)) {
    let changed = false;
    const mapped = node.map((item) => {
      const next = deepRewriteProjectStrings(
        item,
        transformString,
        typeof item === 'string' ? currentKey : undefined,
      );
      if (next !== item) changed = true;
      return next;
    });
    return (changed ? mapped : node) as unknown as T;
  }
  if (node && typeof node === 'object') {
    const record = node as Record<string, unknown>;
    let changed = false;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(record)) {
      const next = deepRewriteProjectStrings(v, transformString, k);
      if (next !== v) changed = true;
      out[k] = next;
    }
    return (changed ? out : node) as T;
  }
  return node;
}

export interface RenameDataContainerResult {
  ok: boolean;
  project: GameProject;
  newName?: string;
  updatedRefs: number;
  error?: string;
}

/**
 * Renames an array key in `project.data.arrays` while preserving key ordering
 * and automatically updating references across scenes, widgets, prefabs, events,
 * achievements, and dialogue scripts.
 */
export function renameProjectArray(
  project: GameProject,
  oldName: string,
  rawNewName: string,
): RenameDataContainerResult {
  if (!(oldName in project.data.arrays)) {
    return { ok: false, project, updatedRefs: 0, error: `Array "${oldName}" was not found.` };
  }
  const clean = sanitizeDataIdentifier(rawNewName);
  if (!clean) {
    return {
      ok: false,
      project,
      updatedRefs: 0,
      error: 'Enter a valid name using letters, numbers, or underscores.',
    };
  }
  if (clean === oldName) {
    return { ok: true, project, newName: oldName, updatedRefs: 0 };
  }
  if (clean in project.data.arrays) {
    return {
      ok: false,
      project,
      updatedRefs: 0,
      error: `An array named "${clean}" already exists.`,
    };
  }

  // Rebuild arrays map in original key order
  const nextArrays: Record<string, DataRecord[]> = {};
  for (const [k, v] of Object.entries(project.data.arrays)) {
    nextArrays[k === oldName ? clean : k] = v;
  }

  const escaped = escapeRegExpLiteral(oldName);
  const pathPattern = new RegExp(`(?<![A-Za-z0-9_])arrays\\.${escaped}(?![A-Za-z0-9_])`, 'g');
  const countPattern = new RegExp(`(?<![A-Za-z0-9_])count\\(\\s*${escaped}\\s*\\)`, 'g');

  let updatedRefs = 0;
  const rewrite = (value: string, key?: string): string => {
    if (
      (key === 'arrayName' ||
        key === 'dataSource' ||
        key === 'targetArrayName' ||
        key === 'sourceArrays' ||
        key === 'extraDataSources' ||
        key === 'optionsExtraDataSources') &&
      value === oldName
    ) {
      updatedRefs += 1;
      return clean;
    }
    let next = value;
    next = next.replace(pathPattern, () => {
      updatedRefs += 1;
      return `arrays.${clean}`;
    });
    next = next.replace(countPattern, () => {
      updatedRefs += 1;
      return `count(${clean})`;
    });
    return next;
  };

  let nextArrayRowGroups = project.arrayRowGroups;
  if (project.arrayRowGroups && oldName in project.arrayRowGroups) {
    const rebuiltGroups: Record<string, ArrayRowGroupingConfig> = {};
    for (const [gk, gv] of Object.entries(project.arrayRowGroups)) {
      rebuiltGroups[gk === oldName ? clean : gk] = gv;
    }
    nextArrayRowGroups = rebuiltGroups;
  }

  const nextProject: GameProject = {
    ...project,
    data: {
      ...project.data,
      arrays: nextArrays,
    },
    ...(nextArrayRowGroups ? { arrayRowGroups: nextArrayRowGroups } : {}),
    scenes: deepRewriteProjectStrings(project.scenes, rewrite),
    globalEvents: deepRewriteProjectStrings(project.globalEvents, rewrite),
    prefabs: deepRewriteProjectStrings(project.prefabs, rewrite),
    achievements: project.achievements
      ? deepRewriteProjectStrings(project.achievements, rewrite)
      : project.achievements,
    dialogueScripts: project.dialogueScripts
      ? deepRewriteProjectStrings(project.dialogueScripts, rewrite)
      : project.dialogueScripts,
  };

  return {
    ok: true,
    project: nextProject,
    newName: clean,
    updatedRefs,
  };
}

/**
 * Duplicates an entire project array (`project.data.arrays[sourceName]`),
 * generating a unique `<sourceName>_copy` identifier, deep-cloning all rows,
 * cloning its `arrayRowGroups` config (if present), and inserting the copy
 * immediately after `sourceName` to preserve sidebar order.
 */
export function duplicateProjectArray(
  project: GameProject,
  sourceName: string,
): { ok: boolean; project: GameProject; newName?: string; error?: string } {
  if (!(sourceName in project.data.arrays)) {
    return { ok: false, project, error: `Array "${sourceName}" was not found.` };
  }

  let candidate = `${sourceName}_copy`;
  let suffix = 2;
  while (candidate in project.data.arrays) {
    candidate = `${sourceName}_copy_${suffix}`;
    suffix += 1;
  }

  const clonedRows: DataRecord[] = JSON.parse(
    JSON.stringify(project.data.arrays[sourceName] ?? []),
  );

  const nextArrays: Record<string, DataRecord[]> = {};
  for (const [k, v] of Object.entries(project.data.arrays)) {
    nextArrays[k] = v;
    if (k === sourceName) {
      nextArrays[candidate] = clonedRows;
    }
  }

  let nextArrayRowGroups = project.arrayRowGroups;
  if (project.arrayRowGroups && sourceName in project.arrayRowGroups) {
    const clonedGroup: ArrayRowGroupingConfig = JSON.parse(
      JSON.stringify(project.arrayRowGroups[sourceName]),
    );
    nextArrayRowGroups = {
      ...project.arrayRowGroups,
      [candidate]: clonedGroup,
    };
  }

  return {
    ok: true,
    newName: candidate,
    project: {
      ...project,
      data: {
        ...project.data,
        arrays: nextArrays,
      },
      ...(nextArrayRowGroups ? { arrayRowGroups: nextArrayRowGroups } : {}),
    },
  };
}

/**
 * Renames a field key across every row of `project.data.arrays[arrayName]` while
 * preserving key order and all member/item values, and automatically updates
 * widget props & event actions referencing that array's field.
 */
export function renameProjectArrayField(
  project: GameProject,
  arrayName: string,
  oldField: string,
  rawNewField: string,
): RenameDataContainerResult {
  const rows = project.data.arrays[arrayName];
  if (!Array.isArray(rows)) {
    return { ok: false, project, updatedRefs: 0, error: `Array "${arrayName}" was not found.` };
  }
  const from = oldField.trim();
  if (!from || from === 'id') {
    return {
      ok: false,
      project,
      updatedRefs: 0,
      error: 'The "id" field is required and cannot be renamed.',
    };
  }
  const clean = sanitizeDataIdentifier(rawNewField);
  if (!clean) {
    return {
      ok: false,
      project,
      updatedRefs: 0,
      error: 'Enter a valid field name using letters, numbers, or underscores.',
    };
  }
  if (clean === 'id') {
    return {
      ok: false,
      project,
      updatedRefs: 0,
      error: 'Cannot rename a field to "id" because it is reserved.',
    };
  }
  if (clean === from) {
    return { ok: true, project, newName: from, updatedRefs: 0 };
  }
  const hasConflict = rows.some((row) => row && typeof row === 'object' && clean in row);
  if (hasConflict) {
    return {
      ok: false,
      project,
      updatedRefs: 0,
      error: `A field named "${clean}" already exists in arrays.${arrayName}.`,
    };
  }

  const nextRows = renameFieldInArrayRecords(rows, from, clean);
  let updatedRefs = 0;

  const matchesArraySource = (src?: string): boolean => {
    if (!src) return false;
    const trimmed = src.trim();
    return trimmed === arrayName || trimmed === `arrays.${arrayName}`;
  };

  const rewriteDetailFields = (raw?: string): string | undefined => {
    if (!raw) return raw;
    let changed = false;
    const parts = raw.split(',').map((token) => {
      const trimmed = token.trim();
      if (!trimmed) return token;
      const colonIdx = trimmed.indexOf(':');
      if (colonIdx !== -1) {
        const labelPart = trimmed.slice(0, colonIdx).trim();
        const keyPart = trimmed.slice(colonIdx + 1).trim();
        if (keyPart === from) {
          changed = true;
          updatedRefs += 1;
          return `${labelPart}:${clean}`;
        }
        return trimmed;
      }
      if (trimmed === from) {
        changed = true;
        updatedRefs += 1;
        return clean;
      }
      return trimmed;
    });
    return changed ? parts.join(', ') : raw;
  };

  const singleFieldPropKeys = [
    'itemTitleKey',
    'itemSubtitleKey',
    'itemBadgeKey',
    'itemMetaKey',
    'itemImageKey',
    'itemQtyKey',
    'filterKey',
    'highlightKey',
    'clickSaveField',
    'sortByKey',
    'highlightRowKey',
  ] as const;

  const rewriteWidget = (widget: SceneWidget): SceneWidget => {
    let nextProps = widget.props;
    if (matchesArraySource(widget.props.dataSource)) {
      let propsMutated = false;
      const draft: WidgetProps = { ...widget.props };
      for (const propKey of singleFieldPropKeys) {
        if (draft[propKey] === from) {
          draft[propKey] = clean;
          updatedRefs += 1;
          propsMutated = true;
        }
      }
      if (draft.itemDetailFields) {
        const nextDetail = rewriteDetailFields(draft.itemDetailFields);
        if (nextDetail !== draft.itemDetailFields) {
          draft.itemDetailFields = nextDetail;
          propsMutated = true;
        }
      }
      if (Array.isArray(draft.tableColumns)) {
        let colsChanged = false;
        const nextCols = draft.tableColumns.map((col) => {
          if (col.key === from) {
            colsChanged = true;
            updatedRefs += 1;
            return { ...col, key: clean };
          }
          return col;
        });
        if (colsChanged) {
          draft.tableColumns = nextCols;
          propsMutated = true;
        }
      }
      if (propsMutated) nextProps = draft;
    }

    const nextChildren = widget.children ? widget.children.map(rewriteWidget) : widget.children;
    if (nextProps === widget.props && nextChildren === widget.children) return widget;
    return {
      ...widget,
      props: nextProps,
      ...(nextChildren ? { children: nextChildren } : {}),
    };
  };

  const boundWidgetIds = new Set<string>();
  const collectBoundWidgetIds = (widget: SceneWidget) => {
    if (matchesArraySource(widget.props.dataSource)) {
      boundWidgetIds.add(widget.id);
    }
    widget.children?.forEach(collectBoundWidgetIds);
  };
  project.scenes.forEach((sc) => sc.widgets.forEach(collectBoundWidgetIds));
  (project.prefabs ?? []).forEach((pf) => collectBoundWidgetIds(pf.rootWidget));

  const rewriteEvents = (events: GameEvent[]): GameEvent[] =>
    events.map((ev) => {
      let evChanged = false;
      const nextActions = ev.actions.map((act) => {
        if (
          act.type === 'set_widget_prop' &&
          act.propName === 'itemImageKey' &&
          act.targetWidgetId &&
          boundWidgetIds.has(act.targetWidgetId) &&
          (act.propValueExpr ?? '').trim() === from
        ) {
          updatedRefs += 1;
          evChanged = true;
          return { ...act, propValueExpr: clean };
        }
        if (!matchesArraySource(act.arrayName)) return act;
        let actChanged = false;
        const nextAct = { ...act };
        if (nextAct.itemField === from) {
          nextAct.itemField = clean;
          updatedRefs += 1;
          actChanged = true;
        }
        if (nextAct.matchField === from) {
          nextAct.matchField = clean;
          updatedRefs += 1;
          actChanged = true;
        }
        if (nextAct.recordTemplate && from in nextAct.recordTemplate) {
          const rebuiltTpl: Record<string, string> = {};
          for (const [tk, tv] of Object.entries(nextAct.recordTemplate)) {
            rebuiltTpl[tk === from ? clean : tk] = tv;
          }
          nextAct.recordTemplate = rebuiltTpl;
          updatedRefs += 1;
          actChanged = true;
        }
        if (actChanged) {
          evChanged = true;
          return nextAct;
        }
        return act;
      });
      return evChanged ? { ...ev, actions: nextActions } : ev;
    });

  const escapedArr = escapeRegExpLiteral(arrayName);
  const escapedField = escapeRegExpLiteral(from);
  const indexedPathPattern = new RegExp(
    `(?<![A-Za-z0-9_])arrays\\.${escapedArr}(\\.\\d+|\\[\\d+\\])\\.${escapedField}(?![A-Za-z0-9_])`,
    'g',
  );
  const rewriteString = (value: string): string =>
    value.replace(indexedPathPattern, (_match, idxPart: string) => {
      updatedRefs += 1;
      return `arrays.${arrayName}${idxPart}.${clean}`;
    });

  const updatedScenes = project.scenes.map((sc) => ({
    ...sc,
    widgets: sc.widgets.map(rewriteWidget),
    events: rewriteEvents(sc.events),
  }));
  const updatedGlobalEvents = rewriteEvents(project.globalEvents ?? []);
  const updatedPrefabs = (project.prefabs ?? []).map((pf) => ({
    ...pf,
    rootWidget: rewriteWidget(pf.rootWidget),
  }));

  let nextArrayRowGroups = project.arrayRowGroups;
  if (project.arrayRowGroups?.[arrayName]?.groupByField === from) {
    nextArrayRowGroups = {
      ...project.arrayRowGroups,
      [arrayName]: {
        ...project.arrayRowGroups[arrayName],
        groupByField: clean,
      },
    };
    updatedRefs += 1;
  }

  const nextProject: GameProject = {
    ...project,
    data: {
      ...project.data,
      arrays: {
        ...project.data.arrays,
        [arrayName]: nextRows,
      },
    },
    ...(nextArrayRowGroups ? { arrayRowGroups: nextArrayRowGroups } : {}),
    scenes: deepRewriteProjectStrings(updatedScenes, rewriteString),
    globalEvents: deepRewriteProjectStrings(updatedGlobalEvents, rewriteString),
    prefabs: deepRewriteProjectStrings(updatedPrefabs, rewriteString),
    achievements: project.achievements
      ? deepRewriteProjectStrings(project.achievements, rewriteString)
      : project.achievements,
    dialogueScripts: project.dialogueScripts
      ? deepRewriteProjectStrings(project.dialogueScripts, rewriteString)
      : project.dialogueScripts,
  };

  return {
    ok: true,
    project: nextProject,
    newName: clean,
    updatedRefs,
  };
}

/**
 * Renames a dictionary key in `project.data.dictionaries` while preserving key ordering
 * and automatically updating references across scenes, widgets, prefabs, events,
 * achievements, and dialogue scripts.
 */
export function renameProjectDictionary(
  project: GameProject,
  oldName: string,
  rawNewName: string,
): RenameDataContainerResult {
  if (!(oldName in project.data.dictionaries)) {
    return { ok: false, project, updatedRefs: 0, error: `Dictionary "${oldName}" was not found.` };
  }
  const clean = sanitizeDataIdentifier(rawNewName);
  if (!clean) {
    return {
      ok: false,
      project,
      updatedRefs: 0,
      error: 'Enter a valid name using letters, numbers, or underscores.',
    };
  }
  if (clean === oldName) {
    return { ok: true, project, newName: oldName, updatedRefs: 0 };
  }
  if (clean in project.data.dictionaries) {
    return {
      ok: false,
      project,
      updatedRefs: 0,
      error: `A dictionary named "${clean}" already exists.`,
    };
  }

  // Rebuild dictionaries map in original key order
  const nextDicts: Record<string, Record<string, DataRecord | PrimitiveValue>> = {};
  for (const [k, v] of Object.entries(project.data.dictionaries)) {
    nextDicts[k === oldName ? clean : k] = v;
  }

  const escaped = escapeRegExpLiteral(oldName);
  const pathPattern = new RegExp(`(?<![A-Za-z0-9_])dictionaries\\.${escaped}(?![A-Za-z0-9_])`, 'g');
  const lookupPattern = new RegExp(`(?<![A-Za-z0-9_])lookup:${escaped}(?=[:}\\s]|$)`, 'g');

  let updatedRefs = 0;
  const rewrite = (value: string, key?: string): string => {
    if (key === 'dictName' && value === oldName) {
      updatedRefs += 1;
      return clean;
    }
    let next = value;
    next = next.replace(pathPattern, () => {
      updatedRefs += 1;
      return `dictionaries.${clean}`;
    });
    next = next.replace(lookupPattern, () => {
      updatedRefs += 1;
      return `lookup:${clean}`;
    });
    return next;
  };

  const nextProject: GameProject = {
    ...project,
    data: {
      ...project.data,
      dictionaries: nextDicts,
    },
    scenes: deepRewriteProjectStrings(project.scenes, rewrite),
    globalEvents: deepRewriteProjectStrings(project.globalEvents, rewrite),
    prefabs: deepRewriteProjectStrings(project.prefabs, rewrite),
    achievements: project.achievements
      ? deepRewriteProjectStrings(project.achievements, rewrite)
      : project.achievements,
    dialogueScripts: project.dialogueScripts
      ? deepRewriteProjectStrings(project.dialogueScripts, rewrite)
      : project.dialogueScripts,
  };

  return {
    ok: true,
    project: nextProject,
    newName: clean,
    updatedRefs,
  };
}

/**
 * Pure immutable helper to move a single key to another key's position inside
 * a plain Record map (used for Project Arrays, Project Dictionaries, and Variables).
 */
export function reorderObjectKeys<T>(
  record: Record<string, T>,
  fromKey: string,
  toKey: string,
): Record<string, T> {
  const keys = Object.keys(record);
  const fromIdx = keys.indexOf(fromKey);
  const toIdx = keys.indexOf(toKey);
  if (fromIdx < 0 || toIdx < 0 || fromIdx === toIdx) return record;
  const nextKeys = [...keys];
  const [moved] = nextKeys.splice(fromIdx, 1);
  nextKeys.splice(toIdx, 0, moved);
  const nextRecord: Record<string, T> = {};
  for (const k of nextKeys) {
    nextRecord[k] = record[k];
  }
  return nextRecord;
}

/**
 * Pure immutable helper to auto-sort a Record map's keys A–Z or Z–A
 * using natural numeric-aware alphabetical order.
 */
export function sortObjectKeys<T>(
  record: Record<string, T>,
  direction: 'asc' | 'desc',
): Record<string, T> {
  const keys = Object.keys(record);
  if (keys.length <= 1) return record;
  const sorted = [...keys].sort((a, b) => {
    const cmp = a.localeCompare(b, undefined, { sensitivity: 'base', numeric: true });
    return direction === 'asc' ? cmp : -cmp;
  });
  const nextRecord: Record<string, T> = {};
  for (const k of sorted) {
    nextRecord[k] = record[k];
  }
  return nextRecord;
}

const RESERVED_TEMPLATE_TOKENS = new Set([
  'date',
  'formattedDate',
  'isoDate',
  'monthDay',
  'currentMonth',
  'currentDay',
  'currentYear',
  'time',
  'money',
  'formattedMoney',
  'playerAge',
]);

/**
 * Renames a variable key in `project.data.variables` while preserving key order
 * and automatically updating references across scenes, widgets, prefabs, events,
 * achievements, dialogue scripts, and offline progress settings.
 */
export function renameProjectVariable(
  project: GameProject,
  oldName: string,
  rawNewName: string,
): RenameDataContainerResult {
  if (!(oldName in project.data.variables)) {
    return { ok: false, project, updatedRefs: 0, error: `Variable "${oldName}" was not found.` };
  }
  const clean = sanitizeDataIdentifier(rawNewName);
  if (!clean) {
    return {
      ok: false,
      project,
      updatedRefs: 0,
      error: 'Enter a valid name using letters, numbers, or underscores.',
    };
  }
  if (clean === oldName) {
    return { ok: true, project, newName: oldName, updatedRefs: 0 };
  }
  if (clean in project.data.variables) {
    return {
      ok: false,
      project,
      updatedRefs: 0,
      error: `A variable named "${clean}" already exists.`,
    };
  }

  // Rebuild variables map in original key order
  const nextVariables: Record<string, PrimitiveValue> = {};
  for (const [k, v] of Object.entries(project.data.variables)) {
    nextVariables[k === oldName ? clean : k] = v;
  }

  const escaped = escapeRegExpLiteral(oldName);
  const varPathPattern = new RegExp(`(?<![A-Za-z0-9_])variables\\.${escaped}(?![A-Za-z0-9_])`, 'g');
  const bareTemplatePattern = RESERVED_TEMPLATE_TOKENS.has(oldName)
    ? null
    : new RegExp(`\\{\\{\\s*${escaped}\\s*\\}\\}`, 'g');

  let updatedRefs = 0;
  const rewrite = (value: string, key?: string): string => {
    if (key === 'targetVariable' && (value === oldName || value === `variables.${oldName}`)) {
      updatedRefs += 1;
      return value.startsWith('variables.') ? `variables.${clean}` : clean;
    }
    let next = value;
    next = next.replace(varPathPattern, () => {
      updatedRefs += 1;
      return `variables.${clean}`;
    });
    if (bareTemplatePattern) {
      next = next.replace(bareTemplatePattern, () => {
        updatedRefs += 1;
        return `{{${clean}}}`;
      });
    }
    return next;
  };

  const nextProject: GameProject = {
    ...project,
    data: {
      ...project.data,
      variables: nextVariables,
    },
    scenes: deepRewriteProjectStrings(project.scenes, rewrite),
    globalEvents: deepRewriteProjectStrings(project.globalEvents ?? [], rewrite),
    prefabs: deepRewriteProjectStrings(project.prefabs ?? [], rewrite),
    achievements: project.achievements
      ? deepRewriteProjectStrings(project.achievements, rewrite)
      : project.achievements,
    dialogueScripts: project.dialogueScripts
      ? deepRewriteProjectStrings(project.dialogueScripts, rewrite)
      : project.dialogueScripts,
    offlineProgress: project.offlineProgress
      ? deepRewriteProjectStrings(project.offlineProgress, rewrite)
      : project.offlineProgress,
  };

  return {
    ok: true,
    project: nextProject,
    newName: clean,
    updatedRefs,
  };
}

export interface UpdateMatchingArrayRecordsParams {
  matchField?: string;
  matchValue?: string;
  itemField: string;
  op: 'set' | 'add' | 'multiply';
  minVal?: number;
  maxVal?: number;
  resolveValue: (row: DataRecord) => string;
}

/**
 * Pure immutable helper that updates a single field on rows matching
 * `matchField === matchValue` (or all rows if `matchField` is empty).
 * Supports `set`, `add`, and `multiply` operations while preserving
 * string/boolean/number types safely, plus optional `minVal` / `maxVal` clamping.
 */
export function updateMatchingArrayRecords(
  list: DataRecord[],
  params: UpdateMatchingArrayRecordsParams,
): DataRecord[] {
  const matchField = (params.matchField ?? '').trim();
  const targetField = params.itemField.trim();
  if (!targetField || list.length === 0) return list;

  return list.map((row) => {
    if (matchField && String(row[matchField] ?? '') !== String(params.matchValue ?? '')) {
      return row;
    }
    const resolvedVal = params.resolveValue(row);
    const nextRow: DataRecord = { ...row };
    const existingVal = row[targetField];
    const curNum = Number(existingVal ?? 0);
    const valNum = Number(resolvedVal);

    if (params.op === 'add' && Number.isFinite(valNum)) {
      const nextNum = (Number.isFinite(curNum) ? curNum : 0) + valNum;
      nextRow[targetField] = applyActionNumericLimits(nextNum, params.minVal, params.maxVal, false);
    } else if (params.op === 'multiply' && Number.isFinite(valNum)) {
      const nextNum = Math.round((Number.isFinite(curNum) ? curNum : 0) * valNum * 100) / 100;
      nextRow[targetField] = applyActionNumericLimits(nextNum, params.minVal, params.maxVal, false);
    } else {
      const trimmed = resolvedVal.trim();
      if (typeof existingVal === 'boolean' && (trimmed === 'true' || trimmed === 'false')) {
        nextRow[targetField] = trimmed === 'true';
      } else if (
        trimmed !== '' &&
        Number.isFinite(valNum) &&
        typeof existingVal !== 'string'
      ) {
        nextRow[targetField] = applyActionNumericLimits(valNum, params.minVal, params.maxVal, false);
      } else {
        nextRow[targetField] = resolvedVal;
      }
    }
    return nextRow;
  });
}

/**
 * Strips common path prefixes (`item.`, `arrays.<name>.`) and resolves a field
 * from a DataRecord using exact match, case-insensitive match, or normalized
 * alphanumeric fallback (so `'Dance'` / `'Dance Score'` matches `'dance'` / `'danceScore'`).
 */
export function resolveSortableRecordValue(
  row: DataRecord | undefined | null,
  rawKey: string,
): unknown {
  if (!row || typeof row !== 'object') return undefined;
  let cleaned = String(rawKey ?? '').trim();
  if (!cleaned) return undefined;
  if (cleaned.startsWith('item.')) {
    cleaned = cleaned.slice('item.'.length).trim();
  } else if (cleaned.startsWith('arrays.')) {
    const segs = cleaned.split('.');
    if (segs.length >= 3) cleaned = segs.slice(2).join('.').trim();
  }
  if (!cleaned) return undefined;
  if (cleaned in row && row[cleaned] !== undefined) {
    return row[cleaned];
  }
  const lower = cleaned.toLowerCase();
  const keys = Object.keys(row);
  const ciMatch = keys.find((k) => k.toLowerCase() === lower);
  if (ciMatch !== undefined && row[ciMatch] !== undefined) {
    return row[ciMatch];
  }
  const norm = lower.replace(/[^a-z0-9]/g, '');
  if (norm) {
    const normMatch = keys.find((k) => k.toLowerCase().replace(/[^a-z0-9]/g, '') === norm);
    if (normMatch !== undefined && row[normMatch] !== undefined) {
      return row[normMatch];
    }
  }
  return undefined;
}

/** Returns true when a sort field points to a dynamic runtime variable or dictionary. */
export function isDynamicSortExpression(rawSortByKey?: string): boolean {
  const raw = String(rawSortByKey ?? '').trim();
  if (!raw) return false;
  return (
    raw.includes('{{') ||
    raw.startsWith('variables.') ||
    raw.startsWith('dictionaries.') ||
    raw.startsWith('settings.') ||
    raw.startsWith('lookup:')
  );
}

/**
 * Resolves effective sort direction for list/grid/table widgets.
 * - Explicit `'asc'` / `'desc'` is always honored.
 * - `data_table` defaults to `'desc'` (High → Low).
 * - Dynamic variable sorts on `data_list` / `item_grid` default to `'desc'` (High → Low)
 *   so Dropdown-driven leaderboards rank highest points first automatically.
 */
export function resolveWidgetSortDirection(
  sortDirection?: 'asc' | 'desc' | string,
  sortByKey?: string,
  widgetType?: string,
): 'asc' | 'desc' {
  if (sortDirection === 'asc') return 'asc';
  if (sortDirection === 'desc') return 'desc';
  if (widgetType === 'data_table') return 'desc';
  if (isDynamicSortExpression(sortByKey)) return 'desc';
  return 'asc';
}

/**
 * Pure immutable sorter for DataRecord arrays supporting both natural
 * case-insensitive text sorting (A-Z / Z-A) and numeric sorting (Low-High / High-Low).
 */
export function sortArrayRecords(
  list: DataRecord[],
  sortByKey?: string,
  direction: 'asc' | 'desc' = 'asc',
): DataRecord[] {
  const key = (sortByKey ?? '').trim();
  if (!key || !Array.isArray(list) || list.length <= 1) return list;
  const dir = direction === 'desc' ? -1 : 1;

  const parseSortableNum = (v: unknown): number => {
    if (typeof v === 'number') return v;
    const cleaned = String(v).replace(/,/g, '').trim();
    if (!cleaned) return Number.NaN;
    return Number(cleaned);
  };

  return [...list].sort((a, b) => {
    const av = resolveSortableRecordValue(a, key);
    const bv = resolveSortableRecordValue(b, key);
    const aEmpty = av === undefined || av === null || av === '';
    const bEmpty = bv === undefined || bv === null || bv === '';
    if (aEmpty && bEmpty) return 0;
    if (aEmpty) return 1;
    if (bEmpty) return -1;

    const aNum = parseSortableNum(av);
    const bNum = parseSortableNum(bv);
    const bothNumeric =
      typeof av !== 'boolean' &&
      typeof bv !== 'boolean' &&
      String(av).trim() !== '' &&
      String(bv).trim() !== '' &&
      Number.isFinite(aNum) &&
      Number.isFinite(bNum);

    if (bothNumeric) {
      return (aNum - bNum) * dir;
    }
    return String(av).localeCompare(String(bv), undefined, {
      numeric: true,
      sensitivity: 'base',
    }) * dir;
  });
}

export interface IndexedArrayRow {
  row: DataRecord;
  rowIdx: number;
}

export interface ArrayRowFolderSection {
  id: string;
  label: string;
  isUngrouped: boolean;
  isManualFolder: boolean;
  items: IndexedArrayRow[];
}

export const UNGROUPED_ROW_FOLDER_ID = '__ungrouped__';

export function getDefaultArrayRowGrouping(): ArrayRowGroupingConfig {
  return {
    mode: 'none',
    folders: [],
    rowFolderMap: {},
  };
}

/**
 * Computes a stable editor-only key for an array row item so manual folder assignments
 * survive row filtering/reordering without adding extra fields to game data.
 */
export function getArrayRowStableKey(row: DataRecord, rowIdx: number): string {
  const rawId = row?.id;
  if (rawId !== undefined && rawId !== null && String(rawId).trim() !== '') {
    return String(rawId).trim();
  }
  return `__idx_${rowIdx}`;
}

export function pickDefaultGroupByField(rows: DataRecord[]): string {
  const keys = Array.from(
    new Set(rows.flatMap((r) => (r && typeof r === 'object' ? Object.keys(r) : []))),
  ).filter(
    (k) =>
      k !== 'id' &&
      !/photo|banner|image|avatar|icon|poster|sprite|portrait|backdrop|thumb|cover|picture|img/i.test(
        k,
      ),
  );
  const preferred = ['group', 'category', 'role', 'type', 'class', 'rarity', 'faction', 'tier', 'status'];
  for (const p of preferred) {
    const match = keys.find((k) => k.toLowerCase() === p);
    if (match) return match;
  }
  return keys[0] ?? '';
}

export function createArrayRowFolder(
  config: ArrayRowGroupingConfig | undefined,
  rawName: string,
  folderId: string,
): { ok: boolean; config: ArrayRowGroupingConfig; folder?: ArrayRowFolder; error?: string } {
  const base: ArrayRowGroupingConfig = config
    ? {
        ...config,
        folders: [...(config.folders ?? [])],
        rowFolderMap: { ...(config.rowFolderMap ?? {}) },
      }
    : getDefaultArrayRowGrouping();
  const cleanName = rawName.trim().slice(0, 60);
  if (!cleanName) {
    return { ok: false, config: base, error: 'Enter a folder name.' };
  }
  const dup = base.folders.some((f) => f.name.trim().toLowerCase() === cleanName.toLowerCase());
  if (dup) {
    return { ok: false, config: base, error: `A folder named "${cleanName}" already exists.` };
  }
  const folder: ArrayRowFolder = { id: folderId, name: cleanName };
  return {
    ok: true,
    folder,
    config: {
      ...base,
      mode: 'manual',
      folders: [...base.folders, folder],
    },
  };
}

export function renameArrayRowFolder(
  config: ArrayRowGroupingConfig | undefined,
  folderId: string,
  rawName: string,
): { ok: boolean; config: ArrayRowGroupingConfig; error?: string } {
  const base: ArrayRowGroupingConfig = config
    ? {
        ...config,
        folders: [...(config.folders ?? [])],
        rowFolderMap: { ...(config.rowFolderMap ?? {}) },
      }
    : getDefaultArrayRowGrouping();
  const cleanName = rawName.trim().slice(0, 60);
  if (!cleanName) {
    return { ok: false, config: base, error: 'Folder name cannot be empty.' };
  }
  const target = base.folders.find((f) => f.id === folderId);
  if (!target) {
    return { ok: false, config: base, error: 'Folder not found.' };
  }
  const dup = base.folders.some(
    (f) => f.id !== folderId && f.name.trim().toLowerCase() === cleanName.toLowerCase(),
  );
  if (dup) {
    return { ok: false, config: base, error: `A folder named "${cleanName}" already exists.` };
  }
  return {
    ok: true,
    config: {
      ...base,
      folders: base.folders.map((f) => (f.id === folderId ? { ...f, name: cleanName } : f)),
    },
  };
}

export function deleteArrayRowFolder(
  config: ArrayRowGroupingConfig | undefined,
  folderId: string,
): ArrayRowGroupingConfig {
  const base: ArrayRowGroupingConfig = config
    ? {
        ...config,
        folders: [...(config.folders ?? [])],
        rowFolderMap: { ...(config.rowFolderMap ?? {}) },
      }
    : getDefaultArrayRowGrouping();
  const nextMap: Record<string, string> = {};
  for (const [rowKey, fId] of Object.entries(base.rowFolderMap)) {
    if (fId !== folderId) nextMap[rowKey] = fId;
  }
  return {
    ...base,
    folders: base.folders.filter((f) => f.id !== folderId),
    rowFolderMap: nextMap,
  };
}

export function assignArrayRowToFolder(
  config: ArrayRowGroupingConfig | undefined,
  rowKey: string,
  folderId: string | null | undefined,
): ArrayRowGroupingConfig {
  const base: ArrayRowGroupingConfig = config
    ? {
        ...config,
        folders: [...(config.folders ?? [])],
        rowFolderMap: { ...(config.rowFolderMap ?? {}) },
      }
    : getDefaultArrayRowGrouping();
  const nextMap = { ...base.rowFolderMap };
  const cleanFolder = (folderId ?? '').trim();
  if (!cleanFolder || cleanFolder === UNGROUPED_ROW_FOLDER_ID) {
    delete nextMap[rowKey];
  } else if (base.folders.some((f) => f.id === cleanFolder)) {
    nextMap[rowKey] = cleanFolder;
  }
  return {
    ...base,
    rowFolderMap: nextMap,
  };
}

/**
 * Captures each row's current trimmed value for a given fieldKey, keyed by its
 * stable row key. Used by the editor in `Group by Field` mode so editing the
 * grouped field does not immediately move/re-sort the row and steal input focus
 * until the user explicitly clicks Confirm.
 */
export function captureArrayFieldGroupSnapshot(
  rows: DataRecord[],
  fieldKey: string,
): Record<string, string> {
  const cleanField = fieldKey.trim();
  const snapshot: Record<string, string> = {};
  if (!cleanField) return snapshot;
  rows.forEach((row, idx) => {
    const stableKey = getArrayRowStableKey(row, idx);
    const raw = row?.[cleanField];
    snapshot[stableKey] = raw === undefined || raw === null ? '' : String(raw).trim();
  });
  return snapshot;
}

/**
 * Counts how many rows currently have a live field value that differs from the
 * locked folder snapshot (meaning the user edited the grouped field and can
 * click Confirm to re-sort folders).
 */
export function countStaleFieldGroupRows(
  rows: DataRecord[],
  fieldKey: string,
  snapshot: Record<string, string> | undefined,
): number {
  const cleanField = fieldKey.trim();
  if (!cleanField || !snapshot) return 0;
  let stale = 0;
  rows.forEach((row, idx) => {
    const stableKey = getArrayRowStableKey(row, idx);
    if (!Object.prototype.hasOwnProperty.call(snapshot, stableKey)) return;
    const raw = row?.[cleanField];
    const liveVal = raw === undefined || raw === null ? '' : String(raw).trim();
    if (liveVal !== snapshot[stableKey]) stale += 1;
  });
  return stale;
}

/**
 * Groups indexed array rows into collapsible folder sections for either
 * Manual Folders (`mode === 'manual'`) or Auto-Group by Field (`mode === 'field'`).
 */
export function groupIndexedArrayRows(
  indexedRows: IndexedArrayRow[],
  config: ArrayRowGroupingConfig | undefined,
  options?: {
    includeEmptyManualFolders?: boolean;
    fieldValueOverrides?: Record<string, string>;
  },
): ArrayRowFolderSection[] {
  if (!config || config.mode === 'none') return [];

  if (config.mode === 'manual') {
    const folders = config.folders ?? [];
    const map = config.rowFolderMap ?? {};
    const byFolderId = new Map<string, IndexedArrayRow[]>();
    folders.forEach((f) => byFolderId.set(f.id, []));
    const ungrouped: IndexedArrayRow[] = [];

    for (const item of indexedRows) {
      const key = getArrayRowStableKey(item.row, item.rowIdx);
      const assigned = map[key];
      if (assigned && byFolderId.has(assigned)) {
        byFolderId.get(assigned)!.push(item);
      } else {
        ungrouped.push(item);
      }
    }

    const sections: ArrayRowFolderSection[] = [];
    const includeEmpty = options?.includeEmptyManualFolders ?? true;
    for (const folder of folders) {
      const items = byFolderId.get(folder.id) ?? [];
      if (includeEmpty || items.length > 0) {
        sections.push({
          id: folder.id,
          label: folder.name,
          isUngrouped: false,
          isManualFolder: true,
          items,
        });
      }
    }
    if (ungrouped.length > 0 || sections.length === 0) {
      sections.push({
        id: UNGROUPED_ROW_FOLDER_ID,
        label: 'Ungrouped',
        isUngrouped: true,
        isManualFolder: false,
        items: ungrouped,
      });
    }
    return sections;
  }

  if (config.mode === 'field') {
    const fieldKey = (config.groupByField ?? '').trim();
    if (!fieldKey) return [];
    const overrides = options?.fieldValueOverrides;
    const buckets = new Map<string, IndexedArrayRow[]>();
    const ungrouped: IndexedArrayRow[] = [];

    for (const item of indexedRows) {
      const stableKey = getArrayRowStableKey(item.row, item.rowIdx);
      const raw =
        overrides && Object.prototype.hasOwnProperty.call(overrides, stableKey)
          ? overrides[stableKey]
          : item.row?.[fieldKey];
      const str = raw === undefined || raw === null ? '' : String(raw).trim();
      if (!str) {
        ungrouped.push(item);
      } else {
        const list = buckets.get(str);
        if (list) list.push(item);
        else buckets.set(str, [item]);
      }
    }

    const sortedLabels = Array.from(buckets.keys()).sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }),
    );
    const sections: ArrayRowFolderSection[] = sortedLabels.map((label) => ({
      id: `field:${fieldKey}:${label}`,
      label,
      isUngrouped: false,
      isManualFolder: false,
      items: buckets.get(label) ?? [],
    }));
    if (ungrouped.length > 0) {
      sections.push({
        id: UNGROUPED_ROW_FOLDER_ID,
        label: `No ${humanizeFieldKey(fieldKey)}`,
        isUngrouped: true,
        isManualFolder: false,
        items: ungrouped,
      });
    }
    return sections;
  }

  return [];
}

export interface DirectionalImageFadeOptions {
  bottom?: boolean;
  left?: boolean;
  right?: boolean;
  color?: string;
  strength?: number;
}

/**
 * Builds a layered CSS background string for directional gradient fades
 * (Bottom, Left, Right) over an Image / Photo widget or full-screen underlay.
 */
export function buildImageDirectionalFadeCss(opts: DirectionalImageFadeOptions): string {
  const layers: string[] = [];
  const color = (opts.color && opts.color.trim()) || '#0f172a';
  const strength = Math.max(15, Math.min(85, Math.round(opts.strength ?? 45)));

  if (opts.bottom) {
    layers.push(`linear-gradient(to top, ${color} 0%, transparent ${strength}%)`);
  }
  if (opts.left) {
    layers.push(`linear-gradient(to right, ${color} 0%, transparent ${strength}%)`);
  }
  if (opts.right) {
    layers.push(`linear-gradient(to left, ${color} 0%, transparent ${strength}%)`);
  }

  return layers.join(', ');
}

export interface DataListAlignLayoutResult {
  isFlexAligned: boolean;
  align: 'left' | 'center' | 'right';
  containerStyle: Record<string, string | number>;
  itemStyle: Record<string, string | number>;
}

/**
 * Computes container + item styles for multi-column Data List / Item Grid layouts
 * so cards preserve exact column widths while aligning Left, Center, or Right.
 */
export function getDataListAlignLayout(
  cols: number,
  gapPx: number,
  align?: 'left' | 'center' | 'right',
): DataListAlignLayoutResult {
  const resolvedAlign: 'left' | 'center' | 'right' =
    align === 'center' || align === 'right' ? align : 'left';
  const safeCols = Math.max(1, Math.min(MAX_CARD_COLUMNS, Math.round(cols || 1)));
  const safeGap = Math.max(0, Math.round(gapPx || 16));

  if (resolvedAlign === 'left' || safeCols <= 1) {
    return {
      isFlexAligned: false,
      align: resolvedAlign,
      containerStyle: {
        display: 'grid',
        gridTemplateColumns: `repeat(${safeCols}, minmax(0, 1fr))`,
        gap: `${safeGap}px`,
      },
      itemStyle: {},
    };
  }

  const totalGapPx = (safeCols - 1) * safeGap;
  const basisExpr = `calc((100% - ${totalGapPx}px) / ${safeCols})`;
  return {
    isFlexAligned: true,
    align: resolvedAlign,
    containerStyle: {
      display: 'flex',
      flexWrap: 'wrap',
      justifyContent: resolvedAlign === 'right' ? 'flex-end' : 'center',
      alignItems: 'stretch',
      gap: `${safeGap}px`,
    },
    itemStyle: {
      flex: `0 0 ${basisExpr}`,
      maxWidth: basisExpr,
      minWidth: 0,
    },
  };
}

export interface RadioSegmentedColors {
  activeBg: string;
  activeText: string;
  trackBg: string;
  trackBorder: string;
}

/**
 * Resolves accessible colors for a segmented-bar Radio Button Group
 * using the active game theme (or an optional custom highlight color).
 */
export function resolveRadioSegmentedColors(
  themeAccentColor: string,
  themeSurfaceColor: string,
  customActiveColor?: string,
  isDark?: boolean,
): RadioSegmentedColors {
  const activeBg = (customActiveColor && customActiveColor.trim()) || themeAccentColor || '#3b82f6';
  const activeText = getContrastTextColor(activeBg);
  const trackBg = themeSurfaceColor || (isDark ? '#1e293b' : '#f1f5f9');
  const trackBorder = isDark ? 'rgba(148,163,184,0.28)' : 'rgba(100,116,139,0.28)';
  return {
    activeBg,
    activeText,
    trackBg,
    trackBorder,
  };
}

function splitPlusOutsideQuotes(expr: string): string[] {
  const parts: string[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (quote) {
      current += ch;
      if (ch === quote && expr[i - 1] !== '\\') {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === '+') {
      parts.push(current.trim());
      current = '';
      continue;
    }
    current += ch;
  }
  parts.push(current.trim());
  return parts;
}

function resolveArrayOptionToken(
  rawToken: string,
  item: Record<string, unknown>,
  arrayName: string,
  state?: GameRuntimeState,
  project?: GameProject,
): string {
  const token = rawToken.trim();
  if (!token) return '';

  // Support global variable/dictionary tokens inside templates too
  if (
    state &&
    project &&
    (token.startsWith('variables.') || token.startsWith('dictionaries.') || token === 'money')
  ) {
    if (token === 'money') {
      const m = Number(state.data.variables.money ?? 0);
      return formatMoney(m, project.monetaryConfig);
    }
    const v = resolvePathValue(token, state, project);
    return v === undefined || v === null ? '' : String(v);
  }

  let fieldKey = token;
  if (fieldKey.startsWith('item.')) {
    fieldKey = fieldKey.slice(5);
  } else if (arrayName && fieldKey.startsWith(`arrays.${arrayName}.`)) {
    fieldKey = fieldKey.slice(`arrays.${arrayName}.`.length);
  } else if (fieldKey.startsWith('arrays.')) {
    // Allow arrays.<anyArray>.<field> gracefully
    const segments = fieldKey.split('.');
    if (segments.length >= 3) {
      fieldKey = segments.slice(2).join('.');
    }
  }

  if (fieldKey in item) {
    const val = item[fieldKey];
    return val === undefined || val === null ? '' : String(val);
  }
  // Case-insensitive fallback if user typed slightly different casing
  const lowerKey = fieldKey.toLowerCase();
  const matchedKey = Object.keys(item).find((k) => k.toLowerCase() === lowerKey);
  if (matchedKey) {
    const val = item[matchedKey];
    return val === undefined || val === null ? '' : String(val);
  }
  return '';
}

/**
 * Formats an Array record into a Dropdown display label.
 * Supports:
 * - Composite expressions: `(arrays.allIdols.groupAsal + arrays.allIdols.nama)` -> `aespa Karina`
 * - Custom separators: `arrays.allIdols.groupAsal + " - " + arrays.allIdols.nama` -> `aespa - Karina`
 * - Template tokens: `{{groupAsal}} {{nama}}` or `{{item.groupAsal}} ({{item.role}})`
 * - Single field names: `nama` or `arrays.allIdols.nama`
 */
export function formatSelectArrayItemLabel(
  item: Record<string, unknown>,
  template: string | undefined,
  arrayName: string,
  state?: GameRuntimeState,
  project?: GameProject,
): string {
  const raw = (template ?? '').trim();
  const fallbackLabel = () => {
    const preferred = ['name', 'nama', 'namaPanggung', 'stageName', 'title', 'label', 'id'];
    for (const k of preferred) {
      if (item[k] !== undefined && item[k] !== null && String(item[k]).trim() !== '') {
        return String(item[k]);
      }
    }
    for (const val of Object.values(item)) {
      if (typeof val === 'string' || typeof val === 'number') {
        const s = String(val).trim();
        if (s && !s.startsWith('data:image/') && !s.startsWith('asset:')) return s;
      }
    }
    return String(item.id ?? '');
  };

  if (!raw) return fallbackLabel();

  // 1. Mustache template format: {{groupAsal}} {{nama}} or {{arrays.allIdols.groupAsal}}
  if (raw.includes('{{')) {
    const rendered = raw
      .replace(/\{\{([^}]+)\}\}/g, (_, expr: string) =>
        resolveArrayOptionToken(expr, item, arrayName, state, project),
      )
      .replace(/\s{2,}/g, ' ')
      .trim();
    return rendered || fallbackLabel();
  }

  // Strip balanced outer parentheses if present, e.g. "(arrays.allIdols.groupAsal + arrays.allIdols.nama)"
  let expr = raw;
  while (expr.startsWith('(') && expr.endsWith(')')) {
    const inner = expr.slice(1, -1).trim();
    if (!inner) break;
    expr = inner;
  }

  // 2. Plus-joined expression format: arrays.allIdols.groupAsal + arrays.allIdols.nama
  if (expr.includes('+')) {
    const rawParts = splitPlusOutsideQuotes(expr);
    const resolvedParts: Array<{ text: string; isLiteral: boolean }> = [];
    for (const part of rawParts) {
      if (!part) continue;
      const isDoubleQuoted = part.length >= 2 && part.startsWith('"') && part.endsWith('"');
      const isSingleQuoted = part.length >= 2 && part.startsWith("'") && part.endsWith("'");
      if (isDoubleQuoted || isSingleQuoted) {
        resolvedParts.push({ text: part.slice(1, -1), isLiteral: true });
      } else {
        const val = resolveArrayOptionToken(part, item, arrayName, state, project);
        if (val !== '') {
          resolvedParts.push({ text: val, isLiteral: false });
        }
      }
    }
    let out = '';
    for (let i = 0; i < resolvedParts.length; i++) {
      const cur = resolvedParts[i];
      const prev = i > 0 ? resolvedParts[i - 1] : null;
      if (prev && !prev.isLiteral && !cur.isLiteral && out && !out.endsWith(' ') && !cur.text.startsWith(' ')) {
        out += ' ';
      }
      out += cur.text;
    }
    const clean = out.trim();
    return clean || fallbackLabel();
  }

  // 3. Single field reference (e.g. "nama" or "arrays.allIdols.nama")
  const singleResolved = resolveArrayOptionToken(expr, item, arrayName, state, project);
  return singleResolved || fallbackLabel();
}

/**
 * Resolves options for a Dropdown / Select widget, supporting both static options
 * and dynamic Array-backed options with composite label formatting, filtering, and sorting.
 */
export function resolveDynamicSelectOptions(
  props: WidgetProps,
  state: GameRuntimeState | undefined,
  project: GameProject,
): Array<{ label: string; value: string }> {
  const source = (props.optionsDataSource ?? '').trim();
  const extraSources = Array.isArray(props.optionsExtraDataSources)
    ? props.optionsExtraDataSources.filter((s) => Boolean(String(s ?? '').trim()))
    : [];
  if (!source && extraSources.length === 0) {
    return resolveSelectWidgetOptions(normalizeBindPath(props.bindPath) || props.bindPath, props.options, project);
  }

  const primarySource = source || extraSources[0];
  const restSources = source ? extraSources : extraSources.slice(1);
  const arrName = normalizeArraySourceName(primarySource);
  const arrayMap = state?.data.arrays ?? project.data.arrays;
  const rawRows = resolveMultiArrayRecords(arrayMap, primarySource, restSources);

  let rows: DataRecord[] = rawRows.filter(
    (r): r is DataRecord => Boolean(r && typeof r === 'object'),
  );

  // Apply optional filter when runtime state is available
  if (props.optionsFilterKey && props.optionsFilterEqualsExpr !== undefined && props.optionsFilterEqualsExpr !== '') {
    if (state) {
      rows = filterDataListItems(
        rows,
        props.optionsFilterKey,
        props.optionsFilterEqualsExpr,
        state,
        project,
      );
    } else if (!props.optionsFilterEqualsExpr.includes('{{')) {
      const expected = props.optionsFilterEqualsExpr.trim().toLowerCase();
      rows = rows.filter(
        (r) => String(r[props.optionsFilterKey!] ?? '').trim().toLowerCase() === expected,
      );
    }
  }

  // Exclude any records whose ID is already present in props.excludeArrayName
  const excludeArrSlug = normalizeArraySourceName(props.excludeArrayName);
  if (excludeArrSlug) {
    const excludeList = arrayMap[excludeArrSlug] ?? [];
    if (Array.isArray(excludeList) && excludeList.length > 0) {
      const exIds = new Set(
        excludeList
          .map((r) => (r && r.id != null ? String(r.id) : ''))
          .filter(Boolean),
      );
      if (exIds.size > 0) {
        rows = rows.filter((r) => r.id == null || !exIds.has(String(r.id)));
      }
    }
  }

  // Apply optional sort
  if (props.optionsSortField && props.optionsSortField.trim()) {
    rows = sortArrayRecords(rows, props.optionsSortField.trim(), props.optionsSortDirection ?? 'asc');
  }

  const valField = (props.optionsValueField ?? '').trim() || 'id';
  const result: Array<{ label: string; value: string }> = [];

  if (props.optionsPlaceholder && props.optionsPlaceholder.trim()) {
    result.push({ label: props.optionsPlaceholder.trim(), value: '' });
  }

  rows.forEach((row, idx) => {
    const label = formatSelectArrayItemLabel(
      row,
      props.optionsLabelTemplate,
      arrName,
      state,
      project,
    );
    const rawVal = row[valField] !== undefined && row[valField] !== null ? row[valField] : row.id ?? idx;
    result.push({
      label,
      value: String(rawVal),
    });
  });

  return result;
}

/**
 * Resolves a dynamic `sortByKey` expression against live runtime state.
 * Supports:
 * - Template tokens: `{{variables.sortField}}`, `{{dictionaries.ui.sortBy}}`
 * - Direct data paths: `variables.sortField`, `dictionaries.ui.sortBy`
 * - Plain static field names: `fans`, `popularitas`, `score`
 */
export function resolveDynamicSortField(
  rawSortByKey: string | undefined,
  state: GameRuntimeState,
  project: GameProject,
): string {
  const raw = String(rawSortByKey ?? '').trim();
  if (!raw) return '';
  if (raw.includes('{{')) {
    return resolveTemplateString(raw, state, project).trim();
  }
  if (
    raw.startsWith('variables.') ||
    raw.startsWith('dictionaries.') ||
    raw.startsWith('settings.') ||
    raw.startsWith('lookup:')
  ) {
    const resolved = resolvePathValue(raw, state, project);
    return resolved === undefined || resolved === null ? '' : String(resolved).trim();
  }
  return raw;
}

/**
 * Lightweight editor-preview variant of `resolveDynamicSortField` that resolves
 * `{{variables.*}}`, `variables.*`, `{{dictionaries.*.*}}`, and `dictionaries.*.*`
 * (including nested/chained variable references like `cardlisttypeColumn = "{{variables.columnNumber}}"`)
 * directly against `project.data` without spinning up a full runtime state.
 */
export function resolveLinkedVariablePreviewFromData(
  rawValue: PrimitiveValue | undefined,
  data: GameProject['data'] | undefined,
  selfVarKey?: string,
): { isLinked: boolean; isCircular: boolean; resolved: PrimitiveValue } {
  if (typeof rawValue !== 'string' || !rawValue.includes('{{')) {
    return { isLinked: false, isCircular: false, resolved: rawValue ?? '' };
  }
  let circular = false;
  const resolveSingle = (
    pathExpr: string,
    depth: number,
    visited: Set<string>,
  ): PrimitiveValue => {
    if (!data || depth >= MAX_LINKED_VAR_DEPTH) return '';
    const clean = pathExpr.trim();
    if (!clean) return '';
    const keys = canonicalVarVisitKeys(clean);
    if (keys.some((k) => visited.has(k))) {
      circular = true;
      return '';
    }
    const nextVisited = new Set(visited);
    keys.forEach((k) => nextVisited.add(k));

    let found: unknown;
    if (clean.startsWith('variables.')) {
      const k = clean.slice('variables.'.length).trim();
      found = data.variables?.[k];
    } else if (clean.startsWith('dictionaries.')) {
      const parts = clean.slice('dictionaries.'.length).split('.');
      if (parts.length >= 2) {
        const dict = data.dictionaries?.[parts[0]];
        const entry = dict?.[parts[1]];
        if (parts.length === 2) {
          found = typeof entry === 'object' ? undefined : entry;
        } else if (entry && typeof entry === 'object') {
          found = (entry as DataRecord)[parts[2]];
        }
      }
    } else if (!clean.includes('.') && data.variables && clean in data.variables) {
      found = data.variables[clean];
    }

    if (found === undefined || found === null) return '';
    if (typeof found === 'string' && found.includes('{{')) {
      return expandStr(found, depth + 1, nextVisited);
    }
    if (typeof found === 'number' || typeof found === 'boolean' || typeof found === 'string') {
      return found;
    }
    return '';
  };

  const expandStr = (
    str: string,
    depth: number,
    visited: Set<string>,
  ): PrimitiveValue => {
    if (depth >= MAX_LINKED_VAR_DEPTH) return str;
    const trimmed = str.trim();
    const pure = PURE_VAR_TOKEN_RE.exec(trimmed);
    if (pure) {
      return resolveSingle(pure[1], depth, visited);
    }
    return str.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (_, expr: string) => {
      const r = resolveSingle(expr, depth, visited);
      return r === undefined || r === null ? '' : String(r);
    });
  };

  const initialVisited = new Set<string>();
  if (selfVarKey) {
    canonicalVarVisitKeys(`variables.${selfVarKey}`).forEach((k) => initialVisited.add(k));
  }
  const resolved = expandStr(rawValue, 0, initialVisited);
  return { isLinked: true, isCircular: circular, resolved };
}

export function resolveDynamicSortFieldFromData(
  rawSortByKey: string | undefined,
  data: GameProject['data'] | undefined,
): string {
  const raw = String(rawSortByKey ?? '').trim();
  if (!raw) return '';
  if (raw.includes('{{')) {
    const res = resolveLinkedVariablePreviewFromData(raw, data);
    return String(res.resolved ?? '').trim();
  }
  if (raw.startsWith('variables.') || raw.startsWith('dictionaries.')) {
    const res = resolveLinkedVariablePreviewFromData(`{{${raw}}}`, data);
    return String(res.resolved ?? '').trim();
  }
  return raw;
}

/**
 * Resolves a Data Table cell value from a row record.
 * - Prefers exact `columnKey` match, then case-insensitive match.
 * - If the column is still the default `score` key and the row has no `score` field,
 *   automatically falls back to the table's `sortByKey` so leaderboard scores always show.
 * - If the column is still the default `name` key and the row has no `name` field,
 *   falls back to common stage/full name fields (`namaPanggung`, `stageName`, `nama`, `namaLengkap`, `title`).
 */
export function resolveDataTableCellValue(
  row: DataRecord,
  columnKey: string,
  sortByKey?: string,
): unknown {
  if (!row || typeof row !== 'object') return undefined;
  const key = (columnKey ?? '').trim();
  if (!key) return undefined;

  const findOnRow = (targetKey: string): unknown => {
    const val = resolveSortableRecordValue(row, targetKey);
    return val !== undefined && val !== null && val !== '' ? val : undefined;
  };

  const direct = findOnRow(key);
  if (direct !== undefined) return direct;

  if (key.toLowerCase() === 'score' && sortByKey && sortByKey.trim()) {
    const sortVal = findOnRow(sortByKey.trim());
    if (sortVal !== undefined) return sortVal;
  }

  if (key.toLowerCase() === 'name') {
    const nameFallbacks = ['namaPanggung', 'stageName', 'nama', 'namaLengkap', 'fullName', 'title', 'label'];
    for (const fb of nameFallbacks) {
      const fbVal = findOnRow(fb);
      if (fbVal !== undefined) return fbVal;
    }
  }

  return row[key];
}

/** Formats a resolved Data Table cell value cleanly for text, number, money, or date columns. */
export function formatDataTableCellValue(
  rawVal: unknown,
  format: TableColumnDef['format'] | undefined,
  project: Pick<GameProject, 'monetaryConfig' | 'dateConfig'>,
): string {
  if (rawVal === undefined || rawVal === null || rawVal === '') return '—';
  const parseNum = (v: unknown): number => {
    if (typeof v === 'number') return v;
    const cleaned = String(v).replace(/,/g, '').trim();
    if (!cleaned) return Number.NaN;
    return Number(cleaned);
  };
  if (format === 'money') {
    const num = parseNum(rawVal);
    return Number.isFinite(num) ? formatMoney(num, project.monetaryConfig) : String(rawVal);
  }
  if (format === 'number') {
    const num = parseNum(rawVal);
    return Number.isFinite(num) ? num.toLocaleString('en-US') : String(rawVal);
  }
  if (format === 'date') {
    return formatRealLifeDate(String(rawVal), project.dateConfig);
  }
  return String(rawVal);
}

export interface ResolvedImagePickerSelection {
  hasImage: boolean;
  selectValue: string;
  isCustomOrUploaded: boolean;
}

/**
 * Resolves the active dropdown value and empty/custom state for a photo cell or variable picker.
 */
export function resolveImagePickerSelection(
  val: unknown,
  imageAssets: ReadonlyArray<{ id: string }> | undefined,
  galleryUrls: ReadonlyArray<string>,
): ResolvedImagePickerSelection {
  const trimmed = typeof val === 'string' ? val.trim() : '';
  if (!trimmed) {
    return { hasImage: false, selectValue: '', isCustomOrUploaded: false };
  }
  const matchesAsset = (imageAssets ?? []).some((a) => `asset:${a.id}` === trimmed);
  const matchesGallery = galleryUrls.includes(trimmed);
  if (matchesAsset || matchesGallery) {
    return { hasImage: true, selectValue: trimmed, isCustomOrUploaded: false };
  }
  return { hasImage: true, selectValue: '__custom__', isCustomOrUploaded: true };
}

export interface ResolvedSidebarLayoutConfig {
  side: SidebarSide;
  widthPx: number;
  showTrigger: boolean;
  triggerLabel: string;
  showBackdrop: boolean;
  justifyClass: 'justify-start' | 'justify-end';
  justifyCss: 'flex-start' | 'flex-end';
  animClass: 'sc-anim-sidebar-left' | 'sc-anim-sidebar-right';
  borderEdge: 'right' | 'left';
}

export function resolveSidebarSide(side?: string | null): SidebarSide {
  return side === 'right' ? 'right' : 'left';
}

export function normalizeSidebarWidth(width?: number | string | null, fallback = 300): number {
  if (width === undefined || width === null || width === '') return fallback;
  const cleaned = typeof width === 'string' ? width.trim().replace(/px$/i, '').trim() : width;
  const n = Number(cleaned);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.max(200, Math.min(600, Math.round(n)));
}

export function isDynamicSidebarWidthExpr(rawWidth: number | string | undefined | null): boolean {
  if (rawWidth === undefined || rawWidth === null || typeof rawWidth === 'number') {
    return false;
  }
  const raw = String(rawWidth).trim();
  if (!raw || /^\d+(?:\.\d+)?(?:px)?$/i.test(raw)) return false;
  return (
    raw.includes('{{') ||
    raw.startsWith('variables.') ||
    raw.startsWith('dictionaries.') ||
    raw.startsWith('settings.') ||
    raw.startsWith('lookup:') ||
    raw.startsWith('@')
  );
}

export function resolveDynamicSidebarWidth(
  rawWidth: number | string | undefined | null,
  state: GameRuntimeState,
  project: GameProject,
  fallback = 300,
): number {
  if (rawWidth === undefined || rawWidth === null || rawWidth === '') return fallback;
  if (typeof rawWidth === 'number') return normalizeSidebarWidth(rawWidth, fallback);
  const raw = String(rawWidth).trim();
  if (!raw) return fallback;
  let resolved: unknown = raw;
  if (raw.includes('{{')) {
    resolved = resolveTemplateString(raw, state, project).trim();
  } else if (
    raw.startsWith('variables.') ||
    raw.startsWith('dictionaries.') ||
    raw.startsWith('settings.') ||
    raw.startsWith('lookup:')
  ) {
    resolved = resolvePathValue(raw, state, project);
  }
  return normalizeSidebarWidth(resolved as number | string | null | undefined, fallback);
}

export function resolveDynamicSidebarWidthFromData(
  rawWidth: number | string | undefined | null,
  data: GameProject['data'] | undefined,
  fallback = 300,
): number {
  if (rawWidth === undefined || rawWidth === null || rawWidth === '') return fallback;
  if (typeof rawWidth === 'number') return normalizeSidebarWidth(rawWidth, fallback);
  const raw = String(rawWidth).trim();
  if (!raw) return fallback;
  const resolved = isDynamicSidebarWidthExpr(raw) ? resolveDynamicSortFieldFromData(raw, data) : raw;
  return normalizeSidebarWidth(resolved, fallback);
}

export function resolveSidebarOpenState(
  widgetId: string,
  openSidebars: Record<string, boolean> | undefined,
  openByDefault?: boolean,
): boolean {
  if (openSidebars && widgetId in openSidebars) {
    return Boolean(openSidebars[widgetId]);
  }
  return Boolean(openByDefault);
}

export function resolveSidebarLayoutConfig(
  props?: Partial<WidgetProps> | null,
  resolvedWidthOverride?: number,
): ResolvedSidebarLayoutConfig {
  const p = props ?? {};
  const side = resolveSidebarSide(p.sidebarSide);
  const widthPx =
    resolvedWidthOverride !== undefined
      ? normalizeSidebarWidth(resolvedWidthOverride, 300)
      : normalizeSidebarWidth(p.sidebarWidth, 300);
  const showTrigger = p.sidebarShowTrigger !== false;
  const triggerLabel =
    typeof p.sidebarTriggerLabel === 'string' && p.sidebarTriggerLabel.trim().length > 0
      ? p.sidebarTriggerLabel
      : '☰ Menu';
  const showBackdrop = p.sidebarBackdrop !== false;
  return {
    side,
    widthPx,
    showTrigger,
    triggerLabel,
    showBackdrop,
    justifyClass: side === 'right' ? 'justify-end' : 'justify-start',
    justifyCss: side === 'right' ? 'flex-end' : 'flex-start',
    animClass: side === 'right' ? 'sc-anim-sidebar-right' : 'sc-anim-sidebar-left',
    borderEdge: side === 'right' ? 'left' : 'right',
  };
}

export interface ResolvedCollapsibleConfig {
  title: string;
  subtitle: string;
  defaultOpen: boolean;
  gap: number;
  padding: number;
}

export function resolveCollapsibleOpenState(
  widgetId: string,
  openCollapsibles: Record<string, boolean> | undefined,
  defaultOpen = true,
): boolean {
  if (openCollapsibles && widgetId in openCollapsibles) {
    return Boolean(openCollapsibles[widgetId]);
  }
  return defaultOpen !== false;
}

export function resolveCollapsibleConfig(
  props?: Partial<WidgetProps> | null,
  fallbackTitle = 'Foldable Section',
): ResolvedCollapsibleConfig {
  const p = props ?? {};
  const title =
    typeof p.collapsibleTitle === 'string' && p.collapsibleTitle.trim().length > 0
      ? p.collapsibleTitle
      : fallbackTitle;
  const subtitle = typeof p.collapsibleSubtitle === 'string' ? p.collapsibleSubtitle : '';
  const defaultOpen = p.collapsibleDefaultOpen !== false;
  const gap = Math.max(0, Number(p.gap ?? 10) || 0);
  const padding = Math.max(0, Number(p.padding ?? 14) || 0);
  return { title, subtitle, defaultOpen, gap, padding };
}

// ============================================================
// Advanced Data List / Grid / Table Filtering, Search, Pagination,
// Dynamic Sort Direction, Responsive Mobile Columns & Save Backup
// ============================================================

export interface AdvancedDataFilterOptions {
  filterKey?: string;
  filterOperator?: DataFilterOperator;
  filterEqualsExpr?: string;
  extraFilters?: DataFilterRule[];
  excludeArrayName?: string;
  searchExpr?: string;
  inlineSearchQuery?: string;
  searchFields?: string;
}

function buildCrossArrayAliases(expectedLower: string, state: GameRuntimeState): Set<string> {
  const accepted = new Set<string>([expectedLower]);
  if (!expectedLower) return accepted;
  for (const arr of Object.values(state.data.arrays ?? {})) {
    if (!Array.isArray(arr)) continue;
    for (const rec of arr) {
      if (!rec || typeof rec !== 'object') continue;
      const recId = String(rec.id ?? '').trim().toLowerCase();
      const recName = String(rec.name ?? '').trim().toLowerCase();
      const recTitle = String(rec.title ?? '').trim().toLowerCase();
      if (
        (recId && recId === expectedLower) ||
        (recName && recName === expectedLower) ||
        (recTitle && recTitle === expectedLower)
      ) {
        if (recId) accepted.add(recId);
        if (recName) accepted.add(recName);
        if (recTitle) accepted.add(recTitle);
      }
    }
  }
  return accepted;
}

function isLikelyImageDataString(val: unknown): boolean {
  if (typeof val !== 'string') return false;
  const trimmed = val.trim();
  return (
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('asset:') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://')
  );
}

function matchesSingleDataFilterRule(
  item: DataRecord,
  key: string,
  operator: DataFilterOperator,
  expected: string,
  state: GameRuntimeState,
  aliasCache: Map<string, Set<string>>,
): boolean {
  const rawVal = item[key];
  const valStr = String(rawVal ?? '').trim();
  const valLower = valStr.toLowerCase();
  const expectedLower = expected.toLowerCase();

  switch (operator) {
    case 'contains':
      return valLower.includes(expectedLower);
    case 'not_contains':
      return !valLower.includes(expectedLower);
    case 'gte': {
      const a = Number(String(rawVal ?? '').replace(/,/g, '').trim());
      const b = Number(expected.replace(/,/g, '').trim());
      return Number.isFinite(a) && Number.isFinite(b) ? a >= b : valLower >= expectedLower;
    }
    case 'lte': {
      const a = Number(String(rawVal ?? '').replace(/,/g, '').trim());
      const b = Number(expected.replace(/,/g, '').trim());
      return Number.isFinite(a) && Number.isFinite(b) ? a <= b : valLower <= expectedLower;
    }
    case 'not_equals': {
      let aliases = aliasCache.get(expectedLower);
      if (!aliases) {
        aliases = buildCrossArrayAliases(expectedLower, state);
        aliasCache.set(expectedLower, aliases);
      }
      return !aliases.has(valLower);
    }
    case 'equals':
    default: {
      let aliases = aliasCache.get(expectedLower);
      if (!aliases) {
        aliases = buildCrossArrayAliases(expectedLower, state);
        aliasCache.set(expectedLower, aliases);
      }
      return aliases.has(valLower);
    }
  }
}

/**
 * Full-featured filter pipeline for Data List, Item Grid & Data Table:
 * - Primary filter (supports equals, not_equals, contains, not_contains, gte, lte)
 * - Unlimited stacked `extraFilters` (AND logic; empty resolved values act as "Show All")
 * - Live search from `inlineSearchQuery` and/or variable-bound `searchExpr`
 *   across `searchFields` (comma-separated) or all non-image text/number fields.
 */
export function filterDataListItemsAdvanced(
  items: DataRecord[],
  opts: AdvancedDataFilterOptions,
  state: GameRuntimeState,
  project: GameProject,
): DataRecord[] {
  if (!Array.isArray(items) || items.length === 0) return items ?? [];

  const aliasCache = new Map<string, Set<string>>();
  const activeRules: Array<{ key: string; operator: DataFilterOperator; expected: string }> = [];

  // 1. Primary filter
  // Preserve strict matching for primary 'equals' filters (e.g. groupId == {{variables.selectedGroupId}}),
  // identical to filterDataListItems(): if the bound variable is empty/unset (such as when playing
  // a member scene directly without picking a group first), match strictly against "" so unrelated
  // items never leak in—whether Show Built-In Search Bar is enabled or disabled.
  // For non-equals operators (contains, not_contains, gte, lte, not_equals) and optional extraFilters,
  // blank dynamic values continue to act as "Show All".
  const primaryKey = (opts.filterKey ?? '').trim();
  const primaryExpr = (opts.filterEqualsExpr ?? '').trim();
  if (primaryKey && primaryExpr) {
    const resolved = resolveFilterExpectedValue(primaryExpr, state, project).trim();
    const primaryOperator: DataFilterOperator = opts.filterOperator ?? 'equals';
    const isDynamic =
      primaryExpr.includes('{{') ||
      primaryExpr.startsWith('variables.') ||
      primaryExpr.startsWith('dictionaries.');
    if (primaryOperator === 'equals' || !isDynamic || resolved !== '') {
      activeRules.push({
        key: primaryKey,
        operator: primaryOperator,
        expected: resolved,
      });
    }
  }

  // 2. Stacked extra filters
  if (Array.isArray(opts.extraFilters)) {
    for (const rule of opts.extraFilters) {
      const k = (rule?.key ?? '').trim();
      const expr = (rule?.valueExpr ?? '').trim();
      if (!k || !expr) continue;
      const resolved = resolveFilterExpectedValue(expr, state, project).trim();
      if (!resolved) continue; // Blank resolved value = "Show All"
      activeRules.push({
        key: k,
        operator: rule.operator ?? 'equals',
        expected: resolved,
      });
    }
  }

  // 3. Live Search terms (inline bar + optional variable-bound searchExpr)
  const searchTerms: string[] = [];
  const inlineQ = (opts.inlineSearchQuery ?? '').trim().toLowerCase();
  if (inlineQ) searchTerms.push(inlineQ);
  const exprQRaw = (opts.searchExpr ?? '').trim();
  if (exprQRaw) {
    const resolvedQ = resolveFilterExpectedValue(exprQRaw, state, project).trim().toLowerCase();
    if (resolvedQ && resolvedQ !== inlineQ) searchTerms.push(resolvedQ);
  }

  // 4. Exclusion Array filter (hide items whose ID exists in opts.excludeArrayName)
  const excludeArrSlug = normalizeArraySourceName(opts.excludeArrayName);
  const excludeIds = new Set<string>();
  if (excludeArrSlug) {
    const exArr = state.data.arrays[excludeArrSlug] ?? [];
    if (Array.isArray(exArr)) {
      for (const rec of exArr) {
        if (rec?.id != null) excludeIds.add(String(rec.id));
      }
    }
  }

  if (activeRules.length === 0 && searchTerms.length === 0 && excludeIds.size === 0) {
    return items;
  }

  const explicitSearchFields = (opts.searchFields ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return items.filter((item) => {
    if (excludeIds.size > 0 && item?.id != null && excludeIds.has(String(item.id))) {
      return false;
    }
    for (const rule of activeRules) {
      if (!matchesSingleDataFilterRule(item, rule.key, rule.operator, rule.expected, state, aliasCache)) {
        return false;
      }
    }

    if (searchTerms.length > 0) {
      const fieldsToCheck =
        explicitSearchFields.length > 0
          ? explicitSearchFields
          : Object.keys(item).filter(
              (k) => !/photo|image|avatar|portrait|banner|thumb|cover|icon|url/i.test(k),
            );
      const haystack = fieldsToCheck
        .map((k) => {
          const v = item[k];
          if (v === undefined || v === null || isLikelyImageDataString(v)) return '';
          return String(v);
        })
        .join(' ')
        .toLowerCase();
      for (const term of searchTerms) {
        if (!haystack.includes(term)) return false;
      }
    }

    return true;
  });
}

export interface PaginatedResult<T> {
  visibleItems: T[];
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  hasPrev: boolean;
  hasNext: boolean;
  remainingCount: number;
}

export function paginateItems<T>(
  items: T[],
  requestedPage: number,
  rawPageSize: number | undefined,
  style: 'pages' | 'load_more' = 'pages',
): PaginatedResult<T> {
  const totalItems = Array.isArray(items) ? items.length : 0;
  const pageSize = Math.max(1, Math.min(200, Math.round(Number(rawPageSize ?? 12) || 12)));
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPage = Math.max(1, Math.min(totalPages, Math.floor(Number(requestedPage) || 1)));

  if (style === 'load_more') {
    const endIdx = Math.min(totalItems, currentPage * pageSize);
    return {
      visibleItems: items.slice(0, endIdx),
      currentPage,
      totalPages,
      totalItems,
      pageSize,
      hasPrev: currentPage > 1,
      hasNext: endIdx < totalItems,
      remainingCount: Math.max(0, totalItems - endIdx),
    };
  }

  const startIdx = (currentPage - 1) * pageSize;
  const endIdx = Math.min(totalItems, startIdx + pageSize);
  return {
    visibleItems: items.slice(startIdx, endIdx),
    currentPage,
    totalPages,
    totalItems,
    pageSize,
    hasPrev: currentPage > 1,
    hasNext: currentPage < totalPages,
    remainingCount: Math.max(0, totalItems - endIdx),
  };
}

/**
 * Resolves a dynamic or static Sort Direction ('asc' | 'desc' | '{{variables.sortDir}}').
 */
export function parseSortDirectionToken(raw: unknown): 'asc' | 'desc' | undefined {
  if (raw === undefined || raw === null) return undefined;
  const lower = String(raw).trim().toLowerCase();
  if (!lower) return undefined;
  if (lower === 'asc' || lower === 'ascending' || lower === 'a-z' || lower === 'az' || lower === 'low' || lower === '1') {
    return 'asc';
  }
  if (lower === 'desc' || lower === 'descending' || lower === 'z-a' || lower === 'za' || lower === 'high' || lower === '-1') {
    return 'desc';
  }
  return undefined;
}

export function resolveDynamicSortDirection(
  rawSortDirection: string | undefined,
  sortByKey: string | undefined,
  widgetType: string | undefined,
  state: GameRuntimeState,
  project: GameProject,
): 'asc' | 'desc' {
  const direct = parseSortDirectionToken(rawSortDirection);
  if (direct) return direct;
  const raw = String(rawSortDirection ?? '').trim();
  if (raw && isDynamicSortExpression(raw)) {
    const resolved = raw.includes('{{')
      ? resolveTemplateString(raw, state, project).trim()
      : String(resolvePathValue(raw, state, project) ?? '').trim();
    const parsed = parseSortDirectionToken(resolved);
    if (parsed) return parsed;
  }
  return resolveWidgetSortDirection(rawSortDirection, sortByKey, widgetType);
}

export function resolveDynamicSortDirectionFromData(
  rawSortDirection: string | undefined,
  sortByKey: string | undefined,
  widgetType: string | undefined,
  data: GameProject['data'] | undefined,
): 'asc' | 'desc' {
  const direct = parseSortDirectionToken(rawSortDirection);
  if (direct) return direct;
  const raw = String(rawSortDirection ?? '').trim();
  if (raw && isDynamicSortExpression(raw)) {
    const resolved = resolveDynamicSortFieldFromData(raw, data);
    const parsed = parseSortDirectionToken(resolved);
    if (parsed) return parsed;
  }
  return resolveWidgetSortDirection(rawSortDirection, sortByKey, widgetType);
}

/**
 * Resolves the effective column count for Data List / Item Grid taking optional
 * Mobile / Portrait column override (`itemColumnsMobile`) into account.
 */
export function resolveResponsiveCardColumns(
  desktopCols: number | string | undefined,
  mobileCols: number | string | undefined,
  state: GameRuntimeState,
  project: GameProject,
  maxCols = MAX_CARD_COLUMNS,
): number | undefined {
  const viewportMode = getStateViewportMode(state, project);
  if (viewportMode === 'mobile_portrait' && mobileCols !== undefined && mobileCols !== null && String(mobileCols).trim() !== '') {
    const resolvedMobile = resolveDynamicCardColumns(mobileCols, state, project, maxCols);
    if (resolvedMobile !== undefined) return resolvedMobile;
  }
  return resolveDynamicCardColumns(desktopCols, state, project, maxCols);
}

// ============================================================
// Player Save Backup / Transfer (Export JSON & Save Code)
// ============================================================

export const SAVE_CODE_PREFIX = 'OTGSAVE1:';

export function serializeSaveBackupPayload(
  projectId: string,
  projectTitle: string,
  currentState: GameRuntimeState,
  saveSlots: SaveSlot[],
  autoSave?: SaveSlot | null,
): SaveBackupPayload {
  return {
    format: 'otg_save_backup_v1',
    projectId,
    projectTitle,
    exportedAtIso: new Date().toISOString(),
    currentState,
    saveSlots: Array.isArray(saveSlots) ? saveSlots : [],
    ...(autoSave ? { autoSave } : {}),
  };
}

function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  if (typeof btoa === 'function') {
    return btoa(binary);
  }
  return Buffer.from(bytes).toString('base64');
}

function base64ToUtf8(b64: string): string {
  if (typeof atob === 'function') {
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }
  return Buffer.from(b64, 'base64').toString('utf8');
}

export function encodeSaveCode(payload: SaveBackupPayload): string {
  return `${SAVE_CODE_PREFIX}${utf8ToBase64(JSON.stringify(payload))}`;
}

export function decodeSaveCode(rawInput: string): string {
  const trimmed = String(rawInput ?? '').trim();
  if (trimmed.startsWith(SAVE_CODE_PREFIX)) {
    return base64ToUtf8(trimmed.slice(SAVE_CODE_PREFIX.length).trim());
  }
  return trimmed;
}

export function parseAndValidateSaveBackup(
  rawText: string,
  expectedProjectId?: string,
):
  | { ok: true; payload: SaveBackupPayload; projectMismatch: boolean }
  | { ok: false; error: string } {
  const trimmed = String(rawText ?? '').trim();
  if (!trimmed) {
    return { ok: false, error: 'Save data is empty. Paste a save code or select a .json save file.' };
  }
  let jsonText = trimmed;
  try {
    jsonText = decodeSaveCode(trimmed);
  } catch {
    return { ok: false, error: 'Invalid save code format (could not decode).' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, error: 'Save file or code is not valid JSON.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Invalid save backup object.' };
  }

  const obj = parsed as Record<string, unknown>;
  const currentState = obj.currentState as GameRuntimeState | undefined;
  if (
    !currentState ||
    typeof currentState !== 'object' ||
    typeof currentState.currentSceneId !== 'string' ||
    !currentState.data ||
    typeof currentState.data !== 'object'
  ) {
    return {
      ok: false,
      error: 'Save backup is missing valid game state (currentSceneId / data).',
    };
  }

  const slots = Array.isArray(obj.saveSlots)
    ? (obj.saveSlots as SaveSlot[]).filter(
        (s) => s && typeof s === 'object' && typeof s.slotId === 'number' && s.state && typeof s.state === 'object',
      )
    : [];

  const payload: SaveBackupPayload = {
    format: 'otg_save_backup_v1',
    projectId: typeof obj.projectId === 'string' ? obj.projectId : '',
    projectTitle: typeof obj.projectTitle === 'string' ? obj.projectTitle : 'Saved Game',
    exportedAtIso: typeof obj.exportedAtIso === 'string' ? obj.exportedAtIso : new Date().toISOString(),
    currentState,
    saveSlots: slots,
    ...(obj.autoSave && typeof obj.autoSave === 'object' ? { autoSave: obj.autoSave as SaveSlot } : {}),
  };

  const projectMismatch = Boolean(
    expectedProjectId && payload.projectId && payload.projectId !== expectedProjectId,
  );

  return { ok: true, payload, projectMismatch };
}

// ============================================================
// v2.70 Helpers: Responsive Visibility, Status Badge, Advanced Array Ops, Studio Quick Find
// ============================================================

export function isWidgetVisibleForViewport(
  responsiveVisibility: ResponsiveVisibilityMode | undefined,
  viewportMode: RuntimeViewportMode | undefined,
): boolean {
  if (!responsiveVisibility || responsiveVisibility === 'all') return true;
  const activeMode: RuntimeViewportMode = viewportMode === 'mobile_portrait' ? 'mobile_portrait' : 'desktop_landscape';
  if (responsiveVisibility === 'desktop_only') return activeMode === 'desktop_landscape';
  if (responsiveVisibility === 'mobile_only') return activeMode === 'mobile_portrait';
  return true;
}

export function resolveStatusBadgePresentation(
  props: WidgetProps,
  state: GameRuntimeState,
  project: GameProject,
  themeAccent: string,
): {
  text: string;
  prefix: string;
  bgColor: string;
  textColor: string;
  matchedRule?: StatusBadgeRule;
} {
  const rawExpr = props.valueExpr || props.text || 'ACTIVE';
  const resolvedValue = resolveTemplateString(rawExpr, state, project).trim();
  const resolvedLower = resolvedValue.toLowerCase();
  const prefix = props.badgePrefix ? resolveTemplateString(props.badgePrefix, state, project).trim() : '';

  const rules = Array.isArray(props.badgeRules) ? props.badgeRules : [];
  const matchedRule = rules.find((r) => (r.match ?? '').trim().toLowerCase() === resolvedLower);

  const bgColor =
    matchedRule?.bgColor?.trim() ||
    props.badgeDefaultColor?.trim() ||
    props.bgColor?.trim() ||
    themeAccent ||
    '#2563eb';

  const textColor =
    matchedRule?.textColor?.trim() ||
    props.textColor?.trim() ||
    getContrastTextColor(bgColor);

  const displayText = matchedRule?.label?.trim()
    ? resolveTemplateString(matchedRule.label, state, project).trim()
    : resolvedValue || '—';

  return {
    text: displayText,
    prefix,
    bgColor,
    textColor,
    matchedRule,
  };
}

export function shuffleArrayCopy<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.max(0, Math.min(0.9999999, rng())) * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

export function pickRandomRecordFromArray(
  items: readonly DataRecord[],
  opts?: {
    matchField?: string;
    matchValue?: string;
    excludeIds?: Set<string>;
    rng?: () => number;
  },
): DataRecord | null {
  if (!Array.isArray(items) || items.length === 0) return null;
  const mf = (opts?.matchField ?? '').trim();
  const mv = (opts?.matchValue ?? '').trim().toLowerCase();
  const excludeIds = opts?.excludeIds;

  const pool = items.filter((item) => {
    if (!item || typeof item !== 'object') return false;
    if (excludeIds && item.id != null && excludeIds.has(String(item.id))) return false;
    if (mf && mv) {
      const val = String(item[mf] ?? '').trim().toLowerCase();
      if (val !== mv) return false;
    }
    return true;
  });

  if (pool.length === 0) return null;
  const rng = opts?.rng ?? Math.random;
  const idx = Math.floor(Math.max(0, Math.min(0.9999999, rng())) * pool.length);
  return pool[idx] ?? null;
}

export function computeArrayAggregateStat(
  items: readonly DataRecord[],
  op: ArrayStatOperator,
  field: string | undefined,
  matchField?: string,
  matchValue?: string,
): number {
  if (!Array.isArray(items) || items.length === 0) return 0;
  const mf = (matchField ?? '').trim();
  const mv = (matchValue ?? '').trim().toLowerCase();
  const filtered = mf && mv
    ? items.filter((it) => String(it?.[mf] ?? '').trim().toLowerCase() === mv)
    : items;

  if (op === 'count') return filtered.length;
  if (filtered.length === 0) return 0;

  const fk = (field ?? '').trim();
  if (!fk) return filtered.length;

  const nums: number[] = [];
  for (const it of filtered) {
    const raw = it?.[fk];
    const n = typeof raw === 'number' ? raw : Number(String(raw ?? '').replace(/,/g, '').trim());
    if (Number.isFinite(n)) nums.push(n);
  }
  if (nums.length === 0) return 0;

  switch (op) {
    case 'sum':
      return nums.reduce((acc, v) => acc + v, 0);
    case 'avg': {
      const avg = nums.reduce((acc, v) => acc + v, 0) / nums.length;
      return Math.round(avg * 100) / 100;
    }
    case 'min':
      return Math.min(...nums);
    case 'max':
      return Math.max(...nums);
    default:
      return 0;
  }
}

export type StudioQuickFindKind = 'scene' | 'widget' | 'event' | 'variable' | 'array' | 'dictionary';

export interface StudioQuickFindItem {
  id: string;
  kind: StudioQuickFindKind;
  title: string;
  subtitle: string;
  keywords: string;
  sceneId?: string;
  widgetId?: string;
  eventId?: string;
  isGlobalEvent?: boolean;
  dataKey?: string;
}

export function buildStudioQuickFindItems(project: GameProject): StudioQuickFindItem[] {
  const results: StudioQuickFindItem[] = [];

  for (const scene of project.scenes) {
    results.push({
      id: `scene:${scene.id}`,
      kind: 'scene',
      title: scene.name,
      subtitle: `${scene.id} · ${scene.events.length} event${scene.events.length === 1 ? '' : 's'}`,
      keywords: `${scene.name} ${scene.id} ${scene.description ?? ''}`.toLowerCase(),
      sceneId: scene.id,
    });

    const walkWidgets = (list: SceneWidget[]) => {
      for (const w of list) {
        const extraText = w.props.label || w.props.text || w.props.fieldLabel || w.props.dataSource || w.props.bindPath || '';
        results.push({
          id: `widget:${scene.id}:${w.id}`,
          kind: 'widget',
          title: w.name || w.type,
          subtitle: `${w.type} in ${scene.name}${extraText ? ` · ${String(extraText).slice(0, 40)}` : ''}`,
          keywords: `${w.name} ${w.id} ${w.type} ${scene.name} ${extraText}`.toLowerCase(),
          sceneId: scene.id,
          widgetId: w.id,
        });
        if (w.children && w.children.length > 0) walkWidgets(w.children);
      }
    };
    walkWidgets(scene.widgets);

    for (const ev of scene.events) {
      results.push({
        id: `event:${scene.id}:${ev.id}`,
        kind: 'event',
        title: ev.name,
        subtitle: `Scene Event in ${scene.name} · ${ev.trigger.type}`,
        keywords: `${ev.name} ${ev.id} ${ev.trigger.type} ${scene.name} ${ev.group ?? ''}`.toLowerCase(),
        sceneId: scene.id,
        eventId: ev.id,
        isGlobalEvent: false,
      });
    }
  }

  for (const gev of project.globalEvents ?? []) {
    results.push({
      id: `global_event:${gev.id}`,
      kind: 'event',
      title: gev.name,
      subtitle: `Global Event · ${gev.trigger.type}`,
      keywords: `${gev.name} ${gev.id} ${gev.trigger.type} global ${gev.group ?? ''}`.toLowerCase(),
      eventId: gev.id,
      isGlobalEvent: true,
    });
  }

  for (const [key, val] of Object.entries(project.data?.variables ?? {})) {
    results.push({
      id: `var:${key}`,
      kind: 'variable',
      title: `variables.${key}`,
      subtitle: `Initial value: ${String(val)}`,
      keywords: `${key} variables.${key} ${String(val)}`.toLowerCase(),
      dataKey: key,
    });
  }

  for (const [key, arr] of Object.entries(project.data?.arrays ?? {})) {
    results.push({
      id: `arr:${key}`,
      kind: 'array',
      title: `arrays.${key}`,
      subtitle: `${Array.isArray(arr) ? arr.length : 0} rows`,
      keywords: `${key} arrays.${key} array list table`.toLowerCase(),
      dataKey: key,
    });
  }

  for (const [key, dict] of Object.entries(project.data?.dictionaries ?? {})) {
    results.push({
      id: `dict:${key}`,
      kind: 'dictionary',
      title: `dictionaries.${key}`,
      subtitle: `${dict && typeof dict === 'object' ? Object.keys(dict).length : 0} entries`,
      keywords: `${key} dictionaries.${key} dict`.toLowerCase(),
      dataKey: key,
    });
  }

  return results;
}

export function filterStudioQuickFindItems(
  items: readonly StudioQuickFindItem[],
  query: string,
  limit = 40,
): StudioQuickFindItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return items.slice(0, limit);
  const terms = q.split(/\s+/).filter(Boolean);
  const scored: Array<{ item: StudioQuickFindItem; score: number }> = [];
  for (const item of items) {
    const titleLower = item.title.toLowerCase();
    let allMatch = true;
    for (const t of terms) {
      if (!item.keywords.includes(t) && !titleLower.includes(t)) {
        allMatch = false;
        break;
      }
    }
    if (!allMatch) continue;
    let score = 0;
    if (titleLower === q) score += 100;
    else if (titleLower.startsWith(q)) score += 60;
    else if (titleLower.includes(q)) score += 30;
    if (item.kind === 'scene') score += 10;
    scored.push({ item, score });
  }
  scored.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title));
  return scored.slice(0, limit).map((s) => s.item);
}







