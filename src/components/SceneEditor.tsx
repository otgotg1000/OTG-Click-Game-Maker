import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  BarChart3,
  Box,
  ChevronDown,
  ChevronRight,
  Clipboard,
  ClipboardPaste,
  Copy,
  Eye,
  EyeOff,
  FolderKanban,
  GitBranch,
  Globe,
  GripVertical,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  ListTree,
  MessageSquare,
  Monitor,
  Music,
  PackagePlus,
  Palette,
  Play,
  Plus,
  Redo2,
  Search,
  Sliders,
  Smartphone,
  Tablet,
  Timer,
  Trash2,
  Trophy,
  Undo2,
  Upload,
  Users,
  Zap,
} from 'lucide-react';
import { ARTWORK_GALLERY } from '../engine/assets';
import { getStockButtonIcon, STOCK_BUTTON_ICONS } from '../engine/buttonIcons';
import { AutoFitCardText } from './AutoFitCardText';
import { FileUploadButton } from './FileUploadButton';
import { HotspotVisualEditor } from './HotspotVisualEditor';
import {
  applyBackgroundOpacity,
  buildImageDirectionalFadeCss,
  buildSplitBannerEyebrow,
  CARD_LAYOUT_STYLE_OPTIONS,
  computeVerticalPosterTypography,
  copyEventToTarget,
  createInitialRuntimeState,
  DEFAULT_EXPORT_POLISH,
  duplicateSceneWithNewIds,
  extractRowDetailItems,
  extractWidgetStyleProps,
  formatDataTableCellValue,
  getArrayFieldKeys,
  getButtonHoverStyleVars,
  getButtonIconOnlyPadClass,
  getButtonShapeRadius,
  getButtonSizeClasses,
  getCardTextAlignStyles,
  getCombinedArraySources,
  getDataListAlignLayout,
  getDataTableThumbDimensions,
  getFontSizeScale,
  getGameScreenFrameConfig,
  getGlassSurfaceCssProps,
  getGradientBannerMaskCss,
  getHoverEffectClass,
  getImageDisplayDimensions,
  getImageObjectFitCss,
  getImageObjectPositionCss,
  getImageRadiusCss,
  getMultiArrayFieldKeys,
  isViewportConditionOperator,
  getProfileCardDetailItems,
  getRowCornerRadiusCss,
  HOVER_ANIMATION_OPTIONS,
  humanizeFieldKey,
  isDarkGameTheme,
  isDynamicCardColumnsExpr,
  isDynamicCardLayoutExpr,
  isDynamicSidebarWidthExpr,
  isDynamicSortExpression,
  isGlassTheme,
  isValidCardColumnsPreset,
  isValidCardLayoutPreset,
  moveItemInList,
  normalizeScrollBoxMaxHeight,
  normalizeScrollBoxMaxWidth,
  normalizeStickyOffsetPx,
  parseColumnCountValue,
  resolveCollapsibleConfig,
  resolveDataTableCellValue,
  resolveMultiArrayRecords,
  parseItemDetailFields,
  resolveCardSurfaceColors,
  resolveDynamicCardColumnsFromData,
  resolveDynamicCardLayoutFromData,
  resolveDynamicSelectOptions,
  resolveDynamicSidebarWidthFromData,
  resolveDynamicSortDirectionFromData,
  resolveDynamicSortFieldFromData,
  resolveEffectiveListColumns,
  resolveHboxChildAlign,
  resolveListItemRawImage,
  resolveRadioSegmentedColors,
  resolveSidebarLayoutConfig,
  normalizeSidebarWidth,
  resolveSpacerConfig,
  resolveStatCounterAlign,
  resolveStatusBadgePresentation,
  resolveStickyWidgetStyle,
  resolveTextWrapClass,
  resolveTextWrapConfig,
  resolveWidgetSortDirection,
  SCROLL_BOX_MAX_HEIGHT_MAX,
  SCROLL_BOX_MAX_HEIGHT_MIN,
  SCROLL_BOX_MAX_WIDTH_MAX,
  SCROLL_BOX_MAX_WIDTH_MIN,
  sortArrayRecords,
  toggleItemDetailField,
  VERTICAL_TYPO_POSTER_FONT_FAMILY,
} from '../engine/logic';
import type { ImageOrientation } from '../engine/logic';
import { STUDIO_THEMES } from '../engine/studioThemes';
import {
  cloneWidgetTreeWithNewIds,
  computeSceneFlowGraph,
  duplicateWidgetInTree,
  findWidgetById,
  flattenWidgets,
  getMatchingWidgetIdsForNode,
  insertWidgetIntoTree,
  moveWidgetByDrag,
  moveWidgetInTree,
  removeWidgetFromTree,
  updateWidgetInTree,
} from '../engine/treeUtils';
import { isContainerWidget } from '../engine/types';
import type {
  CharacterSlot,
  ChoiceMenuOption,
  ConditionOperator,
  CustomEventRecipe,
  DataFilterOperator,
  DataFilterRule,
  DevicePreviewMode,
  GalleryItemDef,
  GameEvent,
  GameProject,
  GameScene,
  HoverAnimationType,
  ImageHotspot,
  JukeboxTrackDef,
  ParticleEffectType,
  ResponsiveVisibilityMode,
  SceneTransitionType,
  SceneWidget,
  ScreenOrientation,
  StatusBadgeRule,
  StudioThemeId,
  TextWrapMode,
  WidgetAnimationType,
  WidgetPrefab,
  WidgetProps,
  WidgetStickyPosition,
} from '../engine/types';
import { WIDGET_CATALOG } from '../engine/widgetCatalog';
import { DialogueTreeEditor } from './DialogueTreeEditor';
import { EventSheetEditor } from './EventSheetEditor';
import { ImageDisplayControls } from './ImageDisplayControls';
import { InsertVariableButton } from './InsertVariableButton';
import { SafeImage } from './SafeImage';

interface SceneEditorProps {
  project: GameProject;
  selectedSceneId: string;
  onSelectScene: (sceneId: string) => void;
  onUpdateProject: (updater: (prev: GameProject) => GameProject) => void;
  onPlayScene: (sceneId: string) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  copiedWidget: SceneWidget | null;
  onCopyWidget: (w: SceneWidget | null) => void;
  onOpenQuickSearch?: () => void;
  onOpenShortcuts?: () => void;
  onOpenProjectManager?: () => void;
  projectCount?: number;
  studioTheme?: StudioThemeId;
  onChangeStudioTheme?: (theme: StudioThemeId) => void;
  externalJump?: {
    nonce: number;
    widgetId?: string | null;
    centerMode?: 'layout' | 'events' | 'global_events' | 'dialogue_tree';
  } | null;
}

const INSPECTOR_SECTION_HEADING =
  'text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400 pb-0.5';
const INSPECTOR_SECTION_WRAP =
  'space-y-5 pt-6 border-t border-slate-200 dark:border-slate-800';

export function SceneEditor({
  project,
  selectedSceneId,
  onSelectScene,
  onUpdateProject,
  onPlayScene,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  copiedWidget,
  onCopyWidget,
  onOpenQuickSearch,
  onOpenShortcuts,
  onOpenProjectManager,
  projectCount,
  studioTheme = 'cyberpunk_volt',
  onChangeStudioTheme,
  externalJump,
}: SceneEditorProps) {
  const [leftTab, setLeftTab] = useState<'scenes' | 'outline' | 'widgets' | 'prefabs'>('scenes');
  const [centerMode, setCenterMode] = useState<'layout' | 'events' | 'global_events' | 'dialogue_tree' | 'flow_map'>('layout');
  const [selectedWidgetId, setSelectedWidgetId] = useState<string | null>(null);
  const [collapsedOutlineIds, setCollapsedOutlineIds] = useState<Record<string, boolean>>({});
  const [widgetSearch, setWidgetSearch] = useState('');
  const [prefabToast, setPrefabToast] = useState<string>('');
  const [copiedWidgetStyle, setCopiedWidgetStyle] = useState<{
    sourceName: string;
    style: Partial<WidgetProps>;
  } | null>(null);
  const [draggedWidgetId, setDraggedWidgetId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<{ id: string; pos: 'before' | 'inside' | 'after' } | null>(null);
  const [confirmDeleteSceneId, setConfirmDeleteSceneId] = useState<string | null>(null);
  const [devicePreview, setDevicePreview] = useState<DevicePreviewMode>('desktop');
  const [cleanPreview, setCleanPreview] = useState(false);
  const [previewCollapsibleOpen, setPreviewCollapsibleOpen] = useState<Record<string, boolean>>({});
  const [autoLinkParentKey, setAutoLinkParentKey] = useState('');

  useEffect(() => {
    if (!externalJump) return;
    if (externalJump.centerMode) setCenterMode(externalJump.centerMode);
    if (externalJump.widgetId !== undefined) {
      setSelectedWidgetId(externalJump.widgetId);
      if (externalJump.widgetId) {
        window.setTimeout(() => {
          const el = document.querySelector(`[data-widget-card="${externalJump.widgetId}"]`);
          el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 80);
      }
    }
  }, [externalJump]);

  const resolvePreviewImage = (rawUrl?: string, fallback?: string): string => {
    if (!rawUrl) return fallback ?? ARTWORK_GALLERY[0].url;
    if (rawUrl.startsWith('asset:')) {
      const id = rawUrl.slice(6).trim();
      const idLower = id.toLowerCase();
      const asset = (project.imageAssets ?? []).find(
        (a) => a.id === id || a.name === id || a.name.toLowerCase() === idLower,
      );
      if (asset?.dataUrl) return asset.dataUrl;
    }
    if (rawUrl.includes('{{')) return fallback ?? ARTWORK_GALLERY[0].url;
    return rawUrl;
  };

  const activeScene: GameScene =
    project.scenes.find((s) => s.id === selectedSceneId) ?? project.scenes[0];

  const selectedWidget: SceneWidget | null = selectedWidgetId
    ? findWidgetById(activeScene.widgets, selectedWidgetId)
    : null;

  const activeContainerId =
    selectedWidget && isContainerWidget(selectedWidget.type) ? selectedWidget.id : null;

  const updateActiveScene = (updater: (scene: GameScene) => GameScene) => {
    onUpdateProject((prev) => ({
      ...prev,
      scenes: prev.scenes.map((s) => (s.id === activeScene.id ? updater(s) : s)),
    }));
  };

  const updateSelectedWidget = (updater: (widget: SceneWidget) => SceneWidget) => {
    if (!selectedWidgetId) return;
    updateActiveScene((scene) => ({
      ...scene,
      widgets: updateWidgetInTree(scene.widgets, selectedWidgetId, updater),
    }));
  };

  const showToast = (msg: string) => {
    setPrefabToast(msg);
    window.setTimeout(() => setPrefabToast(''), 3500);
  };

  const handleCopySelectedWidget = (target?: SceneWidget | null) => {
    const w = target ?? selectedWidget;
    if (!w) return;
    onCopyWidget(JSON.parse(JSON.stringify(w)) as SceneWidget);
    showToast(`Copied "${w.name}" — switch to any scene and click Paste (Ctrl+V).`);
  };

  const handlePasteCopiedWidget = () => {
    if (!copiedWidget) return;
    const cloned = cloneWidgetTreeWithNewIds(copiedWidget, false);
    updateActiveScene((s) => ({
      ...s,
      widgets: insertWidgetIntoTree(s.widgets, cloned, activeContainerId),
    }));
    setSelectedWidgetId(cloned.id);
    showToast(`Pasted "${cloned.name}" into ${activeContainerId ? selectedWidget?.name : activeScene.name}.`);
  };

  // Keyboard shortcuts: Ctrl/Cmd+C (Copy), Ctrl/Cmd+V (Paste), Delete/Backspace (Remove selected)
  useEffect(() => {
    if (centerMode !== 'layout') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      const isMod = e.metaKey || e.ctrlKey;
      if (isMod && e.key.toLowerCase() === 'c' && selectedWidget) {
        e.preventDefault();
        handleCopySelectedWidget(selectedWidget);
      } else if (isMod && e.key.toLowerCase() === 'v' && copiedWidget) {
        e.preventDefault();
        handlePasteCopiedWidget();
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedWidget) {
        e.preventDefault();
        const delId = selectedWidget.id;
        updateActiveScene((s) => ({ ...s, widgets: removeWidgetFromTree(s.widgets, delId) }));
        setSelectedWidgetId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleAddScene = () => {
    const id = `scene_${Date.now().toString(36)}`;
    const newScene: GameScene = {
      id,
      name: `Scene ${project.scenes.length + 1}`,
      description: 'Custom scene created with universal widgets and events.',
      transition: 'fade',
      widgets: [
        {
          id: `vbox_${Date.now().toString(36)}`,
          type: 'vbox',
          name: 'Main VBox',
          props: { gap: 12, padding: 20, surface: 'white', visible: true },
          children: [
            {
              id: `txt_${Date.now().toString(36)}`,
              type: 'text',
              name: 'Scene Title',
              props: { text: `Scene ${project.scenes.length + 1}`, textVariant: 'h2', visible: true },
            },
          ],
        },
      ],
      events: [],
    };
    onUpdateProject((prev) => ({ ...prev, scenes: [...prev.scenes, newScene] }));
    onSelectScene(id);
    setSelectedWidgetId(null);
  };

  const handleDuplicateScene = (sceneId: string) => {
    const source = project.scenes.find((s) => s.id === sceneId);
    if (!source) return;
    const makeId = (prefix: string) =>
      `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const cloned = duplicateSceneWithNewIds(
      source,
      project.scenes.map((s) => s.id),
      makeId,
    );
    onUpdateProject((prev) => {
      const idx = prev.scenes.findIndex((s) => s.id === sceneId);
      const next = [...prev.scenes];
      next.splice(idx >= 0 ? idx + 1 : next.length, 0, cloned);
      return { ...prev, scenes: next };
    });
    onSelectScene(cloned.id);
    setSelectedWidgetId(null);
    setConfirmDeleteSceneId(null);
  };

  const handleMoveScene = (index: number, direction: 'up' | 'down') => {
    onUpdateProject((prev) => ({
      ...prev,
      scenes: moveItemInList(prev.scenes, index, direction),
    }));
  };

  const handleCopyEventToTarget = (ev: GameEvent, targetSceneId: string) => {
    const makeId = (prefix: string) =>
      `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    onUpdateProject((prev) => copyEventToTarget(prev, ev, targetSceneId, makeId));
    const destName =
      targetSceneId === '__global__'
        ? 'Global Events'
        : project.scenes.find((s) => s.id === targetSceneId)?.name ?? 'target scene';
    setPrefabToast(`Copied event "${ev.name}" to ${destName}.`);
    window.setTimeout(() => setPrefabToast(''), 4000);
  };

  const handleDeleteScene = (sceneId: string) => {
    if (project.scenes.length <= 1) return;
    setConfirmDeleteSceneId(null);
    onUpdateProject((prev) => {
      const remaining = prev.scenes.filter((s) => s.id !== sceneId);
      return {
        ...prev,
        startSceneId: prev.startSceneId === sceneId ? remaining[0].id : prev.startSceneId,
        scenes: remaining,
      };
    });
    if (selectedSceneId === sceneId) {
      const fallback = project.scenes.find((s) => s.id !== sceneId);
      if (fallback) onSelectScene(fallback.id);
    }
  };

  const handleAddWidget = (templateIndex: number, targetParentId?: string | null) => {
    const widget = WIDGET_CATALOG[templateIndex].create();
    const parentId = targetParentId !== undefined ? targetParentId : activeContainerId;
    updateActiveScene((scene) => ({
      ...scene,
      widgets: insertWidgetIntoTree(scene.widgets, widget, parentId),
    }));
    setSelectedWidgetId(widget.id);
    setCenterMode('layout');
  };

  const handleInsertPrefab = (prefab: WidgetPrefab) => {
    const inst: SceneWidget = {
      id: `pf_inst_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      type: 'prefab_instance',
      name: prefab.name,
      props: { prefabId: prefab.id, visible: true },
    };
    updateActiveScene((scene) => ({
      ...scene,
      widgets: insertWidgetIntoTree(scene.widgets, inst, activeContainerId),
    }));
    setSelectedWidgetId(inst.id);
    setCenterMode('layout');
  };

  const handleSaveAsPrefab = (widget: SceneWidget) => {
    const newPrefab: WidgetPrefab = {
      id: `pf_${Date.now().toString(36)}`,
      name: `${widget.name} Prefab`,
      description: `Reusable ${widget.type} saved from ${activeScene.name}.`,
      rootWidget: JSON.parse(JSON.stringify(widget)) as SceneWidget,
    };
    onUpdateProject((prev) => ({
      ...prev,
      prefabs: [...(prev.prefabs ?? []), newPrefab],
    }));
    setPrefabToast(`Saved "${newPrefab.name}" to Prefabs.`);
    window.setTimeout(() => setPrefabToast(''), 4000);
  };

  const handleDeletePrefab = (prefabId: string) => {
    onUpdateProject((prev) => ({
      ...prev,
      prefabs: (prev.prefabs ?? []).filter((p) => p.id !== prefabId),
    }));
  };

  const handleCreateEventForWidget = (
    widget: SceneWidget,
    triggerOverride?:
      | 'on_widget_click'
      | 'on_item_click'
      | 'on_input_change'
      | 'on_widget_hover'
      | 'on_hotspot_click'
      | 'on_choice_click'
      | 'on_countdown_end',
  ) => {
    const isInputWidget =
      widget.type === 'input' ||
      widget.type === 'textarea' ||
      widget.type === 'date_input' ||
      widget.type === 'select' ||
      widget.type === 'slider' ||
      widget.type === 'checkbox' ||
      widget.type === 'toggle_switch' ||
      widget.type === 'number_stepper' ||
      widget.type === 'star_rating' ||
      widget.type === 'radio_group';

    const trigType =
      triggerOverride ??
      (widget.type === 'data_list' || widget.type === 'item_grid' || widget.type === 'data_table'
        ? 'on_item_click'
        : isInputWidget
          ? 'on_input_change'
          : widget.type === 'choice_menu'
            ? 'on_choice_click'
            : widget.type === 'countdown_timer'
              ? 'on_countdown_end'
              : widget.type === 'image_map'
                ? 'on_hotspot_click'
                : 'on_widget_click');

    const newEv: GameEvent = {
      id: `ev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      name:
        trigType === 'on_item_click'
          ? `When ${widget.name} Item Clicked`
          : trigType === 'on_input_change'
            ? `When ${widget.name} Changes`
            : trigType === 'on_choice_click'
              ? `When ${widget.name} Choice Clicked`
              : trigType === 'on_countdown_end'
                ? `When ${widget.name} Finishes`
                : trigType === 'on_hotspot_click'
                  ? `When ${widget.name} Hotspot Clicked`
                  : trigType === 'on_widget_hover'
                    ? `When Hovering ${widget.name}`
                    : `When ${widget.name} Clicked`,
      enabled: true,
      trigger: {
        type: trigType,
        widgetId: widget.id,
        ...(trigType === 'on_hotspot_click' ? { hotspotId: widget.props.hotspots?.[0]?.id ?? '' } : {}),
        ...(trigType === 'on_choice_click' ? { choiceId: widget.props.choiceOptions?.[0]?.id ?? '' } : {}),
      },
      conditions: [],
      actions: [
        {
          id: `act_${Date.now().toString(36)}`,
          type: 'show_notice',
          messageExpr:
            trigType === 'on_hotspot_click'
              ? 'Clicked hotspot: {{@hotspotLabel}}!'
              : trigType === 'on_choice_click'
                ? 'Selected choice: {{@choiceLabel}}!'
                : trigType === 'on_input_change'
                  ? `${widget.name} updated to {{@inputValue}}!`
                  : trigType === 'on_countdown_end'
                    ? 'Countdown finished!'
                    : `Triggered from ${widget.name}!`,
        },
      ],
    };
    updateActiveScene((s) => ({ ...s, events: [...s.events, newEv] }));
    setCenterMode('events');
  };

  const handleImageUpload = (file: File, onLoaded: (url: string) => void) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') onLoaded(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // Recursive WYSIWYG renderer for nested universal containers & widgets
  const renderEditableWidget = (
    w: SceneWidget,
    depth = 0,
    inHbox = false,
    inheritedTextWrap?: TextWrapMode,
    inHorizScroll = false,
  ): React.ReactNode => {
    const isSelected = selectedWidgetId === w.id;
    const isContainer = isContainerWidget(w.type);
    const effectiveTextWrap: TextWrapMode | undefined = w.props.textWrap ?? inheritedTextWrap;
    const wrapCfg = resolveTextWrapConfig(effectiveTextWrap, { isContainer });
    const childInheritedWrap: TextWrapMode | undefined = effectiveTextWrap;
    const matchingWidgetIds = getMatchingWidgetIdsForNode(w, project.prefabs);
    const linkedEventsCount = activeScene.events.filter(
      (e) => Boolean(e.trigger.widgetId) && matchingWidgetIds.includes(e.trigger.widgetId!),
    ).length;

    const getCustomPreviewStyle = (): React.CSSProperties => {
      const p = w.props;
      const shadowMap: Record<string, string> = {
        sm: '0 1px 3px rgba(15,23,42,0.12)',
        md: '0 6px 16px -3px rgba(15,23,42,0.18)',
        lg: '0 14px 30px -6px rgba(15,23,42,0.26)',
      };
      const glassStyle: React.CSSProperties = p.glassmorphism
        ? getGlassSurfaceCssProps(
            isDarkGameTheme(project.theme),
            p.bgColor,
            project.theme?.glassBlurPx ?? 14,
          )
        : {};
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
        ...wrapCfg.cssProps,
        ...(p.fontSizePx ? { fontSize: `${p.fontSizePx}px` } : {}),
        ...(p.fontWeight ? { fontWeight: p.fontWeight } : {}),
      };
    };

    const customStyle = getCustomPreviewStyle();

    const getContainerUnderlayStyle = (
      p: SceneWidget['props'],
      defaultSurface: 'transparent' | 'white' = 'transparent',
    ): React.CSSProperties => {
      if (p.bgColor) {
        return { backgroundColor: applyBackgroundOpacity(p.bgColor, p.bgOpacity) };
      }
      const effSurface = p.surface ?? defaultSurface;
      if (effSurface === 'transparent' && p.bgOpacity != null && p.bgOpacity < 100) {
        return { backgroundColor: applyBackgroundOpacity(project.theme?.surfaceColor || '#ffffff', p.bgOpacity) };
      }
      if (p.bgOpacity != null && p.bgOpacity < 100) {
        const baseColor =
          effSurface === 'dark'
            ? '#0f172a'
            : effSurface === 'subtle'
              ? '#f1f5f9'
              : project.theme?.surfaceColor || '#ffffff';
        return { backgroundColor: applyBackgroundOpacity(baseColor, p.bgOpacity) };
      }
      return {};
    };

    const renderBody = () => {
      const p = w.props;

      if (w.type === 'vbox' || w.type === 'panel') {
        const underlayStyle = getContainerUnderlayStyle(p, w.type === 'panel' ? 'white' : 'transparent');
        return (
          <div
            data-text-wrap={effectiveTextWrap || 'default'}
            className={`flex flex-col min-w-0 max-w-full rounded-lg ${
              p.surface === 'dark'
                ? 'bg-slate-900 text-white border border-slate-700'
                : w.type === 'panel' || p.surface === 'white'
                  ? 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
                  : p.surface === 'subtle'
                    ? 'bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800'
                    : 'bg-slate-50/40 dark:bg-slate-800/40 border border-dashed border-slate-300 dark:border-slate-700'
            }`}
            style={{
              gap: p.gap ?? 10,
              padding: Math.max(10, p.padding ?? 12),
              ...underlayStyle,
              ...customStyle,
            }}
          >
            {(w.children ?? []).length === 0 ? (
              <div className="text-[11px] text-slate-400 text-center py-3">
                Empty {w.type.toUpperCase()} — drop a widget here or select & click any widget on the left.
              </div>
            ) : (
              (w.children ?? []).map((child) =>
                renderEditableWidget(child, depth + 1, false, childInheritedWrap),
              )
            )}
          </div>
        );
      }

      if (w.type === 'hbox') {
        const underlayStyle = getContainerUnderlayStyle(p, 'transparent');
        const resolvedJustify =
          p.justify === 'between'
            ? 'space-between'
            : p.justify === 'center'
              ? 'center'
              : p.justify === 'end'
                ? 'flex-end'
                : (!p.justify || p.justify === 'start') && p.textAlign === 'right'
                  ? 'flex-end'
                  : (!p.justify || p.justify === 'start') && p.textAlign === 'center'
                    ? 'center'
                    : 'flex-start';
        return (
          <div
            data-text-wrap={effectiveTextWrap || 'default'}
            className={`flex flex-wrap items-center min-w-0 max-w-full rounded-lg ${
              p.surface === 'dark'
                ? 'bg-slate-900 text-white border border-slate-700'
                : p.surface === 'white'
                  ? 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
                  : p.surface === 'subtle'
                    ? 'bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800'
                    : 'bg-slate-50/40 dark:bg-slate-800/40 border border-dashed border-slate-300 dark:border-slate-700'
            }`}
            style={{
              gap: p.gap ?? 10,
              padding: Math.max(8, p.padding ?? 10),
              justifyContent: resolvedJustify,
              ...underlayStyle,
              ...customStyle,
            }}
          >
            {(w.children ?? []).length === 0 ? (
              <div className="text-[11px] text-slate-400 py-2 px-3">Empty HBox — drop widgets here or click widgets on the left.</div>
            ) : (
              (() => {
                let seenRightInHbox = false;
                return (w.children ?? []).map((child) => {
                  const isNaturalBtn = child.type === 'button' && !child.props.fullWidth;
                  const isNaturalSelect = child.type === 'select' && !child.props.fullWidth;
                  const isNaturalStat = child.type === 'stat_counter';
                  const isVerticalSpacer =
                    child.type === 'spacer' && child.props.spacerDirection === 'vertical';
                  const childAlign = resolveHboxChildAlign(child);
                  let autoMarginCls = '';
                  if (childAlign === 'right') {
                    if (!seenRightInHbox) {
                      autoMarginCls = ' ml-auto';
                      seenRightInHbox = true;
                    }
                  } else if (childAlign === 'center') {
                    autoMarginCls = ' mx-auto';
                  }
                  const hboxChildClass = isVerticalSpacer
                    ? `${cleanPreview ? 'w-fit shrink-0 self-stretch flex items-center' : 'min-w-[140px] shrink-0'}${autoMarginCls}`
                    : isNaturalBtn
                      ? `${cleanPreview ? 'w-fit max-w-full' : 'min-w-[200px] max-w-full'}${autoMarginCls}`
                      : isNaturalSelect
                        ? `${cleanPreview ? 'w-fit max-w-full' : 'min-w-[180px] max-w-full'}${autoMarginCls}`
                        : isNaturalStat
                          ? `${cleanPreview ? 'w-fit max-w-full' : 'min-w-[160px] max-w-full'}${autoMarginCls}`
                          : `min-w-0 max-w-full flex-1${autoMarginCls}`;
                  return (
                    <div key={child.id} className={hboxChildClass}>
                      {renderEditableWidget(child, depth + 1, true, childInheritedWrap)}
                    </div>
                  );
                });
              })()
            )}
          </div>
        );
      }

      if (w.type === 'grid') {
        const cols = p.columns ?? 2;
        const underlayStyle = getContainerUnderlayStyle(p, 'transparent');
        return (
          <div
            data-text-wrap={effectiveTextWrap || 'default'}
            className={`grid min-w-0 max-w-full rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-800/40 p-2.5 ${
              cols === 3 ? 'grid-cols-1 md:grid-cols-3' : cols === 4 ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-1 md:grid-cols-2'
            }`}
            style={{ gap: p.gap ?? 12, ...underlayStyle, ...customStyle }}
          >
            {(w.children ?? []).length === 0 ? (
              <div className="col-span-full text-[11px] text-slate-400 text-center py-3">
                Empty {cols}-Column Grid — drop or add child widgets.
              </div>
            ) : (
              (w.children ?? []).map((child) =>
                renderEditableWidget(child, depth + 1, false, childInheritedWrap),
              )
            )}
          </div>
        );
      }

      if (w.type === 'tabs') {
        const labels = p.tabLabels && p.tabLabels.length > 0 ? p.tabLabels : ['Tab 1', 'Tab 2'];
        return (
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-clip" style={customStyle}>
            <div className="flex items-center gap-1 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-2.5 pt-2">
              {labels.map((lbl, i) => (
                <span
                  key={`${lbl}-${i}`}
                  className={`px-3 py-1.5 text-[11px] font-semibold rounded-t-md border-b-2 ${
                    i === (p.defaultTabIndex ?? 0)
                      ? 'border-blue-600 text-blue-700 dark:text-blue-300 bg-white dark:bg-slate-900'
                      : 'border-transparent text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {lbl}
                </span>
              ))}
            </div>
            <div className="p-3 space-y-2">
              {(w.children ?? []).length === 0 ? (
                <div className="text-[11px] text-slate-400 text-center py-3">
                  Add child VBoxes or Panels here — child #1 maps to Tab 1, child #2 maps to Tab 2.
                </div>
              ) : (
                (w.children ?? []).map((child, idx) => (
                  <div key={child.id} className="space-y-1">
                    <div className="text-[10px] font-mono text-slate-400">
                      Tab {idx + 1}: {labels[idx] ?? `Tab ${idx + 1}`}
                    </div>
                    {renderEditableWidget(child, depth + 1, false, childInheritedWrap)}
                  </div>
                ))
              )}
            </div>
          </div>
        );
      }

      if (w.type === 'modal') {
        return (
          <div className="rounded-lg border-2 border-dashed border-blue-300 dark:border-blue-700 bg-blue-50/30 dark:bg-blue-950/35 p-3 space-y-2" style={customStyle}>
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>Modal Popup: {p.modalTitle || 'Popup Dialog'}</span>
              <span className="text-[10px] font-normal opacity-75">
                {p.openByDefault ? 'Opens on scene start' : 'Opens via Event Sheet (Open Modal)'}
              </span>
            </div>
            {(w.children ?? []).length === 0 ? (
              <div className="text-[11px] text-slate-400 text-center py-2">
                Select this Modal and add child Text, Images, or Buttons.
              </div>
            ) : (
              (w.children ?? []).map((child) =>
                renderEditableWidget(child, depth + 1, false, childInheritedWrap),
              )
            )}
          </div>
        );
      }

      if (w.type === 'sidebar') {
        const isVarWidth = isDynamicSidebarWidthExpr(p.sidebarWidth);
        const resolvedSbWidth = resolveDynamicSidebarWidthFromData(p.sidebarWidth, project.data, 300);
        const sbCfg = resolveSidebarLayoutConfig(p, resolvedSbWidth);
        const sideLabel = sbCfg.side === 'right' ? 'Right' : 'Left';
        if (cleanPreview) {
          if (sbCfg.showTrigger) {
            return (
              <div className="inline-flex items-center" data-sidebar-preview-side={sbCfg.side}>
                <span
                  className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold shadow-sm"
                  style={{
                    backgroundColor: project.theme?.surfaceColor || '#ffffff',
                    color: project.theme?.textColor || '#0f172a',
                    borderColor: isDarkGameTheme(project.theme) ? 'rgba(148,163,184,0.35)' : '#cbd5e1',
                  }}
                >
                  {sbCfg.triggerLabel}
                </span>
              </div>
            );
          }
          return (
            <div
              data-sidebar-preview-side={sbCfg.side}
              className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-indigo-400/60 px-2.5 py-1 text-[11px] opacity-75"
            >
              Sidebar ({sideLabel} · {sbCfg.widthPx}px{isVarWidth ? ' var' : ''})
            </div>
          );
        }
        return (
          <div
            data-sidebar-editor-side={sbCfg.side}
            className="rounded-lg border-2 border-dashed border-indigo-300 dark:border-indigo-700 bg-indigo-50/30 dark:bg-indigo-950/30 p-3 space-y-2"
            style={customStyle}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="truncate">Sidebar: {p.sidebarTitle || w.name}</span>
                <span className="rounded bg-indigo-100 dark:bg-indigo-900/70 text-indigo-700 dark:text-indigo-200 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide shrink-0">
                  {sideLabel} · {sbCfg.widthPx}px{isVarWidth ? ' (Var)' : ''}
                </span>
              </div>
              <span className="text-[10px] font-normal opacity-75">
                {p.openByDefault
                  ? 'Opens on scene start'
                  : sbCfg.showTrigger
                    ? `Button: "${sbCfg.triggerLabel}"`
                    : 'Opens via Event Sheet'}
              </span>
            </div>
            {(w.children ?? []).length === 0 ? (
              <div className="text-[11px] text-slate-400 text-center py-2">
                Select this Sidebar and add navigation Buttons, Text, or Panels inside.
              </div>
            ) : (
              (w.children ?? []).map((child) =>
                renderEditableWidget(child, depth + 1, false, childInheritedWrap),
              )
            )}
          </div>
        );
      }

      if (w.type === 'collapsible') {
        const foldCfg = resolveCollapsibleConfig(p, w.name || 'Foldable Section');
        const isDarkTheme = isDarkGameTheme(project.theme);
        const surf = p.surface ?? 'white';
        const isOpenPreview =
          previewCollapsibleOpen[w.id] !== undefined
            ? previewCollapsibleOpen[w.id]
            : cleanPreview
              ? foldCfg.defaultOpen
              : true;
        const surfBg =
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
                  : project.theme?.surfaceColor || '#ffffff';
        const appliedBg =
          surfBg === 'transparent'
            ? 'transparent'
            : applyBackgroundOpacity(surfBg, p.bgOpacity);
        const borderCol =
          p.borderColor ||
          (isDarkTheme ? 'rgba(148,163,184,0.28)' : 'rgba(15,23,42,0.14)');
        const txtCol =
          p.textColor ||
          (surf === 'dark' ? '#f8fafc' : project.theme?.textColor || '#0f172a');
        return (
          <div
            data-collapsible-widget={w.id}
            data-collapsible-open={isOpenPreview ? 'true' : 'false'}
            className="rounded-lg border overflow-hidden transition-colors"
            style={{
              backgroundColor: appliedBg,
              borderColor: borderCol,
              color: txtCol,
              ...customStyle,
              padding: 0,
            }}
          >
            <div
              className="flex items-center justify-between gap-2 px-3 py-2.5 select-none"
              style={{
                borderBottom: isOpenPreview ? `1px solid ${borderCol}` : 'none',
                backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.03)' : 'rgba(15,23,42,0.025)',
              }}
            >
              <button
                type="button"
                data-testid={`editor-collapsible-toggle-${w.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setPreviewCollapsibleOpen((prev) => ({
                    ...prev,
                    [w.id]: !isOpenPreview,
                  }));
                }}
                className="flex flex-1 items-center gap-2 min-w-0 text-left cursor-pointer"
              >
                {isOpenPreview ? (
                  <ChevronDown className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
                ) : (
                  <ChevronRight className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold truncate">{foldCfg.title}</div>
                  {foldCfg.subtitle && (
                    <div className="text-[11px] opacity-70 truncate">{foldCfg.subtitle}</div>
                  )}
                </div>
              </button>
              {!cleanPreview && (
                <span className="rounded bg-slate-200/80 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:text-slate-300 shrink-0">
                  {foldCfg.defaultOpen ? 'Expanded by default' : 'Folded by default'}
                </span>
              )}
            </div>
            {isOpenPreview && (
              <div
                className="flex flex-col"
                style={{
                  gap: p.gap ?? 8,
                  padding: p.padding ?? 12,
                }}
              >
                {(w.children ?? []).length === 0 ? (
                  <div className="text-[11px] text-slate-400 text-center py-2">
                    Select this Foldable Container and add child Text, Images, Buttons, or Lists inside.
                  </div>
                ) : (
                  (w.children ?? []).map((child) =>
                    renderEditableWidget(child, depth + 1, false, childInheritedWrap),
                  )
                )}
              </div>
            )}
          </div>
        );
      }

      if (w.type === 'scroll_box') {
        const isHoriz = p.scrollDirection === 'horizontal';
        const maxH = normalizeScrollBoxMaxHeight(p.maxHeight, 240);
        const maxW = normalizeScrollBoxMaxWidth(p.maxWidth);
        return (
          <div
            data-scroll-direction={isHoriz ? 'horizontal' : 'vertical'}
            className={`rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/60 p-2.5 ${
              isHoriz
                ? 'flex flex-row flex-nowrap items-stretch overflow-x-auto overflow-y-hidden'
                : 'overflow-y-auto space-y-2'
            }`}
            style={{
              ...(isHoriz ? { gap: p.gap ?? 10 } : { maxHeight: maxH }),
              ...(maxW ? { width: '100%', maxWidth: `${maxW}px` } : {}),
              ...customStyle,
            }}
          >
            {(w.children ?? []).length === 0 ? (
              <div className="text-[11px] text-slate-400 text-center py-3 w-full">
                {isHoriz
                  ? `Horizontal Scroll Box${maxW ? ` (max ${maxW}px wide)` : ''} — nest cards, images, or buttons side by side.`
                  : `Scrollable container (max ${maxW ? `${maxW}px W × ` : ''}${maxH}px H) — nest lists or cards inside.`}
              </div>
            ) : isHoriz ? (
              (w.children ?? []).map((child) => (
                <div key={child.id} className="shrink-0 min-w-[200px]">
                  {renderEditableWidget(child, depth + 1, false, childInheritedWrap, true)}
                </div>
              ))
            ) : (
              (w.children ?? []).map((child) =>
                renderEditableWidget(child, depth + 1, false, childInheritedWrap),
              )
            )}
          </div>
        );
      }

      if (w.type === 'banner') {
        const previewImg = resolvePreviewImage(p.imageUrl, ARTWORK_GALLERY[0].url);
        const bannerH = p.minHeight ?? 180;
        const fadeColor = p.bannerFadeColor || project.theme?.backgroundColor || '#0f172a';
        const fadeStrength = Math.max(20, Math.min(90, p.bannerFadeStrength ?? 55));
        const fadeStartPct = Math.max(0, 100 - fadeStrength);
        if (p.bannerUnderlayMode) {
          const overlapPx = Math.max(0, Math.min(bannerH, p.bannerOverlayOffset ?? 72));
          return (
            <div
              data-testid="canvas-banner-preview"
              data-banner-underlay="true"
              data-banner-fade={p.bannerBottomFade ? 'true' : 'false'}
              className="relative w-full"
            >
              <div
                className="relative w-full rounded-lg overflow-hidden bg-slate-900"
                style={{ height: `${bannerH}px`, ...customStyle }}
              >
                <SafeImage src={previewImg} alt={w.name} className="absolute inset-0 w-full h-full object-cover" />
                {p.bannerBottomFade ? (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: `linear-gradient(to bottom, transparent ${fadeStartPct}%, ${fadeColor} 100%)`,
                    }}
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent pointer-events-none" />
                )}
              </div>
              <div
                className="relative z-10 px-4 space-y-2"
                style={{ marginTop: `-${overlapPx}px` }}
              >
                {(w.children ?? []).length === 0 ? (
                  <div className="rounded-lg border border-dashed border-slate-400/60 bg-slate-900/70 px-3 py-2 text-xs text-slate-200">
                    Banner Underlay — drop a photo, HBox, or member name here to overlap the banner.
                  </div>
                ) : (
                  (w.children ?? []).map((child) =>
                    renderEditableWidget(child, depth + 1, false, childInheritedWrap),
                  )
                )}
              </div>
            </div>
          );
        }
        return (
          <div
            data-testid="canvas-banner-preview"
            data-banner-underlay="false"
            data-banner-fade={p.bannerBottomFade ? 'true' : 'false'}
            className="relative rounded-lg overflow-hidden bg-slate-900 p-4 flex flex-col justify-end"
            style={{ minHeight: `${bannerH}px`, ...customStyle }}
          >
            <SafeImage src={previewImg} alt={w.name} className="absolute inset-0 w-full h-full object-cover opacity-85" />
            <div
              className="absolute inset-0 pointer-events-none"
              style={
                p.bannerBottomFade
                  ? {
                      background: `linear-gradient(to bottom, rgba(15,23,42,0.18) 0%, transparent ${fadeStartPct}%, ${fadeColor} 100%)`,
                    }
                  : {
                      background:
                        'linear-gradient(to top, rgba(15,23,42,0.85), rgba(15,23,42,0.35), transparent)',
                    }
              }
            />
            <div className="relative z-10 space-y-2">
              {(w.children ?? []).length === 0 ? (
                <div className="text-xs text-slate-200">Banner Container — nest headings or buttons inside.</div>
              ) : (
                (w.children ?? []).map((child) =>
                  renderEditableWidget(child, depth + 1, false, childInheritedWrap),
                )
              )}
            </div>
          </div>
        );
      }

      if (w.type === 'text') {
        const cls =
          p.textVariant === 'h1'
            ? 'text-2xl font-bold text-slate-900 dark:text-slate-100'
            : p.textVariant === 'h2'
              ? 'text-lg font-bold text-slate-900 dark:text-slate-100'
              : p.textVariant === 'h3'
                ? 'text-sm font-bold text-slate-900 dark:text-slate-100'
                : p.textVariant === 'caption'
                  ? 'text-xs text-slate-500 dark:text-slate-400'
                  : 'text-sm text-slate-700 dark:text-slate-200';
        return (
          <div
            data-testid="canvas-text-preview"
            data-text-wrap={effectiveTextWrap || 'default'}
            className={`min-w-0 max-w-full px-2 py-1 rounded ${cls}`}
            style={customStyle}
          >
            {p.text || 'Text'}
          </div>
        );
      }

      if (w.type === 'button') {
        const btnCls =
          p.buttonVariant === 'danger'
            ? 'bg-red-600 text-white'
            : p.buttonVariant === 'secondary'
              ? 'bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-100'
              : p.buttonVariant === 'ghost'
                ? 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200'
                : 'bg-blue-600 text-white';
        const sizeCls = getButtonSizeClasses(p.buttonSize);
        const btnRadius = getButtonShapeRadius(p.buttonShape, '8px');
        const hoverCfg = getButtonHoverStyleVars(p, btnRadius);
        const btnAlign =
          p.buttonAlign ?? (p.textAlign === 'center' || p.textAlign === 'right' ? p.textAlign : 'left');
        const btnAlignClass = p.fullWidth
          ? 'w-full self-stretch'
          : btnAlign === 'right'
            ? 'w-fit ml-auto self-end'
            : btnAlign === 'center'
              ? 'w-fit mx-auto self-center'
              : 'w-fit self-start';
        const stockIcon = getStockButtonIcon(p.buttonStockIcon);
        const iconUrl = !stockIcon && p.buttonIconUrl?.trim() ? resolvePreviewImage(p.buttonIconUrl, '') : '';
        const hasAnyIcon = Boolean(stockIcon || iconUrl);
        const isIconOnly = Boolean(p.buttonIconOnly && hasAnyIcon);
        const iconPos = p.buttonIconPosition ?? 'left';
        const iconSize = Math.max(12, Math.min(64, p.buttonIconSize ?? 18));
        const iconColor = p.buttonIconColor || 'currentColor';
        const previewIconEl = stockIcon ? (
          <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 24 24"
            fill="none"
            stroke={iconColor}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            style={{ width: `${iconSize}px`, height: `${iconSize}px`, color: iconColor }}
            className="shrink-0 block"
            dangerouslySetInnerHTML={{ __html: stockIcon.svgInner }}
          />
        ) : iconUrl ? (
          <SafeImage
            src={iconUrl}
            alt=""
            style={{ width: `${iconSize}px`, height: `${iconSize}px` }}
            className="object-contain shrink-0"
          />
        ) : null;
        return (
          <div
            data-testid="canvas-button-preview"
            data-button-size={p.buttonSize ?? 'md'}
            data-button-align={btnAlign}
            data-text-wrap={effectiveTextWrap || 'default'}
            data-has-icon={hasAnyIcon ? 'true' : undefined}
            data-stock-icon={stockIcon?.id}
            data-icon-only={isIconOnly ? 'true' : undefined}
            data-has-hover-bg={p.hoverBgColor ? 'true' : undefined}
            data-has-hover-text={p.hoverTextColor ? 'true' : undefined}
            data-has-hover-radius={p.hoverButtonShape ? 'true' : undefined}
            data-has-hover-scale={p.hoverButtonSize ? 'true' : undefined}
            aria-label={isIconOnly ? p.label || w.name : undefined}
            className={`max-w-full flex ${!isIconOnly && iconPos === 'top' ? 'flex-col' : 'flex-row'} items-center justify-center ${
              isIconOnly ? getButtonIconOnlyPadClass(p.buttonSize) : `gap-2 ${sizeCls}`
            } font-semibold ${btnAlignClass} ${btnCls} ${
              hoverCfg.hasCustomHover ? 'sc-custom-hover-btn' : ''
            }`}
            style={{ borderRadius: btnRadius, ...customStyle, ...(hoverCfg.vars as React.CSSProperties) }}
          >
            {previewIconEl && (isIconOnly || iconPos !== 'right') && previewIconEl}
            {!isIconOnly && (
              <span className={effectiveTextWrap ? `min-w-0 ${resolveTextWrapClass(effectiveTextWrap, '')}` : undefined}>
                {p.label || 'Button'}
              </span>
            )}
            {previewIconEl && !isIconOnly && iconPos === 'right' && previewIconEl}
          </div>
        );
      }

      if (w.type === 'choice_menu') {
        const opts = p.choiceOptions ?? [];
        return (
          <div className="space-y-1.5 rounded-lg p-1" style={customStyle} data-text-wrap={effectiveTextWrap || 'default'}>
            {opts.length === 0 ? (
              <div className="text-[11px] text-slate-400 py-2">No choices yet — add options in the Inspector.</div>
            ) : (
              opts.map((opt) => (
                <div
                  key={opt.id}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 px-3 py-2 text-xs font-semibold flex items-center justify-between gap-2 min-w-0"
                  style={{
                    ...(p.bgColor ? { backgroundColor: p.bgColor } : {}),
                    ...(p.textColor ? { color: p.textColor } : {}),
                  }}
                >
                  <span className={`min-w-0 flex-1 ${resolveTextWrapClass(effectiveTextWrap, '')}`}>{opt.label}</span>
                  {opt.conditionPath && (
                    <span className="font-mono text-[10px] opacity-70 shrink-0">
                      if {opt.conditionPath}
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        );
      }

      if (w.type === 'countdown_timer') {
        const sec = p.durationSec ?? 30;
        const mm = String(Math.floor(sec / 60)).padStart(2, '0');
        const ss = String(sec % 60).padStart(2, '0');
        return (
          <div
            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2.5 space-y-1.5"
            style={customStyle}
          >
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Timer className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                {p.fieldLabel || 'Countdown Timer'}
              </span>
              <span className="font-mono font-bold tabular-nums">
                {mm}:{ss}
              </span>
            </div>
            {p.showProgressBar !== false && (
              <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div className="h-full w-full bg-blue-600 rounded-full" />
              </div>
            )}
          </div>
        );
      }

      if (w.type === 'item_grid') {
        const effectiveGridLayout = resolveDynamicCardLayoutFromData(p.itemLayout, project.data, 'card');
        const isPortraitCard = effectiveGridLayout === 'portrait_card';
        const isWidePhotoBars = effectiveGridLayout === 'wide_photo_bars';
        const isPhotoBars = isWidePhotoBars;
        const rawListRows = resolveMultiArrayRecords(project.data.arrays, p.dataSource, p.extraDataSources);
        const resolvedGridPreviewSort = resolveDynamicSortFieldFromData(p.sortByKey, project.data);
        const sortedPreviewRows = resolvedGridPreviewSort
          ? sortArrayRecords(
              rawListRows,
              resolvedGridPreviewSort,
              resolveDynamicSortDirectionFromData(p.sortDirection, p.sortByKey, w.type, project.data),
            )
          : rawListRows;
        const limitedPreviewRows =
          p.maxItems && p.maxItems > 0 ? sortedPreviewRows.slice(0, p.maxItems) : sortedPreviewRows;
        const isMobilePreview = devicePreview === 'phone';
        const rawGridCols =
          isMobilePreview && p.itemColumnsMobile !== undefined && String(p.itemColumnsMobile).trim() !== ''
            ? p.itemColumnsMobile
            : (p.itemColumns ?? p.columns);
        const gridCols =
          resolveDynamicCardColumnsFromData(rawGridCols, project.data, 9) ??
          parseColumnCountValue(rawGridCols, 9) ??
          4;
        const sampleRows = limitedPreviewRows.slice(0, isPortraitCard || isPhotoBars ? Math.max(gridCols, 3) : 3);
        const gDims = getImageDisplayDimensions(
          p.imageOrientation,
          'grid',
          undefined,
          undefined,
          p.imageWidth,
          p.imageHeight,
        );
        const scale = Math.min(1, 52 / Math.max(gDims.widthPx, gDims.heightPx, 1));
        const thumbW = Math.max(24, Math.round(gDims.widthPx * scale));
        const thumbH = Math.max(24, Math.round(gDims.heightPx * scale));
        const gRadius = getImageRadiusCss(p.rounded, 'md');
        const gFit = getImageObjectFitCss(p.imageFit, 'cover');
        const gPos = getImageObjectPositionCss(
          p.imagePosition ?? (isPortraitCard || isPhotoBars ? 'top' : 'center'),
          isPortraitCard || isPhotoBars ? 'top' : 'center',
        );
        const titleKey = p.itemTitleKey || 'name';
        const subKey = p.itemSubtitleKey || '';
        const gridCardColors = resolveCardSurfaceColors(
          p,
          '#ffffff',
          '#0f172a',
          isPhotoBars,
        );
        const gridCardInlineStyle: React.CSSProperties = gridCardColors.hasCustomCardBg
          ? { backgroundColor: gridCardColors.cardBgColor, color: gridCardColors.cardTextColor }
          : {};
        const badgeKey = p.itemBadgeKey || '';
        const metaKey = p.itemMetaKey || '';
        const imgKey = p.itemImageKey || 'photo';
        const qtyKey = p.itemQtyKey || 'qty';
        const hoverClass = getHoverEffectClass(p.hoverEffect ?? (isPortraitCard || isPhotoBars ? 'lift_zoom' : 'none'));
        const gridStyleLabel = isWidePhotoBars
          ? 'photo banner + label bars'
          : isPortraitCard
            ? 'portrait photo cards'
            : 'icon grid';
        return (
          <div
            data-testid="canvas-item-grid-preview"
            data-text-wrap={effectiveTextWrap || 'default'}
            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 text-[11px] text-slate-600 dark:text-slate-400 space-y-2"
            style={customStyle}
          >
            <div>
              <div className="font-semibold">
                Item / Photo Grid → {p.dataSource || 'arrays.items'}
              </div>
              <div className="mt-0.5 opacity-80">
                {gridCols}-col {gridStyleLabel}
                {p.hoverEffect && p.hoverEffect !== 'none' ? ` · Hover: ${p.hoverEffect}` : isPortraitCard || isPhotoBars ? ' · Hover: lift_zoom' : ''}
              </div>
            </div>
            {sampleRows.length > 0 && isPhotoBars ? (
              <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))` }}>
                {sampleRows.map((row, idx) => {
                  const rawImg = resolveListItemRawImage(row, p.itemImageKey, true);
                  const imgSrc = rawImg ? resolvePreviewImage(rawImg, '') : '';
                  const label = String(row[titleKey] ?? row.name ?? `Item ${idx + 1}`);
                  const subtitle = subKey ? String(row[subKey] ?? '') : '';
                  const badge = badgeKey ? String(row[badgeKey] ?? '') : '';
                  const secondaryBar = subtitle || badge;
                  return (
                    <div
                      key={String(row.id ?? idx)}
                      data-testid="canvas-wide-photo-bars-item"
                      className={`flex flex-col gap-1.5 ${hoverClass}`}
                    >
                      <div
                        className="relative aspect-[16/9] w-full rounded-xl overflow-hidden shadow-xs bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold"
                      >
                        {imgSrc ? (
                          <SafeImage
                            src={imgSrc}
                            alt={label}
                            style={{ objectFit: gFit, objectPosition: gPos }}
                            className="absolute inset-0 h-full w-full sc-hover-img"
                          />
                        ) : (
                          label.slice(0, 2).toUpperCase()
                        )}
                      </div>
                      <AutoFitCardText
                        text={label}
                        maxPx={10.5}
                        minPx={7.5}
                        textWrap={effectiveTextWrap}
                        style={{
                          backgroundColor: gridCardColors.cardBgColor,
                          color: gridCardColors.cardTextColor,
                        }}
                        className="w-full min-h-[24px] flex items-center justify-center rounded-lg px-2 py-0.5 text-center font-bold uppercase tracking-wider"
                      />
                      {secondaryBar && (
                        <AutoFitCardText
                          text={secondaryBar}
                          maxPx={9}
                          minPx={7}
                          textWrap={effectiveTextWrap}
                          style={{
                            backgroundColor: gridCardColors.cardBgColor,
                            color: gridCardColors.cardTextColor,
                          }}
                          className="w-full min-h-[20px] flex items-center justify-center rounded-lg px-2 py-0.5 text-center font-medium uppercase tracking-wider opacity-95"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            ) : sampleRows.length > 0 && isPortraitCard ? (
              <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))` }}>
                {sampleRows.map((row, idx) => {
                  const rawImg = resolveListItemRawImage(row, p.itemImageKey, true);
                  const imgSrc = rawImg ? resolvePreviewImage(rawImg, '') : '';
                  const label = String(row[titleKey] ?? row.name ?? `Item ${idx + 1}`);
                  const subtitle = subKey ? String(row[subKey] ?? '') : '';
                  const badge = badgeKey ? String(row[badgeKey] ?? '') : '';
                  const meta = metaKey ? String(row[metaKey] ?? '') : '';
                  const textAlignCfg = getCardTextAlignStyles(p.textAlign);
                  return (
                    <div
                      key={String(row.id ?? idx)}
                      data-testid="canvas-portrait-card"
                      data-text-align={textAlignCfg.align}
                      style={gridCardInlineStyle}
                      className={`overflow-hidden rounded-xl border-0 bg-white dark:bg-slate-900 flex flex-col ${textAlignCfg.textClass} ${hoverClass}`}
                    >
                      <div className="aspect-[3/4] w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
                        {imgSrc && (
                          <SafeImage
                            src={imgSrc}
                            alt={label}
                            style={{ objectFit: gFit, objectPosition: gPos }}
                            className="h-full w-full sc-hover-img"
                          />
                        )}
                      </div>
                      <div className={`p-2 flex flex-col gap-1 flex-1 ${textAlignCfg.itemsClass} ${textAlignCfg.textClass}`}>
                        {(label || meta) && (
                          <div className={`w-full flex flex-wrap items-center gap-1 text-[9px] ${textAlignCfg.justifyClass}`}>
                            {label && (
                              <AutoFitCardText
                                as="span"
                                text={label}
                                maxPx={11}
                                minPx={7.5}
                                textWrap={effectiveTextWrap}
                                className="inline-block max-w-full px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-600 dark:text-blue-400 font-mono font-bold uppercase leading-snug"
                              />
                            )}
                            {meta && <span className={`opacity-60 ${resolveTextWrapClass(effectiveTextWrap, 'truncate')}`}>{meta}</span>}
                          </div>
                        )}
                        {subtitle && (
                          <AutoFitCardText
                            text={subtitle}
                            maxPx={9}
                            minPx={7.5}
                            textWrap={effectiveTextWrap}
                            className="w-full font-bold"
                          />
                        )}
                        {badge && (
                          <AutoFitCardText
                            text={badge}
                            maxPx={9}
                            minPx={7.5}
                            textWrap={effectiveTextWrap}
                            className="w-full text-blue-600 dark:text-blue-400 font-mono font-bold uppercase leading-snug"
                          />
                        )}
                        {p.itemActionLabel !== '' && (
                          <div className={`mt-auto pt-1 w-full flex items-center ${textAlignCfg.ctaJustifyClass} gap-1 text-[10px] font-semibold text-blue-600 dark:text-blue-400`}>
                            <span>{p.itemActionLabel || 'View Details'}</span>
                            <span className="sc-hover-cta-arrow">→</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : sampleRows.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {sampleRows.map((row, idx) => {
                  const rawImg = resolveListItemRawImage(row, p.itemImageKey, true);
                  const imgSrc = rawImg ? resolvePreviewImage(rawImg, '') : '';
                  const label = String(row[titleKey] ?? row.name ?? `Item ${idx + 1}`);
                  const qty = row[qtyKey];
                  return (
                    <div
                      key={String(row.id ?? idx)}
                      style={gridCardInlineStyle}
                      className={`rounded-md border-0 bg-white dark:bg-slate-900 p-1.5 flex flex-col items-center gap-1 min-w-[68px] max-w-[96px] ${hoverClass}`}
                    >
                      {imgSrc && (
                        <SafeImage
                          src={imgSrc}
                          alt={label}
                          style={{
                            width: `${thumbW}px`,
                            height: `${thumbH}px`,
                            borderRadius: gRadius,
                            objectFit: gFit,
                            objectPosition: gPos,
                          }}
                          className="border-0 bg-slate-100 dark:bg-slate-800 shrink-0"
                        />
                      )}
                      <AutoFitCardText
                        text={label}
                        maxPx={10}
                        minPx={7.5}
                        textWrap={effectiveTextWrap}
                        className="font-medium text-slate-800 dark:text-slate-200 w-full text-center"
                      />
                      {qty !== undefined && qty !== '' && (
                        <span className="text-[9px] font-mono text-blue-600 dark:text-blue-400">×{String(qty)}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : null}
          </div>
        );
      }

      if (w.type === 'image') {
        const previewImg = resolvePreviewImage(p.imageUrl, ARTWORK_GALLERY[2].url);
        const dims = getImageDisplayDimensions(
          p.imageOrientation,
          'image',
          p.imageHeight,
          p.aspectRatio,
          p.imageWidth,
          p.imageHeight,
        );
        const ori = dims.orientation;
        const previewBoxClass =
          ori === 'portrait' ? 'h-20 w-14' : ori === 'landscape' ? 'h-14 w-24' : 'h-16 w-16';
        const previewRadius = getImageRadiusCss(p.rounded, 'xl');
        const previewFit = getImageObjectFitCss(p.imageFit, 'cover');
        const previewPos = getImageObjectPositionCss(p.imagePosition, 'center');
        const imgAlign = p.imageAlign ?? p.textAlign ?? 'left';
        const screenMode = p.imageScreenMode ?? 'default';
        const isFullScreen = screenMode !== 'default';
        const fadeCss = buildImageDirectionalFadeCss({
          bottom: p.imageFadeBottom,
          left: p.imageFadeLeft,
          right: p.imageFadeRight,
          color: p.imageFadeColor || project.theme?.backgroundColor || '#0f172a',
          strength: p.imageFadeStrength,
        });
        const imgAlignCls =
          imgAlign === 'right'
            ? 'justify-end'
            : imgAlign === 'center'
              ? 'justify-center'
              : 'justify-start';
        return (
          <div
            data-testid="canvas-image-preview"
            data-image-align={imgAlign}
            data-image-screen-mode={screenMode}
            data-has-fade={fadeCss ? 'true' : undefined}
            className={`flex items-center gap-3 rounded-lg p-1 w-full ${imgAlignCls}`}
            style={customStyle}
          >
            <div
              style={{ borderRadius: isFullScreen ? '8px' : previewRadius }}
              className={`relative ${isFullScreen ? 'h-14 w-24' : previewBoxClass} overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 shrink-0`}
            >
              <SafeImage
                src={previewImg}
                alt={p.alt || w.name}
                style={{
                  objectFit:
                    screenMode === 'stretch'
                      ? 'fill'
                      : screenMode === 'fit'
                        ? 'contain'
                        : screenMode === 'fill'
                          ? 'cover'
                          : previewFit,
                  objectPosition: previewPos,
                }}
                className="h-full w-full"
              />
              {fadeCss && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{ background: fadeCss }}
                />
              )}
            </div>
            <div className="text-[11px] opacity-80">
              <div className="font-medium flex flex-wrap items-center gap-1.5">
                <span>{p.alt || w.name}</span>
                {isFullScreen ? (
                  <span className="px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-600 dark:text-blue-400 text-[10px] font-semibold uppercase">
                    Full-Screen {screenMode}
                    {p.imageAsUnderlay !== false ? ' · Underlay' : ''}
                  </span>
                ) : (
                  <span className="capitalize opacity-70">
                    ({ori} · {dims.widthPx}×{dims.heightPx}px · {previewFit})
                  </span>
                )}
              </div>
              <div>
                {fadeCss
                  ? `Gradient fade: ${[p.imageFadeBottom && 'Bottom', p.imageFadeLeft && 'Left', p.imageFadeRight && 'Right'].filter(Boolean).join(', ')}`
                  : 'Clickable photo — link clicks & hovers in Event Sheet'}
              </div>
            </div>
          </div>
        );
      }

      if (w.type === 'image_map') {
        const previewImg = resolvePreviewImage(p.imageUrl, ARTWORK_GALLERY[0].url);
        const spots = p.hotspots ?? [];
        return (
          <div
            className="relative rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900"
            style={{ height: Math.min(200, p.imageHeight ?? 180), ...customStyle }}
          >
            <SafeImage src={previewImg} alt={w.name} className="w-full h-full object-cover opacity-85" />
            {spots.map((hs) => (
              <div
                key={hs.id}
                className="absolute border-2 border-blue-400 bg-blue-600/30 rounded flex items-center justify-center text-[10px] font-semibold text-white px-1 text-center"
                style={{
                  left: `${hs.xPct}%`,
                  top: `${hs.yPct}%`,
                  width: `${hs.wPct}%`,
                  height: `${hs.hPct}%`,
                }}
              >
                {hs.label}
              </div>
            ))}
          </div>
        );
      }

      if (w.type === 'dialogue_box') {
        return (
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 space-y-1" style={customStyle}>
            {p.speakerExpr && <div className="text-xs font-bold text-blue-700 dark:text-blue-300">{p.speakerExpr}</div>}
            <div className="text-xs">{p.text || 'Typewriter dialogue text...'}</div>
            <div className="text-[10px] opacity-65">Typewriter speed: {p.typeSpeedMs ?? 22}ms/char</div>
          </div>
        );
      }

      if (w.type === 'stat_counter') {
        const showLabel = p.showStatLabel !== false && (p.fieldLabel === undefined || p.fieldLabel.trim() !== '');
        const showSubtext = p.showStatSubtext !== false && Boolean(p.statSubtext?.trim());
        const showUnderlay = p.showStatUnderlay !== false;
        const sAlign = resolveStatCounterAlign(p.statAlign, p.textAlign);
        const statAlignCls = inHbox
          ? 'w-fit'
          : p.statAlign === 'right'
            ? 'w-fit ml-auto'
            : p.statAlign === 'center'
              ? 'w-fit mx-auto'
              : '';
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
                backgroundColor: applyBackgroundOpacity(
                  p.bgColor || project.theme?.surfaceColor || '#ffffff',
                  p.bgOpacity,
                ),
                ...(Number(p.bgOpacity) <= 0 && !p.glassmorphism
                  ? { backdropFilter: 'none', WebkitBackdropFilter: 'none' }
                  : {}),
              }
            : {};
        return (
          <div
            data-testid="canvas-stat-counter-preview"
            data-stat-align={sAlign}
            data-text-wrap={effectiveTextWrap || 'default'}
            data-show-underlay={showUnderlay ? 'true' : 'false'}
            data-bg-opacity={showUnderlay ? (p.bgOpacity ?? 100) : 0}
            className={`min-w-0 max-w-full ${statAlignCls ? `${statAlignCls} ` : ''}${
              showUnderlay
                ? `rounded-lg border border-slate-200 dark:border-slate-800 ${
                    hasUnderlayOpacity ? '' : 'bg-white dark:bg-slate-900 '
                  }px-3.5 py-2.5`
                : 'px-0 py-0'
            }`}
            style={{
              ...customStyle,
              ...statUnderlayStyle,
              ...(p.statAlign || inHbox ? { textAlign: sAlign } : {}),
            }}
          >
            {showLabel && (
              <div className="text-[11px] font-medium opacity-70">{p.fieldLabel ?? 'Stat'}</div>
            )}
            <div className={`${showLabel ? 'mt-0.5 ' : ''}text-lg font-bold font-mono tabular-nums`}>
              {p.valueExpr || '0'}
            </div>
            {showSubtext && <div className="text-[11px] opacity-65">{p.statSubtext}</div>}
          </div>
        );
      }

      if (w.type === 'spacer') {
        const spacerCfg = resolveSpacerConfig(p, 16, 24);
        if (spacerCfg.isVertical) {
          return (
            <div
              className={`flex items-center justify-center self-stretch shrink-0 ${cleanPreview ? '' : 'mx-auto border border-dashed border-slate-300/70 dark:border-slate-700/70 rounded'}`}
              style={{
                width: `${spacerCfg.widthPx}px`,
                minHeight: 24,
                ...customStyle,
              }}
              data-spacer-direction="vertical"
            >
              {spacerCfg.showDivider && (
                <div
                  className="w-px self-stretch min-h-[20px] bg-slate-300 dark:bg-slate-600"
                  style={p.borderColor ? { backgroundColor: p.borderColor } : undefined}
                />
              )}
            </div>
          );
        }
        return (
          <div
            className="flex items-center"
            style={{ height: Math.max(8, spacerCfg.heightPx), ...customStyle }}
            data-spacer-direction="horizontal"
          >
            {spacerCfg.showDivider && (
              <div
                className="w-full border-t border-slate-200 dark:border-slate-800"
                style={p.borderColor ? { borderTopColor: p.borderColor } : undefined}
              />
            )}
          </div>
        );
      }

      if (w.type === 'divider') {
        const lineStyle = p.dividerStyle ?? 'solid';
        const label = (p.dividerLabel ?? '').trim();
        const lineColor = p.borderColor || 'rgba(148, 163, 184, 0.45)';
        return (
          <div
            data-testid="canvas-divider"
            className="flex items-center gap-2.5 py-2 w-full"
            style={customStyle}
          >
            <div
              className="flex-1"
              style={{ borderTopWidth: 1, borderTopStyle: lineStyle, borderTopColor: lineColor }}
            />
            {label && (
              <span
                className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 shrink-0"
                style={p.textColor ? { color: p.textColor } : undefined}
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

      if (w.type === 'callout') {
        const tone = p.calloutTone ?? 'info';
        const palette =
          tone === 'success'
            ? { accent: '#16a34a', bg: 'rgba(22, 163, 74, 0.10)', border: 'rgba(22, 163, 74, 0.35)', icon: '✓' }
            : tone === 'warning'
              ? { accent: '#d97706', bg: 'rgba(217, 119, 6, 0.12)', border: 'rgba(217, 119, 6, 0.40)', icon: '!' }
              : tone === 'danger'
                ? { accent: '#dc2626', bg: 'rgba(220, 38, 38, 0.10)', border: 'rgba(220, 38, 38, 0.35)', icon: '✕' }
                : { accent: '#2563eb', bg: 'rgba(37, 99, 235, 0.10)', border: 'rgba(37, 99, 235, 0.35)', icon: 'i' };
        return (
          <div
            data-testid="canvas-callout"
            data-callout-tone={tone}
            className="rounded-lg px-3.5 py-2.5 flex items-start gap-2.5 text-left"
            style={{
              backgroundColor: p.bgColor || palette.bg,
              border: `1px solid ${p.borderColor || palette.border}`,
              borderLeftWidth: 4,
              borderLeftColor: p.borderColor || palette.accent,
              ...customStyle,
            }}
          >
            <span
              className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
              style={{ backgroundColor: palette.accent }}
              aria-hidden="true"
            >
              {palette.icon}
            </span>
            <div className="min-w-0 flex-1 space-y-0.5">
              {p.calloutTitle && (
                <div
                  className="text-xs font-bold leading-snug"
                  style={{ color: p.textColor || palette.accent }}
                >
                  {p.calloutTitle}
                </div>
              )}
              <div
                className="text-xs leading-relaxed whitespace-pre-line text-slate-700 dark:text-slate-200"
                style={p.textColor ? { color: p.textColor } : undefined}
              >
                {p.text || 'Callout message text...'}
              </div>
            </div>
          </div>
        );
      }

      if (w.type === 'checkbox') {
        return (
          <div className="flex items-center gap-2 text-xs text-slate-800 dark:text-slate-200 px-1 py-1 rounded" style={customStyle}>
            <span className="h-4 w-4 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 inline-block" />
            <span className="font-medium">{p.fieldLabel || 'Checkbox'}</span>
            <span className="font-mono text-[10px] opacity-60">→ {p.bindPath || 'variables.flag'}</span>
          </div>
        );
      }

      if (w.type === 'toggle_switch') {
        const activeColor = p.toggleActiveColor || project.theme?.accentColor || '#2563eb';
        return (
          <div
            data-testid="canvas-toggle-switch"
            className="flex items-center justify-between gap-3 px-2 py-1.5 rounded-lg"
            style={customStyle}
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate">{p.fieldLabel || 'Toggle Switch'}</div>
              <div className="font-mono text-[10px] opacity-60 truncate">
                → {p.bindPath || 'variables.autoMode'}
              </div>
            </div>
            <div className="inline-flex items-center gap-2 shrink-0">
              <span className="text-[10px] font-semibold opacity-80">
                {p.toggleOnLabel || 'ON'}
              </span>
              <span
                className="relative inline-flex h-6 w-11 items-center rounded-full p-0.5 transition-colors"
                style={{ backgroundColor: activeColor }}
              >
                <span className="inline-block h-5 w-5 translate-x-5 rounded-full bg-white shadow-xs" />
              </span>
            </div>
          </div>
        );
      }

      if (w.type === 'number_stepper') {
        const minVal = p.min ?? 0;
        const unit = p.stepperUnit ? ` ${p.stepperUnit}` : '';
        return (
          <div
            data-testid="canvas-number-stepper"
            className="flex items-center justify-between gap-3 px-2 py-1.5 rounded-lg"
            style={customStyle}
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate">{p.fieldLabel || 'Quantity'}</div>
              <div className="font-mono text-[10px] opacity-60 truncate">
                → {p.bindPath || 'variables.quantity'}
              </div>
            </div>
            <div className="inline-flex items-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shrink-0">
              <span className="px-2.5 py-1 text-xs font-bold text-slate-600 dark:text-slate-300 border-r border-slate-200 dark:border-slate-700">
                −
              </span>
              <span className="px-3 py-1 text-xs font-semibold tabular-nums">
                {minVal}
                {unit}
              </span>
              <span className="px-2.5 py-1 text-xs font-bold text-slate-600 dark:text-slate-300 border-l border-slate-200 dark:border-slate-700">
                +
              </span>
            </div>
          </div>
        );
      }

      if (w.type === 'star_rating') {
        const maxStars = Math.max(1, Math.min(10, Math.round(Number(p.starMax ?? 5))));
        const filledCount = Math.min(maxStars, Math.max(1, Math.ceil(maxStars * 0.8)));
        const starColor = p.starColor || '#f59e0b';
        const px = p.starSize === 'sm' ? 14 : p.starSize === 'lg' ? 24 : 18;
        return (
          <div
            data-testid="canvas-star-rating"
            className="flex items-center justify-between gap-3 px-2 py-1.5 rounded-lg"
            style={customStyle}
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate">{p.fieldLabel || 'Rating'}</div>
              <div className="font-mono text-[10px] opacity-60 truncate">
                {p.valueExpr?.trim()
                  ? `expr: ${p.valueExpr}`
                  : `→ ${p.bindPath || 'variables.rating'}`}
              </div>
            </div>
            <div className="inline-flex items-center gap-1 shrink-0">
              {Array.from({ length: maxStars }).map((_, idx) => {
                const active = idx < filledCount;
                return (
                  <svg
                    key={idx}
                    width={px}
                    height={px}
                    viewBox="0 0 24 24"
                    fill={active ? starColor : 'none'}
                    stroke={active ? starColor : '#94a3b8'}
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                );
              })}
              {p.starShowNumeric !== false && (
                <span className="ml-1 text-[11px] font-semibold tabular-nums opacity-75">
                  {filledCount}/{maxStars}
                </span>
              )}
            </div>
          </div>
        );
      }

      if (w.type === 'status_badge') {
        const badgePres = resolveStatusBadgePresentation(
          p,
          createInitialRuntimeState(project),
          project,
          project.theme?.accentColor || '#2563eb',
        );
        const sizeCls =
          p.badgeSize === 'sm'
            ? 'px-2 py-0.5 text-[10px]'
            : p.badgeSize === 'lg'
              ? 'px-3.5 py-1.5 text-sm'
              : 'px-2.5 py-1 text-xs';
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
          <div className={`flex ${alignCls} py-0.5`} style={customStyle}>
            <span
              data-testid="canvas-status-badge"
              className={`inline-flex items-center gap-1.5 font-semibold leading-none ${sizeCls} ${shapeCls}`}
              style={{
                backgroundColor: badgePres.bgColor,
                color: badgePres.textColor,
              }}
            >
              {badgePres.prefix ? <span className="opacity-85">{badgePres.prefix}</span> : null}
              <span>{badgePres.text}</span>
            </span>
          </div>
        );
      }

      if (w.type === 'radio_group') {
        const opts = p.options ?? [{ label: 'Option A', value: 'a' }];
        const hasAnyPhoto = opts.some((opt) => Boolean(opt.imageUrl?.trim()));
        const isSegmented = p.radioStyle === 'segmented';
        const isVertical = p.radioDirection === 'vertical';
        if (isSegmented) {
          const segColors = resolveRadioSegmentedColors(
            project.theme?.accentColor || '#3b82f6',
            project.theme?.surfaceColor || '#1e293b',
            p.radioActiveColor,
            isDarkGameTheme(project.theme),
          );
          return (
            <div className="space-y-1.5 px-1 py-1 rounded" style={customStyle}>
              {p.fieldLabel && (
                <div className="text-xs font-semibold">{p.fieldLabel}</div>
              )}
              <div
                data-testid="canvas-radio-segmented"
                className="w-full rounded-xl border p-1 grid gap-1"
                style={{
                  backgroundColor: segColors.trackBg,
                  borderColor: segColors.trackBorder,
                  gridTemplateColumns: isVertical
                    ? 'minmax(0, 1fr)'
                    : `repeat(${Math.max(1, opts.length)}, minmax(0, 1fr))`,
                }}
              >
                {opts.map((opt, optIdx) => {
                  const isActive = optIdx === 0;
                  const optPhoto = opt.imageUrl ? resolvePreviewImage(opt.imageUrl, '') : '';
                  return (
                    <div
                      key={`${opt.value}-${optIdx}`}
                      className="rounded-lg px-3 py-2 text-xs font-semibold flex flex-col items-center justify-center gap-1.5 text-center transition-all"
                      style={
                        isActive
                          ? {
                              backgroundColor: segColors.activeBg,
                              color: segColors.activeText,
                              boxShadow: '0 1px 3px rgba(0,0,0,0.18)',
                            }
                          : {
                              backgroundColor: 'transparent',
                              opacity: 0.78,
                            }
                      }
                    >
                      {hasAnyPhoto && optPhoto && (
                        <div className="w-full h-14 overflow-hidden rounded-md">
                          <SafeImage
                            src={optPhoto}
                            alt={opt.label}
                            data-testid="canvas-radio-photo"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}
                      <span className={`${resolveTextWrapClass(effectiveTextWrap, 'truncate')} max-w-full`}>{opt.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        }
        return (
          <div className="space-y-1.5 px-1 py-1 rounded" style={customStyle}>
            <div className="text-xs font-semibold">{p.fieldLabel || 'Radio Group'}</div>
            <div className={hasAnyPhoto ? 'grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs' : `flex ${isVertical ? 'flex-col gap-2' : 'flex-wrap gap-3'} text-xs opacity-85`}>
              {opts.map((opt, optIdx) => {
                const optPhoto = opt.imageUrl ? resolvePreviewImage(opt.imageUrl, '') : '';
                if (hasAnyPhoto) {
                  return (
                    <div
                      key={`${opt.value}-${optIdx}`}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 flex flex-col gap-1.5"
                    >
                      {optPhoto ? (
                        <div className="w-full h-16 overflow-hidden rounded-md border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
                          <SafeImage
                            src={optPhoto}
                            alt={opt.label}
                            data-testid="canvas-radio-photo"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-full h-16 rounded-md border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center text-[10px] text-slate-400">
                          No Photo
                        </div>
                      )}
                      <span className="inline-flex items-center gap-1.5 font-medium min-w-0">
                        <span className="h-3.5 w-3.5 rounded-full border border-slate-400 inline-block shrink-0" />
                        <span className={resolveTextWrapClass(effectiveTextWrap, 'truncate')}>{opt.label}</span>
                      </span>
                    </div>
                  );
                }
                return (
                  <span key={`${opt.value}-${optIdx}`} className="inline-flex items-center gap-1.5">
                    <span className="h-3.5 w-3.5 rounded-full border border-slate-400 inline-block" />
                    {opt.label}
                  </span>
                );
              })}
            </div>
          </div>
        );
      }

      if (w.type === 'prefab_instance') {
        const prefab = (project.prefabs ?? []).find((pf) => pf.id === p.prefabId);
        return (
          <div className="rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-950/40 p-2.5 flex items-center justify-between gap-2 text-xs" style={customStyle}>
            <div className="flex items-center gap-2">
              <Box className="h-4 w-4 text-blue-600 shrink-0" aria-hidden="true" />
              <div>
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  Prefab Instance: {prefab?.name ?? 'Missing Prefab'}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Synced automatically from Prefabs library
                </div>
              </div>
            </div>
          </div>
        );
      }

      if (w.type === 'progress_bar') {
        return (
          <div className="space-y-1 rounded p-1" style={customStyle}>
            <div className="flex justify-between text-xs">
              <span>{p.fieldLabel || 'Stat'}</span>
              <span className="font-mono opacity-75">{p.valueExpr || '75'}</span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div className="h-full w-3/4 bg-blue-600 rounded-full" />
            </div>
          </div>
        );
      }

      if (w.type === 'select') {
        const previewOpts = resolveDynamicSelectOptions(p, undefined, project);
        const firstLabel = previewOpts[0]?.label || (p.optionsDataSource ? 'No items in array' : 'Select option...');
        return (
          <div className="space-y-1 rounded p-1" style={customStyle}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold">{p.fieldLabel || w.name}</span>
              {p.optionsDataSource && (
                <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400 truncate">
                  {p.optionsDataSource} ({previewOpts.length})
                </span>
              )}
            </div>
            <div
              data-testid="canvas-select-preview"
              className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-200 flex items-center justify-between gap-2"
            >
              <span className={`min-w-0 flex-1 ${resolveTextWrapClass(effectiveTextWrap, 'truncate')}`}>{firstLabel}</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-55 shrink-0" aria-hidden="true" />
            </div>
          </div>
        );
      }

      if (w.type === 'textarea') {
        const rows = Math.max(2, Math.min(12, Number(p.textareaRows ?? 4) || 4));
        const maxLen = Number(p.maxLength ?? 0) || 0;
        return (
          <div className="space-y-1 rounded p-1" style={customStyle} data-testid="canvas-textarea">
            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
              <span>{p.fieldLabel || w.name}</span>
              <span className="text-[10px] font-normal text-slate-400 font-mono">
                {rows} rows{maxLen > 0 ? ` · max ${maxLen}` : ''}
              </span>
            </div>
            <div
              className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-2.5 py-2 text-[11px] text-slate-500 dark:text-slate-400"
              style={{ minHeight: `${Math.min(120, Math.max(48, rows * 18))}px` }}
            >
              <div className="opacity-70">{p.placeholder || 'Write here...'}</div>
              <div className="mt-1 text-[10px] font-mono opacity-60">
                textarea → {p.bindPath || 'unbound'}
              </div>
            </div>
          </div>
        );
      }

      if (w.type === 'input' || w.type === 'date_input' || w.type === 'slider') {
        return (
          <div className="space-y-1 rounded p-1" style={customStyle}>
            <div className="text-[11px] font-semibold">{p.fieldLabel || w.name}</div>
            <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-[11px] text-slate-500 dark:text-slate-400 font-mono">
              {w.type} → {p.bindPath || 'unbound'}
            </div>
          </div>
        );
      }

      if (w.type === 'data_list') {
        const effectiveListLayout = resolveDynamicCardLayoutFromData(p.itemLayout, project.data, 'row');
        const isPortraitCard = effectiveListLayout === 'portrait_card';
        const isProfileGrid = effectiveListLayout === 'profile_grid';
        const isGradientRow = effectiveListLayout === 'gradient_row';
        const isWidePhotoBars = effectiveListLayout === 'wide_photo_bars';
        const isPhotoBars = isWidePhotoBars;
        const isSplitBannerRow = effectiveListLayout === 'split_banner_row';
        const isVerticalTypoPoster = effectiveListLayout === 'vertical_typo_poster';
        const isCardGrid = effectiveListLayout === 'card';
        const textAlignCfg = getCardTextAlignStyles(p.textAlign);
        const listCardColors = resolveCardSurfaceColors(
          p,
          '#ffffff',
          '#0f172a',
          isSplitBannerRow ? '#333333' : isPhotoBars,
        );
        const listCardInlineStyle: React.CSSProperties =
          listCardColors.hasCustomCardBg || isSplitBannerRow
            ? { backgroundColor: listCardColors.cardBgColor, color: listCardColors.cardTextColor }
            : {};
        const lDims = getImageDisplayDimensions(
          p.imageOrientation,
          'list',
          undefined,
          undefined,
          p.imageWidth,
          p.imageHeight,
        );
        const sizeNote = lDims.isCustomSize ? `, ${lDims.widthPx}×${lDims.heightPx}px` : '';
        const roundNote =
          p.rounded && p.rounded !== 'md'
            ? `, ${p.rounded === 'full' ? 'circle' : p.rounded === 'none' ? 'sharp' : 'rounded'}`
            : '';
        const fitNote = p.imageFit === 'contain' ? ', contain' : '';
        const combinedSources = getCombinedArraySources(p.dataSource, p.extraDataSources);
        const rawListRows = resolveMultiArrayRecords(project.data.arrays, p.dataSource, p.extraDataSources);
        const resolvedListPreviewSort = resolveDynamicSortFieldFromData(p.sortByKey, project.data);
        const sortedPreviewRows = resolvedListPreviewSort
          ? sortArrayRecords(
              rawListRows,
              resolvedListPreviewSort,
              resolveDynamicSortDirectionFromData(p.sortDirection, p.sortByKey, w.type, project.data),
            )
          : rawListRows;
        const limitedPreviewRows =
          p.maxItems && p.maxItems > 0 ? sortedPreviewRows.slice(0, p.maxItems) : sortedPreviewRows;
        const isMobilePreview = devicePreview === 'phone';
        const rawBaseListCols =
          isMobilePreview && p.itemColumnsMobile !== undefined && String(p.itemColumnsMobile).trim() !== ''
            ? p.itemColumnsMobile
            : (p.itemColumns ?? p.columns);
        const resolvedDynListCols = isDynamicCardColumnsExpr(rawBaseListCols)
          ? resolveDynamicCardColumnsFromData(rawBaseListCols, project.data, 9)
          : undefined;
        const listCols = resolveEffectiveListColumns(
          effectiveListLayout,
          parseColumnCountValue(rawBaseListCols, 9),
          undefined,
          undefined,
          9,
          isDynamicCardLayoutExpr(p.itemLayout),
          resolvedDynListCols,
        );
        const sampleRows = limitedPreviewRows.slice(
          0,
          isPortraitCard || isPhotoBars || isVerticalTypoPoster
            ? Math.max(listCols, 3)
            : Math.max(listCols, 2),
        );
        const scale = Math.min(1, 56 / Math.max(lDims.widthPx, lDims.heightPx, 1));
        const thumbW = Math.max(24, Math.round(lDims.widthPx * scale));
        const thumbH = Math.max(24, Math.round(lDims.heightPx * scale));
        const lRadius = getImageRadiusCss(p.rounded, 'md');
        const lFit = getImageObjectFitCss(p.imageFit, 'cover');
        const lPos = getImageObjectPositionCss(
          p.imagePosition ??
            (isPortraitCard || isProfileGrid || isGradientRow || isPhotoBars || isSplitBannerRow || isVerticalTypoPoster ? 'top' : 'center'),
          isPortraitCard || isProfileGrid || isGradientRow || isPhotoBars || isSplitBannerRow || isVerticalTypoPoster ? 'top' : 'center',
        );
        const titleKey = p.itemTitleKey || 'name';
        const subKey = p.itemSubtitleKey || '';
        const badgeKey = p.itemBadgeKey || '';
        const metaKey = p.itemMetaKey || '';
        const imgKey = p.itemImageKey || '';
        const hoverClass = getHoverEffectClass(
          p.hoverEffect ?? (isPortraitCard || isPhotoBars || isVerticalTypoPoster ? 'lift_zoom' : 'none'),
        );
        const layoutLabel = isWidePhotoBars
          ? 'Photo Banner + Label Bars'
          : isSplitBannerRow
            ? 'Split Photo Banner Row'
            : isVerticalTypoPoster
              ? 'Vertical Typography Poster'
              : isPortraitCard
                ? 'Portrait Photo Card'
                : isProfileGrid
                  ? 'Square Profile Grid'
                  : isGradientRow
                    ? 'Gradient Fade Banner Row'
                    : isCardGrid
                      ? 'Card Grid'
                      : 'Horizontal Row';

        const listAlignLayout = getDataListAlignLayout(listCols, 8, p.dataListAlign);
        return (
          <div
            data-testid="canvas-data-list-preview"
            data-item-layout={effectiveListLayout}
            data-card-align={listAlignLayout.align}
            data-text-wrap={effectiveTextWrap || 'default'}
            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 text-[11px] text-slate-600 dark:text-slate-400 space-y-2"
            style={customStyle}
          >
            <div>
              <div className="font-semibold">
                Data List →{' '}
                {combinedSources.length > 0
                  ? combinedSources.map((s) => `arrays.${s}`).join(' + ')
                  : p.dataSource || 'arrays.items'}
                {p.maxItems && p.maxItems > 0 ? ` · Top ${p.maxItems}` : ''}
              </div>
              <div className="mt-0.5 opacity-80">
                Renders each item ({layoutLabel} · {listCols} {listCols === 1 ? 'col' : 'cols'}
                {p.itemColumnsMobile ? ` · Mobile ${p.itemColumnsMobile}` : ''}
                {p.dataListAlign && p.dataListAlign !== 'left' ? ` · Align ${p.dataListAlign}` : ''})
                {p.showSearchBar || p.searchExpr ? ' · Live Search' : ''}
                {(p.extraFilters?.length ?? 0) > 0 ? ` · +${p.extraFilters!.length} Filters` : ''}
                {p.paginationEnabled ? ` · ${p.paginationStyle === 'load_more' ? 'Load More' : 'Pages'} (${p.pageSize ?? 12}/pg)` : ''}
                {imgKey ? ` · Image: ${imgKey} (${lDims.orientation}${sizeNote}${roundNote}${fitNote})` : ''}
                {p.hoverEffect && p.hoverEffect !== 'none' ? ` · Hover: ${p.hoverEffect}` : isPortraitCard || isPhotoBars ? ' · Hover: lift_zoom' : ''}
              </div>
            </div>
            {p.showSearchBar && (
              <div className="flex items-center gap-1.5 rounded-md border border-slate-300/80 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[10px] text-slate-400">
                <Search className="h-3 w-3 shrink-0 opacity-70" aria-hidden="true" />
                <span className="truncate">{p.searchPlaceholder || 'Search items...'}</span>
              </div>
            )}
            {sampleRows.length > 0 && isPhotoBars ? (
              <div style={listAlignLayout.containerStyle as React.CSSProperties}>
                {sampleRows.map((row, idx) => {
                  const rawImg = resolveListItemRawImage(row, p.itemImageKey, true);
                  const imgSrc = rawImg ? resolvePreviewImage(rawImg, '') : '';
                  const title = String(row[titleKey] ?? row.name ?? `Item ${idx + 1}`);
                  const subtitle = subKey ? String(row[subKey] ?? '') : '';
                  const badge = badgeKey ? String(row[badgeKey] ?? '') : '';
                  const meta = metaKey ? String(row[metaKey] ?? '') : '';
                  const secondaryBar = subtitle || badge || meta;
                  const barRadius = getRowCornerRadiusCss(p.itemRowShape, p.borderRadiusPx, '8px');
                  const photoRadius = getRowCornerRadiusCss(p.itemRowShape, p.borderRadiusPx, '14px', true);
                  return (
                    <div
                      key={String(row.id ?? idx)}
                      data-testid="canvas-wide-photo-bars-item"
                      data-card-bg={listCardColors.cardBgColor}
                      style={listAlignLayout.itemStyle as React.CSSProperties}
                      className={`flex flex-col gap-1.5 ${hoverClass}`}
                    >
                      <div
                        style={{ borderRadius: photoRadius }}
                        className="relative aspect-[16/9] w-full overflow-hidden shadow-xs bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold"
                      >
                        {imgSrc ? (
                          <SafeImage
                            src={imgSrc}
                            alt={title}
                            data-testid="canvas-list-thumb"
                            style={{ objectFit: lFit, objectPosition: lPos }}
                            className="absolute inset-0 h-full w-full sc-hover-img"
                          />
                        ) : (
                          title.slice(0, 2).toUpperCase()
                        )}
                      </div>
                      <AutoFitCardText
                        text={title}
                        maxPx={10.5}
                        minPx={7.5}
                        textWrap={effectiveTextWrap}
                        style={{
                          backgroundColor: listCardColors.cardBgColor,
                          color: listCardColors.cardTextColor,
                          borderRadius: barRadius,
                        }}
                        className="w-full min-h-[24px] flex items-center justify-center px-2 py-0.5 text-center font-bold uppercase tracking-wider"
                      />
                      {secondaryBar && (
                        <AutoFitCardText
                          text={secondaryBar}
                          maxPx={9}
                          minPx={7}
                          textWrap={effectiveTextWrap}
                          style={{
                            backgroundColor: listCardColors.cardBgColor,
                            color: listCardColors.cardTextColor,
                            borderRadius: barRadius,
                          }}
                          className="w-full min-h-[20px] flex items-center justify-center px-2 py-0.5 text-center font-medium uppercase tracking-wider opacity-95"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            ) : sampleRows.length > 0 && isPortraitCard ? (
              <div style={listAlignLayout.containerStyle as React.CSSProperties}>
                {sampleRows.map((row, idx) => {
                  const rawImg = resolveListItemRawImage(row, p.itemImageKey, true);
                  const imgSrc = rawImg ? resolvePreviewImage(rawImg, '') : '';
                  const title = String(row[titleKey] ?? row.name ?? `Item ${idx + 1}`);
                  const subtitle = subKey ? String(row[subKey] ?? '') : '';
                  const badge = badgeKey ? String(row[badgeKey] ?? '') : '';
                  const meta = metaKey ? String(row[metaKey] ?? '') : '';
                  return (
                    <div
                      key={String(row.id ?? idx)}
                      data-testid="canvas-portrait-card"
                      data-text-align={textAlignCfg.align}
                      style={{ ...listCardInlineStyle, ...(listAlignLayout.itemStyle as React.CSSProperties) }}
                      className={`overflow-hidden rounded-xl border-0 bg-white dark:bg-slate-900 flex flex-col ${textAlignCfg.textClass} ${hoverClass}`}
                    >
                      <div className="aspect-[3/4] w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
                        {imgSrc && (
                          <SafeImage
                            src={imgSrc}
                            alt={title}
                            data-testid="canvas-list-thumb"
                            style={{ objectFit: lFit, objectPosition: lPos }}
                            className="h-full w-full sc-hover-img"
                          />
                        )}
                      </div>
                      <div className={`p-2 flex flex-col gap-1 flex-1 ${textAlignCfg.itemsClass} ${textAlignCfg.textClass}`}>
                        {(title || meta) && (
                          <div className={`w-full flex flex-wrap items-center gap-1 text-[9px] ${textAlignCfg.justifyClass}`}>
                            {title && (
                              <AutoFitCardText
                                as="span"
                                text={title}
                                maxPx={11}
                                minPx={7.5}
                                textWrap={effectiveTextWrap}
                                className="inline-block max-w-full px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-600 dark:text-blue-400 font-mono font-bold uppercase leading-snug"
                              />
                            )}
                            {meta && <span className={`opacity-60 ${resolveTextWrapClass(effectiveTextWrap, 'truncate')}`}>{meta}</span>}
                          </div>
                        )}
                        {subtitle && (
                          <AutoFitCardText
                            text={subtitle}
                            maxPx={9}
                            minPx={7.5}
                            textWrap={effectiveTextWrap}
                            className="w-full font-bold"
                          />
                        )}
                        {badge && (
                          <AutoFitCardText
                            text={badge}
                            maxPx={9}
                            minPx={7.5}
                            textWrap={effectiveTextWrap}
                            className="w-full text-blue-600 dark:text-blue-400 font-mono font-bold uppercase leading-snug"
                          />
                        )}
                        {p.itemActionLabel !== '' && (
                          <div className={`mt-auto pt-1 w-full flex items-center ${textAlignCfg.ctaJustifyClass} gap-1 min-w-0 text-[10px] font-semibold text-blue-600 dark:text-blue-400`}>
                            <span className={resolveTextWrapClass(effectiveTextWrap, 'truncate')}>{p.itemActionLabel || 'Select'}</span>
                            <span className="sc-hover-cta-arrow shrink-0">→</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : sampleRows.length > 0 && isProfileGrid ? (
              <div style={listAlignLayout.containerStyle as React.CSSProperties}>
                {sampleRows.map((row, idx) => {
                  const rawImg = resolveListItemRawImage(row, p.itemImageKey, true);
                  const imgSrc = rawImg ? resolvePreviewImage(rawImg, '') : '';
                  const title = String(row[titleKey] ?? row.name ?? `Item ${idx + 1}`);
                  const subtitle = subKey ? String(row[subKey] ?? '') : '';
                  const badge = badgeKey ? String(row[badgeKey] ?? '') : '';
                  const meta = metaKey ? String(row[metaKey] ?? '') : '';
                  const headerInlineInfo = meta || badge;
                  const detailItems = getProfileCardDetailItems(
                    row,
                    p.itemDetailFields,
                    [titleKey, subKey, badgeKey, metaKey, imgKey],
                    project.monetaryConfig,
                    6,
                  );
                  const cardRadius = getRowCornerRadiusCss(p.itemRowShape, p.borderRadiusPx, '12px', true);
                  return (
                    <div
                      key={String(row.id ?? idx)}
                      data-testid="canvas-profile-grid-item"
                      data-row-shape={p.itemRowShape ?? 'default'}
                      style={{ borderRadius: cardRadius, ...listCardInlineStyle, ...(listAlignLayout.itemStyle as React.CSSProperties) }}
                      className={`border-0 bg-white dark:bg-slate-900 p-2.5 flex flex-col gap-2 overflow-hidden ${hoverClass}`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="h-10 w-10 rounded-full overflow-hidden shrink-0 border-0 bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold">
                          {imgSrc ? (
                            <SafeImage
                              src={imgSrc}
                              alt={title}
                              data-testid="canvas-list-thumb"
                              style={{ objectFit: lFit, objectPosition: lPos }}
                              className="h-full w-full sc-hover-img"
                            />
                          ) : (
                            title.slice(0, 2).toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline gap-1.5 min-w-0 w-full">
                            <AutoFitCardText
                              text={title}
                              maxPx={11}
                              minPx={7.5}
                              textWrap={effectiveTextWrap}
                              className="flex-1 min-w-0 font-bold"
                            />
                            {headerInlineInfo && (
                              <span className={`text-[9px] opacity-65 shrink-0 max-w-[40%] ${resolveTextWrapClass(effectiveTextWrap, 'truncate')}`}>
                                {headerInlineInfo}
                              </span>
                            )}
                          </div>
                          {subtitle && (
                            <AutoFitCardText
                              text={subtitle}
                              maxPx={9.5}
                              minPx={7.5}
                              textWrap={effectiveTextWrap}
                              className="w-full opacity-70"
                            />
                          )}
                        </div>
                      </div>
                      <div className="w-full border-t border-slate-300 dark:border-slate-700" />
                      {detailItems.length > 0 && (
                        <div
                          data-testid="canvas-profile-grid-details"
                          className="grid grid-cols-2 gap-x-2 gap-y-1 text-[9.5px] tabular-nums"
                        >
                          {detailItems.map((det) => (
                            <div key={det.key} className={`min-w-0 ${resolveTextWrapClass(effectiveTextWrap, 'truncate')}`}>
                              <span className="text-slate-500 dark:text-slate-400">{det.label}: </span>
                              <span className="font-semibold text-slate-800 dark:text-slate-100">{det.value}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : sampleRows.length > 0 && isGradientRow ? (
              <div className="space-y-1.5">
                {sampleRows.map((row, idx) => {
                  const rawImg = resolveListItemRawImage(row, p.itemImageKey, false);
                  const imgSrc = rawImg ? resolvePreviewImage(rawImg, '') : '';
                  const title = String(row[titleKey] ?? row.name ?? `Item ${idx + 1}`);
                  const subtitle = subKey ? String(row[subKey] ?? '') : '';
                  const badge = badgeKey ? String(row[badgeKey] ?? '') : '';
                  const meta = metaKey ? String(row[metaKey] ?? '') : '';
                  const headerInlineInfo = meta || badge;
                  const detailItems = getProfileCardDetailItems(
                    row,
                    p.itemDetailFields,
                    [titleKey, subKey, badgeKey, metaKey, imgKey],
                    project.monetaryConfig,
                    4,
                  );
                  const bannerRadius = getRowCornerRadiusCss(p.itemRowShape, p.borderRadiusPx, '10px', true);
                  const fadeMask = getGradientBannerMaskCss();
                  return (
                    <div
                      key={String(row.id ?? idx)}
                      data-testid="canvas-gradient-row-item"
                      data-row-shape={p.itemRowShape ?? 'default'}
                      style={{ borderRadius: bannerRadius, ...listCardInlineStyle }}
                      className={`relative overflow-hidden border-0 bg-white dark:bg-slate-900 flex items-stretch min-h-[68px] ${hoverClass}`}
                    >
                      {imgSrc && (
                        <div
                          className="relative w-20 shrink-0 overflow-hidden"
                          style={{
                            maskImage: fadeMask,
                            WebkitMaskImage: fadeMask,
                          }}
                        >
                          <SafeImage
                            src={imgSrc}
                            alt={title}
                            data-testid="canvas-list-thumb"
                            style={{ objectFit: lFit, objectPosition: lPos }}
                            className="absolute inset-0 h-full w-full sc-hover-img"
                          />
                        </div>
                      )}
                      <div className="relative z-10 flex-1 min-w-0 py-2 pr-2.5 pl-1.5 flex flex-col justify-between gap-1">
                        <div className="min-w-0 w-full">
                          <div className="flex items-baseline gap-1.5 min-w-0 w-full">
                            <AutoFitCardText
                              text={title}
                              maxPx={11.5}
                              minPx={8}
                              textWrap={effectiveTextWrap}
                              className="flex-1 min-w-0 font-bold"
                            />
                            {headerInlineInfo && (
                              <span className={`text-[9.5px] opacity-65 shrink-0 max-w-[40%] ${resolveTextWrapClass(effectiveTextWrap, 'truncate')}`}>
                                {headerInlineInfo}
                              </span>
                            )}
                          </div>
                          {subtitle && (
                            <AutoFitCardText
                              text={subtitle}
                              maxPx={9.5}
                              minPx={7.5}
                              textWrap={effectiveTextWrap}
                              className="w-full opacity-70"
                            />
                          )}
                        </div>
                        {detailItems.length > 0 && (
                          <div
                            data-testid="canvas-gradient-row-details"
                            className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[9px] text-slate-500 dark:text-slate-400 tabular-nums"
                          >
                            {detailItems.map((det) => (
                              <span key={det.key} className={resolveTextWrapClass(effectiveTextWrap, 'truncate')}>
                                {det.label}: <strong className="text-slate-800 dark:text-slate-200">{det.value}</strong>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : sampleRows.length > 0 && isSplitBannerRow ? (
              <div style={listAlignLayout.containerStyle as React.CSSProperties}>
                {sampleRows.map((row, idx) => {
                  const rawImg = resolveListItemRawImage(row, p.itemImageKey, true);
                  const imgSrc = rawImg ? resolvePreviewImage(rawImg, '') : '';
                  const title = String(row[titleKey] ?? row.name ?? `Item ${idx + 1}`);
                  const subtitle = subKey ? String(row[subKey] ?? '') : '';
                  const badge = badgeKey ? String(row[badgeKey] ?? '') : '';
                  const meta = metaKey ? String(row[metaKey] ?? '') : '';
                  const eyebrow = buildSplitBannerEyebrow(subtitle, badge, meta);
                  const detailItems = extractRowDetailItems(row, p.itemDetailFields, project.monetaryConfig);
                  const tileRadius = getRowCornerRadiusCss(p.itemRowShape, p.borderRadiusPx, '0px', true);
                  return (
                    <div
                      key={String(row.id ?? idx)}
                      data-testid="canvas-split-banner-row-item"
                      data-row-shape={p.itemRowShape ?? 'default'}
                      style={{ ...(listAlignLayout.itemStyle as React.CSSProperties) }}
                      className={`flex items-stretch gap-2 min-h-[68px] ${hoverClass}`}
                    >
                      {imgSrc && (
                        <div
                          style={{ borderRadius: tileRadius }}
                          className="relative w-[68px] shrink-0 overflow-hidden bg-slate-200 dark:bg-slate-800"
                        >
                          <SafeImage
                            src={imgSrc}
                            alt={title}
                            data-testid="canvas-list-thumb"
                            style={{ objectFit: lFit, objectPosition: lPos }}
                            className="absolute inset-0 h-full w-full sc-hover-img"
                          />
                        </div>
                      )}
                      <div
                        style={{
                          borderRadius: tileRadius,
                          backgroundColor: listCardColors.cardBgColor,
                          color: listCardColors.cardTextColor,
                        }}
                        className="flex-1 min-w-0 px-3 py-2 flex flex-col justify-start gap-0.5 overflow-hidden"
                      >
                        {eyebrow && (
                          <AutoFitCardText
                            text={eyebrow}
                            maxPx={9.5}
                            minPx={7.5}
                            textWrap={effectiveTextWrap}
                            className="w-full uppercase tracking-[0.05em] opacity-75 leading-tight"
                          />
                        )}
                        <AutoFitCardText
                          text={title}
                          maxPx={15}
                          minPx={9.5}
                          textWrap={effectiveTextWrap}
                          className="w-full uppercase font-medium tracking-[0.03em] leading-tight"
                        />
                        {detailItems.length > 0 && (
                          <div className="mt-auto pt-1 flex flex-wrap gap-x-2 gap-y-0.5 text-[8.5px] opacity-75 tabular-nums">
                            {detailItems.map((det) => (
                              <span key={det.key} className={resolveTextWrapClass(effectiveTextWrap, 'truncate')}>
                                {det.label}: <strong>{det.value}</strong>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : sampleRows.length > 0 && isVerticalTypoPoster ? (
              <div style={listAlignLayout.containerStyle as React.CSSProperties}>
                {sampleRows.map((row, idx) => {
                  const rawImg = resolveListItemRawImage(row, p.itemImageKey, true);
                  const imgSrc = rawImg ? resolvePreviewImage(rawImg, '') : '';
                  const title = String(row[titleKey] ?? row.name ?? `Item ${idx + 1}`);
                  const subtitle = subKey ? String(row[subKey] ?? '') : '';
                  const badge = badgeKey ? String(row[badgeKey] ?? '') : '';
                  const meta = metaKey ? String(row[metaKey] ?? '') : '';
                  const positionText = badge || meta;
                  const posterRadius = getRowCornerRadiusCss(p.itemRowShape, p.borderRadiusPx, '0px', true);
                  const typo = computeVerticalPosterTypography(title, subtitle, true);
                  return (
                    <div
                      key={String(row.id ?? idx)}
                      data-testid="canvas-vertical-typo-poster-item"
                      data-row-shape={p.itemRowShape ?? 'default'}
                      style={{
                        borderRadius: posterRadius,
                        containerType: 'inline-size',
                        fontFamily: VERTICAL_TYPO_POSTER_FONT_FAMILY,
                        backgroundColor: listCardColors.hasCustomCardBg ? listCardColors.cardBgColor : '#262930',
                        ...(listAlignLayout.itemStyle as React.CSSProperties),
                      }}
                      className={`relative aspect-[2/3] w-full overflow-hidden ${hoverClass}`}
                    >
                      {imgSrc ? (
                        <SafeImage
                          src={imgSrc}
                          alt={title}
                          data-testid="canvas-list-thumb"
                          style={{ objectFit: lFit, objectPosition: lPos }}
                          className="absolute inset-0 h-full w-full sc-hover-img"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-white/30 font-bold text-sm">
                          {title.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background:
                            'linear-gradient(to left, rgba(0,0,0,0.44) 0%, rgba(0,0,0,0.14) 30%, rgba(0,0,0,0) 58%), linear-gradient(to top, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0.1) 24%, rgba(0,0,0,0) 48%)',
                        }}
                      />
                      <div
                        className="absolute right-[4%] bottom-[3.5%] top-[4%] z-10 flex items-end justify-end pointer-events-none max-w-[24%]"
                      >
                        <span
                          style={{
                            writingMode: 'vertical-rl',
                            textOrientation: 'upright',
                            fontFamily: VERTICAL_TYPO_POSTER_FONT_FAMILY,
                            fontSize: typo.titleFontCss,
                            letterSpacing: '0.06em',
                            lineHeight: 1.05,
                            textShadow: '0 1px 8px rgba(0,0,0,0.55), 0 1px 3px rgba(0,0,0,0.4)',
                          }}
                          className="uppercase text-white font-normal whitespace-nowrap max-h-full overflow-hidden"
                        >
                          {title}
                        </span>
                      </div>
                      {(subtitle || positionText) && (
                        <div
                          className="absolute left-[5%] bottom-[3.5%] right-[22%] z-10 pointer-events-none flex flex-col items-start gap-0.5 min-w-0"
                        >
                          {subtitle && (
                            <div
                              style={{
                                fontFamily: VERTICAL_TYPO_POSTER_FONT_FAMILY,
                                fontSize: typo.positionFontCss,
                                letterSpacing: '0.05em',
                                lineHeight: 1.22,
                                textShadow: '0 1px 6px rgba(0,0,0,0.55), 0 1px 2px rgba(0,0,0,0.4)',
                              }}
                              className="w-full uppercase text-white font-normal truncate"
                            >
                              {subtitle}
                            </div>
                          )}
                          {positionText && (
                            <div
                              style={{
                                fontFamily: VERTICAL_TYPO_POSTER_FONT_FAMILY,
                                fontSize: typo.positionFontCss,
                                letterSpacing: '0.05em',
                                lineHeight: 1.22,
                                textShadow: '0 1px 6px rgba(0,0,0,0.55), 0 1px 2px rgba(0,0,0,0.4)',
                              }}
                              className="w-full uppercase text-white font-normal truncate"
                            >
                              {positionText}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : sampleRows.length > 0 && isCardGrid ? (
              <div style={listAlignLayout.containerStyle as React.CSSProperties}>
                {sampleRows.map((row, idx) => {
                  const rawImg = resolveListItemRawImage(row, p.itemImageKey, false);
                  const imgSrc = rawImg ? resolvePreviewImage(rawImg, '') : '';
                  const title = String(row[titleKey] ?? row.name ?? `Item ${idx + 1}`);
                  const subtitle = subKey ? String(row[subKey] ?? '') : '';
                  const badge = badgeKey ? String(row[badgeKey] ?? '') : '';
                  const meta = metaKey ? String(row[metaKey] ?? '') : '';
                  const detailItems = extractRowDetailItems(
                    row,
                    p.itemDetailFields,
                    project.monetaryConfig,
                  );
                  const cardRadius = getRowCornerRadiusCss(p.itemRowShape, p.borderRadiusPx, '12px', true);
                  const isPillCard = p.itemRowShape === 'pill';
                  return (
                    <div
                      key={String(row.id ?? idx)}
                      data-testid="canvas-card-grid-item"
                      data-row-shape={p.itemRowShape ?? 'default'}
                      style={{ borderRadius: cardRadius, ...listCardInlineStyle, ...(listAlignLayout.itemStyle as React.CSSProperties) }}
                      className={`border-0 bg-white dark:bg-slate-900 p-2.5 flex flex-col gap-2 overflow-hidden ${hoverClass}`}
                    >
                      {imgSrc && (
                        <div
                          className="w-full h-20 overflow-hidden border-0 bg-slate-100 dark:bg-slate-800"
                          style={{
                            borderRadius:
                              p.itemRowShape === 'square'
                                ? '0px'
                                : isPillCard
                                  ? '18px'
                                  : p.itemRowShape === 'rounded'
                                    ? '12px'
                                    : '8px',
                          }}
                        >
                          <SafeImage
                            src={imgSrc}
                            alt={title}
                            data-testid="canvas-list-thumb"
                            style={{ objectFit: lFit, objectPosition: lPos }}
                            className="h-full w-full sc-hover-img"
                          />
                        </div>
                      )}
                      <div className="min-w-0 space-y-0.5 flex-1">
                        {badge && (
                          <span className="inline-block px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-600 dark:text-blue-400 font-mono text-[9px] font-bold uppercase">
                            {badge}
                          </span>
                        )}
                        <AutoFitCardText
                          text={title}
                          maxPx={11}
                          minPx={7.5}
                          textWrap={effectiveTextWrap}
                          className="w-full font-bold"
                        />
                        {(subtitle || meta) && (
                          <div className="flex flex-col gap-0.5 text-[10px] leading-snug min-w-0 w-full">
                            {subtitle && (
                              <AutoFitCardText
                                text={subtitle}
                                maxPx={10}
                                minPx={7.5}
                                textWrap={effectiveTextWrap}
                                className="w-full opacity-75"
                              />
                            )}
                            {meta && (
                              <span className={`text-blue-600 dark:text-blue-400 font-medium tabular-nums ${resolveTextWrapClass(effectiveTextWrap, 'truncate')}`}>
                                {meta}
                              </span>
                            )}
                          </div>
                        )}
                        {detailItems.length > 0 && (
                          <div
                            data-testid="canvas-card-details"
                            className="pt-1 flex flex-wrap items-center gap-1 max-w-full"
                          >
                            {detailItems.map((det) => (
                              <span
                                key={det.key}
                                className="inline-flex items-center gap-1 max-w-full rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-1.5 py-0.5 text-[9px] tabular-nums"
                              >
                                <span className="text-slate-500 dark:text-slate-400 shrink-0">{det.label}:</span>
                                <span className={`font-semibold text-slate-800 dark:text-slate-100 ${resolveTextWrapClass(effectiveTextWrap, 'truncate')}`}>
                                  {det.value}
                                </span>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      {p.itemActionLabel !== '' && (
                        <div
                          className={`w-full text-center px-2 py-1 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-[10px] font-semibold text-slate-700 dark:text-slate-200 ${
                            isPillCard ? 'rounded-full' : 'rounded-md'
                          }`}
                        >
                          {p.itemActionLabel || 'Select'}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : sampleRows.length > 0 ? (
              <div className="space-y-1.5">
                {sampleRows.map((row, idx) => {
                  const rawImg = resolveListItemRawImage(row, p.itemImageKey, false);
                  const imgSrc = rawImg ? resolvePreviewImage(rawImg, '') : '';
                  const title = String(row[titleKey] ?? row.name ?? `Item ${idx + 1}`);
                  const subtitle = subKey ? String(row[subKey] ?? '') : '';
                  const badge = badgeKey ? String(row[badgeKey] ?? '') : '';
                  const meta = metaKey ? String(row[metaKey] ?? '') : '';
                  const detailItems = extractRowDetailItems(
                    row,
                    p.itemDetailFields,
                    project.monetaryConfig,
                  );
                  const rowRadius = getRowCornerRadiusCss(p.itemRowShape, p.borderRadiusPx, '8px');
                  const isPillRow = p.itemRowShape === 'pill';
                  const effectiveThumbRadius =
                    !p.rounded && isPillRow
                      ? '9999px'
                      : !p.rounded && p.itemRowShape === 'rounded'
                        ? '12px'
                        : lRadius;
                  return (
                    <div
                      key={String(row.id ?? idx)}
                      data-testid="canvas-row-item"
                      data-row-shape={p.itemRowShape ?? 'default'}
                      style={{ borderRadius: rowRadius, ...listCardInlineStyle }}
                      className={`border-0 bg-white dark:bg-slate-900 py-2 flex items-center gap-2.5 ${
                        isPillRow ? 'px-4' : 'px-2.5'
                      }`}
                    >
                      {imgSrc && (
                        <SafeImage
                          src={imgSrc}
                          alt={title}
                          data-testid="canvas-list-thumb"
                          style={{
                            width: `${thumbW}px`,
                            height: `${thumbH}px`,
                            borderRadius: effectiveThumbRadius,
                            objectFit: lFit,
                            objectPosition: lPos,
                          }}
                          className="border-0 bg-slate-100 dark:bg-slate-800 shrink-0"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 min-w-0 w-full">
                          <AutoFitCardText
                            text={title}
                            maxPx={11.5}
                            minPx={8}
                            textWrap={effectiveTextWrap}
                            className="flex-1 min-w-0 font-semibold"
                          />
                          {badge && (
                            <span className="px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-600 dark:text-blue-400 font-mono text-[9px] font-bold uppercase shrink-0">
                              {badge}
                            </span>
                          )}
                        </div>
                        {(subtitle || meta) && (
                          <div className="flex flex-col gap-0.5 text-[10px] leading-snug min-w-0 w-full">
                            {subtitle && (
                              <AutoFitCardText
                                text={subtitle}
                                maxPx={10}
                                minPx={7.5}
                                textWrap={effectiveTextWrap}
                                className="w-full opacity-70"
                              />
                            )}
                            {meta && (
                              <span className={`text-blue-600 dark:text-blue-400 font-medium tabular-nums ${resolveTextWrapClass(effectiveTextWrap, 'truncate')}`}>
                                {meta}
                              </span>
                            )}
                          </div>
                        )}
                        {detailItems.length > 0 && (
                          <div
                            data-testid="canvas-row-details"
                            className="mt-1 flex flex-wrap items-center gap-1 max-w-full"
                          >
                            {detailItems.map((det) => (
                              <span
                                key={det.key}
                                className="inline-flex items-center gap-1 max-w-full rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-1.5 py-0.5 text-[9px] tabular-nums"
                              >
                                <span className="text-slate-500 dark:text-slate-400 shrink-0">{det.label}:</span>
                                <span className={`font-semibold text-slate-800 dark:text-slate-100 ${resolveTextWrapClass(effectiveTextWrap, 'truncate')}`}>
                                  {det.value}
                                </span>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      {p.itemActionLabel !== '' && (
                        <span
                          className={`px-2 py-0.5 border border-slate-200 dark:border-slate-700 text-[10px] font-medium text-slate-600 dark:text-slate-300 shrink-0 ${
                            isPillRow ? 'rounded-full px-2.5' : 'rounded'
                          }`}
                        >
                          {p.itemActionLabel || 'Select'}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : null}
          </div>
        );
      }

      if (w.type === 'data_table') {
        const tableSources = getCombinedArraySources(p.dataSource, p.extraDataSources);
        const rawTableRows = resolveMultiArrayRecords(project.data.arrays, p.dataSource, p.extraDataSources);
        const effectiveTableSortKey = resolveDynamicSortFieldFromData(p.sortByKey, project.data);
        const effectiveTableSortDir = resolveDynamicSortDirectionFromData(
          p.sortDirection,
          p.sortByKey,
          w.type,
          project.data,
        );
        const sortedTableRows = effectiveTableSortKey
          ? sortArrayRecords(rawTableRows, effectiveTableSortKey, effectiveTableSortDir)
          : rawTableRows;
        const limitedTableRows =
          p.maxItems && p.maxItems > 0 ? sortedTableRows.slice(0, p.maxItems) : sortedTableRows;
        const previewTableRows = limitedTableRows.slice(0, 3);
        const previewCols = p.tableColumns ?? [];
        const tblThumbKey = (p.itemImageKey ?? '').trim();
        const tblThumbDims = getDataTableThumbDimensions(p.imageOrientation);
        const tblThumbRad = getImageRadiusCss(p.rounded, 'md');
        const tblThumbPos = tblThumbDims.orientation === 'portrait' ? 'center top' : 'center center';
        return (
          <div
            data-testid="canvas-data-table-preview"
            data-text-wrap={effectiveTextWrap || 'default'}
            className="w-full min-w-0 max-w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 text-[11px] text-slate-600 dark:text-slate-400 space-y-2"
            style={customStyle}
          >
            <div className="flex items-center justify-between gap-2 min-w-0">
              <div className="font-semibold truncate">
                Data Table →{' '}
                {tableSources.length > 0
                  ? tableSources.map((s) => `arrays.${s}`).join(' + ')
                  : p.dataSource || 'arrays.leaderboard'}
                {p.maxItems && p.maxItems > 0 ? ` · Top ${p.maxItems}` : ''}
                {p.paginationEnabled ? ` · ${p.pageSize ?? 12}/pg` : ''}
              </div>
              {p.sortByKey && (
                <span className="text-[10px] font-mono opacity-75 shrink-0">
                  Sort: {effectiveTableSortKey || p.sortByKey}
                  {effectiveTableSortKey && effectiveTableSortKey !== p.sortByKey.trim() ? ' (var)' : ''} ({effectiveTableSortDir === 'asc' ? '↑' : '↓'})
                </span>
              )}
            </div>
            {p.showSearchBar && (
              <div className="flex items-center gap-1.5 rounded-md border border-slate-300/80 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[10px] text-slate-400">
                <Search className="h-3 w-3 shrink-0 opacity-70" aria-hidden="true" />
                <span className="truncate">{p.searchPlaceholder || 'Search table...'}</span>
              </div>
            )}
            {previewCols.length > 0 ? (
              <div className="w-full min-w-0 max-w-full overflow-x-auto rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <table className="w-full max-w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase opacity-75">
                      {p.showRankColumn && <th className="py-1.5 px-2 w-10">Rank</th>}
                      {previewCols.map((col, ci) => (
                        <th
                          key={`${col.key}-${ci}`}
                          className={`py-1.5 px-2 ${col.align === 'right' ? 'text-right' : 'text-left'}`}
                        >
                          {col.label || col.key}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {previewTableRows.length === 0 ? (
                      <tr>
                        <td
                          colSpan={previewCols.length + (p.showRankColumn ? 1 : 0)}
                          className="py-2 px-2 text-center opacity-60"
                        >
                          No rows yet in selected array(s)
                        </td>
                      </tr>
                    ) : (
                      previewTableRows.map((row, rIdx) => {
                        const rawThumb = tblThumbKey
                          ? resolveListItemRawImage(row, tblThumbKey, false)
                          : '';
                        const thumbSrc = rawThumb ? resolvePreviewImage(rawThumb, '') : '';
                        return (
                          <tr
                            key={String(row.id ?? rIdx)}
                            className="border-t border-slate-100 dark:border-slate-800/80"
                          >
                            {p.showRankColumn && (
                              <td className="py-1 px-2 font-mono text-[10px] font-bold opacity-70">
                                #{rIdx + 1}
                              </td>
                            )}
                            {previewCols.map((col, ci) => {
                              const resolvedColKey = resolveDynamicSortFieldFromData(col.key, project.data) || col.key;
                              const rawCell = resolveDataTableCellValue(row, resolvedColKey, effectiveTableSortKey);
                              const formatted = formatDataTableCellValue(rawCell, col.format, project);
                              return (
                                <td
                                  key={`${col.key}-${ci}`}
                                  style={wrapCfg.isCustom ? wrapCfg.cssProps : undefined}
                                  className={`py-1 px-2 ${
                                    wrapCfg.isWrap
                                      ? 'max-w-[240px] whitespace-normal align-top'
                                      : 'truncate max-w-[180px]'
                                  } ${
                                    col.align === 'right' ? 'text-right tabular-nums' : 'text-left'
                                  }`}
                                >
                                  {ci === 0 && thumbSrc ? (
                                    <div className="inline-flex items-center gap-2 min-w-0">
                                      <div
                                        data-testid="canvas-table-row-thumb"
                                        className="shrink-0 overflow-hidden bg-slate-200 dark:bg-slate-800"
                                        style={{
                                          width: `${tblThumbDims.widthPx}px`,
                                          height: `${tblThumbDims.heightPx}px`,
                                          borderRadius: tblThumbRad,
                                        }}
                                      >
                                        <SafeImage
                                          src={thumbSrc}
                                          alt=""
                                          className="w-full h-full object-cover block"
                                          style={{ objectPosition: tblThumbPos }}
                                        />
                                      </div>
                                      <span className={resolveTextWrapClass(effectiveTextWrap, 'truncate')}>{formatted}</span>
                                    </div>
                                  ) : (
                                    formatted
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
              </div>
            ) : (
              <div className="mt-0.5 opacity-80">Add columns in the Widget Inspector</div>
            )}
          </div>
        );
      }

      if (w.type === 'stat_chart') {
        const keys = (p.chartKeys || 'vocal,dance,charm,stamina')
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean)
          .slice(0, 6);
        const color = p.chartColor || '#2563eb';
        return (
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-2" style={customStyle}>
            <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
              <span className="inline-flex items-center gap-1.5">
                <BarChart3 className="h-3.5 w-3.5" style={{ color }} aria-hidden="true" />
                {p.chartTitle || 'Ability Profile'}
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                {p.chartType === 'bar' ? 'Bar Chart' : 'Radar Chart'} · {p.chartSourcePath || 'source'}
              </span>
            </div>
            <div className="space-y-1.5">
              {(keys.length > 0 ? keys : ['Stat A', 'Stat B', 'Stat C']).map((k, idx) => {
                const pct = 45 + ((idx * 17) % 45);
                return (
                  <div key={k} className="space-y-0.5">
                    <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400">
                      <span className="capitalize">{k}</span>
                      <span className="font-mono tabular-nums">{pct}</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      }

      if (w.type === 'character_stage') {
        const slots = p.stageSlots ?? [];
        const bgUrl = p.stageBgUrl?.startsWith('asset:')
          ? (project.imageAssets ?? []).find((a) => a.id === p.stageBgUrl!.slice(6).trim())?.dataUrl
          : p.stageBgUrl;
        return (
          <div
            className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 flex items-end justify-around px-4 pt-6 pb-2"
            style={{ minHeight: Math.min(200, p.stageHeight ?? 180), ...customStyle }}
          >
            {bgUrl && (
              <SafeImage
                src={bgUrl}
                alt="Stage background"
                className="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none"
              />
            )}
            <div className="relative z-10 flex items-end justify-around w-full gap-3">
              {slots.length === 0 ? (
                <div className="text-xs text-slate-200 py-8">Empty Character Stage — add character slots in Inspector</div>
              ) : (
                slots.map((slot) => {
                  const rawImg = slot.expressions?.[slot.activeExpression] || Object.values(slot.expressions ?? {})[0] || '';
                  const imgSrc = rawImg.startsWith('asset:')
                    ? (project.imageAssets ?? []).find((a) => a.id === rawImg.slice(6).trim())?.dataUrl || ''
                    : rawImg;
                  const isActive = !p.activeSpeakerSlotId || p.activeSpeakerSlotId === slot.id;
                  return (
                    <div
                      key={slot.id}
                      className={`flex flex-col items-center gap-1 transition-all ${
                        isActive ? 'scale-105 opacity-100' : 'scale-95 opacity-60'
                      }`}
                    >
                      {imgSrc ? (
                        <SafeImage
                          src={imgSrc}
                          alt={slot.name}
                          className="h-24 w-24 rounded-xl object-cover border-2 border-white/80 shadow-md"
                        />
                      ) : (
                        <div className="h-24 w-24 rounded-xl bg-slate-700 border border-white/40 flex items-center justify-center text-white text-xs">
                          <Users className="h-6 w-6" aria-hidden="true" />
                        </div>
                      )}
                      <span className="text-[10px] font-bold text-white bg-slate-900/80 rounded px-2 py-0.5">
                        {slot.name} · {slot.activeExpression}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      }

      if (w.type === 'dialogue_runner') {
        const script = (project.dialogueScripts ?? []).find((s) => s.id === p.scriptId);
        const startNode = script?.nodes.find((n) => n.id === script.startNodeId) ?? script?.nodes[0];
        return (
          <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-white dark:bg-slate-900 p-3.5 space-y-2" style={customStyle}>
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-blue-700 dark:text-blue-300">
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                {script ? script.name : 'Branching Dialogue Player'}
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                {script ? `${script.nodes.length} nodes` : 'Pick script'}
              </span>
            </div>
            {startNode ? (
              <div className="text-xs text-slate-700 dark:text-slate-300">
                <strong>{startNode.speaker}:</strong> {startNode.text}
              </div>
            ) : (
              <div className="text-xs text-slate-400">Select a Dialogue Script in the Inspector.</div>
            )}
          </div>
        );
      }

      if (w.type === 'activity_log') {
        const srcName = (p.dataSource || '').replace(/^arrays\./, '').trim();
        const rawArr = srcName ? project.data.arrays?.[srcName] : undefined;
        const previewRows = Array.isArray(rawArr) && rawArr.length > 0
          ? (p.logNewestFirst !== false ? [...rawArr].reverse() : rawArr).slice(0, 3)
          : [
              {
                [p.itemTitleKey || 'title']: 'Scouted a new trainee',
                [p.itemSubtitleKey || 'detail']: 'Hana joined your agency roster.',
                [p.itemBadgeKey || 'tag']: 'Recruitment',
                [p.logTimestampKey || 'date']: 'Day 1',
              },
              {
                [p.itemTitleKey || 'title']: 'Milestone reached',
                [p.itemSubtitleKey || 'detail']: 'Earned +$500 bonus from debut single.',
                [p.itemBadgeKey || 'tag']: 'Reward',
                [p.logTimestampKey || 'date']: 'Day 2',
              },
            ];
        const titleKey = p.itemTitleKey || 'title';
        const subKey = p.itemSubtitleKey || 'detail';
        const badgeKey = p.itemBadgeKey || 'tag';
        const tsKey = p.logTimestampKey || 'date';
        return (
          <div
            data-testid="canvas-activity-log"
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-2.5"
            style={customStyle}
          >
            <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
              <span className="inline-flex items-center gap-1.5">
                <ListTree className="h-3.5 w-3.5 text-blue-500" aria-hidden="true" />
                {p.fieldLabel || 'Activity Log'}
              </span>
              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                {srcName ? `arrays.${srcName}` : 'Built-in History'}
              </span>
            </div>
            <div className="relative pl-4 border-l-2 border-slate-200 dark:border-slate-700 space-y-2">
              {previewRows.map((row, idx) => (
                <div key={idx} className="relative">
                  <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-blue-500 ring-2 ring-white dark:ring-slate-900" />
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                      {String(row[titleKey] ?? row.text ?? row.name ?? 'Log entry')}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {row[badgeKey] ? (
                        <span className="px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-[9px] font-semibold">
                          {String(row[badgeKey])}
                        </span>
                      ) : null}
                      {row[tsKey] ? (
                        <span className="text-[10px] font-mono text-slate-400">
                          {String(row[tsKey])}
                        </span>
                      ) : null}
                    </div>
                  </div>
                  {row[subKey] ? (
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      {String(row[subKey])}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        );
      }

      if (w.type === 'achievements_list') {
        const defs = project.achievements ?? [];
        return (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-2" style={customStyle}>
            <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
              <span className="inline-flex items-center gap-1.5">
                <Trophy className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                {p.fieldLabel || 'Achievements & Quests'}
              </span>
              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">{defs.length} defined</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {defs.slice(0, 4).map((a) => (
                <div key={a.id} className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-2.5 py-2 text-[11px]">
                  <div className="font-semibold text-slate-800 dark:text-slate-100">{a.title}</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{a.description}</div>
                </div>
              ))}
            </div>
          </div>
        );
      }

      if (w.type === 'cg_gallery') {
        const items = p.galleryItems ?? [];
        return (
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3.5 space-y-2.5" style={customStyle}>
            <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-100">
              <span className="inline-flex items-center gap-1.5">
                <ImageIcon className="h-3.5 w-3.5 text-blue-500" aria-hidden="true" />
                {p.galleryTitle || 'Unlockable CG Gallery'}
              </span>
              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                {items.length} CGs
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {items.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden bg-slate-50 dark:bg-slate-800/80"
                >
                  <div className="h-16 bg-slate-200 dark:bg-slate-800 overflow-hidden relative">
                    <SafeImage src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                    {(item.unlockAchievementId || item.unlockConditionPath) && (
                      <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-slate-900/85 text-[9px] font-semibold text-amber-300">
                        Unlockable
                      </span>
                    )}
                  </div>
                  <div className="px-2 py-1 text-[10px] font-medium text-slate-700 dark:text-slate-200 truncate">
                    {item.title}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      }

      if (w.type === 'music_jukebox') {
        const tracks = p.jukeboxTracks ?? [];
        return (
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3.5 space-y-2" style={customStyle}>
            <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-100">
              <span className="inline-flex items-center gap-1.5">
                <Music className="h-3.5 w-3.5 text-blue-500" aria-hidden="true" />
                {p.jukeboxTitle || 'Soundtrack Jukebox'}
              </span>
              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                {tracks.length} tracks
              </span>
            </div>
            <div className="space-y-1.5">
              {tracks.slice(0, 4).map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-2.5 py-1.5 text-[11px]"
                >
                  <span className="font-medium text-slate-800 dark:text-slate-100 truncate">{t.title}</span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">
                    {t.unlockAchievementId || t.unlockConditionPath ? 'Unlockable' : 'Unlocked'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      }

      if (w.type === 'reading_controls') {
        return (
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3.5 space-y-2" style={customStyle}>
            <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-100">
              <span className="inline-flex items-center gap-1.5">
                <Sliders className="h-3.5 w-3.5 text-blue-500" aria-hidden="true" />
                {p.readingTitle || 'Reading, Auto-Play & Accessibility'}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Player controls for Audio Volumes, Screen Resolution, Screen Scaling, Desktop &amp; Mobile UI Zoom, Font Type, Color Theme, Text Size, Text Speed, Auto-Play, High Contrast, and Reduced Motion.
            </div>
          </div>
        );
      }

      if (w.type === 'save_slots') {
        return (
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 text-[11px] text-slate-600 dark:text-slate-400" style={customStyle}>
            Offline Save & Load Slots ({p.slotCount ?? 6} slots + portable JSON backup)
          </div>
        );
      }

      return (
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 text-[11px] text-slate-600 dark:text-slate-400" style={customStyle}>
          Audio / Song Player ({project.audioTracks.length} tracks)
        </div>
      );
    };

    const isDropBefore = dropTarget?.id === w.id && dropTarget.pos === 'before';
    const isDropInside = dropTarget?.id === w.id && dropTarget.pos === 'inside';
    const isDropAfter = dropTarget?.id === w.id && dropTarget.pos === 'after';

    const stickyStyle = resolveStickyWidgetStyle(w.props, undefined, {
      inHbox,
      horizontalScroll: inHorizScroll,
    });

    if (cleanPreview) {
      return (
        <div
          key={w.id}
          data-widget-card={w.id}
          data-sticky-position={stickyStyle ? (w.props.stickyPosition ?? 'top') : undefined}
          className="min-w-0 max-w-full"
          style={stickyStyle}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedWidgetId(w.id);
          }}
        >
          {renderBody()}
        </div>
      );
    }

    return (
      <div
        key={w.id}
        data-widget-card={w.id}
        draggable
        onDragStart={(e) => {
          e.stopPropagation();
          setDraggedWidgetId(w.id);
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', w.id);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!draggedWidgetId || draggedWidgetId === w.id) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const relY = (e.clientY - rect.top) / Math.max(1, rect.height);
          let pos: 'before' | 'inside' | 'after' = relY < 0.5 ? 'before' : 'after';
          if (isContainer && relY > 0.25 && relY < 0.75) {
            pos = 'inside';
          }
          if (!dropTarget || dropTarget.id !== w.id || dropTarget.pos !== pos) {
            setDropTarget({ id: w.id, pos });
          }
        }}
        onDragLeave={(e) => {
          e.stopPropagation();
          if (dropTarget?.id === w.id) {
            setDropTarget(null);
          }
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          const sourceId = draggedWidgetId || e.dataTransfer.getData('text/plain');
          if (sourceId && sourceId !== w.id && dropTarget) {
            updateActiveScene((s) => ({
              ...s,
              widgets: moveWidgetByDrag(s.widgets, sourceId, dropTarget.id, dropTarget.pos),
            }));
          }
          setDraggedWidgetId(null);
          setDropTarget(null);
        }}
        onDragEnd={() => {
          setDraggedWidgetId(null);
          setDropTarget(null);
        }}
        className={`min-w-0 max-w-full rounded-xl border transition-colors bg-white/95 dark:bg-slate-900/95 p-2.5 ${
          isSelected
            ? 'border-blue-600 ring-2 ring-blue-600/15'
            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
        } ${isDropBefore ? 'border-t-2 border-t-blue-600' : ''} ${
          isDropAfter ? 'border-b-2 border-b-blue-600' : ''
        } ${isDropInside ? 'ring-2 ring-blue-500 bg-blue-50/40 dark:bg-blue-950/45' : ''}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-1.5 pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setSelectedWidgetId(w.id)}
            className="text-left flex items-center gap-1.5 min-w-0 cursor-pointer"
          >
            <GripVertical
              className="h-3.5 w-3.5 text-slate-300 hover:text-slate-500 shrink-0 cursor-grab"
              aria-hidden="true"
            />
            <span className="text-[11px] font-semibold text-slate-900 dark:text-slate-100 truncate">{w.name}</span>
            <span className="text-[10px] font-mono text-slate-400 shrink-0">{w.type}</span>
            {linkedEventsCount > 0 && (
              <span className="text-[10px] font-semibold text-blue-600 shrink-0">
                · {linkedEventsCount} event{linkedEventsCount > 1 ? 's' : ''}
              </span>
            )}
            {w.props.visibleCondition?.leftPath && (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300 shrink-0" title="Conditional Visibility active">
                <Eye className="h-3 w-3" aria-hidden="true" />
                if
              </span>
            )}
            {(w.props.responsiveVisibility === 'desktop_only' || w.props.responsiveVisibility === 'mobile_only') && (
              <span
                data-testid={`badge-responsive-${w.id}`}
                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-[10px] font-semibold text-sky-700 dark:text-sky-300 shrink-0"
                title={
                  w.props.responsiveVisibility === 'desktop_only'
                    ? 'Visible on Desktop / Landscape screens only'
                    : 'Visible on Mobile / Portrait screens only'
                }
              >
                {w.props.responsiveVisibility === 'desktop_only' ? 'Desktop Only' : 'Mobile Only'}
              </span>
            )}
            {w.type === 'button' && w.props.confirmEnabled && (
              <span
                data-testid={`badge-confirm-${w.id}`}
                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-[10px] font-semibold text-amber-700 dark:text-amber-300 shrink-0"
                title="Shows confirmation popup before running click events"
              >
                Confirm
              </span>
            )}
            {(w.props.stickyPosition === 'top' || w.props.stickyPosition === 'bottom') && (
              <span
                data-testid={`badge-sticky-${w.id}`}
                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-[10px] font-semibold text-indigo-700 dark:text-indigo-300 shrink-0"
                title="Pinned on scroll (always visible)"
              >
                {w.props.stickyPosition === 'top' ? 'Pinned Top' : 'Pinned Bottom'}
              </span>
            )}
          </button>

          <div className="flex items-center gap-0.5 shrink-0">
            {isContainer && (
              <button
                type="button"
                onClick={() => {
                  setSelectedWidgetId(w.id);
                  setLeftTab('widgets');
                }}
                className="px-1.5 py-0.5 rounded text-[10px] font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/50 cursor-pointer"
              >
                + Child
              </button>
            )}
            <button
              type="button"
              aria-label={`Select ${w.name}`}
              onClick={() => setSelectedWidgetId(w.id)}
              className={`px-1.5 py-0.5 rounded text-[10px] font-medium cursor-pointer ${
                isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {isSelected ? 'Selected' : 'Edit'}
            </button>
            <button
              type="button"
              aria-label={`Move ${w.name} up`}
              onClick={() =>
                updateActiveScene((s) => ({ ...s, widgets: moveWidgetInTree(s.widgets, w.id, -1) }))
              }
              className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ArrowUp className="h-3 w-3" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={`Move ${w.name} down`}
              onClick={() =>
                updateActiveScene((s) => ({ ...s, widgets: moveWidgetInTree(s.widgets, w.id, 1) }))
              }
              className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ArrowDown className="h-3 w-3" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={`Copy ${w.name} to clipboard`}
              title="Copy across scenes (Ctrl+C)"
              onClick={() => handleCopySelectedWidget(w)}
              className="p-1 rounded text-slate-400 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/50 cursor-pointer"
            >
              <Clipboard className="h-3 w-3" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={`Duplicate ${w.name}`}
              title="Duplicate in place"
              onClick={() =>
                updateActiveScene((s) => ({ ...s, widgets: duplicateWidgetInTree(s.widgets, w.id) }))
              }
              className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Copy className="h-3 w-3" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={`Delete ${w.name}`}
              onClick={() => {
                updateActiveScene((s) => ({ ...s, widgets: removeWidgetFromTree(s.widgets, w.id) }));
                if (selectedWidgetId === w.id) setSelectedWidgetId(null);
              }}
              className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 cursor-pointer"
            >
              <Trash2 className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        </div>

        {renderBody()}
      </div>
    );
  };

  const widgetCategories = ['Containers', 'Basic Widgets', 'Inputs & Controls', 'Data & Media'] as const;
  const arrayNames = Object.keys(project.data.arrays);
  const globalEventsCount = (project.globalEvents ?? []).length;
  const prefabs = project.prefabs ?? [];

  return (
    <div className="flex-1 min-h-0 flex flex-col lg:flex-row bg-slate-50 dark:bg-slate-950">
      {/* Left Sidebar: Scenes, Universal Widgets & Reusable Prefabs */}
      <aside className="w-full lg:w-[296px] shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col">
        <div className="p-2.5 border-b border-slate-200 dark:border-slate-800">
          <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setLeftTab('scenes')}
              className={`px-1.5 py-1.5 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                leftTab === 'scenes' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Scenes ({project.scenes.length})
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('outline')}
              className={`px-1.5 py-1.5 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                leftTab === 'outline' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Outline
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('widgets')}
              className={`px-1.5 py-1.5 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                leftTab === 'widgets' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Widgets
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('prefabs')}
              className={`px-1.5 py-1.5 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                leftTab === 'prefabs' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Prefabs
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {leftTab === 'scenes' && (
            <>
              <div className="flex items-center justify-between px-1 pb-1">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">All Scenes</span>
                <button
                  type="button"
                  onClick={handleAddScene}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  New Scene
                </button>
              </div>
              {project.scenes.map((scene, index) => {
                const active = scene.id === activeScene.id;
                const confirmingDelete = confirmDeleteSceneId === scene.id;
                return (
                  <div
                    key={scene.id}
                    className={`rounded-lg border px-3 py-2.5 transition-colors ${
                      active
                        ? 'border-blue-600 dark:border-blue-500 bg-blue-50/80 dark:bg-blue-950/80 text-slate-900 dark:text-blue-50'
                        : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/80 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectScene(scene.id);
                          setSelectedWidgetId(null);
                          setConfirmDeleteSceneId(null);
                          if (centerMode === 'global_events') setCenterMode('layout');
                        }}
                        className="flex-1 text-left min-w-0 cursor-pointer"
                      >
                        <div className="text-sm font-medium truncate">
                          <span className="font-mono text-xs text-slate-400 mr-1.5 tabular-nums">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          {scene.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                          {scene.events.length} event{scene.events.length === 1 ? '' : 's'}
                        </div>
                      </button>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          data-testid={`scene-move-up-${index + 1}`}
                          aria-label={`Move scene ${scene.name} up`}
                          title="Move scene up"
                          disabled={index === 0}
                          onClick={() => handleMoveScene(index, 'up')}
                          className="p-0.5 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <ArrowUp className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          data-testid={`scene-move-down-${index + 1}`}
                          aria-label={`Move scene ${scene.name} down`}
                          title="Move scene down"
                          disabled={index === project.scenes.length - 1}
                          onClick={() => handleMoveScene(index, 'down')}
                          className="p-0.5 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <ArrowDown className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          data-testid={`scene-duplicate-${index + 1}`}
                          aria-label={`Duplicate scene ${scene.name}`}
                          title="Duplicate scene"
                          onClick={() => handleDuplicateScene(scene.id)}
                          className="p-1 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        {project.scenes.length > 1 && (
                          <button
                            type="button"
                            data-testid={`scene-delete-${index + 1}`}
                            aria-label={`Delete scene ${scene.name}`}
                            title="Delete scene"
                            onClick={() =>
                              setConfirmDeleteSceneId((cur) => (cur === scene.id ? null : scene.id))
                            }
                            className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                    {confirmingDelete && (
                      <div
                        data-testid="scene-delete-confirm"
                        className="mt-2 pt-2 border-t border-red-200 dark:border-red-900/60 flex items-center justify-between gap-2 text-[11px]"
                      >
                        <span className="font-semibold text-red-700 dark:text-red-400">Delete scene?</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDeleteScene(scene.id)}
                            className="px-2 py-0.5 rounded bg-red-600 text-white font-semibold hover:bg-red-700 cursor-pointer"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteSceneId(null)}
                            className="px-2 py-0.5 rounded border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          )}

          {leftTab === 'outline' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1 pb-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <ListTree className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                  Widget Tree ({activeScene.name})
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedWidgetId(null)}
                  className="text-[11px] font-medium text-blue-600 hover:underline cursor-pointer"
                >
                  Scene Root
                </button>
              </div>
              {activeScene.widgets.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 px-1 py-4">
                  No widgets on this scene yet. Open the Widgets tab to add elements.
                </p>
              ) : (
                (() => {
                  const renderOutlineNodes = (nodes: SceneWidget[], depth: number): React.ReactNode =>
                    nodes.map((node) => {
                      const hasKids = (node.children?.length ?? 0) > 0;
                      const isCollapsed = !!collapsedOutlineIds[node.id];
                      const isSel = selectedWidgetId === node.id;
                      const matchingIds = getMatchingWidgetIdsForNode(node, project.prefabs);
                      const linkedCount = activeScene.events.filter(
                        (ev) => Boolean(ev.trigger.widgetId) && matchingIds.includes(ev.trigger.widgetId!),
                      ).length;
                      return (
                        <div key={node.id}>
                          <div
                            style={{ paddingLeft: `${depth * 14 + 6}px` }}
                            className={`flex items-center gap-1 pr-2 py-1.5 rounded-lg text-xs transition-colors ${
                              isSel
                                ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200 font-semibold border border-blue-200 dark:border-blue-800'
                                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 border border-transparent'
                            }`}
                          >
                            {hasKids ? (
                              <button
                                type="button"
                                aria-label={isCollapsed ? `Expand ${node.name}` : `Collapse ${node.name}`}
                                onClick={() =>
                                  setCollapsedOutlineIds((prev) => ({
                                    ...prev,
                                    [node.id]: !prev[node.id],
                                  }))
                                }
                                className="p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer shrink-0"
                              >
                                {isCollapsed ? (
                                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                                ) : (
                                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                                )}
                              </button>
                            ) : (
                              <span className="w-4 shrink-0" />
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedWidgetId(node.id);
                                setCenterMode('layout');
                                window.setTimeout(() => {
                                  const el = document.querySelector(`[data-widget-card="${node.id}"]`);
                                  el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                }, 40);
                              }}
                              className="flex-1 min-w-0 flex items-center justify-between gap-2 text-left cursor-pointer"
                            >
                              <span className="truncate">{node.name}</span>
                              <span className="flex items-center gap-1 shrink-0">
                                {linkedCount > 0 && (
                                  <span
                                    title={`${linkedCount} event(s)`}
                                    className="h-1.5 w-1.5 rounded-full bg-amber-500"
                                  />
                                )}
                                <span className="text-[10px] font-mono text-slate-400">{node.type}</span>
                              </span>
                            </button>
                          </div>
                          {hasKids && !isCollapsed && renderOutlineNodes(node.children ?? [], depth + 1)}
                        </div>
                      );
                    });

                  return <div className="space-y-0.5">{renderOutlineNodes(activeScene.widgets, 0)}</div>;
                })()
              )}
            </div>
          )}

          {leftTab === 'widgets' && (
            <div className="space-y-4">
              <div className="rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/60 dark:bg-blue-950/50 px-3 py-2 text-[11px] text-blue-900 dark:text-blue-100">
                {activeContainerId && selectedWidget ? (
                  <div className="flex items-center justify-between gap-2">
                    <span>
                      Inserting inside <strong>{selectedWidget.name}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedWidgetId(null)}
                      className="underline font-semibold cursor-pointer shrink-0"
                    >
                      Use Root
                    </button>
                  </div>
                ) : (
                  <span>Click any universal container or widget to add it to the scene root.</span>
                )}
              </div>

              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="text"
                  aria-label="Search widgets"
                  value={widgetSearch}
                  onChange={(e) => setWidgetSearch(e.target.value)}
                  placeholder="Search widgets (e.g. chart, timer)..."
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 pl-8 pr-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-500 focus:outline-none"
                />
              </div>

              {widgetCategories.map((cat) => {
                const q = widgetSearch.trim().toLowerCase();
                const items = WIDGET_CATALOG.map((item, idx) => ({ item, idx })).filter(
                  ({ item }) =>
                    item.category === cat &&
                    (!q ||
                      item.label.toLowerCase().includes(q) ||
                      item.description.toLowerCase().includes(q) ||
                      item.type.toLowerCase().includes(q)),
                );
                if (items.length === 0) return null;
                return (
                  <div key={cat} className="space-y-1.5">
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 px-1">{cat}</div>
                    {items.map(({ item, idx }) => (
                      <button
                        key={item.type}
                        type="button"
                        onClick={() => handleAddWidget(idx)}
                        className="w-full text-left rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2.5 hover:border-blue-500 hover:bg-blue-50/40 dark:hover:bg-blue-950/45 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-slate-100">
                          <span>{item.label}</span>
                          <Plus className="h-3.5 w-3.5 text-blue-600 shrink-0" aria-hidden="true" />
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">{item.description}</p>
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
          )}

          {leftTab === 'prefabs' && (
            <div className="space-y-3">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-[11px] text-slate-600 dark:text-slate-400">
                Design any widget or container once, click <strong>Save as Prefab</strong> in the Inspector, and reuse it across any scene.
              </div>
              {prefabs.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                  No prefabs saved yet. Select any widget on the canvas and click “Save as Prefab”.
                </div>
              ) : (
                prefabs.map((pf) => (
                  <div
                    key={pf.id}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">{pf.name}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{pf.description}</div>
                      </div>
                      <button
                        type="button"
                        aria-label={`Delete prefab ${pf.name}`}
                        onClick={() => handleDeletePrefab(pf.id)}
                        className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleInsertPrefab(pf)}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Insert into Scene
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </aside>

      {/* Center Area: Visual Layout Canvas, Scene Event Sheet, or Global Events */}
      <section className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0 max-w-full">
            <h1 className="text-base font-bold text-slate-900 dark:text-slate-100 truncate max-w-[220px]">{activeScene.name}</h1>

            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 max-w-full">
              <button
                type="button"
                onClick={() => setCenterMode('layout')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  centerMode === 'layout' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                Visual Layout
              </button>
              <button
                type="button"
                onClick={() => setCenterMode('events')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  centerMode === 'events' ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                Event Sheet ({activeScene.events.length})
              </button>
              <button
                type="button"
                onClick={() => setCenterMode('global_events')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  centerMode === 'global_events' ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                Global Events ({globalEventsCount})
              </button>
              <button
                type="button"
                onClick={() => setCenterMode('dialogue_tree')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  centerMode === 'dialogue_tree' ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                Dialogue ({(project.dialogueScripts ?? []).length})
              </button>
              <button
                type="button"
                onClick={() => setCenterMode('flow_map')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  centerMode === 'flow_map' ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
                Flow Map
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 min-w-0 max-w-full">
            {onOpenProjectManager && (
              <button
                type="button"
                data-testid="open-projects-btn"
                onClick={onOpenProjectManager}
                title="Switch, create, rename, or duplicate saved game projects"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FolderKanban className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span>Projects</span>
                {typeof projectCount === 'number' && projectCount > 0 && (
                  <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    ({projectCount})
                  </span>
                )}
              </button>
            )}
            {onOpenQuickSearch && (
              <button
                type="button"
                onClick={onOpenQuickSearch}
                title="Quick Search scenes, widgets, events, and variables (Ctrl+K)"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Search className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                <span>Find</span>
                <kbd className="text-[10px] font-mono text-slate-400 dark:text-slate-400">Ctrl+K</kbd>
              </button>
            )}
            {onChangeStudioTheme && (
              <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 shrink-0">
                <Palette className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                <select
                  data-testid="studio-theme-select"
                  aria-label="Studio color theme"
                  title="Switch Studio Color Theme"
                  value={studioTheme}
                  onChange={(e) => onChangeStudioTheme(e.target.value as StudioThemeId)}
                  className="bg-transparent text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer pr-1"
                >
                  {STUDIO_THEMES.map((t) => (
                    <option key={t.id} value={t.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {onOpenShortcuts && (
              <button
                type="button"
                data-testid="open-shortcuts-btn"
                aria-label="Keyboard Shortcuts"
                title="Keyboard Shortcuts (?)"
                onClick={onOpenShortcuts}
                className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 shrink-0 cursor-pointer"
              >
                <HelpCircle className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            {copiedWidget && (
              <button
                type="button"
                onClick={handlePasteCopiedWidget}
                title={`Paste "${copiedWidget.name}" (Ctrl+V)`}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
                Paste
              </button>
            )}
            <button
              type="button"
              aria-label="Undo"
              title="Undo (Ctrl+Z)"
              disabled={!canUndo}
              onClick={onUndo}
              className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 shrink-0 cursor-pointer"
            >
              <Undo2 className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Redo"
              title="Redo (Ctrl+Shift+Z)"
              disabled={!canRedo}
              onClick={onRedo}
              className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 shrink-0 cursor-pointer"
            >
              <Redo2 className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onPlayScene(activeScene.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              Test Scene
            </button>
          </div>
        </div>

        {prefabToast && (
          <div role="status" className="bg-blue-50 dark:bg-blue-950/60 border-b border-blue-200 dark:border-blue-800 px-5 py-2 text-xs text-blue-900 dark:text-blue-100 font-medium">
            {prefabToast}
          </div>
        )}

        {centerMode === 'events' ? (
          <EventSheetEditor
            project={project}
            scope="scene"
            scene={activeScene}
            events={activeScene.events}
            onUpdateEvents={(updater) => updateActiveScene((s) => ({ ...s, events: updater(s.events) }))}
            onCopyEventToTarget={handleCopyEventToTarget}
            onSaveCustomRecipe={(recipe: CustomEventRecipe) =>
              onUpdateProject((p) => ({
                ...p,
                customEventRecipes: [...(p.customEventRecipes ?? []), recipe],
              }))
            }
            onDeleteCustomRecipe={(recipeId: string) =>
              onUpdateProject((p) => ({
                ...p,
                customEventRecipes: (p.customEventRecipes ?? []).filter((r) => r.id !== recipeId),
              }))
            }
          />
        ) : centerMode === 'global_events' ? (
          <EventSheetEditor
            project={project}
            scope="global"
            events={project.globalEvents ?? []}
            onUpdateEvents={(updater) =>
              onUpdateProject((p) => ({ ...p, globalEvents: updater(p.globalEvents ?? []) }))
            }
            onCopyEventToTarget={handleCopyEventToTarget}
            onSaveCustomRecipe={(recipe: CustomEventRecipe) =>
              onUpdateProject((p) => ({
                ...p,
                customEventRecipes: [...(p.customEventRecipes ?? []), recipe],
              }))
            }
            onDeleteCustomRecipe={(recipeId: string) =>
              onUpdateProject((p) => ({
                ...p,
                customEventRecipes: (p.customEventRecipes ?? []).filter((r) => r.id !== recipeId),
              }))
            }
          />
        ) : centerMode === 'dialogue_tree' ? (
          <DialogueTreeEditor project={project} onUpdateProject={onUpdateProject} />
        ) : centerMode === 'flow_map' ? (
          (() => {
            const graph = computeSceneFlowGraph(project);
            const cols = 3;
            const nodeW = 240;
            const nodeH = 98;
            const gapX = 56;
            const gapY = 54;
            const padX = 28;
            const padY = 28;
            const positions = new Map<string, { x: number; y: number }>();
            graph.nodes.forEach((node, idx) => {
              const col = idx % cols;
              const row = Math.floor(idx / cols);
              positions.set(node.sceneId, {
                x: padX + col * (nodeW + gapX),
                y: padY + row * (nodeH + gapY),
              });
            });
            const totalRows = Math.max(1, Math.ceil(graph.nodes.length / cols));
            const canvasW = padX * 2 + cols * nodeW + (cols - 1) * gapX;
            const canvasH = padY * 2 + totalRows * nodeH + (totalRows - 1) * gapY;
            const unreachableCount = graph.nodes.filter((n) => n.unreachable).length;

            return (
              <div className="flex-1 overflow-auto p-6 bg-slate-50 dark:bg-slate-950">
                <div className="max-w-5xl mx-auto space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Interactive Scene Flow Map</h2>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        Visual graph of all {graph.nodes.length} scenes and {graph.edges.length} Go-to-Scene links. Click any scene card to edit it.
                      </p>
                    </div>
                    {unreachableCount > 0 && (
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 rounded-lg px-3 py-1.5">
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                        {unreachableCount} unreachable scene{unreachableCount > 1 ? 's' : ''}
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-auto shadow-xs">
                    <div className="relative" style={{ width: canvasW, height: canvasH }}>
                      <svg
                        width={canvasW}
                        height={canvasH}
                        className="absolute inset-0 pointer-events-none"
                        aria-hidden="true"
                      >
                        <defs>
                          <marker
                            id="sc-arrow"
                            viewBox="0 0 10 10"
                            refX="8"
                            refY="5"
                            markerWidth="6"
                            markerHeight="6"
                            orient="auto-start-reverse"
                          >
                            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#3b82f6" />
                          </marker>
                        </defs>
                        {graph.edges.map((edge, ei) => {
                          const from = positions.get(edge.fromSceneId);
                          const to = positions.get(edge.toSceneId);
                          if (!from || !to) return null;
                          const x1 = from.x + nodeW / 2;
                          const y1 = from.y + nodeH / 2;
                          const x2 = to.x + nodeW / 2;
                          const y2 = to.y + nodeH / 2;
                          const mx = (x1 + x2) / 2;
                          const my = (y1 + y2) / 2 - (y1 === y2 ? 24 : 0);
                          return (
                            <path
                              key={`${edge.fromSceneId}-${edge.toSceneId}-${ei}`}
                              d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`}
                              fill="none"
                              stroke="#93c5fd"
                              strokeWidth="2"
                              markerEnd="url(#sc-arrow)"
                            />
                          );
                        })}
                      </svg>

                      {graph.nodes.map((node) => {
                        const pos = positions.get(node.sceneId);
                        if (!pos) return null;
                        const isActive = node.sceneId === activeScene.id;
                        const outgoing = graph.edges.filter((e) => e.fromSceneId === node.sceneId).length;
                        return (
                          <button
                            key={node.sceneId}
                            type="button"
                            onClick={() => {
                              onSelectScene(node.sceneId);
                              setSelectedWidgetId(null);
                              setCenterMode('layout');
                            }}
                            style={{
                              left: pos.x,
                              top: pos.y,
                              width: nodeW,
                              height: nodeH,
                            }}
                            className={`absolute rounded-xl border p-3 text-left transition-all flex flex-col justify-between bg-white dark:bg-slate-900 cursor-pointer ${
                              isActive
                                ? 'border-blue-600 ring-2 ring-blue-600/20 shadow-sm'
                                : node.unreachable
                                  ? 'border-amber-300 dark:border-amber-700 bg-amber-50/40 dark:bg-amber-950/40 hover:border-amber-500'
                                  : 'border-slate-200 dark:border-slate-800 hover:border-blue-400 shadow-xs'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{node.name}</span>
                              {node.isStart ? (
                                <span className="text-[10px] font-bold uppercase tracking-wide text-blue-700 dark:text-blue-300 shrink-0">
                                  Start
                                </span>
                              ) : node.unreachable ? (
                                <span className="text-[10px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300 shrink-0">
                                  Unreachable
                                </span>
                              ) : node.deadEnd ? (
                                <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 shrink-0">
                                  End
                                </span>
                              ) : null}
                            </div>
                            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                              <span>{node.eventCount} {node.eventCount === 1 ? 'event' : 'events'}</span>
                              <span>{outgoing} link{outgoing === 1 ? '' : 's'} →</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()
        ) : (
          (() => {
            const frame = getGameScreenFrameConfig(project.screenOrientation, devicePreview);
            const curOrientation: ScreenOrientation = project.screenOrientation ?? 'landscape';
            return (
              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {/* Canvas Viewport Controls: Orientation, Device Preview & Clean Canvas Preview */}
                <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <div
                      role="group"
                      aria-label="Game screen orientation"
                      className="inline-flex items-center gap-0.5 p-0.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                    >
                      {(
                        [
                          ['landscape', 'Landscape'],
                          ['portrait', 'Portrait'],
                        ] as const
                      ).map(([ori, label]) => (
                        <button
                          key={ori}
                          type="button"
                          data-testid={`canvas-orientation-${ori}`}
                          aria-pressed={curOrientation === ori}
                          onClick={() =>
                            onUpdateProject((p) => ({
                              ...p,
                              screenOrientation: ori,
                              itchWidth: ori === 'portrait' ? 540 : 1280,
                              itchHeight: ori === 'portrait' ? 960 : 720,
                              exportPolish: {
                                ...DEFAULT_EXPORT_POLISH,
                                ...(p.exportPolish ?? {}),
                                aspectRatioMode: ori === 'portrait' ? '9:16' : 'responsive',
                              },
                            }))
                          }
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                            curOrientation === ori
                              ? 'bg-blue-600 text-white'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          {ori === 'landscape' ? (
                            <Monitor className="h-3 w-3" aria-hidden="true" />
                          ) : (
                            <Smartphone className="h-3 w-3" aria-hidden="true" />
                          )}
                          {label}
                        </button>
                      ))}
                    </div>

                    <div
                      role="group"
                      aria-label="Device viewport preview"
                      className="inline-flex items-center gap-0.5 p-0.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                    >
                      {(
                        [
                          { id: 'desktop', label: 'Desktop' },
                          { id: 'tablet', label: 'Tablet' },
                          { id: 'phone', label: 'Phone' },
                        ] as Array<{ id: DevicePreviewMode; label: string }>
                      ).map((dev) => (
                        <button
                          key={dev.id}
                          type="button"
                          data-testid={`canvas-device-${dev.id}`}
                          aria-pressed={devicePreview === dev.id}
                          onClick={() => setDevicePreview(dev.id)}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                            devicePreview === dev.id
                              ? 'bg-slate-900 dark:bg-slate-700 text-white'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          {dev.id === 'desktop' ? (
                            <Monitor className="h-3 w-3" aria-hidden="true" />
                          ) : dev.id === 'tablet' ? (
                            <Tablet className="h-3 w-3" aria-hidden="true" />
                          ) : (
                            <Smartphone className="h-3 w-3" aria-hidden="true" />
                          )}
                          {dev.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    data-testid="toggle-clean-preview-btn"
                    aria-pressed={cleanPreview}
                    onClick={() => setCleanPreview((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      cleanPreview
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {cleanPreview ? (
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {cleanPreview ? 'Exit Clean Preview' : 'Clean Preview'}
                  </button>
                </div>

                <div
                  data-testid="scene-canvas-frame"
                  style={{
                    maxWidth: frame.maxWidthPx ? `${frame.maxWidthPx}px` : undefined,
                  }}
                  className={`${frame.maxWidthPx ? 'w-full' : 'max-w-4xl'} mx-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden transition-[max-width] duration-200`}
                >
                  <div className="bg-slate-900 text-slate-200 px-4 py-2 text-xs flex items-center justify-between gap-2">
                    <span className="font-medium truncate">
                      {project.title} — {activeScene.name}
                    </span>
                    <span className="text-slate-400 truncate">
                      {frame.label} · {cleanPreview ? 'Clean Preview Mode' : 'Drag widgets or select to style'}
                    </span>
                  </div>

                  <div
                    data-testid="scene-canvas-stage"
                    style={
                      {
                        minHeight: `${frame.minHeightPx}px`,
                        fontFamily: `"${project.defaultSettings.fontFamily}", sans-serif`,
                        '--sc-font-scale': String(getFontSizeScale(project.defaultSettings.fontSize)),
                      } as React.CSSProperties
                    }
                    className="sc-stage-root p-5 space-y-3 bg-slate-50/50 dark:bg-slate-900/60"
                  >
                    {activeScene.widgets.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center space-y-2">
                        <Layers className="h-7 w-7 text-slate-400 mx-auto" aria-hidden="true" />
                        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Empty Scene Canvas</h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Open the Widgets or Prefabs tab on the left to build your layout.
                        </p>
                      </div>
                    ) : (
                      activeScene.widgets.map((w) => renderEditableWidget(w))
                    )}
                  </div>
                </div>
              </div>
            );
          })()
        )}
      </section>

      {/* Right Inspector: Scene Settings & Widget Properties */}
      {centerMode === 'layout' && (
        <aside className="w-full lg:w-[330px] shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Sliders className="h-4 w-4 text-blue-600" aria-hidden="true" />
              {selectedWidget ? 'Widget Inspector' : 'Scene Settings'}
            </div>
            {selectedWidget && (
              <button
                type="button"
                onClick={() => setSelectedWidgetId(null)}
                className="text-xs font-medium text-blue-600 hover:underline cursor-pointer"
              >
                Scene Settings
              </button>
            )}
          </div>

          <div
            data-testid="right-inspector-scroll"
            className="flex-1 overflow-y-auto p-4 pb-10 space-y-7 text-xs"
          >
            {!selectedWidget ? (
              <>
                <div className="space-y-4">
                  <div className={INSPECTOR_SECTION_HEADING}>Scene Details</div>
                  <div>
                    <label htmlFor="insp-sc-name" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Scene Name
                    </label>
                    <input
                      id="insp-sc-name"
                      type="text"
                      value={activeScene.name}
                      onChange={(e) => updateActiveScene((s) => ({ ...s, name: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="insp-sc-trans" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Scene Transition Animation
                    </label>
                    <select
                      id="insp-sc-trans"
                      value={activeScene.transition ?? 'fade'}
                      onChange={(e) =>
                        updateActiveScene((s) => ({
                          ...s,
                          transition: e.target.value as SceneTransitionType,
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                    >
                      <option value="none">Instant (None)</option>
                      <option value="fade">Smooth Fade</option>
                      <option value="slide">Slide In</option>
                      <option value="pop">Pop-In Scale</option>
                    </select>
                  </div>
                </div>
                <div className={INSPECTOR_SECTION_WRAP}>
                  <div className={INSPECTOR_SECTION_HEADING}>Atmosphere &amp; Audio</div>
                  <div>
                    <label htmlFor="insp-sc-weather" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Ambient Weather / Particle Overlay
                    </label>
                    <select
                      id="insp-sc-weather"
                      value={activeScene.weatherEffect ?? 'none'}
                      onChange={(e) =>
                        updateActiveScene((s) => ({
                          ...s,
                          weatherEffect: e.target.value as ParticleEffectType,
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                    >
                      <option value="none">None</option>
                      <option value="rain">Rainfall</option>
                      <option value="snow">Gentle Snowflakes</option>
                      <option value="petals">Falling Cherry Petals</option>
                      <option value="sparkles">Golden Sparkles</option>
                      <option value="confetti">Celebration Confetti</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="insp-sc-bgm" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Scene Background Song
                    </label>
                    <select
                      id="insp-sc-bgm"
                      value={activeScene.bgmTrackId || ''}
                      onChange={(e) =>
                        updateActiveScene((s) => ({ ...s, bgmTrackId: e.target.value || undefined }))
                      }
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                    >
                      <option value="">None</option>
                      {project.audioTracks.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <p className="text-slate-500 dark:text-slate-400 leading-relaxed pt-5 border-t border-slate-200 dark:border-slate-800">
                  Click <strong>Edit</strong> on any widget to configure its properties or save it as a reusable Prefab. Switch to <strong>Event Sheet</strong> or <strong>Global Events</strong> to build game rules.
                </p>
              </>
            ) : (
              <>
                <div className="space-y-4">
                  <div className={INSPECTOR_SECTION_HEADING}>Widget Identity</div>
                  <div>
                    <label htmlFor="insp-w-name" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Widget Name ({selectedWidget.type})
                    </label>
                  <input
                    id="insp-w-name"
                    type="text"
                    value={selectedWidget.name}
                    onChange={(e) => updateSelectedWidget((w) => ({ ...w, name: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm"
                  />
                  </div>

                  {/* Quick Event Link & Save as Prefab */}
                  <div className="space-y-2">
                    {!isContainerWidget(selectedWidget.type) && selectedWidget.type !== 'prefab_instance' && (
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleCreateEventForWidget(selectedWidget)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 font-semibold hover:bg-blue-100 dark:hover:bg-blue-900/50 cursor-pointer"
                        >
                          <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                          {selectedWidget.type === 'data_list' ||
                          selectedWidget.type === 'item_grid' ||
                          selectedWidget.type === 'data_table'
                            ? 'On Item / Row Click'
                            : selectedWidget.type === 'input' ||
                                selectedWidget.type === 'textarea' ||
                                selectedWidget.type === 'date_input' ||
                                selectedWidget.type === 'select' ||
                                selectedWidget.type === 'slider' ||
                                selectedWidget.type === 'checkbox' ||
                                selectedWidget.type === 'toggle_switch' ||
                                selectedWidget.type === 'number_stepper' ||
                                selectedWidget.type === 'star_rating' ||
                                selectedWidget.type === 'radio_group'
                              ? 'On Value Change'
                              : selectedWidget.type === 'choice_menu'
                                ? 'On Choice Click'
                                : selectedWidget.type === 'countdown_timer'
                                  ? 'On Timer End'
                                  : selectedWidget.type === 'image_map'
                                    ? 'On Hotspot Click'
                                    : 'On Click Event'}
                        </button>
                        {(selectedWidget.type === 'button' || selectedWidget.type === 'image') && (
                          <button
                            type="button"
                            onClick={() => handleCreateEventForWidget(selectedWidget, 'on_widget_hover')}
                            className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            On Hover
                          </button>
                        )}
                      </div>
                    )}

                    {selectedWidget.type !== 'prefab_instance' && (
                      <button
                        type="button"
                        onClick={() => handleSaveAsPrefab(selectedWidget)}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <PackagePlus className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                        Save as Reusable Prefab
                      </button>
                    )}
                  </div>
                </div>

                {/* Universal Per-Widget Appearance: Colors, Font, Opacity & Animation */}
                <div className={INSPECTOR_SECTION_WRAP}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className={INSPECTOR_SECTION_HEADING}>
                      Widget Styling &amp; Appearance
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        data-testid="insp-copy-style-btn"
                        onClick={() => {
                          const extracted = extractWidgetStyleProps(selectedWidget.props);
                          setCopiedWidgetStyle({
                            sourceName: selectedWidget.name,
                            style: extracted,
                          });
                          showToast(
                            `Copied style from "${selectedWidget.name}" (${Object.keys(extracted).length} properties). Select another widget and click Paste Style.`,
                          );
                        }}
                        title="Copy visual styling (colors, font, border, radius, shadow, opacity, padding, animations)"
                        className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[10px] font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                      >
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        Copy Style
                      </button>
                      <button
                        type="button"
                        data-testid="insp-paste-style-btn"
                        disabled={!copiedWidgetStyle}
                        onClick={() => {
                          if (!copiedWidgetStyle) return;
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: {
                              ...w.props,
                              ...copiedWidgetStyle.style,
                            },
                          }));
                          showToast(
                            `Pasted style from "${copiedWidgetStyle.sourceName}" onto "${selectedWidget.name}".`,
                          );
                        }}
                        title={
                          copiedWidgetStyle
                            ? `Paste style copied from "${copiedWidgetStyle.sourceName}"`
                            : 'Copy a widget style first'
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-blue-300 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 px-2 py-1 text-[10px] font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ClipboardPaste className="h-3 w-3" aria-hidden="true" />
                        Paste Style
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label htmlFor="insp-w-bg" className="font-semibold text-slate-700 dark:text-slate-300">
                          Base Color
                        </label>
                        {selectedWidget.props.bgColor && (
                          <button
                            type="button"
                            onClick={() =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, bgColor: undefined },
                              }))
                            }
                            className="text-[10px] text-blue-600 hover:underline cursor-pointer"
                          >
                            Reset
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <input
                          id="insp-w-bg"
                          type="color"
                          aria-label="Widget base color"
                          value={selectedWidget.props.bgColor || '#ffffff'}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, bgColor: e.target.value },
                            }))
                          }
                          className="h-8 w-8 rounded border border-slate-300 dark:border-slate-700 cursor-pointer shrink-0 p-0.5 bg-white dark:bg-slate-900"
                        />
                        <input
                          type="text"
                          aria-label="Widget base color hex"
                          value={selectedWidget.props.bgColor ?? ''}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, bgColor: e.target.value || undefined },
                            }))
                          }
                          placeholder="Default"
                          className="w-full rounded border border-slate-300 dark:border-slate-700 px-2 py-1 text-[11px] font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label htmlFor="insp-w-txt" className="font-semibold text-slate-700 dark:text-slate-300">
                          Text Color
                        </label>
                        {selectedWidget.props.textColor && (
                          <button
                            type="button"
                            onClick={() =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, textColor: undefined },
                              }))
                            }
                            className="text-[10px] text-blue-600 hover:underline cursor-pointer"
                          >
                            Reset
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <input
                          id="insp-w-txt"
                          type="color"
                          aria-label="Widget text color"
                          value={selectedWidget.props.textColor || '#0f172a'}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, textColor: e.target.value },
                            }))
                          }
                          className="h-8 w-8 rounded border border-slate-300 dark:border-slate-700 cursor-pointer shrink-0 p-0.5 bg-white dark:bg-slate-900"
                        />
                        <input
                          type="text"
                          aria-label="Widget text color hex"
                          value={selectedWidget.props.textColor ?? ''}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, textColor: e.target.value || undefined },
                            }))
                          }
                          placeholder="Default"
                          className="w-full rounded border border-slate-300 dark:border-slate-700 px-2 py-1 text-[11px] font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="insp-w-font" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Font Type
                    </label>
                    <select
                      id="insp-w-font"
                      value={selectedWidget.props.fontFamily ?? ''}
                      onChange={(e) =>
                        updateSelectedWidget((w) => ({
                          ...w,
                          props: {
                            ...w.props,
                            fontFamily: e.target.value,
                          },
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                    >
                      <option value="">Inherit Game Font</option>
                      <optgroup label="Built-In Fonts">
                        <option value="Plus Jakarta Sans">Plus Jakarta Sans (Display)</option>
                        <option value="DM Sans">DM Sans (Clean UI)</option>
                        <option value="Inter">Inter (Modern UI)</option>
                        <option value="Space Grotesk">Space Grotesk (Geometric Tech)</option>
                        <option value="Lora">Lora (Editorial Serif)</option>
                        <option value="JetBrains Mono">JetBrains Mono (Monospace)</option>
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
                      className="mt-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-[11px] text-slate-700 dark:text-slate-200 truncate"
                      style={{
                        fontFamily: `"${selectedWidget.props.fontFamily || project.defaultSettings.fontFamily}", sans-serif`,
                      }}
                    >
                      AaBbGgQq 012345 — {selectedWidget.props.fontFamily || `${project.defaultSettings.fontFamily} (Game Default)`}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="insp-w-opacity" className="font-semibold text-slate-700 dark:text-slate-300">
                        Transparency (Opacity)
                      </label>
                      <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400 tabular-nums">
                        {selectedWidget.props.opacity ?? 100}%
                      </span>
                    </div>
                    <input
                      id="insp-w-opacity"
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={selectedWidget.props.opacity ?? 100}
                      onChange={(e) =>
                        updateSelectedWidget((w) => ({
                          ...w,
                          props: { ...w.props, opacity: Number(e.target.value) },
                        }))
                      }
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                  </div>

                  {/* Border, Radius & Shadow */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <label htmlFor="insp-w-border-color" className="block font-semibold text-slate-700 dark:text-slate-300">
                          Border
                        </label>
                        <label className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-400 cursor-pointer">
                          <input
                            type="checkbox"
                            data-testid="insp-border-off"
                            checked={Boolean(selectedWidget.props.borderOff || selectedWidget.props.borderWidth === 0)}
                            onChange={(e) => {
                              const off = e.target.checked;
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  borderOff: off,
                                  borderWidth: off ? 0 : (w.props.borderWidth && w.props.borderWidth > 0 ? w.props.borderWidth : undefined),
                                },
                              }));
                            }}
                            className="accent-blue-600"
                          />
                          Border Off
                        </label>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <input
                          id="insp-w-border-color"
                          type="color"
                          aria-label="Widget border color"
                          disabled={Boolean(selectedWidget.props.borderOff)}
                          value={selectedWidget.props.borderColor || '#cbd5e1'}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: {
                                ...w.props,
                                borderOff: false,
                                borderColor: e.target.value,
                                borderWidth: w.props.borderWidth && w.props.borderWidth > 0 ? w.props.borderWidth : 1,
                              },
                            }))
                          }
                          className="h-7 w-7 rounded border border-slate-300 dark:border-slate-700 cursor-pointer bg-white dark:bg-slate-900 p-0.5 shrink-0 disabled:opacity-45"
                        />
                        <input
                          type="number"
                          aria-label="Widget border width px"
                          min={0}
                          max={6}
                          value={selectedWidget.props.borderOff ? 0 : (selectedWidget.props.borderWidth ?? '')}
                          placeholder="Auto"
                          onChange={(e) => {
                            if (e.target.value === '') {
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, borderOff: false, borderWidth: undefined },
                              }));
                              return;
                            }
                            const nextW = Math.max(0, Math.min(6, Number(e.target.value) || 0));
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, borderWidth: nextW, borderOff: nextW === 0 },
                            }));
                          }}
                          title="Border width (px) — set 0 or check Border Off to hide border completely"
                          className="w-full rounded border border-slate-300 dark:border-slate-700 px-2 py-1 text-[11px] font-mono tabular-nums"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="insp-w-radius" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Corner Radius (px)
                      </label>
                      <input
                        id="insp-w-radius"
                        type="number"
                        min={0}
                        max={40}
                        placeholder="Auto"
                        value={selectedWidget.props.borderRadiusPx ?? ''}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: {
                              ...w.props,
                              borderRadiusPx: e.target.value === '' ? undefined : Math.max(0, Math.min(40, Number(e.target.value))),
                            },
                          }))
                        }
                        className="w-full rounded border border-slate-300 dark:border-slate-700 px-2 py-1 text-[11px] font-mono tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor="insp-w-shadow" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Shadow
                      </label>
                      <select
                        id="insp-w-shadow"
                        value={selectedWidget.props.shadow ?? 'none'}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: { ...w.props, shadow: e.target.value as 'none' | 'sm' | 'md' | 'lg' },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                      >
                        <option value="none">None</option>
                        <option value="sm">Subtle</option>
                        <option value="md">Elevated</option>
                        <option value="lg">Deep Float</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="insp-w-align"
                        data-testid="insp-w-align-label"
                        className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                      >
                        {selectedWidget.type === 'image' ? 'Image / Photo Align' : 'Text Align'}
                      </label>
                      <select
                        id="insp-w-align"
                        data-testid="insp-w-align"
                        value={
                          selectedWidget.type === 'image'
                            ? (selectedWidget.props.imageAlign ?? selectedWidget.props.textAlign ?? '')
                            : (selectedWidget.props.textAlign ?? '')
                        }
                        onChange={(e) => {
                          const nextAlign = (e.target.value || undefined) as 'left' | 'center' | 'right' | undefined;
                          updateSelectedWidget((w) => ({
                            ...w,
                            props:
                              w.type === 'image'
                                ? { ...w.props, imageAlign: nextAlign, textAlign: nextAlign }
                                : { ...w.props, textAlign: nextAlign },
                          }));
                        }}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                      >
                        <option value="">Default</option>
                        <option value="left">Left</option>
                        <option value="center">Center</option>
                        <option value="right">Right</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor="insp-w-fsize" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Font Size (px)
                      </label>
                      <input
                        id="insp-w-fsize"
                        type="number"
                        min={10}
                        max={64}
                        placeholder="Auto"
                        value={selectedWidget.props.fontSizePx ?? ''}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: {
                              ...w.props,
                              fontSizePx: e.target.value === '' ? undefined : Math.max(10, Math.min(64, Number(e.target.value))),
                            },
                          }))
                        }
                        className="w-full rounded border border-slate-300 dark:border-slate-700 px-2 py-1 text-[11px] font-mono tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="insp-w-fweight" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Font Weight
                      </label>
                      <select
                        id="insp-w-fweight"
                        value={selectedWidget.props.fontWeight ?? ''}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: {
                              ...w.props,
                              fontWeight: e.target.value as '' | 'normal' | 'medium' | 'semibold' | 'bold',
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                      >
                        <option value="">Default</option>
                        <option value="normal">Regular</option>
                        <option value="medium">Medium</option>
                        <option value="semibold">Semi-Bold</option>
                        <option value="bold">Bold</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="insp-w-textwrap" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Word Wrap
                    </label>
                    <select
                      id="insp-w-textwrap"
                      data-testid="insp-w-textwrap"
                      value={selectedWidget.props.textWrap ?? ''}
                      onChange={(e) =>
                        updateSelectedWidget((w) => ({
                          ...w,
                          props: {
                            ...w.props,
                            textWrap: (e.target.value || undefined) as TextWrapMode | undefined,
                          },
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                    >
                      <option value="">Default</option>
                      <option value="wrap">Word Wrap (Multi-line)</option>
                      <option value="break_all">Break Long Words (Anywhere)</option>
                      <option value="nowrap">No Wrap (Single Line)</option>
                    </select>
                    {isContainerWidget(selectedWidget.type) && (
                      <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                        Also applies to text and widgets inside this container unless overridden.
                      </p>
                    )}
                  </div>

                  <div className="rounded-lg border border-indigo-200/80 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/25 p-2.5 space-y-2">
                    <div>
                      <label htmlFor="insp-w-sticky-pos" className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                        Pin On Scroll (Always Visible / On Top)
                      </label>
                      <select
                        id="insp-w-sticky-pos"
                        data-testid="insp-w-sticky-pos"
                        value={selectedWidget.props.stickyPosition ?? 'none'}
                        onChange={(e) => {
                          const nextPos = (e.target.value || 'none') as WidgetStickyPosition;
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: {
                              ...w.props,
                              stickyPosition: nextPos === 'none' ? undefined : nextPos,
                            },
                          }));
                        }}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                      >
                        <option value="none">Off (Scrolls Normally)</option>
                        <option value="top">Pin to Top (Stay On Top)</option>
                        <option value="bottom">Pin to Bottom (Stay at Bottom)</option>
                      </select>
                    </div>
                    {(selectedWidget.props.stickyPosition === 'top' ||
                      selectedWidget.props.stickyPosition === 'bottom') && (
                      <div>
                        <label
                          htmlFor="insp-w-sticky-offset"
                          className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                        >
                          Edge Offset (px)
                        </label>
                        <input
                          id="insp-w-sticky-offset"
                          data-testid="insp-w-sticky-offset"
                          type="number"
                          min={0}
                          max={120}
                          step={2}
                          value={normalizeStickyOffsetPx(selectedWidget.props.stickyOffsetPx)}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: {
                                ...w.props,
                                stickyOffsetPx: normalizeStickyOffsetPx(Number(e.target.value)),
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    )}
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      Keeps this widget visible above scrolled content in Playtest &amp; exported games. Tip: set a Surface or Background Color so scrolled widgets don&apos;t show behind it.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="insp-w-anim" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Enter Animation
                    </label>
                    <select
                      id="insp-w-anim"
                      value={selectedWidget.props.enterAnimation ?? 'none'}
                      onChange={(e) =>
                        updateSelectedWidget((w) => ({
                          ...w,
                          props: { ...w.props, enterAnimation: e.target.value as WidgetAnimationType },
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                    >
                      <option value="none">None</option>
                      <option value="fade">Fade In</option>
                      <option value="pop">Pop In</option>
                      <option value="slide-up">Slide Up</option>
                    </select>
                  </div>

                  {/* Per-Widget Glassmorphism Toggle */}
                  <div className="rounded-lg border border-sky-200 dark:border-sky-800/70 bg-sky-50/70 dark:bg-sky-950/30 p-2.5">
                    <label className="flex items-start gap-2 text-xs text-slate-800 dark:text-slate-100 cursor-pointer">
                      <input
                        type="checkbox"
                        data-testid="insp-w-glassmorphism"
                        checked={Boolean(selectedWidget.props.glassmorphism)}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: { ...w.props, glassmorphism: e.target.checked || undefined },
                          }))
                        }
                        className="mt-0.5 accent-sky-600"
                      />
                      <span>
                        <span className="font-semibold block">Glassmorphism (Frosted Glass)</span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">
                          Translucent frosted glass surface with backdrop blur &amp; crisp specular rim.
                          {isGlassTheme(project.theme) ? ' (Your game theme also applies Glassmorphism globally.)' : ''}
                        </span>
                      </span>
                    </label>
                  </div>

                  {/* Quick Responsive Visibility (Desktop / Mobile) */}
                  <div
                    data-testid="responsive-visibility-card"
                    className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 p-3 space-y-2 mt-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={INSPECTOR_SECTION_HEADING}>Screen Visibility (Responsive)</span>
                      {selectedWidget.props.responsiveVisibility &&
                        selectedWidget.props.responsiveVisibility !== 'all' && (
                          <span className="text-[10px] font-semibold text-sky-700 dark:text-sky-300">
                            {selectedWidget.props.responsiveVisibility === 'desktop_only'
                              ? 'Hidden on Mobile'
                              : 'Hidden on Desktop'}
                          </span>
                        )}
                    </div>
                    <div
                      role="radiogroup"
                      aria-label="Responsive screen visibility"
                      className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-700"
                    >
                      {(
                        [
                          ['all', 'All Screens'],
                          ['desktop_only', 'Desktop Only'],
                          ['mobile_only', 'Mobile Only'],
                        ] as const
                      ).map(([mode, modeLabel]) => {
                        const curMode: ResponsiveVisibilityMode =
                          selectedWidget.props.responsiveVisibility ?? 'all';
                        const isActive = curMode === mode;
                        return (
                          <button
                            key={mode}
                            type="button"
                            role="radio"
                            aria-checked={isActive}
                            data-testid={`insp-responsive-visibility-${mode}`}
                            onClick={() =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  responsiveVisibility: mode === 'all' ? undefined : mode,
                                },
                              }))
                            }
                            className={`px-2 py-1.5 rounded-md text-[10px] font-semibold transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-blue-600 text-white shadow-xs'
                                : 'text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-800'
                            }`}
                          >
                            {modeLabel}
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      Hide or show this widget by screen layout without replacing your variable condition below.
                    </p>
                  </div>

                  {/* Direct Conditional Visibility */}
                  <div
                    data-testid="conditional-visibility-card"
                    className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 p-3.5 space-y-3.5 mt-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className={`${INSPECTOR_SECTION_HEADING} inline-flex items-center gap-1.5`}>
                        <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        Conditional Visibility (Optional)
                      </span>
                      {(selectedWidget.props.visibleCondition?.leftPath ||
                        isViewportConditionOperator(selectedWidget.props.visibleCondition?.operator)) && (
                        <button
                          type="button"
                          onClick={() =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, visibleCondition: undefined },
                            }))
                          }
                          className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: {
                              ...w.props,
                              visibleCondition: {
                                leftPath: 'system.viewport',
                                operator: 'is_desktop_landscape',
                                rightValue: '',
                              },
                            },
                          }))
                        }
                        className={`rounded border px-1.5 py-0.5 text-[10px] font-medium cursor-pointer ${
                          selectedWidget.props.visibleCondition?.operator === 'is_desktop_landscape'
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                            : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-blue-400'
                        }`}
                      >
                        Desktop / Landscape Only
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: {
                              ...w.props,
                              visibleCondition: {
                                leftPath: 'system.viewport',
                                operator: 'is_mobile_portrait',
                                rightValue: '',
                              },
                            },
                          }))
                        }
                        className={`rounded border px-1.5 py-0.5 text-[10px] font-medium cursor-pointer ${
                          selectedWidget.props.visibleCondition?.operator === 'is_mobile_portrait'
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                            : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-blue-400'
                        }`}
                      >
                        Mobile / Portrait Only
                      </button>
                    </div>
                    <div className="flex items-center gap-1 min-w-0">
                      <input
                        type="text"
                        aria-label="Visibility condition path"
                        disabled={isViewportConditionOperator(selectedWidget.props.visibleCondition?.operator)}
                        value={
                          isViewportConditionOperator(selectedWidget.props.visibleCondition?.operator)
                            ? 'system.viewport'
                            : (selectedWidget.props.visibleCondition?.leftPath ?? '')
                        }
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: {
                              ...w.props,
                              visibleCondition: e.target.value
                                ? {
                                    leftPath: e.target.value,
                                    operator: w.props.visibleCondition?.operator ?? 'gte',
                                    rightValue: w.props.visibleCondition?.rightValue ?? '1',
                                  }
                                : undefined,
                            },
                          }))
                        }
                        placeholder="Show only if path (e.g. variables.money)"
                        className="flex-1 min-w-0 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px] font-mono disabled:opacity-60 disabled:cursor-not-allowed"
                      />
                      {!isViewportConditionOperator(selectedWidget.props.visibleCondition?.operator) && (
                        <InsertVariableButton
                          project={project}
                          compact
                          mode="path"
                          ariaLabel="Pick variable or array for conditional visibility"
                          testId="visibility-insert-path"
                          onInsert={(tok) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: {
                                ...w.props,
                                visibleCondition: {
                                  leftPath: tok,
                                  operator: w.props.visibleCondition?.operator ?? 'gte',
                                  rightValue: w.props.visibleCondition?.rightValue ?? '1',
                                },
                              },
                            }))
                          }
                        />
                      )}
                    </div>
                    {(selectedWidget.props.visibleCondition?.leftPath ||
                      isViewportConditionOperator(selectedWidget.props.visibleCondition?.operator)) && (
                      <div className="grid grid-cols-2 gap-1.5">
                        <select
                          aria-label="Visibility condition operator"
                          value={selectedWidget.props.visibleCondition?.operator ?? 'gte'}
                          onChange={(e) => {
                            const nextOp = e.target.value as ConditionOperator;
                            updateSelectedWidget((w) => {
                              const cur = w.props.visibleCondition ?? { leftPath: '', rightValue: '' };
                              const nextLeft = isViewportConditionOperator(nextOp)
                                ? 'system.viewport'
                                : cur.leftPath === 'system.viewport'
                                  ? 'variables.money'
                                  : cur.leftPath;
                              const nextRight = isViewportConditionOperator(nextOp) ? '' : cur.rightValue;
                              return {
                                ...w,
                                props: {
                                  ...w.props,
                                  visibleCondition: {
                                    ...cur,
                                    leftPath: nextLeft,
                                    operator: nextOp,
                                    rightValue: nextRight,
                                  },
                                },
                              };
                            });
                          }}
                          className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-1 text-[11px]"
                        >
                          <option value="equals">equals (=)</option>
                          <option value="not_equals">not equals (≠)</option>
                          <option value="contains">contains text</option>
                          <option value="not_contains">does NOT contain</option>
                          <option value="starts_with">starts with text</option>
                          <option value="ends_with">ends with text</option>
                          <option value="between">is between (min..max)</option>
                          <option value="gte">≥ at least</option>
                          <option value="gt">&gt; greater</option>
                          <option value="lte">≤ at most</option>
                          <option value="lt">&lt; less</option>
                          <option value="not_empty">is not empty</option>
                          <option value="is_empty">is empty</option>
                          <option value="array_length_gte">array length ≥</option>
                          <option value="array_length_lte">array length ≤</option>
                          <option value="array_is_empty">array is empty</option>
                          <option value="array_not_empty">array is NOT empty</option>
                          <option value="array_contains_field">array has field=value</option>
                          <option value="array_not_contains_field">array has NO field=value</option>
                          <option value="dict_has_key">dict has key</option>
                          <option value="dict_not_has_key">dict missing key</option>
                          <option value="achievement_unlocked">achievement unlocked (ID)</option>
                          <option value="is_desktop_landscape">playing on Desktop / Landscape</option>
                          <option value="is_mobile_portrait">playing on Mobile / Portrait</option>
                        </select>
                        <div className="flex items-center gap-1 min-w-0">
                          <input
                            type="text"
                            aria-label="Visibility condition value"
                            disabled={
                              isViewportConditionOperator(selectedWidget.props.visibleCondition?.operator) ||
                              selectedWidget.props.visibleCondition?.operator === 'not_empty' ||
                              selectedWidget.props.visibleCondition?.operator === 'is_empty' ||
                              selectedWidget.props.visibleCondition?.operator === 'array_is_empty' ||
                              selectedWidget.props.visibleCondition?.operator === 'array_not_empty' ||
                              selectedWidget.props.visibleCondition?.operator === 'achievement_unlocked'
                            }
                            value={
                              isViewportConditionOperator(selectedWidget.props.visibleCondition?.operator) ||
                              selectedWidget.props.visibleCondition?.operator === 'achievement_unlocked'
                                ? ''
                                : (selectedWidget.props.visibleCondition?.rightValue ?? '')
                            }
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  visibleCondition: {
                                    ...(w.props.visibleCondition ?? { leftPath: '', operator: 'gte' }),
                                    rightValue: e.target.value,
                                  },
                                },
                              }))
                            }
                            placeholder={
                              isViewportConditionOperator(selectedWidget.props.visibleCondition?.operator)
                                ? 'Auto-detected'
                                : selectedWidget.props.visibleCondition?.operator === 'achievement_unlocked'
                                  ? 'Put Achievement ID in Left Path'
                                  : 'Value or var path'
                            }
                            className="flex-1 min-w-0 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px] font-mono disabled:opacity-55 disabled:cursor-not-allowed"
                          />
                          {!isViewportConditionOperator(selectedWidget.props.visibleCondition?.operator) &&
                            selectedWidget.props.visibleCondition?.operator !== 'not_empty' &&
                            selectedWidget.props.visibleCondition?.operator !== 'is_empty' &&
                            selectedWidget.props.visibleCondition?.operator !== 'array_is_empty' &&
                            selectedWidget.props.visibleCondition?.operator !== 'array_not_empty' &&
                            selectedWidget.props.visibleCondition?.operator !== 'achievement_unlocked' && (
                              <InsertVariableButton
                                project={project}
                                compact
                                mode="path"
                                ariaLabel="Pick variable for conditional visibility value"
                                testId="visibility-insert-value"
                                onInsert={(tok) =>
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: {
                                      ...w.props,
                                      visibleCondition: {
                                        ...(w.props.visibleCondition ?? { leftPath: '', operator: 'gte' }),
                                        rightValue: tok,
                                      },
                                    },
                                  }))
                                }
                              />
                            )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Container props */}
                {isContainerWidget(selectedWidget.type) && (
                  <div className={INSPECTOR_SECTION_WRAP}>
                    <div className={INSPECTOR_SECTION_HEADING}>Container Layout &amp; Underlay</div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-slate-600 dark:text-slate-400 mb-1">Gap (px)</label>
                        <input
                          type="number"
                          value={selectedWidget.props.gap ?? 12}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({ ...w, props: { ...w.props, gap: Number(e.target.value) } }))
                          }
                          className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 dark:text-slate-400 mb-1">Padding (px)</label>
                        <input
                          type="number"
                          value={selectedWidget.props.padding ?? 12}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, padding: Number(e.target.value) },
                            }))
                          }
                          className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 tabular-nums"
                        />
                      </div>
                    </div>

                    {(selectedWidget.type === 'vbox' ||
                      selectedWidget.type === 'hbox' ||
                      selectedWidget.type === 'panel' ||
                      selectedWidget.type === 'grid' ||
                      selectedWidget.type === 'sidebar' ||
                      selectedWidget.type === 'collapsible' ||
                      selectedWidget.type === 'scroll_box') && (
                      <div className="space-y-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-2.5">
                        <div>
                          <label
                            htmlFor="insp-container-surface"
                            className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                          >
                            Background / Underlay Style
                          </label>
                          <select
                            id="insp-container-surface"
                            data-testid="insp-container-surface"
                            value={selectedWidget.props.surface ?? (selectedWidget.type === 'panel' || selectedWidget.type === 'scroll_box' || selectedWidget.type === 'sidebar' || selectedWidget.type === 'collapsible' ? 'white' : 'transparent')}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  surface: e.target.value as 'transparent' | 'white' | 'subtle' | 'dark',
                                },
                              }))
                            }
                            className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                          >
                            <option value="transparent">Transparent (None)</option>
                            <option value="white">Theme Surface / Card</option>
                            <option value="subtle">Subtle Tinted Panel</option>
                            <option value="dark">Dark Underlay</option>
                          </select>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label
                              htmlFor="insp-bg-opacity"
                              className="font-semibold text-slate-700 dark:text-slate-300"
                            >
                              Background / Underlay Opacity
                            </label>
                            <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400 tabular-nums">
                              {selectedWidget.props.bgOpacity ?? 100}%
                            </span>
                          </div>
                          <input
                            id="insp-bg-opacity"
                            data-testid="insp-bg-opacity"
                            type="range"
                            min={0}
                            max={100}
                            step={5}
                            value={selectedWidget.props.bgOpacity ?? 100}
                            onChange={(e) => {
                              const nextOp = Number(e.target.value);
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  bgOpacity: nextOp,
                                  // If container had no surface and no custom bgColor, switch to Theme Surface so transparency is immediately visible
                                  ...(!w.props.bgColor &&
                                  (!w.props.surface || w.props.surface === 'transparent') &&
                                  nextOp > 0 &&
                                  nextOp < 100
                                    ? { surface: 'white' as const }
                                    : {}),
                                },
                              }));
                            }}
                            className="w-full accent-blue-600 cursor-pointer"
                          />
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                            Fades only the container&apos;s background/underlay — child text &amp; buttons stay 100% crisp.
                          </p>
                        </div>
                      </div>
                    )}

                    {selectedWidget.type === 'grid' && (
                      <div>
                        <label className="block text-slate-600 dark:text-slate-400 mb-1">Grid Columns</label>
                        <select
                          value={selectedWidget.props.columns ?? 2}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, columns: Number(e.target.value) },
                            }))
                          }
                          className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5"
                        >
                          <option value={2}>2 Columns</option>
                          <option value={3}>3 Columns</option>
                          <option value={4}>4 Columns</option>
                        </select>
                      </div>
                    )}

                    {selectedWidget.type === 'hbox' && (
                      <div>
                        <label className="block text-slate-600 dark:text-slate-400 mb-1">Horizontal Justify</label>
                        <select
                          value={selectedWidget.props.justify ?? 'start'}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: {
                                ...w.props,
                                justify: e.target.value as 'start' | 'center' | 'between' | 'end',
                              },
                            }))
                          }
                          className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5"
                        >
                          <option value="start">Left (Start)</option>
                          <option value="center">Center</option>
                          <option value="between">Space Between</option>
                          <option value="end">Right (End)</option>
                        </select>
                      </div>
                    )}

                    {selectedWidget.type === 'tabs' && (
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Tab Labels (comma-separated)</label>
                        <input
                          type="text"
                          value={(selectedWidget.props.tabLabels ?? ['Overview', 'Details']).join(', ')}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: {
                                ...w.props,
                                tabLabels: e.target.value
                                  .split(',')
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs"
                        />
                      </div>
                    )}

                    {selectedWidget.type === 'modal' && (
                      <div className="space-y-2.5">
                        <div>
                          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Modal Header Title</label>
                          <input
                            type="text"
                            value={selectedWidget.props.modalTitle ?? ''}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, modalTitle: e.target.value },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label htmlFor="insp-modal-align" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Modal Screen Alignment
                          </label>
                          <select
                            id="insp-modal-align"
                            data-testid="insp-modal-align"
                            value={selectedWidget.props.modalAlign ?? 'center'}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  modalAlign: e.target.value as 'center' | 'top' | 'bottom',
                                },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                          >
                            <option value="center">Center of Game Screen (Default)</option>
                            <option value="top">Top of Game Screen</option>
                            <option value="bottom">Bottom of Game Screen</option>
                          </select>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                            The dark backdrop always stretches across the full game screen behind the popup.
                          </p>
                        </div>
                        <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(selectedWidget.props.openByDefault)}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, openByDefault: e.target.checked },
                              }))
                            }
                            className="accent-blue-600"
                          />
                          Open automatically on scene load
                        </label>
                      </div>
                    )}

                    {selectedWidget.type === 'sidebar' && (
                      <div className="space-y-2.5">
                        <div>
                          <label
                            htmlFor="insp-sidebar-side"
                            className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                          >
                            Slide Direction (Appears From)
                          </label>
                          <select
                            id="insp-sidebar-side"
                            data-testid="insp-sidebar-side"
                            value={selectedWidget.props.sidebarSide ?? 'left'}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  sidebarSide: e.target.value as 'left' | 'right',
                                },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                          >
                            <option value="left">Left (Appears from Left)</option>
                            <option value="right">Right (Appears from Right)</option>
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="insp-sidebar-title"
                            className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                          >
                            Sidebar Header Title
                          </label>
                          <input
                            id="insp-sidebar-title"
                            data-testid="insp-sidebar-title"
                            type="text"
                            value={selectedWidget.props.sidebarTitle ?? ''}
                            placeholder="Menu Sidebar (leave empty for close button only)"
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, sidebarTitle: e.target.value },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs"
                          />
                        </div>

                        {(() => {
                          const rawWidth = selectedWidget.props.sidebarWidth;
                          const isVarMode = isDynamicSidebarWidthExpr(rawWidth);
                          const resolvedPx = resolveDynamicSidebarWidthFromData(
                            rawWidth,
                            project.data,
                            300,
                          );
                          return (
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <label
                                  htmlFor={isVarMode ? 'insp-sidebar-width-var' : 'insp-sidebar-width-number'}
                                  className="font-semibold text-slate-700 dark:text-slate-300"
                                >
                                  Sidebar Width (200–600px)
                                </label>
                                <button
                                  type="button"
                                  data-testid="insp-sidebar-width-mode-toggle"
                                  onClick={() =>
                                    updateSelectedWidget((w) => ({
                                      ...w,
                                      props: {
                                        ...w.props,
                                        sidebarWidth: isVarMode
                                          ? resolvedPx
                                          : '{{variables.sidebarWidth}}',
                                      },
                                    }))
                                  }
                                  className="rounded border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                                >
                                  {isVarMode ? 'Fixed px' : 'Use Variable'}
                                </button>
                              </div>
                              {isVarMode ? (
                                <div className="space-y-1">
                                  <div className="flex items-center gap-1.5">
                                    <input
                                      id="insp-sidebar-width-var"
                                      data-testid="insp-sidebar-width-var"
                                      type="text"
                                      value={String(rawWidth ?? '')}
                                      placeholder="{{variables.sidebarWidth}}"
                                      onChange={(e) =>
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: { ...w.props, sidebarWidth: e.target.value },
                                        }))
                                      }
                                      className="flex-1 min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                                    />
                                    <InsertVariableButton
                                      project={project}
                                      compact
                                      mode="template"
                                      ariaLabel="Insert variable for Sidebar Width"
                                      testId="insp-sidebar-width-var-btn"
                                      onInsert={(tok) =>
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: { ...w.props, sidebarWidth: tok },
                                        }))
                                      }
                                    />
                                  </div>
                                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                    Current preview: <strong className="font-mono">{resolvedPx}px</strong>. Players can also change this variable via a Text Input, Slider, or Event Sheet.
                                  </p>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <input
                                    id="insp-sidebar-width"
                                    data-testid="insp-sidebar-width"
                                    type="range"
                                    min={200}
                                    max={600}
                                    step={10}
                                    value={resolvedPx}
                                    onChange={(e) =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: {
                                          ...w.props,
                                          sidebarWidth: normalizeSidebarWidth(Number(e.target.value), 300),
                                        },
                                      }))
                                    }
                                    className="flex-1 accent-blue-600"
                                  />
                                  <div className="flex items-center gap-1 shrink-0">
                                    <input
                                      id="insp-sidebar-width-number"
                                      data-testid="insp-sidebar-width-number"
                                      type="number"
                                      min={200}
                                      max={600}
                                      step={10}
                                      value={resolvedPx}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        if (val === '') return;
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: {
                                            ...w.props,
                                            sidebarWidth: normalizeSidebarWidth(Number(val), 300),
                                          },
                                        }));
                                      }}
                                      className="w-20 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono tabular-nums text-right"
                                    />
                                    <span className="text-[11px] text-slate-500 dark:text-slate-400">px</span>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })()}

                        <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
                          <input
                            type="checkbox"
                            data-testid="insp-sidebar-show-trigger"
                            checked={selectedWidget.props.sidebarShowTrigger !== false}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, sidebarShowTrigger: e.target.checked },
                              }))
                            }
                            className="accent-blue-600"
                          />
                          Show built-in open button
                        </label>

                        {selectedWidget.props.sidebarShowTrigger !== false && (
                          <div>
                            <label
                              htmlFor="insp-sidebar-trigger-label"
                              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                            >
                              Open Button Label
                            </label>
                            <input
                              id="insp-sidebar-trigger-label"
                              data-testid="insp-sidebar-trigger-label"
                              type="text"
                              value={selectedWidget.props.sidebarTriggerLabel ?? '☰ Menu'}
                              placeholder="☰ Menu"
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, sidebarTriggerLabel: e.target.value },
                                }))
                              }
                              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs"
                            />
                          </div>
                        )}

                        <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
                          <input
                            type="checkbox"
                            data-testid="insp-sidebar-backdrop"
                            checked={selectedWidget.props.sidebarBackdrop !== false}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, sidebarBackdrop: e.target.checked },
                              }))
                            }
                            className="accent-blue-600"
                          />
                          Dim screen behind sidebar (click outside to close)
                        </label>

                        <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
                          <input
                            type="checkbox"
                            data-testid="insp-sidebar-open-default"
                            checked={Boolean(selectedWidget.props.openByDefault)}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, openByDefault: e.target.checked },
                              }))
                            }
                            className="accent-blue-600"
                          />
                          Open automatically on scene load
                        </label>

                        <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                          Tip: You can also open, close, toggle, or resize this Sidebar from any Button or Input using the Event Sheet (Open / Close / Toggle Sidebar, or Change Widget Property → Sidebar Width).
                        </p>
                      </div>
                    )}

                    {selectedWidget.type === 'collapsible' && (
                      <div className="space-y-2.5">
                        <div>
                          <label
                            htmlFor="insp-collapsible-title"
                            className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                          >
                            Header Title
                          </label>
                          <div className="flex items-center gap-1.5">
                            <input
                              id="insp-collapsible-title"
                              data-testid="insp-collapsible-title"
                              type="text"
                              value={selectedWidget.props.collapsibleTitle ?? ''}
                              placeholder="Foldable Section"
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, collapsibleTitle: e.target.value },
                                }))
                              }
                              className="flex-1 min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs"
                            />
                            <InsertVariableButton
                              project={project}
                              compact
                              mode="template"
                              ariaLabel="Insert variable into Collapsible Header Title"
                              onInsert={(tok) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: {
                                    ...w.props,
                                    collapsibleTitle: `${w.props.collapsibleTitle ?? ''}${tok}`,
                                  },
                                }))
                              }
                            />
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="insp-collapsible-subtitle"
                            className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                          >
                            Subtitle / Hint (optional)
                          </label>
                          <div className="flex items-center gap-1.5">
                            <input
                              id="insp-collapsible-subtitle"
                              data-testid="insp-collapsible-subtitle"
                              type="text"
                              value={selectedWidget.props.collapsibleSubtitle ?? ''}
                              placeholder="Click to expand or collapse"
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, collapsibleSubtitle: e.target.value },
                                }))
                              }
                              className="flex-1 min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs"
                            />
                            <InsertVariableButton
                              project={project}
                              compact
                              mode="template"
                              ariaLabel="Insert variable into Collapsible Subtitle"
                              onInsert={(tok) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: {
                                    ...w.props,
                                    collapsibleSubtitle: `${w.props.collapsibleSubtitle ?? ''}${tok}`,
                                  },
                                }))
                              }
                            />
                          </div>
                        </div>

                        <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
                          <input
                            type="checkbox"
                            data-testid="insp-collapsible-default-open"
                            checked={selectedWidget.props.collapsibleDefaultOpen !== false}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, collapsibleDefaultOpen: e.target.checked },
                              }))
                            }
                            className="accent-blue-600"
                          />
                          Expanded by default (open on scene load)
                        </label>

                        <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                          Players can click the header bar to fold/unfold child widgets, or you can control it via Event Sheet (Expand / Collapse / Toggle Collapsible Box).
                        </p>
                      </div>
                    )}

                    {selectedWidget.type === 'scroll_box' && (
                      <div className="space-y-2.5">
                        <div>
                          <label
                            htmlFor="insp-scroll-direction"
                            className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                          >
                            Scroll Direction
                          </label>
                          <select
                            id="insp-scroll-direction"
                            data-testid="insp-scroll-direction"
                            value={selectedWidget.props.scrollDirection ?? 'vertical'}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  scrollDirection: e.target.value as 'vertical' | 'horizontal',
                                },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                          >
                            <option value="vertical">Vertical Only (Default)</option>
                            <option value="horizontal">Horizontal Only</option>
                          </select>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {(selectedWidget.props.scrollDirection ?? 'vertical') === 'vertical' && (
                            <div>
                              <label
                                htmlFor="insp-scroll-max-height"
                                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                              >
                                Max Height (px)
                              </label>
                              <input
                                id="insp-scroll-max-height"
                                data-testid="insp-scroll-max-height"
                                type="number"
                                min={SCROLL_BOX_MAX_HEIGHT_MIN}
                                max={SCROLL_BOX_MAX_HEIGHT_MAX}
                                value={selectedWidget.props.maxHeight ?? 240}
                                onChange={(e) => {
                                  const raw = e.target.value;
                                  const num = Number(raw);
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: {
                                      ...w.props,
                                      maxHeight:
                                        raw === ''
                                          ? 240
                                          : Number.isFinite(num)
                                            ? Math.min(SCROLL_BOX_MAX_HEIGHT_MAX, Math.round(num))
                                            : 240,
                                    },
                                  }));
                                }}
                                onBlur={(e) => {
                                  const clamped = normalizeScrollBoxMaxHeight(e.target.value, 240);
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: { ...w.props, maxHeight: clamped },
                                  }));
                                }}
                                className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                              />
                            </div>
                          )}
                          <div
                            className={
                              (selectedWidget.props.scrollDirection ?? 'vertical') === 'horizontal'
                                ? 'col-span-2'
                                : ''
                            }
                          >
                            <div className="flex items-center justify-between gap-1 mb-1">
                              <label
                                htmlFor="insp-scroll-max-width"
                                className="block font-semibold text-slate-700 dark:text-slate-300"
                              >
                                Max Width (px)
                              </label>
                              {selectedWidget.props.maxWidth != null && (
                                <button
                                  type="button"
                                  data-testid="insp-scroll-max-width-clear"
                                  onClick={() =>
                                    updateSelectedWidget((w) => ({
                                      ...w,
                                      props: { ...w.props, maxWidth: undefined },
                                    }))
                                  }
                                  className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                                >
                                  Auto
                                </button>
                              )}
                            </div>
                            <input
                              id="insp-scroll-max-width"
                              data-testid="insp-scroll-max-width"
                              type="number"
                              min={SCROLL_BOX_MAX_WIDTH_MIN}
                              max={SCROLL_BOX_MAX_WIDTH_MAX}
                              placeholder="Auto (100%)"
                              value={selectedWidget.props.maxWidth ?? ''}
                              onChange={(e) => {
                                const raw = e.target.value.trim();
                                const num = Number(raw);
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: {
                                    ...w.props,
                                    maxWidth:
                                      raw === ''
                                        ? undefined
                                        : Number.isFinite(num) && num > 0
                                          ? Math.min(SCROLL_BOX_MAX_WIDTH_MAX, Math.round(num))
                                          : undefined,
                                  },
                                }));
                              }}
                              onBlur={(e) => {
                                const clamped = normalizeScrollBoxMaxWidth(e.target.value);
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, maxWidth: clamped },
                                }));
                              }}
                              className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                            />
                          </div>
                        </div>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">
                          {(selectedWidget.props.scrollDirection ?? 'vertical') === 'vertical'
                            ? `Max Height: ${SCROLL_BOX_MAX_HEIGHT_MIN}–${SCROLL_BOX_MAX_HEIGHT_MAX}px · Max Width: ${SCROLL_BOX_MAX_WIDTH_MIN}–${SCROLL_BOX_MAX_WIDTH_MAX}px (blank = 100%)`
                            : `Max Width: ${SCROLL_BOX_MAX_WIDTH_MIN}–${SCROLL_BOX_MAX_WIDTH_MAX}px (leave blank for 100% width)`}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {selectedWidget.type === 'spacer' && (() => {
                  const spacerCfg = resolveSpacerConfig(selectedWidget.props, 16, 24);
                  return (
                    <div className={INSPECTOR_SECTION_WRAP}>
                      <div className={INSPECTOR_SECTION_HEADING}>Spacer &amp; Divider</div>
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Orientation
                        </label>
                        <div className="grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="Spacer orientation">
                          {(['horizontal', 'vertical'] as const).map((dir) => {
                            const active = spacerCfg.direction === dir;
                            return (
                              <label
                                key={dir}
                                className={`flex items-center justify-center rounded-md border px-2 py-1.5 text-[11px] font-semibold capitalize cursor-pointer transition ${
                                  active
                                    ? 'border-blue-500 bg-blue-600 text-white'
                                    : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={`spacer-dir-${selectedWidget.id}`}
                                  value={dir}
                                  checked={active}
                                  onChange={() =>
                                    updateSelectedWidget((w) => ({
                                      ...w,
                                      props: {
                                        ...w.props,
                                        spacerDirection: dir,
                                        spacerWidth: w.props.spacerWidth ?? 24,
                                        spacerHeight: w.props.spacerHeight ?? 16,
                                      },
                                    }))
                                  }
                                  data-testid={`insp-spacer-dir-${dir}`}
                                  className="sr-only"
                                />
                                {dir === 'horizontal' ? 'Horizontal' : 'Vertical'}
                              </label>
                            );
                          })}
                        </div>
                      </div>
                      {spacerCfg.isVertical ? (
                        <div>
                          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Width (px)
                          </label>
                          <input
                            type="number"
                            min={4}
                            max={800}
                            value={selectedWidget.props.spacerWidth ?? 24}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, spacerWidth: Number(e.target.value) || 24 },
                              }))
                            }
                            data-testid="insp-spacer-width"
                            className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 tabular-nums"
                          />
                          <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                            Adds side-to-side horizontal space between widgets (ideal inside HBox).
                          </p>
                        </div>
                      ) : (
                        <div>
                          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Height (px)
                          </label>
                          <input
                            type="number"
                            min={4}
                            max={600}
                            value={selectedWidget.props.spacerHeight ?? 16}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, spacerHeight: Number(e.target.value) || 16 },
                              }))
                            }
                            data-testid="insp-spacer-height"
                            className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 tabular-nums"
                          />
                        </div>
                      )}
                      <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(selectedWidget.props.showDivider)}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, showDivider: e.target.checked },
                            }))
                          }
                          data-testid="insp-spacer-divider-toggle"
                          className="accent-blue-600"
                        />
                        {spacerCfg.isVertical
                          ? 'Show vertical hairline divider'
                          : 'Show horizontal hairline divider'}
                      </label>
                    </div>
                  );
                })()}

                {selectedWidget.type === 'divider' && (
                  <div data-testid="insp-divider-section" className={INSPECTOR_SECTION_WRAP}>
                    <div className={INSPECTOR_SECTION_HEADING}>Section Divider Settings</div>
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label className="font-semibold text-slate-700 dark:text-slate-300">
                          Center Label (Optional)
                        </label>
                        <InsertVariableButton
                          project={project}
                          compact
                          ariaLabel="Insert variable into divider label"
                          onInsert={(tok) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, dividerLabel: `${w.props.dividerLabel ?? ''}${tok}` },
                            }))
                          }
                        />
                      </div>
                      <input
                        type="text"
                        aria-label="Divider section label"
                        data-testid="insp-divider-label"
                        value={selectedWidget.props.dividerLabel ?? ''}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: { ...w.props, dividerLabel: e.target.value },
                          }))
                        }
                        placeholder="Leave blank for a clean horizontal rule"
                        className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Line Style
                      </label>
                      <select
                        aria-label="Divider line style"
                        data-testid="insp-divider-style"
                        value={selectedWidget.props.dividerStyle ?? 'solid'}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: {
                              ...w.props,
                              dividerStyle: e.target.value as 'solid' | 'dashed' | 'dotted',
                            },
                          }))
                        }
                        className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                      >
                        <option value="solid">Solid Line</option>
                        <option value="dashed">Dashed Line</option>
                        <option value="dotted">Dotted Line</option>
                      </select>
                    </div>
                  </div>
                )}

                {selectedWidget.type === 'callout' && (
                  <div data-testid="insp-callout-section" className={INSPECTOR_SECTION_WRAP}>
                    <div className={INSPECTOR_SECTION_HEADING}>Callout / Alert Box Settings</div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Alert Tone
                      </label>
                      <select
                        aria-label="Callout alert tone"
                        data-testid="insp-callout-tone"
                        value={selectedWidget.props.calloutTone ?? 'info'}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: {
                              ...w.props,
                              calloutTone: e.target.value as 'info' | 'success' | 'warning' | 'danger',
                            },
                          }))
                        }
                        className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                      >
                        <option value="info">Info (Blue)</option>
                        <option value="success">Success (Green)</option>
                        <option value="warning">Warning (Amber)</option>
                        <option value="danger">Danger / Alert (Red)</option>
                      </select>
                    </div>
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label className="font-semibold text-slate-700 dark:text-slate-300">
                          Heading / Title
                        </label>
                        <InsertVariableButton
                          project={project}
                          compact
                          ariaLabel="Insert variable into callout title"
                          onInsert={(tok) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, calloutTitle: `${w.props.calloutTitle ?? ''}${tok}` },
                            }))
                          }
                        />
                      </div>
                      <input
                        type="text"
                        aria-label="Callout title"
                        data-testid="insp-callout-title"
                        value={selectedWidget.props.calloutTitle ?? ''}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: { ...w.props, calloutTitle: e.target.value },
                          }))
                        }
                        placeholder="e.g. Tip, Quest Update, Warning"
                        className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label className="font-semibold text-slate-700 dark:text-slate-300">
                          Message Body
                        </label>
                        <InsertVariableButton
                          project={project}
                          compact
                          ariaLabel="Insert variable into callout message"
                          onInsert={(tok) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, text: `${w.props.text ?? ''}${tok}` },
                            }))
                          }
                        />
                      </div>
                      <textarea
                        rows={3}
                        aria-label="Callout body text"
                        data-testid="insp-callout-body"
                        value={selectedWidget.props.text ?? ''}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: { ...w.props, text: e.target.value },
                          }))
                        }
                        placeholder="Supports {{variables.hp}} and {{t:key}}..."
                        className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                )}

                {selectedWidget.type === 'dialogue_box' && (
                  <div className={INSPECTOR_SECTION_WRAP}>
                    <div className={INSPECTOR_SECTION_HEADING}>Dialogue Box Settings</div>
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label className="block font-semibold text-slate-700 dark:text-slate-300">Speaker Label (optional)</label>
                        <InsertVariableButton
                          project={project}
                          label="Insert Var"
                          onInsert={(token) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, speakerExpr: `${w.props.speakerExpr ?? ''}${token}` },
                            }))
                          }
                        />
                      </div>
                      <input
                        type="text"
                        value={selectedWidget.props.speakerExpr ?? ''}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: { ...w.props, speakerExpr: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label className="block font-semibold text-slate-700 dark:text-slate-300">Dialogue Text / Expression</label>
                        <InsertVariableButton
                          project={project}
                          onInsert={(token) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, text: `${w.props.text ?? ''}${token}` },
                            }))
                          }
                        />
                      </div>
                      <textarea
                        rows={3}
                        value={selectedWidget.props.text ?? ''}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({ ...w, props: { ...w.props, text: e.target.value } }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Typewriter Speed (ms/char)</label>
                      <input
                        type="number"
                        min={0}
                        max={120}
                        value={selectedWidget.props.typeSpeedMs ?? 22}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: { ...w.props, typeSpeedMs: Math.max(0, Number(e.target.value) || 0) },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs tabular-nums"
                      />
                    </div>
                  </div>
                )}

                {selectedWidget.type === 'stat_counter' && (
                  <div className={INSPECTOR_SECTION_WRAP}>
                    <div className={INSPECTOR_SECTION_HEADING}>Metric Counter</div>
                    <div className="space-y-2">
                      <label className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                        <span>Show Metric Label</span>
                        <input
                          type="checkbox"
                          data-testid="stat-show-label-toggle"
                          checked={selectedWidget.props.showStatLabel !== false}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, showStatLabel: e.target.checked },
                            }))
                          }
                          className="rounded border-slate-300 dark:border-slate-700"
                        />
                      </label>
                      {selectedWidget.props.showStatLabel !== false && (
                        <div>
                          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Metric Label</label>
                          <input
                            type="text"
                            data-testid="stat-metric-label-input"
                            value={selectedWidget.props.fieldLabel ?? ''}
                            placeholder="Leave blank or uncheck above to hide"
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, fieldLabel: e.target.value },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs"
                          />
                        </div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                        <span>Show Subtext (Live Balance)</span>
                        <input
                          type="checkbox"
                          data-testid="stat-show-subtext-toggle"
                          checked={selectedWidget.props.showStatSubtext !== false}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, showStatSubtext: e.target.checked },
                            }))
                          }
                          className="rounded border-slate-300 dark:border-slate-700"
                        />
                      </label>
                      {selectedWidget.props.showStatSubtext !== false && (
                        <div>
                          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Subtext</label>
                          <input
                            type="text"
                            data-testid="stat-subtext-input"
                            value={selectedWidget.props.statSubtext ?? ''}
                            placeholder="e.g. Live balance (leave blank to hide)"
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, statSubtext: e.target.value },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs"
                          />
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label className="block font-semibold text-slate-700 dark:text-slate-300">Value Expression</label>
                        <InsertVariableButton
                          project={project}
                          label="Insert Var"
                          onInsert={(token) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, valueExpr: `${w.props.valueExpr ?? ''}${token}` },
                            }))
                          }
                        />
                      </div>
                      <input
                        type="text"
                        value={selectedWidget.props.valueExpr ?? ''}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: { ...w.props, valueExpr: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Format</label>
                      <select
                        value={selectedWidget.props.statFormat ?? 'text'}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: { ...w.props, statFormat: e.target.value as 'text' | 'number' | 'money' },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                      >
                        <option value="text">Text</option>
                        <option value="number">Number</option>
                        <option value="money">Money (Abbreviated)</option>
                      </select>
                    </div>
                    <div>
                      <span className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Stat Counter Align
                      </span>
                      <div
                        role="radiogroup"
                        aria-label="Stat Counter horizontal alignment"
                        className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 p-1 border border-slate-200 dark:border-slate-700"
                      >
                        {(
                          [
                            ['left', 'Left'],
                            ['center', 'Center'],
                            ['right', 'Right'],
                          ] as const
                        ).map(([alignId, alignLabel]) => {
                          const currentAlign = resolveStatCounterAlign(
                            selectedWidget.props.statAlign,
                            selectedWidget.props.textAlign,
                          );
                          const isActive = currentAlign === alignId;
                          return (
                            <button
                              key={alignId}
                              type="button"
                              role="radio"
                              aria-checked={isActive}
                              data-testid={`insp-stat-align-${alignId}`}
                              onClick={() =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, statAlign: alignId },
                                }))
                              }
                              className={`px-2 py-1.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                                isActive
                                  ? 'bg-blue-600 text-white shadow-xs'
                                  : 'text-slate-700 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-700'
                              }`}
                            >
                              {alignLabel}
                            </button>
                          );
                        })}
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                        Positions the Stat Counter and aligns its text Left, Center, or Right—both standalone and inside HBox.
                      </p>
                    </div>
                    <div className="space-y-2">
                      <label className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                        <span>Show Underlay (Background &amp; Border)</span>
                        <input
                          type="checkbox"
                          data-testid="stat-show-underlay-toggle"
                          checked={selectedWidget.props.showStatUnderlay !== false}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, showStatUnderlay: e.target.checked },
                            }))
                          }
                          className="rounded border-slate-300 dark:border-slate-700"
                        />
                      </label>
                      {selectedWidget.props.showStatUnderlay !== false ? (
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label
                              htmlFor="stat-bg-opacity"
                              className="font-semibold text-slate-700 dark:text-slate-300"
                            >
                              Underlay Opacity
                            </label>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400 tabular-nums">
                                {selectedWidget.props.bgOpacity ?? 100}%
                              </span>
                              {(selectedWidget.props.bgOpacity ?? 100) !== 100 && (
                                <button
                                  type="button"
                                  data-testid="stat-bg-opacity-reset"
                                  onClick={() =>
                                    updateSelectedWidget((w) => ({
                                      ...w,
                                      props: { ...w.props, bgOpacity: 100 },
                                    }))
                                  }
                                  className="text-[10px] font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                                >
                                  Reset
                                </button>
                              )}
                            </div>
                          </div>
                          <input
                            id="stat-bg-opacity"
                            data-testid="stat-bg-opacity"
                            type="range"
                            min={0}
                            max={100}
                            step={5}
                            value={selectedWidget.props.bgOpacity ?? 100}
                            onChange={(e) => {
                              const nextOp = Number(e.target.value);
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, bgOpacity: nextOp },
                              }));
                            }}
                            className="w-full accent-blue-600 cursor-pointer"
                          />
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                            Fades only the Stat Counter underlay — uncheck above to remove the card background, border &amp; padding completely.
                          </p>
                        </div>
                      ) : (
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">
                          Underlay completely removed — Stat Counter renders as clean, borderless text with no background box or padding.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {selectedWidget.type === 'prefab_instance' && (
                  <div className={INSPECTOR_SECTION_WRAP}>
                    <div className={INSPECTOR_SECTION_HEADING}>Linked Prefab</div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Source Prefab</label>
                    <select
                      value={selectedWidget.props.prefabId ?? ''}
                      onChange={(e) =>
                        updateSelectedWidget((w) => ({
                          ...w,
                          props: { ...w.props, prefabId: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs"
                    >
                      {prefabs.map((pf) => (
                        <option key={pf.id} value={pf.id}>
                          {pf.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {selectedWidget.type === 'text' && (
                  <div className={INSPECTOR_SECTION_WRAP}>
                    <div className={INSPECTOR_SECTION_HEADING}>Text Content</div>
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label className="block font-semibold text-slate-700 dark:text-slate-300">Text Content</label>
                        <InsertVariableButton
                          project={project}
                          onInsert={(token) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, text: `${w.props.text ?? ''}${token}` },
                            }))
                          }
                        />
                      </div>
                      <textarea
                        rows={3}
                        value={selectedWidget.props.text ?? ''}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({ ...w, props: { ...w.props, text: e.target.value } }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                      />
                      <p className="text-[11px] text-slate-400 mt-1">
                        Click <strong>Insert Variable</strong> above to drop in live values like{' '}
                        <code>{'{{money}}'}</code>, <code>{'{{date}}'}</code>, or{' '}
                        <code>{'{{variables.score}}'}</code>.
                      </p>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Style</label>
                      <select
                        value={selectedWidget.props.textVariant ?? 'body'}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: {
                              ...w.props,
                              textVariant: e.target.value as 'h1' | 'h2' | 'h3' | 'body' | 'caption',
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                      >
                        <option value="h1">Hero Title (H1)</option>
                        <option value="h2">Section Heading (H2)</option>
                        <option value="h3">Subheading (H3)</option>
                        <option value="body">Body Paragraph</option>
                        <option value="caption">Caption / Metadata</option>
                      </select>
                    </div>
                  </div>
                )}

                {selectedWidget.type === 'button' && (
                  <div className={INSPECTOR_SECTION_WRAP}>
                    <div className={INSPECTOR_SECTION_HEADING}>Button Settings</div>
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label className="block font-semibold text-slate-700 dark:text-slate-300">Button Label</label>
                        <InsertVariableButton
                          project={project}
                          label="Insert Var"
                          onInsert={(token) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, label: `${w.props.label ?? ''}${token}` },
                            }))
                          }
                        />
                      </div>
                      <input
                        type="text"
                        value={selectedWidget.props.label ?? ''}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({ ...w, props: { ...w.props, label: e.target.value } }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Button Style</label>
                      <select
                        value={selectedWidget.props.buttonVariant ?? 'primary'}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: {
                              ...w.props,
                              buttonVariant: e.target.value as 'primary' | 'secondary' | 'danger' | 'ghost',
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                      >
                        <option value="primary">Primary Accent</option>
                        <option value="secondary">Secondary Outline</option>
                        <option value="danger">Danger Red</option>
                        <option value="ghost">Subtle Neutral</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label
                          htmlFor="insp-btn-size"
                          className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                        >
                          Button Size
                        </label>
                        <select
                          id="insp-btn-size"
                          data-testid="insp-btn-size"
                          value={selectedWidget.props.buttonSize ?? 'md'}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: {
                                ...w.props,
                                buttonSize: e.target.value as 'sm' | 'md' | 'lg' | 'xl',
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                        >
                          <option value="sm">Small</option>
                          <option value="md">Medium (Default)</option>
                          <option value="lg">Large</option>
                          <option value="xl">Extra Large (XL)</option>
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="insp-btn-shape"
                          className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                        >
                          Button Shape
                        </label>
                        <select
                          id="insp-btn-shape"
                          data-testid="insp-btn-shape"
                          value={selectedWidget.props.buttonShape ?? 'theme'}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: {
                                ...w.props,
                                buttonShape: e.target.value as 'theme' | 'square' | 'rounded' | 'pill',
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                        >
                          <option value="theme">Theme Default</option>
                          <option value="square">Square (Sharp)</option>
                          <option value="rounded">Rounded</option>
                          <option value="pill">Pill (Full Round)</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <span className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Button Align
                      </span>
                      <div
                        role="radiogroup"
                        aria-label="Button horizontal alignment"
                        className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 p-1 border border-slate-200 dark:border-slate-700"
                      >
                        {(
                          [
                            ['left', 'Left'],
                            ['center', 'Center'],
                            ['right', 'Right'],
                          ] as const
                        ).map(([alignId, alignLabel]) => {
                          const currentAlign = selectedWidget.props.buttonAlign ?? 'left';
                          const isActive = currentAlign === alignId;
                          return (
                            <button
                              key={alignId}
                              type="button"
                              role="radio"
                              aria-checked={isActive}
                              data-testid={`insp-btn-align-${alignId}`}
                              disabled={Boolean(selectedWidget.props.fullWidth)}
                              onClick={() =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, buttonAlign: alignId },
                                }))
                              }
                              className={`px-2 py-1.5 rounded-md text-[11px] font-semibold transition-colors ${
                                selectedWidget.props.fullWidth
                                  ? 'opacity-45 cursor-not-allowed text-slate-500 dark:text-slate-400'
                                  : isActive
                                    ? 'bg-blue-600 text-white shadow-xs cursor-pointer'
                                    : 'text-slate-700 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-700 cursor-pointer'
                              }`}
                            >
                              {alignLabel}
                            </button>
                          );
                        })}
                      </div>
                      {selectedWidget.props.fullWidth && (
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                          Uncheck Full Width Button below to align Left, Center, or Right.
                        </p>
                      )}
                    </div>

                    <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(selectedWidget.props.fullWidth)}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: { ...w.props, fullWidth: e.target.checked },
                          }))
                        }
                        className="accent-blue-600"
                      />
                      Full Width Button
                    </label>

                    {/* Confirmation Popup Before Click */}
                    <div
                      data-testid="insp-btn-confirm-section"
                      className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/60 p-3 space-y-2.5"
                    >
                      <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          data-testid="insp-btn-confirm-enabled"
                          checked={Boolean(selectedWidget.props.confirmEnabled)}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: {
                                ...w.props,
                                confirmEnabled: e.target.checked,
                                confirmTitle: w.props.confirmTitle ?? 'Confirm Action',
                                confirmMessage: w.props.confirmMessage ?? 'Are you sure you want to continue?',
                                confirmOkLabel: w.props.confirmOkLabel ?? 'Confirm',
                                confirmCancelLabel: w.props.confirmCancelLabel ?? 'Cancel',
                              },
                            }))
                          }
                          className="accent-blue-600"
                        />
                        Require Confirmation Popup Before Click
                      </label>
                      {selectedWidget.props.confirmEnabled && (
                        <div className="space-y-2 pt-1">
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                              Popup Title
                            </label>
                            <input
                              type="text"
                              data-testid="insp-btn-confirm-title"
                              value={selectedWidget.props.confirmTitle ?? ''}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, confirmTitle: e.target.value },
                                }))
                              }
                              placeholder="Confirm Action"
                              className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                            />
                          </div>
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                Popup Message
                              </label>
                              <InsertVariableButton
                                project={project}
                                compact
                                label="Insert Var"
                                onInsert={(token) =>
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: {
                                      ...w.props,
                                      confirmMessage: `${w.props.confirmMessage ?? ''}${token}`,
                                    },
                                  }))
                                }
                              />
                            </div>
                            <textarea
                              rows={2}
                              data-testid="insp-btn-confirm-message"
                              value={selectedWidget.props.confirmMessage ?? ''}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, confirmMessage: e.target.value },
                                }))
                              }
                              placeholder="Are you sure you want to continue?"
                              className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                                Confirm Button Text
                              </label>
                              <input
                                type="text"
                                data-testid="insp-btn-confirm-ok"
                                value={selectedWidget.props.confirmOkLabel ?? ''}
                                onChange={(e) =>
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: { ...w.props, confirmOkLabel: e.target.value },
                                  }))
                                }
                                placeholder="Confirm"
                                className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                                Cancel Button Text
                              </label>
                              <input
                                type="text"
                                data-testid="insp-btn-confirm-cancel"
                                value={selectedWidget.props.confirmCancelLabel ?? ''}
                                onChange={(e) =>
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: { ...w.props, confirmCancelLabel: e.target.value },
                                  }))
                                }
                                placeholder="Cancel"
                                className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Button Icon (Stock SVG Icons + Custom Image + Icon-Only) */}
                    <div data-testid="insp-btn-icon-section" className={INSPECTOR_SECTION_WRAP}>
                      <div className="flex items-center justify-between gap-2">
                        <div className={INSPECTOR_SECTION_HEADING}>Button Icon (Stock or Custom)</div>
                        {(selectedWidget.props.buttonStockIcon || selectedWidget.props.buttonIconUrl) && (
                          <button
                            type="button"
                            data-testid="insp-btn-icon-clear"
                            onClick={() =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  buttonStockIcon: undefined,
                                  buttonIconUrl: undefined,
                                  buttonIconOnly: false,
                                },
                              }))
                            }
                            className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                          >
                            Remove Icon
                          </button>
                        )}
                      </div>

                      {/* Built-In Stock Icons Grid */}
                      <div>
                        <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                          Built-In Stock Icons (Click to Select)
                        </div>
                        <div
                          data-testid="insp-btn-stock-icons"
                          className="grid grid-cols-6 gap-1 max-h-40 overflow-y-auto p-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60"
                        >
                          {STOCK_BUTTON_ICONS.map((icon) => {
                            const isSelected = selectedWidget.props.buttonStockIcon === icon.id;
                            return (
                              <button
                                key={icon.id}
                                type="button"
                                data-testid={`insp-stock-icon-${icon.id}`}
                                title={icon.label}
                                aria-label={icon.label}
                                aria-pressed={isSelected}
                                onClick={() =>
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: {
                                      ...w.props,
                                      buttonStockIcon: isSelected ? undefined : icon.id,
                                      ...(isSelected ? {} : { buttonIconUrl: undefined }),
                                    },
                                  }))
                                }
                                className={`h-8 w-full rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                                  isSelected
                                    ? 'bg-blue-600 text-white shadow-xs ring-2 ring-blue-400/50'
                                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-800 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400'
                                }`}
                              >
                                <svg
                                  width={16}
                                  height={16}
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth={2}
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                  dangerouslySetInnerHTML={{ __html: icon.svgInner }}
                                />
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Icon Only Toggle */}
                      <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          data-testid="insp-btn-icon-only"
                          disabled={!selectedWidget.props.buttonStockIcon && !selectedWidget.props.buttonIconUrl}
                          checked={Boolean(selectedWidget.props.buttonIconOnly)}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, buttonIconOnly: e.target.checked },
                            }))
                          }
                          className="accent-blue-600"
                        />
                        Icon Only (Hide Button Text)
                      </label>

                      {/* Icon Color & Size */}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label htmlFor="insp-btn-icon-color" className="block font-semibold text-slate-700 dark:text-slate-300 text-[11px]">
                              Icon Color
                            </label>
                            {selectedWidget.props.buttonIconColor && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: { ...w.props, buttonIconColor: undefined },
                                  }))
                                }
                                className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                              >
                                Auto
                              </button>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <input
                              id="insp-btn-icon-color"
                              data-testid="insp-btn-icon-color"
                              type="color"
                              value={selectedWidget.props.buttonIconColor || '#ffffff'}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, buttonIconColor: e.target.value },
                                }))
                              }
                              className="h-7 w-9 rounded border border-slate-300 dark:border-slate-700 cursor-pointer shrink-0 bg-white dark:bg-slate-900 p-0.5"
                            />
                            <input
                              type="text"
                              aria-label="Icon color hex"
                              value={selectedWidget.props.buttonIconColor ?? ''}
                              placeholder="Auto"
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, buttonIconColor: e.target.value || undefined },
                                }))
                              }
                              className="w-full min-w-0 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-1 text-[11px] font-mono"
                            />
                          </div>
                        </div>
                        <div>
                          <label htmlFor="insp-btn-icon-size" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">
                            Icon Size (px)
                          </label>
                          <input
                            id="insp-btn-icon-size"
                            data-testid="insp-btn-icon-size"
                            type="number"
                            min={12}
                            max={64}
                            value={selectedWidget.props.buttonIconSize ?? 18}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  buttonIconSize: Math.max(12, Math.min(64, Number(e.target.value) || 18)),
                                },
                              }))
                            }
                            className="w-full rounded border border-slate-300 dark:border-slate-700 px-2 py-1.5 text-xs font-mono tabular-nums"
                          />
                        </div>
                      </div>

                      {!selectedWidget.props.buttonIconOnly && (
                        <div>
                          <label htmlFor="insp-btn-icon-pos" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">
                            Icon Position
                          </label>
                          <select
                            id="insp-btn-icon-pos"
                            data-testid="insp-btn-icon-pos"
                            value={selectedWidget.props.buttonIconPosition ?? 'left'}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  buttonIconPosition: e.target.value as 'left' | 'right' | 'top',
                                },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                          >
                            <option value="left">Left of Label</option>
                            <option value="right">Right of Label</option>
                            <option value="top">Above Label</option>
                          </select>
                        </div>
                      )}

                      {/* Custom Image Icon Option */}
                      <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800/70 space-y-2">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Or Use Custom Icon Image
                        </div>
                        {(project.imageAssets ?? []).length > 0 && (
                          <div>
                            <label htmlFor="insp-btn-icon-asset" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">
                              Pick from Media Library
                            </label>
                            <select
                              id="insp-btn-icon-asset"
                              data-testid="insp-btn-icon-asset"
                              value={
                                selectedWidget.props.buttonIconUrl?.startsWith('asset:')
                                  ? selectedWidget.props.buttonIconUrl
                                  : ''
                              }
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: {
                                    ...w.props,
                                    buttonIconUrl: e.target.value || undefined,
                                    ...(e.target.value ? { buttonStockIcon: undefined } : {}),
                                  },
                                }))
                              }
                              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                            >
                              <option value="">No custom image</option>
                              {(project.imageAssets ?? []).map((img) => (
                                <option key={img.id} value={`asset:${img.id}`}>
                                  {img.name} ({img.category})
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                        <div>
                          <label htmlFor="insp-btn-icon-url" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">
                            Custom Icon URL or Upload
                          </label>
                          <div className="flex items-center gap-1.5">
                            <input
                              id="insp-btn-icon-url"
                              data-testid="insp-btn-icon-url"
                              type="text"
                              placeholder="asset:... or https://..."
                              value={selectedWidget.props.buttonIconUrl ?? ''}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: {
                                    ...w.props,
                                    buttonIconUrl: e.target.value || undefined,
                                    ...(e.target.value ? { buttonStockIcon: undefined } : {}),
                                  },
                                }))
                              }
                              className="flex-1 min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                            />
                            <FileUploadButton
                              accept="image/*"
                              aria-label="Upload custom button icon"
                              onSelectFile={(f) =>
                                handleImageUpload(f, (url) =>
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: { ...w.props, buttonIconUrl: url, buttonStockIcon: undefined },
                                  })),
                                )
                              }
                              className="inline-flex items-center gap-1 px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0"
                            >
                              <Upload className="h-3 w-3" aria-hidden="true" />
                              Upload
                            </FileUploadButton>
                            {selectedWidget.props.buttonIconUrl?.trim() && (
                              <button
                                type="button"
                                data-testid="insp-btn-icon-url-clear"
                                aria-label="Clear custom icon"
                                title="Clear custom icon"
                                onClick={() =>
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: { ...w.props, buttonIconUrl: undefined },
                                  }))
                                }
                                className="inline-flex items-center gap-1 px-2 py-1.5 rounded border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 text-[11px] font-semibold text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/50 cursor-pointer shrink-0"
                              >
                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                                Clear
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Button Hover Style (Color, Size & Shape) */}
                    <div className={INSPECTOR_SECTION_WRAP}>
                      <div className="flex items-center justify-between gap-2">
                        <div className={INSPECTOR_SECTION_HEADING}>Hover Style (Color, Size &amp; Shape)</div>
                        {(selectedWidget.props.hoverBgColor ||
                          selectedWidget.props.hoverTextColor ||
                          selectedWidget.props.hoverButtonSize ||
                          selectedWidget.props.hoverButtonShape) && (
                          <button
                            type="button"
                            onClick={() =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  hoverBgColor: undefined,
                                  hoverTextColor: undefined,
                                  hoverButtonSize: undefined,
                                  hoverButtonShape: undefined,
                                },
                              }))
                            }
                            className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                          >
                            Reset Hover
                          </button>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
                        Customize how this button looks when players hover over it.
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label
                            htmlFor="insp-btn-hover-bg"
                            className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]"
                          >
                            Hover Background
                          </label>
                          <div className="flex items-center gap-1.5">
                            <input
                              id="insp-btn-hover-bg"
                              data-testid="insp-btn-hover-bg"
                              type="color"
                              value={selectedWidget.props.hoverBgColor || '#1d4ed8'}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, hoverBgColor: e.target.value },
                                }))
                              }
                              className="h-7 w-9 rounded border border-slate-300 dark:border-slate-700 cursor-pointer shrink-0"
                            />
                            <input
                              type="text"
                              aria-label="Hover background hex"
                              value={selectedWidget.props.hoverBgColor ?? ''}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, hoverBgColor: e.target.value || undefined },
                                }))
                              }
                              placeholder="Same"
                              className="w-full min-w-0 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-1 text-[11px] font-mono"
                            />
                          </div>
                        </div>
                        <div>
                          <label
                            htmlFor="insp-btn-hover-text"
                            className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]"
                          >
                            Hover Text Color
                          </label>
                          <div className="flex items-center gap-1.5">
                            <input
                              id="insp-btn-hover-text"
                              data-testid="insp-btn-hover-text"
                              type="color"
                              value={selectedWidget.props.hoverTextColor || '#ffffff'}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, hoverTextColor: e.target.value },
                                }))
                              }
                              className="h-7 w-9 rounded border border-slate-300 dark:border-slate-700 cursor-pointer shrink-0"
                            />
                            <input
                              type="text"
                              aria-label="Hover text color hex"
                              value={selectedWidget.props.hoverTextColor ?? ''}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, hoverTextColor: e.target.value || undefined },
                                }))
                              }
                              placeholder="Same"
                              className="w-full min-w-0 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-1 text-[11px] font-mono"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label
                            htmlFor="insp-btn-hover-size"
                            className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]"
                          >
                            Hover Size
                          </label>
                          <select
                            id="insp-btn-hover-size"
                            data-testid="insp-btn-hover-size"
                            value={selectedWidget.props.hoverButtonSize ?? ''}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  hoverButtonSize: (e.target.value || undefined) as
                                    | ''
                                    | 'sm'
                                    | 'md'
                                    | 'lg'
                                    | 'xl'
                                    | undefined,
                                },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                          >
                            <option value="">Same Size</option>
                            <option value="sm">Shrink (Small)</option>
                            <option value="md">Medium</option>
                            <option value="lg">Grow (Large)</option>
                            <option value="xl">Pop (Extra Large)</option>
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="insp-btn-hover-shape"
                            className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]"
                          >
                            Hover Shape
                          </label>
                          <select
                            id="insp-btn-hover-shape"
                            data-testid="insp-btn-hover-shape"
                            value={selectedWidget.props.hoverButtonShape ?? ''}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  hoverButtonShape: (e.target.value || undefined) as
                                    | ''
                                    | 'square'
                                    | 'rounded'
                                    | 'pill'
                                    | undefined,
                                },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                          >
                            <option value="">Same Shape</option>
                            <option value="square">Square (Sharp)</option>
                            <option value="rounded">Rounded</option>
                            <option value="pill">Pill (Full Round)</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Button Click Cooldown */}
                    <div className={INSPECTOR_SECTION_WRAP}>
                      <div className={INSPECTOR_SECTION_HEADING}>Click Cooldown</div>
                      <label htmlFor="btn-cooldown-sec" className="block font-semibold text-slate-700 dark:text-slate-300">
                        Cooldown Duration (seconds, optional)
                      </label>
                      <input
                        id="btn-cooldown-sec"
                        data-testid="inspector-btn-cooldown"
                        type="number"
                        min={0}
                        max={120}
                        step={0.5}
                        value={selectedWidget.props.cooldownSec ?? 0}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value) || 0);
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: { ...w.props, cooldownSec: val > 0 ? val : undefined },
                          }));
                        }}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                      />
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Prevents repeat clicks for this many seconds with a live countdown bar.
                      </p>
                    </div>

                    {/* Button Disabled-When Condition */}
                    <div className={INSPECTOR_SECTION_WRAP}>
                      <div className="flex items-center justify-between gap-2">
                        <span className={INSPECTOR_SECTION_HEADING}>
                          Disable Button When (Condition)
                        </span>
                        {selectedWidget.props.disabledCondition?.leftPath && (
                          <button
                            type="button"
                            onClick={() =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, disabledCondition: undefined, disabledHint: undefined },
                              }))
                            }
                            className="text-[11px] text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          data-testid="inspector-btn-disabled-path"
                          aria-label="Disable condition variable path"
                          value={selectedWidget.props.disabledCondition?.leftPath ?? ''}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: {
                                ...w.props,
                                disabledCondition: e.target.value
                                  ? {
                                      leftPath: e.target.value,
                                      operator: w.props.disabledCondition?.operator ?? 'lt',
                                      rightValue: w.props.disabledCondition?.rightValue ?? '50',
                                    }
                                  : undefined,
                              },
                            }))
                          }
                          placeholder="e.g. variables.money"
                          className="flex-1 min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                        />
                        <InsertVariableButton
                          project={project}
                          compact
                          mode="path"
                          ariaLabel="Insert variable into disable condition"
                          onInsert={(path) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: {
                                ...w.props,
                                disabledCondition: {
                                  leftPath: path,
                                  operator: w.props.disabledCondition?.operator ?? 'lt',
                                  rightValue: w.props.disabledCondition?.rightValue ?? '50',
                                },
                              },
                            }))
                          }
                        />
                      </div>
                      {selectedWidget.props.disabledCondition?.leftPath && (
                        <>
                          <div className="grid grid-cols-2 gap-1.5">
                            <select
                              aria-label="Disable condition operator"
                              value={selectedWidget.props.disabledCondition.operator}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: {
                                    ...w.props,
                                    disabledCondition: {
                                      ...(w.props.disabledCondition ?? { leftPath: '', rightValue: '' }),
                                      operator: e.target.value as ConditionOperator,
                                    },
                                  },
                                }))
                              }
                              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                            >
                              <option value="lt">&lt; (less than)</option>
                              <option value="lte">&lt;= (at most)</option>
                              <option value="equals">equals</option>
                              <option value="not_equals">not equals</option>
                              <option value="contains">contains text</option>
                              <option value="not_contains">does NOT contain</option>
                              <option value="starts_with">starts with text</option>
                              <option value="ends_with">ends with text</option>
                              <option value="between">is between (min..max)</option>
                              <option value="gte">&gt;= (at least)</option>
                              <option value="gt">&gt; (greater than)</option>
                              <option value="is_empty">is empty</option>
                              <option value="not_empty">is not empty</option>
                              <option value="array_length_gte">array length &gt;=</option>
                              <option value="array_length_lte">array length &lt;=</option>
                              <option value="array_is_empty">array is empty</option>
                              <option value="array_not_empty">array is NOT empty</option>
                              <option value="array_contains_field">array has field=value</option>
                              <option value="array_not_contains_field">array has NO field=value</option>
                              <option value="dict_has_key">dict has key</option>
                              <option value="dict_not_has_key">dict missing key</option>
                              <option value="achievement_unlocked">achievement unlocked (ID)</option>
                            </select>
                            <input
                              type="text"
                              aria-label="Disable condition compare value"
                              value={selectedWidget.props.disabledCondition.rightValue}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: {
                                    ...w.props,
                                    disabledCondition: {
                                      ...(w.props.disabledCondition ?? { leftPath: '', operator: 'lt' }),
                                      rightValue: e.target.value,
                                    },
                                  },
                                }))
                              }
                              placeholder="Compare value"
                              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                            />
                          </div>
                          <input
                            type="text"
                            aria-label="Disabled button hint"
                            value={selectedWidget.props.disabledHint ?? ''}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, disabledHint: e.target.value },
                              }))
                            }
                            placeholder="Optional disabled tooltip (e.g. Needs 50 Gold)"
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                          />
                        </>
                      )}
                    </div>
                  </div>
                )}

                {(selectedWidget.type === 'image' ||
                  selectedWidget.type === 'banner' ||
                  selectedWidget.type === 'image_map') && (
                  <div className={INSPECTOR_SECTION_WRAP}>
                    <div className={INSPECTOR_SECTION_HEADING}>Image &amp; Media</div>
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label htmlFor="insp-image-url" className="block font-semibold text-slate-700 dark:text-slate-300">
                          Image URL or Dynamic Path
                        </label>
                        {selectedWidget.props.imageUrl?.trim() && (
                          <button
                            type="button"
                            data-testid="insp-image-url-clear"
                            aria-label="Clear image URL"
                            title="Clear image URL"
                            onClick={() =>
                              updateSelectedWidget((w) => ({ ...w, props: { ...w.props, imageUrl: '' } }))
                            }
                            className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                            Clear
                          </button>
                        )}
                      </div>
                      <input
                        id="insp-image-url"
                        type="text"
                        value={selectedWidget.props.imageUrl ?? ''}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({ ...w, props: { ...w.props, imageUrl: e.target.value } }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-mono"
                      />
                    </div>
                    {(project.imageAssets ?? []).length > 0 && (
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Pick from Offline Image Library
                        </label>
                        <select
                          aria-label="Pick from Offline Image Library"
                          value={
                            selectedWidget.props.imageUrl?.startsWith('asset:')
                              ? selectedWidget.props.imageUrl
                              : ''
                          }
                          onChange={(e) => {
                            if (e.target.value) {
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, imageUrl: e.target.value },
                              }));
                            }
                          }}
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                        >
                          <option value="">Choose library image...</option>
                          {(project.imageAssets ?? []).map((img) => (
                            <option key={img.id} value={`asset:${img.id}`}>
                              {img.name} ({img.category})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-1.5">
                      {ARTWORK_GALLERY.map((art) => (
                        <button
                          key={art.url}
                          type="button"
                          onClick={() =>
                            updateSelectedWidget((w) => ({ ...w, props: { ...w.props, imageUrl: art.url } }))
                          }
                          className="h-10 w-10 rounded overflow-hidden border border-slate-200 dark:border-slate-800 hover:border-blue-600 cursor-pointer"
                        >
                          <SafeImage src={art.url} alt={art.label} className="h-full w-full object-cover" />
                        </button>
                      ))}
                      <FileUploadButton
                        accept="image/*"
                        aria-label="Upload image file"
                        onSelectFile={(f) =>
                          handleImageUpload(f, (url) =>
                            updateSelectedWidget((w) => ({ ...w, props: { ...w.props, imageUrl: url } })),
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        Upload
                      </FileUploadButton>
                    </div>

                    {selectedWidget.type === 'image' && (() => {
                      const activeOrientation: ImageOrientation =
                        selectedWidget.props.imageOrientation ??
                        (selectedWidget.props.aspectRatio === '16:9' ||
                        selectedWidget.props.aspectRatio === '4:3'
                          ? 'landscape'
                          : 'square');
                      return (
                        <div className="space-y-5">
                          <ImageDisplayControls
                            orientation={activeOrientation}
                            rounded={selectedWidget.props.rounded ?? 'xl'}
                            imageFit={selectedWidget.props.imageFit ?? 'cover'}
                            imagePosition={selectedWidget.props.imagePosition ?? 'center'}
                            imageWidth={selectedWidget.props.imageWidth}
                            imageHeight={selectedWidget.props.imageHeight}
                            defaultSizeHint="automatic orientation size"
                            onChangeOrientation={(val) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  imageOrientation: val,
                                  aspectRatio:
                                    val === 'square' ? '1:1' : val === 'landscape' ? '16:9' : 'auto',
                                },
                              }))
                            }
                            onChangeRounded={(val) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, rounded: val },
                              }))
                            }
                            onChangeFit={(val) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, imageFit: val },
                              }))
                            }
                            onChangePosition={(val) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, imagePosition: val },
                              }))
                            }
                            onChangeSize={(patch) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, ...patch },
                              }))
                            }
                          />
                          {/* Full-Screen Mode & Underlay */}
                          <div data-testid="insp-image-screen-section" className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                            <div>
                              <label
                                htmlFor="insp-image-screen-mode"
                                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                              >
                                Full-Screen Photo Sizing
                              </label>
                              <select
                                id="insp-image-screen-mode"
                                data-testid="insp-image-screen-mode"
                                value={selectedWidget.props.imageScreenMode ?? 'default'}
                                onChange={(e) => {
                                  const nextMode = e.target.value as 'default' | 'fill' | 'fit' | 'stretch';
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: {
                                      ...w.props,
                                      imageScreenMode: nextMode,
                                      ...(nextMode !== 'default' && w.props.imageAsUnderlay === undefined
                                        ? { imageAsUnderlay: true }
                                        : {}),
                                    },
                                  }));
                                }}
                                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                              >
                                <option value="default">Default Widget Size</option>
                                <option value="fill">Fill — Full Screen Cover</option>
                                <option value="fit">Fit — Full Screen Contain</option>
                                <option value="stretch">Stretch — Full Screen Fill</option>
                              </select>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                                Great for game Title Screen artwork or full-bleed Member Profile backdrops behind your UI.
                              </p>
                            </div>

                            {selectedWidget.props.imageScreenMode &&
                              selectedWidget.props.imageScreenMode !== 'default' && (
                                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    data-testid="insp-image-underlay"
                                    checked={selectedWidget.props.imageAsUnderlay !== false}
                                    onChange={(e) =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: { ...w.props, imageAsUnderlay: e.target.checked },
                                      }))
                                    }
                                    className="accent-blue-600"
                                  />
                                  Use as Full-Screen Underlay (Behind Widgets)
                                </label>
                              )}
                          </div>

                          {/* Directional Gradient Fade (Bottom, Left, Right) */}
                          <div data-testid="insp-image-fade-section" className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                              Gradient Fade Edges
                            </div>
                            <div className="grid grid-cols-3 gap-1.5">
                              <label className="flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                                <input
                                  type="checkbox"
                                  data-testid="insp-image-fade-bottom"
                                  checked={Boolean(selectedWidget.props.imageFadeBottom)}
                                  onChange={(e) =>
                                    updateSelectedWidget((w) => ({
                                      ...w,
                                      props: { ...w.props, imageFadeBottom: e.target.checked },
                                    }))
                                  }
                                  className="accent-blue-600"
                                />
                                Bottom
                              </label>
                              <label className="flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                                <input
                                  type="checkbox"
                                  data-testid="insp-image-fade-left"
                                  checked={Boolean(selectedWidget.props.imageFadeLeft)}
                                  onChange={(e) =>
                                    updateSelectedWidget((w) => ({
                                      ...w,
                                      props: { ...w.props, imageFadeLeft: e.target.checked },
                                    }))
                                  }
                                  className="accent-blue-600"
                                />
                                Left
                              </label>
                              <label className="flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                                <input
                                  type="checkbox"
                                  data-testid="insp-image-fade-right"
                                  checked={Boolean(selectedWidget.props.imageFadeRight)}
                                  onChange={(e) =>
                                    updateSelectedWidget((w) => ({
                                      ...w,
                                      props: { ...w.props, imageFadeRight: e.target.checked },
                                    }))
                                  }
                                  className="accent-blue-600"
                                />
                                Right
                              </label>
                            </div>

                            {(selectedWidget.props.imageFadeBottom ||
                              selectedWidget.props.imageFadeLeft ||
                              selectedWidget.props.imageFadeRight) && (
                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <div className="flex items-center justify-between mb-1">
                                    <label htmlFor="insp-image-fade-color" className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                                      Fade Color
                                    </label>
                                    {selectedWidget.props.imageFadeColor && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateSelectedWidget((w) => ({
                                            ...w,
                                            props: { ...w.props, imageFadeColor: undefined },
                                          }))
                                        }
                                        className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                                      >
                                        Auto BG
                                      </button>
                                    )}
                                  </div>
                                  <input
                                    id="insp-image-fade-color"
                                    data-testid="insp-image-fade-color"
                                    type="color"
                                    value={selectedWidget.props.imageFadeColor || project.theme?.backgroundColor || '#0f172a'}
                                    onChange={(e) =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: { ...w.props, imageFadeColor: e.target.value },
                                      }))
                                    }
                                    className="h-7 w-full rounded border border-slate-300 dark:border-slate-700 cursor-pointer bg-white dark:bg-slate-900 p-0.5"
                                  />
                                </div>
                                <div>
                                  <label htmlFor="insp-image-fade-strength" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                                    Fade Depth ({selectedWidget.props.imageFadeStrength ?? 45}%)
                                  </label>
                                  <input
                                    id="insp-image-fade-strength"
                                    data-testid="insp-image-fade-strength"
                                    type="range"
                                    min={15}
                                    max={85}
                                    value={selectedWidget.props.imageFadeStrength ?? 45}
                                    onChange={(e) =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: { ...w.props, imageFadeStrength: Number(e.target.value) },
                                      }))
                                    }
                                    className="w-full accent-blue-600 cursor-pointer"
                                  />
                                </div>
                              </div>
                            )}
                          </div>

                          <div>
                            <label
                              htmlFor="insp-image-hover-effect"
                              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                            >
                              Thumbnail Hover Animation
                            </label>
                            <select
                              id="insp-image-hover-effect"
                              data-testid="insp-image-hover-effect"
                              value={selectedWidget.props.hoverEffect ?? 'none'}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: {
                                    ...w.props,
                                    hoverEffect: e.target.value as HoverAnimationType,
                                  },
                                }))
                              }
                              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                            >
                              {HOVER_ANIMATION_OPTIONS.map((opt) => (
                                <option key={opt.id} value={opt.id}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      );
                    })()}

                    {selectedWidget.type === 'banner' && (
                      <div data-testid="insp-banner-options" className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                        <div>
                          <label htmlFor="insp-banner-height" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Banner Height (px)
                          </label>
                          <input
                            id="insp-banner-height"
                            type="number"
                            min={80}
                            max={640}
                            value={selectedWidget.props.minHeight ?? 180}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  minHeight: Math.max(80, Math.min(640, Number(e.target.value) || 180)),
                                },
                              }))
                            }
                            className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-mono tabular-nums"
                          />
                        </div>

                        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                          <input
                            type="checkbox"
                            data-testid="insp-banner-bottom-fade"
                            checked={Boolean(selectedWidget.props.bannerBottomFade)}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, bannerBottomFade: e.target.checked },
                              }))
                            }
                            className="accent-blue-600"
                          />
                          Bottom Gradient Fade (Blend bottom edge)
                        </label>

                        {selectedWidget.props.bannerBottomFade && (
                          <div className="grid grid-cols-2 gap-2 pl-5">
                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <label htmlFor="insp-banner-fade-color" className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                                  Fade Color
                                </label>
                                {selectedWidget.props.bannerFadeColor && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: { ...w.props, bannerFadeColor: undefined },
                                      }))
                                    }
                                    className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                                  >
                                    Auto BG
                                  </button>
                                )}
                              </div>
                              <input
                                id="insp-banner-fade-color"
                                type="color"
                                value={selectedWidget.props.bannerFadeColor || project.theme?.backgroundColor || '#0f172a'}
                                onChange={(e) =>
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: { ...w.props, bannerFadeColor: e.target.value },
                                  }))
                                }
                                className="h-7 w-full rounded border border-slate-300 dark:border-slate-700 cursor-pointer bg-white dark:bg-slate-900 p-0.5"
                              />
                            </div>
                            <div>
                              <label htmlFor="insp-banner-fade-strength" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                                Fade Height ({selectedWidget.props.bannerFadeStrength ?? 55}%)
                              </label>
                              <input
                                id="insp-banner-fade-strength"
                                type="range"
                                min={20}
                                max={90}
                                value={selectedWidget.props.bannerFadeStrength ?? 55}
                                onChange={(e) =>
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: { ...w.props, bannerFadeStrength: Number(e.target.value) },
                                  }))
                                }
                                className="w-full accent-blue-600 cursor-pointer"
                              />
                            </div>
                          </div>
                        )}

                        <div className="space-y-1.5 pt-1 border-t border-slate-200/70 dark:border-slate-800/70">
                          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                            <input
                              type="checkbox"
                              data-testid="insp-banner-underlay"
                              checked={Boolean(selectedWidget.props.bannerUnderlayMode)}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, bannerUnderlayMode: e.target.checked },
                                }))
                              }
                              className="accent-blue-600"
                            />
                            Use Banner as Underlay (Profile / Hero Header)
                          </label>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 pl-5 leading-snug">
                            Places child widgets (e.g., member portrait photo + name) overlapping cleanly over the bottom edge of the banner without clipping.
                          </p>
                          {selectedWidget.props.bannerUnderlayMode && (
                            <div className="pl-5">
                              <label htmlFor="insp-banner-overlap" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                                Content Overlap ({selectedWidget.props.bannerOverlayOffset ?? 72}px)
                              </label>
                              <input
                                id="insp-banner-overlap"
                                type="range"
                                min={0}
                                max={180}
                                value={selectedWidget.props.bannerOverlayOffset ?? 72}
                                onChange={(e) =>
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: { ...w.props, bannerOverlayOffset: Number(e.target.value) },
                                  }))
                                }
                                className="w-full accent-blue-600 cursor-pointer"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {selectedWidget.type === 'image_map' && (
                      <div className={INSPECTOR_SECTION_WRAP}>
                        <div className="flex items-center justify-between">
                          <span className={INSPECTOR_SECTION_HEADING}>Clickable Hotspots</span>
                          <button
                            type="button"
                            onClick={() => {
                              const nextSpot: ImageHotspot = {
                                id: `hs_${Date.now().toString(36).slice(-4)}`,
                                label: 'New Hotspot',
                                xPct: 35,
                                yPct: 35,
                                wPct: 24,
                                hPct: 28,
                              };
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, hotspots: [...(w.props.hotspots ?? []), nextSpot] },
                              }));
                            }}
                            className="text-blue-600 font-semibold hover:underline cursor-pointer"
                          >
                            + Add Hotspot
                          </button>
                        </div>

                        <HotspotVisualEditor
                          imageUrl={resolvePreviewImage(
                            selectedWidget.props.imageUrl,
                            ARTWORK_GALLERY[0].url,
                          )}
                          hotspots={selectedWidget.props.hotspots ?? []}
                          onChange={(nextHotspots) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, hotspots: nextHotspots },
                            }))
                          }
                        />

                        {(selectedWidget.props.hotspots ?? []).map((hs, idx) => (
                          <div key={hs.id} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 space-y-1.5">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={hs.label}
                                onChange={(e) => {
                                  const next = [...(selectedWidget.props.hotspots ?? [])];
                                  next[idx] = { ...hs, label: e.target.value };
                                  updateSelectedWidget((w) => ({ ...w, props: { ...w.props, hotspots: next } }));
                                }}
                                className="flex-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs"
                              />
                              <button
                                type="button"
                                aria-label={`Delete hotspot ${hs.label}`}
                                onClick={() => {
                                  const next = (selectedWidget.props.hotspots ?? []).filter((_, i) => i !== idx);
                                  updateSelectedWidget((w) => ({ ...w, props: { ...w.props, hotspots: next } }));
                                }}
                                className="text-slate-400 hover:text-red-600 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                            <div className="grid grid-cols-4 gap-1 text-[10px]">
                              {(
                                [
                                  ['X%', 'xPct'],
                                  ['Y%', 'yPct'],
                                  ['W%', 'wPct'],
                                  ['H%', 'hPct'],
                                ] as const
                              ).map(([lbl, key]) => (
                                <label key={key} className="block">
                                  <span className="text-slate-500 dark:text-slate-400">{lbl}</span>
                                  <input
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={hs[key]}
                                    onChange={(e) => {
                                      const next = [...(selectedWidget.props.hotspots ?? [])];
                                      next[idx] = { ...hs, [key]: Number(e.target.value) || 0 };
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: { ...w.props, hotspots: next },
                                      }));
                                    }}
                                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-0.5 tabular-nums"
                                  />
                                </label>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {(selectedWidget.type === 'input' ||
                  selectedWidget.type === 'textarea' ||
                  selectedWidget.type === 'date_input' ||
                  selectedWidget.type === 'select' ||
                  selectedWidget.type === 'slider' ||
                  selectedWidget.type === 'checkbox' ||
                  selectedWidget.type === 'toggle_switch' ||
                  selectedWidget.type === 'number_stepper' ||
                  selectedWidget.type === 'star_rating' ||
                  selectedWidget.type === 'radio_group') && (
                  <div className={INSPECTOR_SECTION_WRAP}>
                    <div className={INSPECTOR_SECTION_HEADING}>Input &amp; Data Binding</div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Field Label</label>
                      <input
                        type="text"
                        value={selectedWidget.props.fieldLabel ?? ''}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({ ...w, props: { ...w.props, fieldLabel: e.target.value } }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm"
                      />
                    </div>
                    {(selectedWidget.type === 'input' || selectedWidget.type === 'textarea') && (
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Placeholder Text
                        </label>
                        <input
                          type="text"
                          value={selectedWidget.props.placeholder ?? ''}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({ ...w, props: { ...w.props, placeholder: e.target.value } }))
                          }
                          placeholder={selectedWidget.type === 'textarea' ? 'Write here...' : 'Enter text...'}
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs"
                        />
                      </div>
                    )}
                    {selectedWidget.type === 'textarea' && (
                      <div className="grid grid-cols-2 gap-2" data-testid="insp-textarea-section">
                        <div>
                          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Visible Rows
                          </label>
                          <input
                            type="number"
                            min={2}
                            max={12}
                            aria-label="Text area visible rows"
                            value={selectedWidget.props.textareaRows ?? 4}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  textareaRows: Math.max(2, Math.min(12, Number(e.target.value) || 4)),
                                },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-mono"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Max Chars (0 = ∞)
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={20000}
                            aria-label="Text area maximum character length"
                            value={selectedWidget.props.maxLength ?? 0}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  maxLength: Math.max(0, Number(e.target.value) || 0),
                                },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-mono"
                          />
                        </div>
                      </div>
                    )}
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label className="block font-semibold text-slate-700 dark:text-slate-300">
                          Bind to Data Path
                        </label>
                        <InsertVariableButton
                          project={project}
                          compact
                          mode="path"
                          label="Pick Var"
                          onInsert={(path) =>
                            updateSelectedWidget((w) => ({ ...w, props: { ...w.props, bindPath: path } }))
                          }
                        />
                      </div>
                      <input
                        type="text"
                        value={selectedWidget.props.bindPath ?? ''}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({ ...w, props: { ...w.props, bindPath: e.target.value } }))
                        }
                        placeholder="variables.myValue"
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-mono"
                      />
                    </div>

                    {selectedWidget.type === 'number_stepper' && (
                      <div
                        data-testid="insp-stepper-section"
                        className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800"
                      >
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                              Min
                            </label>
                            <input
                              type="number"
                              data-testid="insp-stepper-min"
                              value={selectedWidget.props.min ?? 0}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, min: Number(e.target.value) },
                                }))
                              }
                              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs tabular-nums"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                              Max
                            </label>
                            <input
                              type="number"
                              data-testid="insp-stepper-max"
                              value={selectedWidget.props.max ?? 99}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, max: Number(e.target.value) },
                                }))
                              }
                              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs tabular-nums"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                              Step
                            </label>
                            <input
                              type="number"
                              min={0.01}
                              step="any"
                              data-testid="insp-stepper-step"
                              value={selectedWidget.props.step ?? 1}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: {
                                    ...w.props,
                                    step: Math.max(0.01, Number(e.target.value) || 1),
                                  },
                                }))
                              }
                              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs tabular-nums"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Unit Suffix (Optional)
                          </label>
                          <input
                            type="text"
                            data-testid="insp-stepper-unit"
                            value={selectedWidget.props.stepperUnit ?? ''}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, stepperUnit: e.target.value },
                              }))
                            }
                            placeholder="e.g. x, pts, tickets"
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                          />
                        </div>
                      </div>
                    )}

                    {selectedWidget.type === 'star_rating' && (
                      <div
                        data-testid="insp-star-rating-section"
                        className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800"
                      >
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                              Max Stars (1–10)
                            </label>
                            <input
                              type="number"
                              min={1}
                              max={10}
                              data-testid="insp-star-max"
                              value={selectedWidget.props.starMax ?? 5}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: {
                                    ...w.props,
                                    starMax: Math.max(1, Math.min(10, Math.round(Number(e.target.value) || 5))),
                                  },
                                }))
                              }
                              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                              Star Size
                            </label>
                            <select
                              aria-label="Star size"
                              data-testid="insp-star-size"
                              value={selectedWidget.props.starSize ?? 'md'}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: {
                                    ...w.props,
                                    starSize: e.target.value as 'sm' | 'md' | 'lg',
                                  },
                                }))
                              }
                              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                            >
                              <option value="sm">Small</option>
                              <option value="md">Medium</option>
                              <option value="lg">Large</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Star Color
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              aria-label="Star color"
                              value={selectedWidget.props.starColor || '#f59e0b'}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, starColor: e.target.value },
                                }))
                              }
                              className="h-7 w-9 rounded border border-slate-300 dark:border-slate-700 cursor-pointer bg-white dark:bg-slate-900 p-0.5 shrink-0"
                            />
                            <input
                              type="text"
                              value={selectedWidget.props.starColor ?? '#f59e0b'}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, starColor: e.target.value },
                                }))
                              }
                              className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-mono"
                            />
                          </div>
                        </div>
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                              Display Value Override (Optional)
                            </label>
                            <InsertVariableButton
                              project={project}
                              compact
                              mode="template"
                              label="Insert Var"
                              onInsert={(tok) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, valueExpr: `${w.props.valueExpr ?? ''}${tok}` },
                                }))
                              }
                            />
                          </div>
                          <input
                            type="text"
                            value={selectedWidget.props.valueExpr ?? ''}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, valueExpr: e.target.value },
                              }))
                            }
                            placeholder="Optional e.g. {{dictionaries.selected.rarity}}"
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={selectedWidget.props.starInteractive !== false}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, starInteractive: e.target.checked },
                                }))
                              }
                            />
                            Interactive (players can click stars to set value)
                          </label>
                          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={selectedWidget.props.starShowNumeric !== false}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, starShowNumeric: e.target.checked },
                                }))
                              }
                            />
                            Show numeric readout (e.g. 4 / 5)
                          </label>
                        </div>
                      </div>
                    )}

                    {selectedWidget.type === 'toggle_switch' && (
                      <div data-testid="insp-toggle-switch-section" className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                              ON Label
                            </label>
                            <input
                              type="text"
                              data-testid="insp-toggle-on-label"
                              value={selectedWidget.props.toggleOnLabel ?? 'ON'}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, toggleOnLabel: e.target.value },
                                }))
                              }
                              placeholder="ON"
                              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                              OFF Label
                            </label>
                            <input
                              type="text"
                              data-testid="insp-toggle-off-label"
                              value={selectedWidget.props.toggleOffLabel ?? 'OFF'}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, toggleOffLabel: e.target.value },
                                }))
                              }
                              placeholder="OFF"
                              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Active Track Color
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              aria-label="Toggle active color"
                              value={selectedWidget.props.toggleActiveColor || project.theme?.accentColor || '#2563eb'}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, toggleActiveColor: e.target.value },
                                }))
                              }
                              className="h-7 w-9 rounded border border-slate-300 dark:border-slate-700 cursor-pointer bg-white dark:bg-slate-900 p-0.5 shrink-0"
                            />
                            <input
                              type="text"
                              value={selectedWidget.props.toggleActiveColor ?? ''}
                              placeholder="Theme accent"
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, toggleActiveColor: e.target.value || undefined },
                                }))
                              }
                              className="flex-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {selectedWidget.type === 'radio_group' && (
                      <div className="space-y-2.5">
                        <div>
                          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Radio Display Style
                          </label>
                          <div
                            data-testid="insp-radio-style"
                            className="grid grid-cols-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 p-1 gap-1"
                          >
                            {([
                              { id: 'classic', label: 'Classic Radio' },
                              { id: 'segmented', label: 'Segmented Bar' },
                            ] as const).map((opt) => {
                              const active = (selectedWidget.props.radioStyle ?? 'classic') === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  data-testid={`insp-radio-style-${opt.id}`}
                                  onClick={() =>
                                    updateSelectedWidget((w) => ({
                                      ...w,
                                      props: { ...w.props, radioStyle: opt.id },
                                    }))
                                  }
                                  className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                                    active
                                      ? 'bg-blue-600 text-white shadow-xs'
                                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {(selectedWidget.props.radioStyle ?? 'classic') === 'segmented' && (
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <label
                                htmlFor="insp-radio-active-color"
                                className="block font-semibold text-slate-700 dark:text-slate-300"
                              >
                                Active Segment Color
                              </label>
                              {selectedWidget.props.radioActiveColor && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateSelectedWidget((w) => ({
                                      ...w,
                                      props: { ...w.props, radioActiveColor: '' },
                                    }))
                                  }
                                  className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                                >
                                  Use Theme Accent
                                </button>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <input
                                id="insp-radio-active-color"
                                type="color"
                                value={
                                  selectedWidget.props.radioActiveColor ||
                                  project.theme?.accentColor ||
                                  '#3b82f6'
                                }
                                onChange={(e) =>
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: { ...w.props, radioActiveColor: e.target.value },
                                  }))
                                }
                                className="h-7 w-9 rounded border border-slate-300 dark:border-slate-700 bg-transparent cursor-pointer shrink-0"
                              />
                              <input
                                type="text"
                                data-testid="insp-radio-active-color-hex"
                                value={selectedWidget.props.radioActiveColor ?? ''}
                                onChange={(e) =>
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: { ...w.props, radioActiveColor: e.target.value },
                                  }))
                                }
                                placeholder="Theme Accent (Auto)"
                                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                              />
                            </div>
                          </div>
                        )}

                        <div>
                          <label
                            htmlFor="insp-radio-direction"
                            className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                          >
                            Radio Layout Direction
                          </label>
                          <select
                            id="insp-radio-direction"
                            value={selectedWidget.props.radioDirection ?? 'horizontal'}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  radioDirection: e.target.value as 'horizontal' | 'vertical',
                                },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                          >
                            <option value="horizontal">Horizontal (Row)</option>
                            <option value="vertical">Vertical (Stacked)</option>
                          </select>
                        </div>
                      </div>
                    )}

                    {selectedWidget.type === 'select' && (() => {
                      const arrayNames = Object.keys(project.data.arrays ?? {});
                      const activeSource = (selectedWidget.props.optionsDataSource ?? '').trim();
                      const activeExtraSources = selectedWidget.props.optionsExtraDataSources ?? [];
                      const activeArrName = activeSource.startsWith('arrays.')
                        ? activeSource.slice(7)
                        : activeSource;
                      const fieldKeys = activeArrName
                        ? getMultiArrayFieldKeys(project.data.arrays ?? {}, activeSource, activeExtraSources)
                        : [];
                      const previewOptions = activeSource
                        ? resolveDynamicSelectOptions(selectedWidget.props, undefined, project)
                        : [];

                      const handleAppendFieldToTemplate = (field: string) => {
                        const cur = (selectedWidget.props.optionsLabelTemplate ?? '').trim();
                        const token = `arrays.${activeArrName}.${field}`;
                        let nextTpl = token;
                        if (cur) {
                          if (cur.includes('{{')) {
                            nextTpl = `${cur} {{${field}}}`;
                          } else {
                            const stripped =
                              cur.startsWith('(') && cur.endsWith(')')
                                ? cur.slice(1, -1).trim()
                                : cur;
                            nextTpl = `(${stripped} + ${token})`;
                          }
                        }
                        updateSelectedWidget((w) => ({
                          ...w,
                          props: { ...w.props, optionsLabelTemplate: nextTpl },
                        }));
                      };

                      const handleToggleExtraSelectArray = (arrKey: string) => {
                        const fullKey = `arrays.${arrKey}`;
                        updateSelectedWidget((w) => {
                          const existing = (w.props.optionsExtraDataSources ?? []).map((s) =>
                            s.startsWith('arrays.') ? s : `arrays.${s}`,
                          );
                          const has = existing.includes(fullKey);
                          const next = has
                            ? existing.filter((s) => s !== fullKey)
                            : [...existing, fullKey];
                          return {
                            ...w,
                            props: {
                              ...w.props,
                              optionsExtraDataSources: next.length > 0 ? next : undefined,
                            },
                          };
                        });
                      };

                      return (
                        <div className={INSPECTOR_SECTION_WRAP}>
                          <span className={INSPECTOR_SECTION_HEADING}>
                            Options Source (Manual or Array)
                          </span>
                          <div>
                            <label
                              htmlFor="insp-select-options-source"
                              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                            >
                              Load Choices From
                            </label>
                            <select
                              id="insp-select-options-source"
                              data-testid="insp-select-options-source"
                              value={activeSource}
                              onChange={(e) => {
                                const nextSrc = e.target.value;
                                const nextArr = nextSrc.startsWith('arrays.') ? nextSrc.slice(7) : '';
                                const nextKeys = nextArr
                                  ? getArrayFieldKeys(project.data.arrays ?? {}, nextArr)
                                  : [];
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: {
                                    ...w.props,
                                    optionsDataSource: nextSrc || undefined,
                                    optionsExtraDataSources: nextSrc
                                      ? (w.props.optionsExtraDataSources ?? []).filter(
                                          (s) => s.replace(/^arrays\./, '') !== nextArr,
                                        )
                                      : undefined,
                                    ...(nextSrc && !w.props.optionsValueField
                                      ? { optionsValueField: nextKeys.includes('id') ? 'id' : (nextKeys[0] ?? 'id') }
                                      : {}),
                                  },
                                }));
                              }}
                              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                            >
                              <option value="">Manual Static Options</option>
                              {arrayNames.map((arrKey) => (
                                <option key={arrKey} value={`arrays.${arrKey}`}>
                                  Array: arrays.{arrKey} ({(project.data.arrays[arrKey] ?? []).length} items)
                                </option>
                              ))}
                            </select>
                          </div>

                          {activeSource && arrayNames.filter((k) => k !== activeArrName).length > 0 && (
                            <div
                              data-testid="insp-select-extra-arrays"
                              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-2.5 space-y-1.5"
                            >
                              <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                Combine Additional Arrays (Multi-Array)
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {arrayNames
                                  .filter((k) => k !== activeArrName)
                                  .map((arrKey) => {
                                    const checked = activeExtraSources.some(
                                      (s) => s.replace(/^arrays\./, '') === arrKey,
                                    );
                                    return (
                                      <label
                                        key={arrKey}
                                        className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-mono cursor-pointer transition ${
                                          checked
                                            ? 'border-blue-500 bg-blue-50 text-blue-700 dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-200 font-semibold'
                                            : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                                        }`}
                                      >
                                        <input
                                          type="checkbox"
                                          checked={checked}
                                          onChange={() => handleToggleExtraSelectArray(arrKey)}
                                          className="h-3 w-3 accent-blue-600"
                                        />
                                        <span>arrays.{arrKey}</span>
                                        <span className="text-[10px] opacity-70">
                                          ({(project.data.arrays[arrKey] ?? []).length})
                                        </span>
                                      </label>
                                    );
                                  })}
                              </div>
                            </div>
                          )}

                          {activeSource && (
                            <div className="space-y-2.5 pt-1">
                              <div>
                                <div className="flex items-center justify-between mb-1">
                                  <label
                                    htmlFor="insp-select-label-template"
                                    className="block font-semibold text-slate-700 dark:text-slate-300"
                                  >
                                    Display Label Format
                                  </label>
                                  {selectedWidget.props.optionsLabelTemplate && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: { ...w.props, optionsLabelTemplate: '' },
                                        }))
                                      }
                                      className="text-[10px] font-semibold text-slate-500 hover:text-red-500 cursor-pointer"
                                    >
                                      Clear
                                    </button>
                                  )}
                                </div>
                                <input
                                  id="insp-select-label-template"
                                  data-testid="insp-select-label-template"
                                  type="text"
                                  value={selectedWidget.props.optionsLabelTemplate ?? ''}
                                  onChange={(e) =>
                                    updateSelectedWidget((w) => ({
                                      ...w,
                                      props: { ...w.props, optionsLabelTemplate: e.target.value },
                                    }))
                                  }
                                  placeholder={`(arrays.${activeArrName}.${fieldKeys[0] ?? 'group'} + arrays.${activeArrName}.${fieldKeys[1] ?? 'name'})`}
                                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                                />
                                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                                  Combine fields like{' '}
                                  <code className="font-mono">(arrays.{activeArrName}.group + arrays.{activeArrName}.name)</code>{' '}
                                  or <code className="font-mono">{'{{group}} {{name}}'}</code>.
                                </p>
                                {fieldKeys.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-1.5" data-testid="insp-select-field-chips">
                                    {fieldKeys
                                      .filter((k) => !/photo|image|avatar|banner|portrait/i.test(k))
                                      .slice(0, 12)
                                      .map((fk) => (
                                        <button
                                          key={fk}
                                          type="button"
                                          data-testid={`insp-select-chip-${fk}`}
                                          onClick={() => handleAppendFieldToTemplate(fk)}
                                          className="px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-300 text-[10px] font-mono cursor-pointer transition-colors"
                                          title={`Append arrays.${activeArrName}.${fk}`}
                                        >
                                          + {fk}
                                        </button>
                                      ))}
                                  </div>
                                )}
                              </div>

                              <div>
                                <label
                                  htmlFor="insp-select-value-field"
                                  className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                                >
                                  Saved Value Field
                                </label>
                                <select
                                  id="insp-select-value-field"
                                  data-testid="insp-select-value-field"
                                  value={selectedWidget.props.optionsValueField ?? 'id'}
                                  onChange={(e) =>
                                    updateSelectedWidget((w) => ({
                                      ...w,
                                      props: { ...w.props, optionsValueField: e.target.value },
                                    }))
                                  }
                                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                                >
                                  <option value="id">id (Unique Row ID)</option>
                                  {fieldKeys
                                    .filter((k) => k !== 'id')
                                    .map((fk) => (
                                      <option key={fk} value={fk}>
                                        {fk}
                                      </option>
                                    ))}
                                </select>
                              </div>

                              <div>
                                <label
                                  htmlFor="insp-select-placeholder"
                                  className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                                >
                                  Empty Placeholder Option (Optional)
                                </label>
                                <input
                                  id="insp-select-placeholder"
                                  data-testid="insp-select-placeholder"
                                  type="text"
                                  value={selectedWidget.props.optionsPlaceholder ?? ''}
                                  onChange={(e) =>
                                    updateSelectedWidget((w) => ({
                                      ...w,
                                      props: { ...w.props, optionsPlaceholder: e.target.value },
                                    }))
                                  }
                                  placeholder="e.g. -- Choose an item --"
                                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                                />
                              </div>

                              <div className="grid grid-cols-2 gap-1.5">
                                <div>
                                  <label
                                    htmlFor="insp-select-sort-field"
                                    className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1"
                                  >
                                    Sort By (Optional)
                                  </label>
                                  <select
                                    id="insp-select-sort-field"
                                    value={selectedWidget.props.optionsSortField ?? ''}
                                    onChange={(e) =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: { ...w.props, optionsSortField: e.target.value || undefined },
                                      }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px]"
                                  >
                                    <option value="">Default Order</option>
                                    {fieldKeys.map((fk) => (
                                      <option key={fk} value={fk}>
                                        {fk}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                <div>
                                  <label
                                    htmlFor="insp-select-sort-dir"
                                    className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1"
                                  >
                                    Direction
                                  </label>
                                  <select
                                    id="insp-select-sort-dir"
                                    value={selectedWidget.props.optionsSortDirection ?? 'asc'}
                                    onChange={(e) =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: {
                                          ...w.props,
                                          optionsSortDirection: e.target.value as 'asc' | 'desc',
                                        },
                                      }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px]"
                                  >
                                    <option value="asc">A → Z / Low → High</option>
                                    <option value="desc">Z → A / High → Low</option>
                                  </select>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-1.5">
                                <div>
                                  <label
                                    htmlFor="insp-select-filter-key"
                                    className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1"
                                  >
                                    Filter Field (Optional)
                                  </label>
                                  <select
                                    id="insp-select-filter-key"
                                    value={selectedWidget.props.optionsFilterKey ?? ''}
                                    onChange={(e) =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: { ...w.props, optionsFilterKey: e.target.value || undefined },
                                      }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px]"
                                  >
                                    <option value="">No Filter</option>
                                    {fieldKeys.map((fk) => (
                                      <option key={fk} value={fk}>
                                        {fk}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                <div>
                                  <label
                                    htmlFor="insp-select-filter-eq"
                                    className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1"
                                  >
                                    Must Equal
                                  </label>
                                  <input
                                    id="insp-select-filter-eq"
                                    type="text"
                                    value={selectedWidget.props.optionsFilterEqualsExpr ?? ''}
                                    onChange={(e) =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: { ...w.props, optionsFilterEqualsExpr: e.target.value },
                                      }))
                                    }
                                    placeholder="{{variables.groupId}}"
                                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px] font-mono"
                                  />
                                </div>
                              </div>

                              <div>
                                <label
                                  htmlFor="insp-select-exclude-array"
                                  className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1"
                                >
                                  Exclude Items Already in Array (Optional)
                                </label>
                                <select
                                  id="insp-select-exclude-array"
                                  data-testid="insp-select-exclude-array"
                                  value={selectedWidget.props.excludeArrayName ?? ''}
                                  onChange={(e) =>
                                    updateSelectedWidget((w) => ({
                                      ...w,
                                      props: { ...w.props, excludeArrayName: e.target.value || undefined },
                                    }))
                                  }
                                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px]"
                                >
                                  <option value="">None (Show all matching items)</option>
                                  {arrayNames.map((name) => (
                                    <option key={name} value={name}>
                                      Exclude items in arrays.{name}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div
                                data-testid="insp-select-options-preview"
                                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 space-y-1"
                              >
                                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                  Live Dropdown Preview ({previewOptions.length} options)
                                </div>
                                {previewOptions.length === 0 ? (
                                  <div className="text-[11px] text-slate-500">No items match yet.</div>
                                ) : (
                                  <div className="space-y-0.5">
                                    {previewOptions.slice(0, 4).map((po, i) => (
                                      <div
                                        key={`${po.value}-${i}`}
                                        className="flex items-center justify-between gap-2 text-[11px]"
                                      >
                                        <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                                          {po.label}
                                        </span>
                                        <span className="font-mono text-[10px] text-slate-400 shrink-0">
                                          → {po.value || '""'}
                                        </span>
                                      </div>
                                    ))}
                                    {previewOptions.length > 4 && (
                                      <div className="text-[10px] text-slate-400">
                                        +{previewOptions.length - 4} more…
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {(selectedWidget.type === 'radio_group' ||
                      (selectedWidget.type === 'select' && !selectedWidget.props.optionsDataSource)) && (
                      <div className={INSPECTOR_SECTION_WRAP}>
                        <div className="flex items-center justify-between">
                          <span className={INSPECTOR_SECTION_HEADING}>
                            {selectedWidget.type === 'radio_group' ? 'Radio Choices' : 'Dropdown Options'}
                          </span>
                          <button
                            type="button"
                            data-testid="insp-add-radio-option"
                            onClick={() => {
                              const existing = selectedWidget.props.options ?? [];
                              const nextIdx = existing.length + 1;
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  options: [
                                    ...(w.props.options ?? []),
                                    { label: `Choice ${nextIdx}`, value: `choice_${nextIdx}` },
                                  ],
                                },
                              }));
                            }}
                            className="text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer"
                          >
                            + Add Choice
                          </button>
                        </div>

                        {(selectedWidget.props.options ?? []).length === 0 ? (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            No choices yet. Click &ldquo;+ Add Choice&rdquo; to add one.
                          </p>
                        ) : (
                          <div className="space-y-1.5">
                            {(selectedWidget.props.options ?? []).map((opt, idx) => (
                              <div
                                key={`opt-${idx}`}
                                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 space-y-1.5"
                              >
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="text"
                                    data-testid={`insp-radio-opt-label-${idx}`}
                                    aria-label={`Choice ${idx + 1} label`}
                                    value={opt.label}
                                    onChange={(e) => {
                                      const nextLabel = e.target.value;
                                      const next = [...(selectedWidget.props.options ?? [])];
                                      next[idx] = { ...opt, label: nextLabel };
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: { ...w.props, options: next },
                                      }));
                                    }}
                                    placeholder="Display label"
                                    className="flex-1 min-w-0 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-medium"
                                  />
                                  <button
                                    type="button"
                                    aria-label={`Remove choice ${idx + 1}`}
                                    onClick={() => {
                                      const next = (selectedWidget.props.options ?? []).filter(
                                        (_, i) => i !== idx,
                                      );
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: { ...w.props, options: next },
                                      }));
                                    }}
                                    className="text-slate-400 hover:text-red-600 p-1 cursor-pointer shrink-0"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                                <input
                                  type="text"
                                  data-testid={`insp-radio-opt-value-${idx}`}
                                  aria-label={`Choice ${idx + 1} saved value`}
                                  value={opt.value}
                                  onChange={(e) => {
                                    const next = [...(selectedWidget.props.options ?? [])];
                                    next[idx] = { ...opt, value: e.target.value };
                                    updateSelectedWidget((w) => ({
                                      ...w,
                                      props: { ...w.props, options: next },
                                    }));
                                  }}
                                  placeholder="Saved value (must match array field, e.g. dance)"
                                  className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px] font-mono"
                                />
                                {selectedWidget.type === 'radio_group' && (
                                  <div className="space-y-1 pt-0.5">
                                    <div className="flex items-center gap-1">
                                      <input
                                        type="text"
                                        data-testid={`insp-radio-opt-photo-${idx}`}
                                        aria-label={`Choice ${idx + 1} photo URL or asset`}
                                        value={opt.imageUrl ?? ''}
                                        onChange={(e) => {
                                          const next = [...(selectedWidget.props.options ?? [])];
                                          next[idx] = { ...opt, imageUrl: e.target.value || undefined };
                                          updateSelectedWidget((w) => ({
                                            ...w,
                                            props: { ...w.props, options: next },
                                          }));
                                        }}
                                        placeholder="Photo above choice (URL or asset:...)"
                                        className="flex-1 min-w-0 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px]"
                                      />
                                      {opt.imageUrl && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const next = [...(selectedWidget.props.options ?? [])];
                                            next[idx] = { ...opt, imageUrl: undefined };
                                            updateSelectedWidget((w) => ({
                                              ...w,
                                              props: { ...w.props, options: next },
                                            }));
                                          }}
                                          className="text-[10px] text-slate-500 hover:text-red-600 px-1 cursor-pointer shrink-0"
                                        >
                                          Clear
                                        </button>
                                      )}
                                    </div>
                                    {(project.imageAssets ?? []).length > 0 && (
                                      <select
                                        aria-label={`Pick media asset for choice ${idx + 1}`}
                                        value={opt.imageUrl?.startsWith('asset:') ? opt.imageUrl : ''}
                                        onChange={(e) => {
                                          const next = [...(selectedWidget.props.options ?? [])];
                                          next[idx] = { ...opt, imageUrl: e.target.value || undefined };
                                          updateSelectedWidget((w) => ({
                                            ...w,
                                            props: { ...w.props, options: next },
                                          }));
                                        }}
                                        className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px]"
                                      >
                                        <option value="">Or pick uploaded image asset…</option>
                                        {(project.imageAssets ?? []).map((a) => (
                                          <option key={a.id} value={`asset:${a.id}`}>
                                            {a.name}
                                          </option>
                                        ))}
                                      </select>
                                    )}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {selectedWidget.type === 'progress_bar' && (
                  <div className={INSPECTOR_SECTION_WRAP}>
                    <div className={INSPECTOR_SECTION_HEADING}>Progress Bar Settings</div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Bar Label</label>
                      <input
                        type="text"
                        value={selectedWidget.props.fieldLabel ?? ''}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({ ...w, props: { ...w.props, fieldLabel: e.target.value } }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label className="block font-semibold text-slate-700 dark:text-slate-300">Value Expression</label>
                        <InsertVariableButton
                          project={project}
                          label="Insert Var"
                          onInsert={(token) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, valueExpr: `${w.props.valueExpr ?? ''}${token}` },
                            }))
                          }
                        />
                      </div>
                      <input
                        type="text"
                        value={selectedWidget.props.valueExpr ?? ''}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({ ...w, props: { ...w.props, valueExpr: e.target.value } }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-mono"
                      />
                    </div>
                  </div>
                )}

                {selectedWidget.type === 'status_badge' && (
                  <div data-testid="insp-status-badge-section" className={INSPECTOR_SECTION_WRAP}>
                    <div className={INSPECTOR_SECTION_HEADING}>Status Badge / Tag Settings</div>
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label className="block font-semibold text-slate-700 dark:text-slate-300">
                          Value / Variable Expression
                        </label>
                        <InsertVariableButton
                          project={project}
                          compact
                          label="Insert Var"
                          onInsert={(token) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, valueExpr: `${w.props.valueExpr ?? ''}${token}` },
                            }))
                          }
                        />
                      </div>
                      <input
                        type="text"
                        data-testid="insp-badge-value-expr"
                        value={selectedWidget.props.valueExpr ?? ''}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({ ...w, props: { ...w.props, valueExpr: e.target.value } }))
                        }
                        placeholder="{{variables.status}} or Active"
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Prefix Label (Optional)
                      </label>
                      <input
                        type="text"
                        data-testid="insp-badge-prefix"
                        value={selectedWidget.props.badgePrefix ?? ''}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({ ...w, props: { ...w.props, badgePrefix: e.target.value } }))
                        }
                        placeholder="e.g. Status: or Rank:"
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">
                          Size
                        </label>
                        <select
                          data-testid="insp-badge-size"
                          value={selectedWidget.props.badgeSize ?? 'md'}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, badgeSize: e.target.value as 'sm' | 'md' | 'lg' },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                        >
                          <option value="sm">Small</option>
                          <option value="md">Medium</option>
                          <option value="lg">Large</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">
                          Shape
                        </label>
                        <select
                          data-testid="insp-badge-shape"
                          value={selectedWidget.props.badgeShape ?? 'pill'}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, badgeShape: e.target.value as 'pill' | 'rounded' | 'square' },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                        >
                          <option value="pill">Pill</option>
                          <option value="rounded">Rounded</option>
                          <option value="square">Square</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">
                        Default Badge Color
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          aria-label="Default badge color"
                          value={selectedWidget.props.badgeDefaultColor || '#2563eb'}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, badgeDefaultColor: e.target.value },
                            }))
                          }
                          className="h-7 w-9 rounded border border-slate-300 dark:border-slate-700 cursor-pointer bg-white dark:bg-slate-900 p-0.5 shrink-0"
                        />
                        <input
                          type="text"
                          value={selectedWidget.props.badgeDefaultColor ?? '#2563eb'}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, badgeDefaultColor: e.target.value },
                            }))
                          }
                          className="flex-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono"
                        />
                      </div>
                    </div>
                    <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                          Dynamic Value → Color Rules
                        </span>
                        <button
                          type="button"
                          data-testid="insp-badge-add-rule"
                          onClick={() => {
                            const nextRule: StatusBadgeRule = {
                              id: `br_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
                              match: 'New',
                              bgColor: '#7c3aed',
                              label: '',
                            };
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: {
                                ...w.props,
                                badgeRules: [...(w.props.badgeRules ?? []), nextRule],
                              },
                            }));
                          }}
                          className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                        >
                          + Add Rule
                        </button>
                      </div>
                      {(selectedWidget.props.badgeRules ?? []).map((rule, rIdx) => (
                        <div
                          key={rule.id || `badge-rule-${rIdx}`}
                          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-2 space-y-1.5"
                        >
                          <div className="flex items-center gap-1.5">
                            <input
                              type="color"
                              aria-label={`Rule ${rIdx + 1} color`}
                              value={rule.bgColor || '#2563eb'}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: {
                                    ...w.props,
                                    badgeRules: (w.props.badgeRules ?? []).map((r, i) =>
                                      i === rIdx ? { ...r, bgColor: e.target.value } : r,
                                    ),
                                  },
                                }))
                              }
                              className="h-7 w-8 rounded border border-slate-300 dark:border-slate-700 cursor-pointer shrink-0 p-0.5 bg-white dark:bg-slate-950"
                            />
                            <input
                              type="text"
                              value={rule.match}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: {
                                    ...w.props,
                                    badgeRules: (w.props.badgeRules ?? []).map((r, i) =>
                                      i === rIdx ? { ...r, match: e.target.value } : r,
                                    ),
                                  },
                                }))
                              }
                              placeholder="Match value (e.g. Active)"
                              className="flex-1 min-w-0 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs"
                            />
                            <button
                              type="button"
                              aria-label={`Remove rule ${rIdx + 1}`}
                              onClick={() =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: {
                                    ...w.props,
                                    badgeRules: (w.props.badgeRules ?? []).filter((_, i) => i !== rIdx),
                                  },
                                }))
                              }
                              className="p-1 text-slate-400 hover:text-red-500 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          <input
                            type="text"
                            value={rule.label ?? ''}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  badgeRules: (w.props.badgeRules ?? []).map((r, i) =>
                                    i === rIdx ? { ...r, label: e.target.value } : r,
                                  ),
                                },
                              }))
                            }
                            placeholder="Custom display label (optional)"
                            className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-[11px]"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedWidget.type === 'choice_menu' && (
                  <div className={INSPECTOR_SECTION_WRAP}>
                    <div className="flex items-center justify-between">
                      <span className={INSPECTOR_SECTION_HEADING}>Branching Choice Options</span>
                      <button
                        type="button"
                        onClick={() => {
                          const opt: ChoiceMenuOption = {
                            id: `ch_${Date.now().toString(36).slice(-4)}`,
                            label: 'New Choice Option',
                          };
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: {
                              ...w.props,
                              choiceOptions: [...(w.props.choiceOptions ?? []), opt],
                            },
                          }));
                        }}
                        className="text-blue-600 font-semibold hover:underline cursor-pointer"
                      >
                        + Add Option
                      </button>
                    </div>
                    {(selectedWidget.props.choiceOptions ?? []).map((opt, idx) => (
                      <div key={opt.id} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 space-y-1.5">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={opt.label}
                            onChange={(e) => {
                              const next = [...(selectedWidget.props.choiceOptions ?? [])];
                              next[idx] = { ...opt, label: e.target.value };
                              updateSelectedWidget((w) => ({ ...w, props: { ...w.props, choiceOptions: next } }));
                            }}
                            placeholder="Choice button text"
                            className="flex-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-medium"
                          />
                          <button
                            type="button"
                            aria-label={`Remove option ${opt.label}`}
                            onClick={() => {
                              const next = (selectedWidget.props.choiceOptions ?? []).filter((_, i) => i !== idx);
                              updateSelectedWidget((w) => ({ ...w, props: { ...w.props, choiceOptions: next } }));
                            }}
                            className="text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                          <input
                            type="text"
                            value={opt.conditionPath ?? ''}
                            onChange={(e) => {
                              const next = [...(selectedWidget.props.choiceOptions ?? [])];
                              next[idx] = { ...opt, conditionPath: e.target.value || undefined };
                              updateSelectedWidget((w) => ({ ...w, props: { ...w.props, choiceOptions: next } }));
                            }}
                            placeholder="Unlock var (opt.)"
                            className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-1 text-[10px] font-mono"
                          />
                          <select
                            value={opt.conditionOp ?? 'gte'}
                            onChange={(e) => {
                              const next = [...(selectedWidget.props.choiceOptions ?? [])];
                              next[idx] = { ...opt, conditionOp: e.target.value as ConditionOperator };
                              updateSelectedWidget((w) => ({ ...w, props: { ...w.props, choiceOptions: next } }));
                            }}
                            className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-1 py-1 text-[10px]"
                          >
                            <option value="gte">&gt;=</option>
                            <option value="equals">==</option>
                            <option value="lte">&lt;=</option>
                            <option value="between">min..max</option>
                            <option value="starts_with">starts</option>
                            <option value="ends_with">ends</option>
                            <option value="not_empty">!= empty</option>
                            <option value="array_length_gte">arr &gt;=</option>
                            <option value="array_length_lte">arr &lt;=</option>
                            <option value="array_is_empty">arr empty</option>
                            <option value="array_not_empty">arr !empty</option>
                            <option value="array_contains_field">arr field=</option>
                            <option value="array_not_contains_field">arr !field=</option>
                            <option value="dict_has_key">dict key</option>
                            <option value="dict_not_has_key">dict !key</option>
                            <option value="achievement_unlocked">ach unlocked</option>
                          </select>
                          <input
                            type="text"
                            value={opt.conditionValue ?? ''}
                            onChange={(e) => {
                              const next = [...(selectedWidget.props.choiceOptions ?? [])];
                              next[idx] = { ...opt, conditionValue: e.target.value };
                              updateSelectedWidget((w) => ({ ...w, props: { ...w.props, choiceOptions: next } }));
                            }}
                            placeholder="Value"
                            className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-1 text-[10px] font-mono"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {selectedWidget.type === 'countdown_timer' && (
                  <div className={INSPECTOR_SECTION_WRAP}>
                    <div className={INSPECTOR_SECTION_HEADING}>Countdown Timer</div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Timer Label</label>
                      <input
                        type="text"
                        value={selectedWidget.props.fieldLabel ?? ''}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({ ...w, props: { ...w.props, fieldLabel: e.target.value } }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Duration (seconds)</label>
                      <input
                        type="number"
                        min={1}
                        max={3600}
                        value={selectedWidget.props.durationSec ?? 30}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: { ...w.props, durationSec: Math.max(1, Number(e.target.value) || 10) },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs tabular-nums"
                      />
                    </div>
                    <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedWidget.props.showProgressBar !== false}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: { ...w.props, showProgressBar: e.target.checked },
                          }))
                        }
                        className="accent-blue-600"
                      />
                      Show live countdown progress bar
                    </label>
                  </div>
                )}

                {(selectedWidget.type === 'data_list' ||
                  selectedWidget.type === 'data_table' ||
                  selectedWidget.type === 'item_grid') && (() => {
                  const rawPrimaryClean = (selectedWidget.props.dataSource ?? '').replace(/^arrays\./, '').trim();
                  const primarySourceClean =
                    rawPrimaryClean && arrayNames.includes(rawPrimaryClean)
                      ? rawPrimaryClean
                      : (arrayNames[0] ?? rawPrimaryClean);
                  const effectivePrimaryValue = primarySourceClean
                    ? `arrays.${primarySourceClean}`
                    : (selectedWidget.props.dataSource ?? '');
                  const extraListSources = (selectedWidget.props.extraDataSources ?? []).filter(
                    (s) => s.replace(/^arrays\./, '').trim() !== primarySourceClean,
                  );
                  const combinedListSources = getCombinedArraySources(
                    effectivePrimaryValue,
                    extraListSources,
                  );
                  const boundFieldKeys = getMultiArrayFieldKeys(
                    project.data.arrays,
                    effectivePrimaryValue,
                    extraListSources,
                  );
                  const nonIdFieldKeys = [
                    ...boundFieldKeys.filter((k) => k !== 'id'),
                    ...(combinedListSources.length > 1 && !boundFieldKeys.includes('_sourceArray')
                      ? ['_sourceArray']
                      : []),
                  ];
                  const toggleExtraListArray = (arrKey: string) => {
                    const fullKey = `arrays.${arrKey}`;
                    updateSelectedWidget((w) => {
                      const existing = (w.props.extraDataSources ?? [])
                        .map((s) => (s.startsWith('arrays.') ? s : `arrays.${s}`))
                        .filter((s) => s.replace(/^arrays\./, '').trim() !== primarySourceClean);
                      const has = existing.includes(fullKey);
                      const next = has
                        ? existing.filter((s) => s !== fullKey)
                        : [...existing, fullKey];
                      return {
                        ...w,
                        props: {
                          ...w.props,
                          dataSource: effectivePrimaryValue || w.props.dataSource,
                          extraDataSources: next.length > 0 ? next : undefined,
                        },
                      };
                    });
                  };
                  return (
                    <div className={INSPECTOR_SECTION_WRAP}>
                      <div className={INSPECTOR_SECTION_HEADING}>Data Source &amp; Card Display</div>
                      <div>
                        <label
                          htmlFor="insp-list-datasource"
                          className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                        >
                          Bound Array Data Source
                        </label>
                        <select
                          id="insp-list-datasource"
                          data-testid="insp-list-datasource"
                          value={effectivePrimaryValue}
                          onChange={(e) => {
                            const nextVal = e.target.value;
                            const nextClean = nextVal.replace(/^arrays\./, '').trim();
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: {
                                ...w.props,
                                dataSource: nextVal,
                                extraDataSources: (w.props.extraDataSources ?? []).filter(
                                  (s) => s.replace(/^arrays\./, '').trim() !== nextClean,
                                ),
                              },
                            }));
                          }}
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-mono"
                        >
                          {arrayNames.map((n) => (
                            <option key={n} value={`arrays.${n}`}>
                              arrays.{n} ({(project.data.arrays[n] ?? []).length})
                            </option>
                          ))}
                        </select>
                      </div>

                      {arrayNames.filter((n) => n !== primarySourceClean).length > 0 && (
                        <div
                          data-testid="insp-list-extra-arrays"
                          className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-2.5 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                              Combine Additional Arrays (Multi-Array)
                            </span>
                            {combinedListSources.length > 1 && (
                              <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400">
                                {combinedListSources.length} arrays merged
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {arrayNames
                              .filter((n) => n !== primarySourceClean)
                              .map((arrKey) => {
                                const checked = extraListSources.some(
                                  (s) => s.replace(/^arrays\./, '').trim() === arrKey,
                                );
                                return (
                                  <label
                                    key={arrKey}
                                    data-testid={`insp-extra-array-${arrKey}`}
                                    className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-mono cursor-pointer transition ${
                                      checked
                                        ? 'border-blue-500 bg-blue-50 text-blue-700 dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-200 font-semibold'
                                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                                    }`}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={() => toggleExtraListArray(arrKey)}
                                      className="h-3 w-3 accent-blue-600"
                                    />
                                    <span>arrays.{arrKey}</span>
                                    <span className="text-[10px] opacity-70">
                                      ({(project.data.arrays[arrKey] ?? []).length})
                                    </span>
                                  </label>
                                );
                              })}
                          </div>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
                            Merge multiple arrays (e.g. <code className="font-mono">girlgroups</code> +{' '}
                            <code className="font-mono">boygroups</code>) live into one Leaderboard. Set{' '}
                            <strong>Sort Items By Field</strong> + <strong>High → Low</strong> below to rank all combined items together.
                          </p>
                        </div>
                      )}

                      {selectedWidget.type === 'data_table' && (() => {
                        const tableCols = selectedWidget.props.tableColumns ?? [
                          { key: 'name', label: 'Name', format: 'text' as const, align: 'left' as const },
                          { key: 'score', label: 'Score', format: 'number' as const, align: 'right' as const },
                        ];
                        const availableTableFields = Array.from(
                          new Set([...nonIdFieldKeys, ...boundFieldKeys]),
                        );
                        const updateCols = (nextCols: typeof tableCols) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: { ...w.props, tableColumns: nextCols },
                          }));

                        return (
                          <div className="space-y-3">
                            {availableTableFields.length > 0 && (
                              <datalist id="insp-table-array-fields">
                                {availableTableFields.map((fk) => (
                                  <option key={fk} value={fk} />
                                ))}
                              </datalist>
                            )}

                            {/* Table Columns & Field Picker */}
                            <div
                              data-testid="insp-table-columns"
                              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-3 space-y-2.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                                  Table Columns (Choose Array Fields)
                                </span>
                                <button
                                  type="button"
                                  data-testid="insp-table-add-col"
                                  onClick={() => {
                                    const usedKeys = new Set(tableCols.map((c) => c.key));
                                    const nextField =
                                      nonIdFieldKeys.find((k) => !usedKeys.has(k)) ||
                                      availableTableFields.find((k) => !usedKeys.has(k)) ||
                                      'field';
                                    const sampleRow = resolveMultiArrayRecords(
                                      project.data.arrays,
                                      effectivePrimaryValue,
                                      extraListSources,
                                    ).find((r) => r && r[nextField] !== undefined);
                                    const isNumeric = typeof sampleRow?.[nextField] === 'number';
                                    updateCols([
                                      ...tableCols,
                                      {
                                        key: nextField,
                                        label: humanizeFieldKey(nextField),
                                        format: isNumeric ? 'number' : 'text',
                                        align: isNumeric ? 'right' : 'left',
                                      },
                                    ]);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-md bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 text-[10px] font-semibold cursor-pointer"
                                >
                                  <Plus className="h-3 w-3" />
                                  Add Column
                                </button>
                              </div>

                              <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                                <input
                                  type="checkbox"
                                  data-testid="insp-table-show-rank"
                                  checked={Boolean(selectedWidget.props.showRankColumn)}
                                  onChange={(e) =>
                                    updateSelectedWidget((w) => ({
                                      ...w,
                                      props: { ...w.props, showRankColumn: e.target.checked },
                                    }))
                                  }
                                  className="h-3.5 w-3.5 accent-blue-600"
                                />
                                <span>Show Rank Column (#1, #2, #3...)</span>
                              </label>

                                <div className="space-y-2">
                                {tableCols.map((col, colIdx) => {
                                  const dynSortToken = isDynamicSortExpression(selectedWidget.props.sortByKey)
                                    ? (selectedWidget.props.sortByKey ?? '').trim()
                                    : '';
                                  const varFieldTokens = Array.from(
                                    new Set([
                                      ...(dynSortToken ? [dynSortToken] : []),
                                      ...Object.keys(project.data.variables ?? {}).map((vk) => `{{variables.${vk}}}`),
                                    ]),
                                  );
                                  const fieldOptions = Array.from(
                                    new Set([
                                      ...(col.key && !varFieldTokens.includes(col.key) ? [col.key] : []),
                                      ...availableTableFields,
                                    ]),
                                  );
                                  return (
                                    <div
                                      key={`tbl-col-${colIdx}`}
                                      className="rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-950 p-2 space-y-2"
                                    >
                                      <div className="flex items-center justify-between gap-1">
                                        <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                          Column #{colIdx + 1}
                                        </span>
                                        <div className="flex items-center gap-1">
                                          <button
                                            type="button"
                                            aria-label={`Move column ${colIdx + 1} up`}
                                            disabled={colIdx === 0}
                                            onClick={() => updateCols(moveItemInList(tableCols, colIdx, 'up'))}
                                            className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                                          >
                                            <ArrowUp className="h-3 w-3" />
                                          </button>
                                          <button
                                            type="button"
                                            aria-label={`Move column ${colIdx + 1} down`}
                                            disabled={colIdx === tableCols.length - 1}
                                            onClick={() => updateCols(moveItemInList(tableCols, colIdx, 'down'))}
                                            className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                                          >
                                            <ArrowDown className="h-3 w-3" />
                                          </button>
                                          <button
                                            type="button"
                                            aria-label={`Remove column ${colIdx + 1}`}
                                            disabled={tableCols.length <= 1}
                                            onClick={() =>
                                              updateCols(tableCols.filter((_, i) => i !== colIdx))
                                            }
                                            className="p-1 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-30 cursor-pointer"
                                          >
                                            <Trash2 className="h-3 w-3" />
                                          </button>
                                        </div>
                                      </div>

                                      <div className="grid grid-cols-2 gap-1.5">
                                        <div>
                                          <label
                                            htmlFor={`insp-table-col-key-${colIdx}`}
                                            className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5"
                                          >
                                            Array Field
                                          </label>
                                          <select
                                            id={`insp-table-col-key-${colIdx}`}
                                            data-testid={`insp-table-col-key-${colIdx}`}
                                            value={col.key}
                                            onChange={(e) => {
                                              const nextKey = e.target.value;
                                              const prevAutoLabel = humanizeFieldKey(col.key);
                                              const shouldUpdateLabel =
                                                !col.label ||
                                                col.label === col.key ||
                                                col.label.toLowerCase() === prevAutoLabel.toLowerCase();
                                              const nextCols = tableCols.map((c, i) =>
                                                i === colIdx
                                                  ? {
                                                      ...c,
                                                      key: nextKey,
                                                      label: shouldUpdateLabel
                                                        ? humanizeFieldKey(nextKey)
                                                        : c.label,
                                                    }
                                                  : c,
                                              );
                                              updateCols(nextCols);
                                            }}
                                            className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono"
                                          >
                                            {fieldOptions.map((fk) => (
                                              <option key={fk} value={fk}>
                                                {fk === '_sourceArray' ? '_sourceArray (Array Name)' : fk}
                                              </option>
                                            ))}
                                            {varFieldTokens.length > 0 && (
                                              <optgroup label="Dynamic Variable Field">
                                                {varFieldTokens.map((vt) => (
                                                  <option key={vt} value={vt}>
                                                    {vt}
                                                  </option>
                                                ))}
                                              </optgroup>
                                            )}
                                          </select>
                                        </div>

                                        <div>
                                          <label
                                            htmlFor={`insp-table-col-label-${colIdx}`}
                                            className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5"
                                          >
                                            Column Header
                                          </label>
                                          <input
                                            id={`insp-table-col-label-${colIdx}`}
                                            data-testid={`insp-table-col-label-${colIdx}`}
                                            type="text"
                                            value={col.label}
                                            onChange={(e) => {
                                              const nextCols = tableCols.map((c, i) =>
                                                i === colIdx ? { ...c, label: e.target.value } : c,
                                              );
                                              updateCols(nextCols);
                                            }}
                                            className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs"
                                          />
                                        </div>
                                      </div>

                                      <div className="grid grid-cols-2 gap-1.5">
                                        <div>
                                          <label
                                            htmlFor={`insp-table-col-fmt-${colIdx}`}
                                            className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5"
                                          >
                                            Format
                                          </label>
                                          <select
                                            id={`insp-table-col-fmt-${colIdx}`}
                                            data-testid={`insp-table-col-fmt-${colIdx}`}
                                            value={col.format ?? 'text'}
                                            onChange={(e) => {
                                              const nextFmt = e.target.value as 'text' | 'number' | 'money' | 'date';
                                              const nextCols = tableCols.map((c, i) =>
                                                i === colIdx ? { ...c, format: nextFmt } : c,
                                              );
                                              updateCols(nextCols);
                                            }}
                                            className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs"
                                          >
                                            <option value="text">Text</option>
                                            <option value="number">Number (1,234)</option>
                                            <option value="money">Money ($ / Rp)</option>
                                            <option value="date">Date</option>
                                          </select>
                                        </div>
                                        <div>
                                          <label
                                            htmlFor={`insp-table-col-align-${colIdx}`}
                                            className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5"
                                          >
                                            Align
                                          </label>
                                          <select
                                            id={`insp-table-col-align-${colIdx}`}
                                            value={col.align ?? 'left'}
                                            onChange={(e) => {
                                              const nextAlign = e.target.value as 'left' | 'right';
                                              const nextCols = tableCols.map((c, i) =>
                                                i === colIdx ? { ...c, align: nextAlign } : c,
                                              );
                                              updateCols(nextCols);
                                            }}
                                            className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs"
                                          >
                                            <option value="left">Left</option>
                                            <option value="right">Right</option>
                                          </select>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Row Photo Thumbnail next to Name */}
                            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-3 space-y-2.5">
                              <div>
                                <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                                  Row Photo Thumbnail (Optional)
                                </div>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                                  Show a small member/item photo beside the first column (Name) in each table row.
                                </p>
                              </div>

                              <div>
                                <label
                                  htmlFor="insp-table-thumb-key"
                                  className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1"
                                >
                                  Photo Field
                                </label>
                                <select
                                  id="insp-table-thumb-key"
                                  data-testid="insp-table-thumb-key"
                                  value={selectedWidget.props.itemImageKey ?? ''}
                                  onChange={(e) =>
                                    updateSelectedWidget((w) => ({
                                      ...w,
                                      props: {
                                        ...w.props,
                                        itemImageKey: e.target.value,
                                      },
                                    }))
                                  }
                                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                                >
                                  <option value="">None (No thumbnail)</option>
                                  {Array.from(
                                    new Set([
                                      ...(selectedWidget.props.itemImageKey
                                        ? [selectedWidget.props.itemImageKey]
                                        : []),
                                      ...availableTableFields.filter((f) => f !== '_sourceArray'),
                                    ]),
                                  ).map((fk) => (
                                    <option key={fk} value={fk}>
                                      {fk}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              {Boolean((selectedWidget.props.itemImageKey ?? '').trim()) && (
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <label
                                      htmlFor="insp-table-thumb-orient"
                                      className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1"
                                    >
                                      Thumbnail Display
                                    </label>
                                    <select
                                      id="insp-table-thumb-orient"
                                      data-testid="insp-table-thumb-orient"
                                      value={selectedWidget.props.imageOrientation ?? 'square'}
                                      onChange={(e) =>
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: {
                                            ...w.props,
                                            imageOrientation: e.target.value as ImageOrientation,
                                          },
                                        }))
                                      }
                                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                                    >
                                      <option value="portrait">Portrait (3:4)</option>
                                      <option value="landscape">Landscape (16:9)</option>
                                      <option value="square">Square (1:1)</option>
                                    </select>
                                  </div>

                                  <div>
                                    <label
                                      htmlFor="insp-table-thumb-rounded"
                                      className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1"
                                    >
                                      Rounded Image Corners
                                    </label>
                                    <select
                                      id="insp-table-thumb-rounded"
                                      data-testid="insp-table-thumb-rounded"
                                      value={selectedWidget.props.rounded ?? 'md'}
                                      onChange={(e) =>
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: {
                                            ...w.props,
                                            rounded: e.target.value as 'none' | 'md' | 'xl' | 'full',
                                          },
                                        }))
                                      }
                                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                                    >
                                      <option value="none">Square (None)</option>
                                      <option value="md">Medium Rounded</option>
                                      <option value="xl">Extra Rounded</option>
                                      <option value="full">Circle / Full</option>
                                    </select>
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Leaderboard Sort & Top-N Limit */}
                            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-3 space-y-2.5">
                              <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                                Leaderboard Sort &amp; Top-N Limit
                              </div>
                              <div className="grid grid-cols-1 gap-2">
                                <div>
                                  <div className="flex items-center justify-between gap-2 mb-1">
                                    <label
                                      htmlFor="insp-table-sort-key"
                                      className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400"
                                    >
                                      Sort By Field (Static or Variable)
                                    </label>
                                    <InsertVariableButton
                                      project={project}
                                      compact
                                      label="Use Var"
                                      ariaLabel="Pick variable for Sort By Field"
                                      testId="insp-table-sort-key-var-btn"
                                      onInsert={(token) =>
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: {
                                            ...w.props,
                                            sortByKey: token,
                                            sortDirection: w.props.sortDirection ?? 'desc',
                                          },
                                        }))
                                      }
                                    />
                                  </div>
                                  <input
                                    id="insp-table-sort-key"
                                    data-testid="insp-table-sort-key"
                                    type="text"
                                    list={availableTableFields.length > 0 ? 'insp-table-array-fields' : undefined}
                                    placeholder="e.g. fans, score, or {{variables.sortBy}}"
                                    value={selectedWidget.props.sortByKey ?? ''}
                                    onChange={(e) => {
                                      const nextSort = e.target.value;
                                      const trimmedSort = nextSort.trim();
                                      updateSelectedWidget((w) => {
                                        const curCols = w.props.tableColumns ?? [];
                                        const hasScoreField = availableTableFields.includes('score');
                                        const isDynamicVar =
                                          trimmedSort.includes('{{') ||
                                          trimmedSort.startsWith('variables.') ||
                                          trimmedSort.startsWith('dictionaries.');
                                        const shouldSyncScoreCol =
                                          !isDynamicVar &&
                                          Boolean(trimmedSort) &&
                                          availableTableFields.includes(trimmedSort) &&
                                          !hasScoreField &&
                                          curCols.some((c) => c.key === 'score');
                                        return {
                                          ...w,
                                          props: {
                                            ...w.props,
                                            sortByKey: nextSort,
                                            sortDirection: w.props.sortDirection ?? 'desc',
                                            ...(shouldSyncScoreCol
                                              ? {
                                                  tableColumns: curCols.map((c) =>
                                                    c.key === 'score' ? { ...c, key: trimmedSort } : c,
                                                  ),
                                                }
                                              : {}),
                                          },
                                        };
                                      });
                                    }}
                                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-mono"
                                  />
                                  {(() => {
                                    const rawSort = (selectedWidget.props.sortByKey ?? '').trim();
                                    const isDyn =
                                      rawSort.includes('{{') ||
                                      rawSort.startsWith('variables.') ||
                                      rawSort.startsWith('dictionaries.');
                                    const resolvedPreview = isDyn
                                      ? resolveDynamicSortFieldFromData(rawSort, project.data)
                                      : '';
                                    return (
                                      <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                                        {isDyn ? (
                                          <>
                                            Live variable sort — current value:{' '}
                                            <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                                              {resolvedPreview || '(empty)'}
                                            </span>
                                            . Changing this variable from a Dropdown re-sorts immediately.
                                          </>
                                        ) : (
                                          <>
                                            Type a field name or click <strong>Use Var</strong> (e.g.{' '}
                                            <span className="font-mono">{'{{variables.sortBy}}'}</span>) to re-sort automatically from a Dropdown.
                                          </>
                                        )}
                                      </p>
                                    );
                                  })()}
                                </div>
                                <div>
                                  <div className="flex items-center justify-between gap-2 mb-1">
                                    <label
                                      htmlFor="insp-table-sort-dir"
                                      className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400"
                                    >
                                      Direction (Static or Variable)
                                    </label>
                                    <InsertVariableButton
                                      project={project}
                                      compact
                                      label="Use Var"
                                      ariaLabel="Pick variable for Table Sort Direction"
                                      testId="insp-table-sort-dir-var-btn"
                                      onInsert={(token) =>
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: { ...w.props, sortDirection: token },
                                        }))
                                      }
                                    />
                                  </div>
                                  {isDynamicSortExpression(selectedWidget.props.sortDirection) ? (
                                    <div className="space-y-1">
                                      <div className="flex items-center gap-1">
                                        <input
                                          id="insp-table-sort-dir"
                                          data-testid="insp-table-sort-dir-var-input"
                                          type="text"
                                          placeholder="{{variables.sortDir}} (asc / desc)"
                                          value={selectedWidget.props.sortDirection ?? ''}
                                          onChange={(e) =>
                                            updateSelectedWidget((w) => ({
                                              ...w,
                                              props: { ...w.props, sortDirection: e.target.value },
                                            }))
                                          }
                                          className="flex-1 min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-xs font-mono"
                                        />
                                        <button
                                          type="button"
                                          onClick={() =>
                                            updateSelectedWidget((w) => ({
                                              ...w,
                                              props: { ...w.props, sortDirection: 'desc' },
                                            }))
                                          }
                                          className="shrink-0 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-1.5 py-1 text-[10px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                                        >
                                          Preset
                                        </button>
                                      </div>
                                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                        Live direction:{' '}
                                        <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                                          {resolveDynamicSortDirectionFromData(
                                            selectedWidget.props.sortDirection,
                                            selectedWidget.props.sortByKey,
                                            selectedWidget.type,
                                            project.data,
                                          )}
                                        </span>
                                      </p>
                                    </div>
                                  ) : (
                                    <select
                                      id="insp-table-sort-dir"
                                      value={selectedWidget.props.sortDirection ?? 'desc'}
                                      onChange={(e) => {
                                        if (e.target.value === '__custom_var__') {
                                          updateSelectedWidget((w) => ({
                                            ...w,
                                            props: { ...w.props, sortDirection: '{{variables.sortDir}}' },
                                          }));
                                          return;
                                        }
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: { ...w.props, sortDirection: e.target.value as 'asc' | 'desc' },
                                        }));
                                      }}
                                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-xs"
                                    >
                                      <option value="desc">High → Low / Z → A</option>
                                      <option value="asc">Low → High / A → Z</option>
                                      <option value="__custom_var__">Use Variable / Expression…</option>
                                    </select>
                                  )}
                                </div>
                              </div>
                              <div>
                                <label
                                  htmlFor="insp-table-max-items"
                                  className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1"
                                >
                                  Max Rows / Top N Limit (Optional)
                                </label>
                                <input
                                  id="insp-table-max-items"
                                  data-testid="insp-list-max-items"
                                  type="number"
                                  min={0}
                                  placeholder="All rows (leave blank or 0)"
                                  value={selectedWidget.props.maxItems ?? ''}
                                  onChange={(e) => {
                                    const n = Number(e.target.value);
                                    updateSelectedWidget((w) => ({
                                      ...w,
                                      props: { ...w.props, maxItems: n > 0 ? Math.floor(n) : undefined },
                                    }));
                                  }}
                                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs tabular-nums"
                                />
                              </div>

                              {/* Table Search, Multi-Filter & Pagination */}
                              <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-2.5">
                                <div>
                                  <label
                                    htmlFor="insp-table-exclude-array"
                                    className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1"
                                  >
                                    Exclude Items Already in Array (Optional)
                                  </label>
                                  <select
                                    id="insp-table-exclude-array"
                                    data-testid="insp-table-exclude-array"
                                    value={selectedWidget.props.excludeArrayName ?? ''}
                                    onChange={(e) =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: { ...w.props, excludeArrayName: e.target.value || undefined },
                                      }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                                  >
                                    <option value="">None (Show all matching rows)</option>
                                    {arrayNames.map((name) => (
                                      <option key={name} value={name}>
                                        Hide rows in arrays.{name}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    data-testid="insp-table-show-search"
                                    checked={Boolean(selectedWidget.props.showSearchBar)}
                                    onChange={(e) =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: { ...w.props, showSearchBar: e.target.checked },
                                      }))
                                    }
                                  />
                                  Show Built-In Live Search Bar
                                </label>
                                {selectedWidget.props.showSearchBar && (
                                  <input
                                    type="text"
                                    aria-label="Table search placeholder"
                                    placeholder="Search placeholder (e.g. Search rows...)"
                                    value={selectedWidget.props.searchPlaceholder ?? ''}
                                    onChange={(e) =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: { ...w.props, searchPlaceholder: e.target.value || undefined },
                                      }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                                  />
                                )}
                                <div className="flex items-center gap-1">
                                  <input
                                    type="text"
                                    aria-label="Table variable search query"
                                    placeholder="Or bind search variable (e.g. {{variables.searchQuery}})"
                                    value={selectedWidget.props.searchExpr ?? ''}
                                    onChange={(e) =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: { ...w.props, searchExpr: e.target.value || undefined },
                                      }))
                                    }
                                    className="flex-1 min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-xs font-mono"
                                  />
                                  <InsertVariableButton
                                    project={project}
                                    compact
                                    label="Var"
                                    ariaLabel="Pick variable for table search"
                                    onInsert={(tok) =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: { ...w.props, searchExpr: tok },
                                      }))
                                    }
                                  />
                                </div>
                                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    data-testid="insp-table-pagination-toggle"
                                    checked={Boolean(selectedWidget.props.paginationEnabled)}
                                    onChange={(e) =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: {
                                          ...w.props,
                                          paginationEnabled: e.target.checked,
                                          pageSize: w.props.pageSize ?? 12,
                                          paginationStyle: w.props.paginationStyle ?? 'pages',
                                        },
                                      }))
                                    }
                                  />
                                  Enable Pagination / Load More
                                </label>
                                {selectedWidget.props.paginationEnabled && (
                                  <div className="grid grid-cols-2 gap-2">
                                    <div>
                                      <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                                        Rows Per Page
                                      </label>
                                      <input
                                        type="number"
                                        min={1}
                                        max={200}
                                        value={selectedWidget.props.pageSize ?? 12}
                                        onChange={(e) =>
                                          updateSelectedWidget((w) => ({
                                            ...w,
                                            props: {
                                              ...w.props,
                                              pageSize: Math.max(1, Math.min(200, Math.round(Number(e.target.value) || 12))),
                                            },
                                          }))
                                        }
                                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-xs tabular-nums"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                                        Pager Style
                                      </label>
                                      <select
                                        value={selectedWidget.props.paginationStyle ?? 'pages'}
                                        onChange={(e) =>
                                          updateSelectedWidget((w) => ({
                                            ...w,
                                            props: {
                                              ...w.props,
                                              paginationStyle: e.target.value as 'pages' | 'load_more',
                                            },
                                          }))
                                        }
                                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-xs"
                                      >
                                        <option value="pages">Prev / Next Pages</option>
                                        <option value="load_more">Load More Button</option>
                                      </select>
                                    </div>
                                  </div>
                                )}
                              </div>

                              {/* Clickable Table Row Quick Action */}
                              <div
                                data-testid="insp-table-row-click-card"
                                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 space-y-2.5"
                              >
                                <div className={INSPECTOR_SECTION_HEADING}>
                                  When a Table Row is Clicked (Quick Link)
                                </div>
                                <div>
                                  <label
                                    htmlFor="insp-table-click-scene"
                                    className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                                  >
                                    Open Scene on Row Click
                                  </label>
                                  <select
                                    id="insp-table-click-scene"
                                    data-testid="insp-table-click-scene"
                                    value={selectedWidget.props.clickNavigateSceneId ?? ''}
                                    onChange={(e) => {
                                      const nextSceneId = e.target.value || undefined;
                                      const tableArraySlug =
                                        (selectedWidget.props.dataSource || 'row')
                                          .replace(/^arrays\./, '')
                                          .replace(/[^a-zA-Z0-9_]/g, '_') || 'row';
                                      const defaultVar =
                                        selectedWidget.props.clickSaveToVariable ||
                                        (nextSceneId ? `selected_${tableArraySlug}_id` : undefined);
                                      if (defaultVar && !(defaultVar in project.data.variables)) {
                                        onUpdateProject((prev) => ({
                                          ...prev,
                                          data: {
                                            ...prev.data,
                                            variables: {
                                              ...prev.data.variables,
                                              [defaultVar]: '',
                                            },
                                          },
                                        }));
                                      }
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: {
                                          ...w.props,
                                          clickNavigateSceneId: nextSceneId,
                                          clickSaveToVariable: defaultVar,
                                          clickSaveField: w.props.clickSaveField || 'id',
                                        },
                                      }));
                                    }}
                                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                                  >
                                    <option value="">Stay on current scene (Event Sheet / Variable only)</option>
                                    {project.scenes.map((sc) => (
                                      <option key={sc.id} value={sc.id}>
                                        Go to: {sc.name}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <label
                                      htmlFor="insp-table-click-field"
                                      className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]"
                                    >
                                      Save Row Field
                                    </label>
                                    <select
                                      id="insp-table-click-field"
                                      data-testid="insp-table-click-field"
                                      value={selectedWidget.props.clickSaveField ?? 'id'}
                                      onChange={(e) =>
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: { ...w.props, clickSaveField: e.target.value },
                                        }))
                                      }
                                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                                    >
                                      {(availableTableFields.length > 0 ? availableTableFields : ['id', 'name']).map(
                                        (fk) => (
                                          <option key={fk} value={fk}>
                                            {fk}
                                          </option>
                                        ),
                                      )}
                                    </select>
                                  </div>
                                  <div>
                                    <label
                                      htmlFor="insp-table-click-var"
                                      className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]"
                                    >
                                      Into Variable
                                    </label>
                                    <input
                                      id="insp-table-click-var"
                                      data-testid="insp-table-click-var"
                                      type="text"
                                      placeholder="e.g. selectedRowId"
                                      value={selectedWidget.props.clickSaveToVariable ?? ''}
                                      onChange={(e) => {
                                        const cleanVar = e.target.value.replace(/[^a-zA-Z0-9_]/g, '');
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: {
                                            ...w.props,
                                            clickSaveToVariable: cleanVar || undefined,
                                          },
                                        }));
                                      }}
                                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                                    />
                                  </div>
                                </div>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                  Clicking any row also triggers <strong>On Data List / Table Row Click</strong> events with <code className="font-mono">@clickedItem</code>.
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })()}

                      {(selectedWidget.type === 'data_list' || selectedWidget.type === 'item_grid') && (
                        <>
                          {nonIdFieldKeys.length > 0 && (
                            <datalist id="insp-bound-array-fields">
                              {nonIdFieldKeys.map((fk) => (
                                <option key={fk} value={fk} />
                              ))}
                            </datalist>
                          )}
                          <div>
                            <label
                              htmlFor="insp-list-title-key"
                              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                            >
                              Item Title Field Key
                            </label>
                            <input
                              id="insp-list-title-key"
                              type="text"
                              list={nonIdFieldKeys.length > 0 ? 'insp-bound-array-fields' : undefined}
                              value={selectedWidget.props.itemTitleKey ?? 'name'}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, itemTitleKey: e.target.value },
                                }))
                              }
                              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-mono"
                            />
                          </div>

                          {selectedWidget.type === 'item_grid' ? (
                            <>
                              {(() => {
                                const rawGridLayout = selectedWidget.props.itemLayout ?? 'card';
                                const gridPresets = ['card', 'portrait_card', 'wide_photo_bars'];
                                const isGridPreset = gridPresets.includes(rawGridLayout);
                                return (
                              <div className="grid grid-cols-2 gap-2">
                                <div className={isGridPreset ? '' : 'col-span-2'}>
                                  <div className="flex items-center justify-between gap-1 mb-1">
                                    <label
                                      htmlFor="insp-grid-layout"
                                      className="block font-semibold text-slate-700 dark:text-slate-300"
                                    >
                                      Card Style
                                    </label>
                                    <InsertVariableButton
                                      project={project}
                                      compact
                                      label="Use Var"
                                      ariaLabel="Pick variable for Item Grid Card Style"
                                      testId="insp-grid-layout-var-btn"
                                      onInsert={(token) =>
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: { ...w.props, itemLayout: token },
                                        }))
                                      }
                                    />
                                  </div>
                                  {(() => {
                                    if (isGridPreset) {
                                      return (
                                        <select
                                          id="insp-grid-layout"
                                          data-testid="insp-grid-layout"
                                          value={rawGridLayout}
                                          onChange={(e) => {
                                            if (e.target.value === '__custom_var__') {
                                              updateSelectedWidget((w) => ({
                                                ...w,
                                                props: { ...w.props, itemLayout: '{{variables.cardStyle}}' },
                                              }));
                                              return;
                                            }
                                            const nextLayout = e.target.value as
                                              | 'card'
                                              | 'portrait_card'
                                              | 'wide_photo_bars';
                                            updateSelectedWidget((w) => ({
                                              ...w,
                                              props: {
                                                ...w.props,
                                                itemLayout: nextLayout,
                                                ...(nextLayout === 'portrait_card'
                                                  ? {
                                                      imageOrientation: 'portrait',
                                                      imagePosition: w.props.imagePosition ?? 'top',
                                                      hoverEffect: w.props.hoverEffect ?? 'lift_zoom',
                                                    }
                                                  : nextLayout === 'wide_photo_bars'
                                                    ? {
                                                        imageOrientation: 'landscape',
                                                        imagePosition: w.props.imagePosition ?? 'top',
                                                        hoverEffect: w.props.hoverEffect ?? 'lift_zoom',
                                                      }
                                                    : {}),
                                              },
                                            }));
                                          }}
                                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                                        >
                                          <option value="card">Compact Icon Tile</option>
                                          <option value="portrait_card">Portrait Photo Card</option>
                                          <option value="wide_photo_bars">Photo Banner + Label Bars</option>
                                          <option value="__custom_var__">Use Variable / Write Expression…</option>
                                        </select>
                                      );
                                    }
                                    const resolvedGridPreview = resolveDynamicCardLayoutFromData(
                                      rawGridLayout,
                                      project.data,
                                      'card',
                                    );
                                    return (
                                      <div className="space-y-1">
                                        <div className="flex items-center gap-1">
                                          <input
                                            id="insp-grid-layout"
                                            data-testid="insp-grid-layout-var-input"
                                            type="text"
                                            placeholder="{{variables.cardStyle}}"
                                            value={rawGridLayout}
                                            onChange={(e) =>
                                              updateSelectedWidget((w) => ({
                                                ...w,
                                                props: { ...w.props, itemLayout: e.target.value },
                                              }))
                                            }
                                            className="flex-1 min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-xs font-mono"
                                          />
                                          <button
                                            type="button"
                                            data-testid="insp-grid-layout-preset-btn"
                                            onClick={() =>
                                              updateSelectedWidget((w) => ({
                                                ...w,
                                                props: { ...w.props, itemLayout: 'card' },
                                              }))
                                            }
                                            className="shrink-0 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-1.5 py-1 text-[10px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                                          >
                                            Preset
                                          </button>
                                        </div>
                                        <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                                          Live style:{' '}
                                          <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                                            {resolvedGridPreview}
                                          </span>
                                        </p>
                                      </div>
                                    );
                                  })()}
                                </div>
                                <div className={isGridPreset && isValidCardColumnsPreset(selectedWidget.props.itemColumns ?? 4) ? '' : 'col-span-2'}>
                                  <div className="flex items-center justify-between gap-1 mb-1">
                                    <label
                                      htmlFor="insp-grid-cols"
                                      className="block font-semibold text-slate-700 dark:text-slate-300"
                                    >
                                      Columns
                                    </label>
                                    <InsertVariableButton
                                      project={project}
                                      compact
                                      label="Use Var"
                                      ariaLabel="Pick variable for Item Grid Columns"
                                      testId="insp-grid-cols-var-btn"
                                      onInsert={(token) =>
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: { ...w.props, itemColumns: token },
                                        }))
                                      }
                                    />
                                  </div>
                                  {(() => {
                                    const rawCols = selectedWidget.props.itemColumns ?? 4;
                                    const isDynCols = isDynamicCardColumnsExpr(rawCols);
                                    if (!isDynCols) {
                                      return (
                                        <select
                                          id="insp-grid-cols"
                                          data-testid="insp-grid-cols"
                                          value={parseColumnCountValue(rawCols, 9) ?? 4}
                                          onChange={(e) => {
                                            if (e.target.value === '__custom_var__') {
                                              updateSelectedWidget((w) => ({
                                                ...w,
                                                props: { ...w.props, itemColumns: '{{variables.gridColumns}}' },
                                              }));
                                              return;
                                            }
                                            updateSelectedWidget((w) => ({
                                              ...w,
                                              props: { ...w.props, itemColumns: Number(e.target.value) || 4 },
                                            }));
                                          }}
                                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs tabular-nums"
                                        >
                                          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((c) => (
                                            <option key={c} value={c}>
                                              {c} {c === 1 ? 'Column' : 'Columns'}
                                            </option>
                                          ))}
                                          <option value="__custom_var__">Use Variable / Write Expression…</option>
                                        </select>
                                      );
                                    }
                                    const resolvedCols = resolveDynamicCardColumnsFromData(rawCols, project.data, 9);
                                    return (
                                      <div className="space-y-1">
                                        <div className="flex items-center gap-1">
                                          <input
                                            id="insp-grid-cols"
                                            data-testid="insp-grid-cols-var-input"
                                            type="text"
                                            placeholder="e.g. {{variables.gridColumns}}"
                                            value={String(rawCols)}
                                            onChange={(e) =>
                                              updateSelectedWidget((w) => ({
                                                ...w,
                                                props: { ...w.props, itemColumns: e.target.value },
                                              }))
                                            }
                                            className="flex-1 min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-xs font-mono"
                                          />
                                          <button
                                            type="button"
                                            data-testid="insp-grid-cols-preset-btn"
                                            onClick={() =>
                                              updateSelectedWidget((w) => ({
                                                ...w,
                                                props: { ...w.props, itemColumns: 4 },
                                              }))
                                            }
                                            className="shrink-0 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-1.5 py-1 text-[10px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                                          >
                                            Preset
                                          </button>
                                        </div>
                                        <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                                          Live columns:{' '}
                                          <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                                            {resolvedCols ?? 'auto'}
                                          </span>{' '}
                                          · Valid: 1–9
                                        </p>
                                      </div>
                                    );
                                  })()}
                                </div>
                              </div>
                                );
                              })()}

                              <div>
                                <span className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                  Card Alignment
                                </span>
                                <div
                                  role="radiogroup"
                                  aria-label="Item grid card alignment"
                                  className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 p-1 border border-slate-200 dark:border-slate-700"
                                >
                                  {(
                                    [
                                      ['left', 'Left'],
                                      ['center', 'Center'],
                                      ['right', 'Right'],
                                    ] as const
                                  ).map(([alignId, alignLabel]) => {
                                    const active = (selectedWidget.props.dataListAlign ?? 'left') === alignId;
                                    return (
                                      <button
                                        key={alignId}
                                        type="button"
                                        role="radio"
                                        aria-checked={active}
                                        data-testid={`insp-itemgrid-align-${alignId}`}
                                        onClick={() =>
                                          updateSelectedWidget((w) => ({
                                            ...w,
                                            props: { ...w.props, dataListAlign: alignId },
                                          }))
                                        }
                                        className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                                          active
                                            ? 'bg-blue-600 text-white shadow-xs'
                                            : 'text-slate-700 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-700'
                                        }`}
                                      >
                                        {alignLabel}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              <div>
                                <div className="flex items-center justify-between mb-1">
                                  <label
                                    htmlFor="insp-grid-card-bg"
                                    className="block font-semibold text-slate-700 dark:text-slate-300"
                                  >
                                    Card Background Color
                                  </label>
                                  {selectedWidget.props.itemCardBgColor && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: { ...w.props, itemCardBgColor: '' },
                                        }))
                                      }
                                      className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                                    >
                                      Reset
                                    </button>
                                  )}
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="color"
                                    aria-label="Pick card background color"
                                      value={
                                        /^#[0-9a-f]{6}$/i.test(selectedWidget.props.itemCardBgColor ?? '')
                                          ? selectedWidget.props.itemCardBgColor
                                          : resolveDynamicCardLayoutFromData(selectedWidget.props.itemLayout, project.data, 'card') === 'wide_photo_bars'
                                            ? '#24262b'
                                            : '#1e293b'
                                      }
                                      onChange={(e) =>
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: { ...w.props, itemCardBgColor: e.target.value },
                                        }))
                                      }
                                      className="h-7 w-8 rounded border border-slate-300 dark:border-slate-700 bg-transparent cursor-pointer shrink-0"
                                    />
                                    <input
                                      id="insp-grid-card-bg"
                                      data-testid="insp-grid-card-bg"
                                      type="text"
                                      placeholder={
                                        resolveDynamicCardLayoutFromData(selectedWidget.props.itemLayout, project.data, 'card') === 'wide_photo_bars'
                                          ? 'Default (#24262b bars)'
                                          : 'Theme Default'
                                      }
                                      value={selectedWidget.props.itemCardBgColor ?? ''}
                                      onChange={(e) =>
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: { ...w.props, itemCardBgColor: e.target.value },
                                        }))
                                      }
                                      className="flex-1 min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1 text-xs font-mono"
                                    />
                                  </div>
                                </div>

                                <div>
                                  <label
                                    htmlFor="insp-grid-hover-effect"
                                    className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                                  >
                                    Hover Animation
                                  </label>
                                  <select
                                    id="insp-grid-hover-effect"
                                    data-testid="insp-grid-hover-effect"
                                    value={
                                      selectedWidget.props.hoverEffect ??
                                      (resolveDynamicCardLayoutFromData(selectedWidget.props.itemLayout, project.data, 'card') === 'portrait_card' ? 'lift_zoom' : 'none')
                                    }
                                  onChange={(e) =>
                                    updateSelectedWidget((w) => ({
                                      ...w,
                                      props: { ...w.props, hoverEffect: e.target.value as HoverAnimationType },
                                    }))
                                  }
                                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                                >
                                  {HOVER_ANIMATION_OPTIONS.map((opt) => (
                                    <option key={opt.id} value={opt.id}>
                                      {opt.label}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <label
                                    htmlFor="insp-list-image-key"
                                    className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                                  >
                                    Image Key
                                  </label>
                                  <input
                                    id="insp-list-image-key"
                                    data-testid="insp-data-list-image-key"
                                    type="text"
                                    list={nonIdFieldKeys.length > 0 ? 'insp-bound-array-fields' : undefined}
                                    value={selectedWidget.props.itemImageKey ?? 'photo'}
                                    onChange={(e) =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: { ...w.props, itemImageKey: e.target.value },
                                      }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-mono"
                                  />
                                </div>
                                <div>
                                  <label
                                    htmlFor="insp-list-qty-key"
                                    className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                                  >
                                    Quantity Key
                                  </label>
                                  <input
                                    id="insp-list-qty-key"
                                    type="text"
                                    list={nonIdFieldKeys.length > 0 ? 'insp-bound-array-fields' : undefined}
                                    value={selectedWidget.props.itemQtyKey ?? 'qty'}
                                    onChange={(e) =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: { ...w.props, itemQtyKey: e.target.value },
                                      }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-mono"
                                  />
                                </div>
                              </div>

                              {resolveDynamicCardLayoutFromData(selectedWidget.props.itemLayout, project.data, 'card') === 'portrait_card' && (
                                <div className="space-y-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-2.5">
                                  <div className="grid grid-cols-2 gap-2">
                                    <div>
                                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                        Badge / Tag Key
                                      </label>
                                      <input
                                        type="text"
                                        list={nonIdFieldKeys.length > 0 ? 'insp-bound-array-fields' : undefined}
                                        placeholder="e.g. group or rarity"
                                        value={selectedWidget.props.itemBadgeKey ?? ''}
                                        onChange={(e) =>
                                          updateSelectedWidget((w) => ({
                                            ...w,
                                            props: { ...w.props, itemBadgeKey: e.target.value },
                                          }))
                                        }
                                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1 text-xs font-mono"
                                      />
                                    </div>
                                    <div>
                                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                        Meta / Date Key
                                      </label>
                                      <input
                                        type="text"
                                        list={nonIdFieldKeys.length > 0 ? 'insp-bound-array-fields' : undefined}
                                        placeholder="e.g. date or role"
                                        value={selectedWidget.props.itemMetaKey ?? ''}
                                        onChange={(e) =>
                                          updateSelectedWidget((w) => ({
                                            ...w,
                                            props: { ...w.props, itemMetaKey: e.target.value },
                                          }))
                                        }
                                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1 text-xs font-mono"
                                      />
                                    </div>
                                  </div>
                                  <div className="grid grid-cols-2 gap-2">
                                    <div>
                                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                        Subtitle / Excerpt Key
                                      </label>
                                      <input
                                        type="text"
                                        list={nonIdFieldKeys.length > 0 ? 'insp-bound-array-fields' : undefined}
                                        placeholder="e.g. bio or description"
                                        value={selectedWidget.props.itemSubtitleKey ?? ''}
                                        onChange={(e) =>
                                          updateSelectedWidget((w) => ({
                                            ...w,
                                            props: { ...w.props, itemSubtitleKey: e.target.value },
                                          }))
                                        }
                                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1 text-xs font-mono"
                                      />
                                    </div>
                                    <div>
                                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                        Action Link Text
                                      </label>
                                      <input
                                        type="text"
                                        placeholder="View Details"
                                        value={selectedWidget.props.itemActionLabel ?? 'View Details'}
                                        onChange={(e) =>
                                          updateSelectedWidget((w) => ({
                                            ...w,
                                            props: { ...w.props, itemActionLabel: e.target.value },
                                          }))
                                        }
                                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1 text-xs"
                                      />
                                    </div>
                                  </div>
                                  <div>
                                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                      Card Text Align
                                    </label>
                                    <div className="grid grid-cols-3 gap-1">
                                      {(['left', 'center', 'right'] as const).map((al) => {
                                        const active = (selectedWidget.props.textAlign ?? 'left') === al;
                                        return (
                                          <button
                                            key={al}
                                            type="button"
                                            data-testid={`insp-grid-portrait-align-${al}`}
                                            onClick={() =>
                                              updateSelectedWidget((w) => ({
                                                ...w,
                                                props: { ...w.props, textAlign: al },
                                              }))
                                            }
                                            className={`px-2 py-1 rounded-md border text-[11px] font-semibold capitalize transition-colors cursor-pointer ${
                                              active
                                                ? 'border-blue-500 bg-blue-500/15 text-blue-600 dark:text-blue-400'
                                                : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                                            }`}
                                          >
                                            {al}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>
                                </div>
                              )}

                              <ImageDisplayControls
                                orientation={selectedWidget.props.imageOrientation ?? 'square'}
                                rounded={selectedWidget.props.rounded ?? 'md'}
                                imageFit={selectedWidget.props.imageFit ?? 'cover'}
                                imagePosition={selectedWidget.props.imagePosition ?? 'center'}
                                imageWidth={selectedWidget.props.imageWidth}
                                imageHeight={selectedWidget.props.imageHeight}
                                defaultSizeHint="automatic grid thumbnail size"
                                onChangeOrientation={(val) =>
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: { ...w.props, imageOrientation: val },
                                  }))
                                }
                                onChangeRounded={(val) =>
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: { ...w.props, rounded: val },
                                  }))
                                }
                                onChangeFit={(val) =>
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: { ...w.props, imageFit: val },
                                  }))
                                }
                                onChangePosition={(val) =>
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: { ...w.props, imagePosition: val },
                                  }))
                                }
                                onChangeSize={(patch) =>
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: { ...w.props, ...patch },
                                  }))
                                }
                              />
                            </>
                          ) : (
                            <>
                              <div>
                                <div className="flex items-center justify-between mb-1">
                                  <label
                                    htmlFor="insp-list-image-key"
                                    className="font-semibold text-slate-700 dark:text-slate-300"
                                  >
                                    Image Key (Thumbnail / Logo)
                                  </label>
                                  {selectedWidget.props.itemImageKey && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: { ...w.props, itemImageKey: '' },
                                        }))
                                      }
                                      className="text-[10px] font-medium text-slate-400 hover:text-rose-500 cursor-pointer"
                                    >
                                      Clear
                                    </button>
                                  )}
                                </div>
                                <input
                                  id="insp-list-image-key"
                                  data-testid="insp-data-list-image-key"
                                  type="text"
                                  list={nonIdFieldKeys.length > 0 ? 'insp-bound-array-fields' : undefined}
                                  placeholder="e.g. logoImage or photo"
                                  value={selectedWidget.props.itemImageKey ?? ''}
                                  onChange={(e) =>
                                    updateSelectedWidget((w) => ({
                                      ...w,
                                      props: { ...w.props, itemImageKey: e.target.value },
                                    }))
                                  }
                                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-mono"
                                />
                                {nonIdFieldKeys.length > 0 && (
                                  <div className="mt-1.5 flex flex-wrap items-center gap-1">
                                    <span className="text-[10px] text-slate-500 dark:text-slate-400">Fields:</span>
                                    {nonIdFieldKeys.map((fk) => {
                                      const active = (selectedWidget.props.itemImageKey ?? '').trim() === fk;
                                      return (
                                        <button
                                          key={fk}
                                          type="button"
                                          data-testid={`pick-image-key-${fk}`}
                                          onClick={() =>
                                            updateSelectedWidget((w) => ({
                                              ...w,
                                              props: { ...w.props, itemImageKey: fk },
                                            }))
                                          }
                                          className={`px-1.5 py-0.5 rounded border text-[10px] font-mono transition-colors cursor-pointer ${
                                            active
                                              ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 font-semibold'
                                              : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-blue-400'
                                          }`}
                                        >
                                          {fk}
                                        </button>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>

                              <ImageDisplayControls
                                orientation={selectedWidget.props.imageOrientation ?? 'square'}
                                rounded={selectedWidget.props.rounded ?? 'md'}
                                imageFit={selectedWidget.props.imageFit ?? 'cover'}
                                imagePosition={selectedWidget.props.imagePosition ?? 'center'}
                                imageWidth={selectedWidget.props.imageWidth}
                                imageHeight={selectedWidget.props.imageHeight}
                                defaultSizeHint="automatic list thumbnail size"
                                onChangeOrientation={(val) =>
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: { ...w.props, imageOrientation: val },
                                  }))
                                }
                                onChangeRounded={(val) =>
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: { ...w.props, rounded: val },
                                  }))
                                }
                                onChangeFit={(val) =>
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: { ...w.props, imageFit: val },
                                  }))
                                }
                                onChangePosition={(val) =>
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: { ...w.props, imagePosition: val },
                                  }))
                                }
                                onChangeSize={(patch) =>
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: { ...w.props, ...patch },
                                  }))
                                }
                              />

                              {(() => {
                                const rawLayout = selectedWidget.props.itemLayout ?? 'row';
                                const isPreset = isValidCardLayoutPreset(rawLayout);
                                return (
                              <div className="grid grid-cols-2 gap-2">
                                <div className={isPreset ? '' : 'col-span-2'}>
                                  <div className="flex items-center justify-between gap-1 mb-1">
                                    <label
                                      htmlFor="insp-list-layout"
                                      className="block font-semibold text-slate-700 dark:text-slate-300"
                                    >
                                      Card Layout Style
                                    </label>
                                    <InsertVariableButton
                                      project={project}
                                      compact
                                      label="Use Var"
                                      ariaLabel="Pick variable for Card Layout Style"
                                      testId="insp-list-layout-var-btn"
                                      onInsert={(token) =>
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: { ...w.props, itemLayout: token },
                                        }))
                                      }
                                    />
                                  </div>
                                  {(() => {
                                    if (isPreset) {
                                      return (
                                        <select
                                          id="insp-list-layout"
                                          data-testid="insp-list-layout"
                                          value={rawLayout}
                                          onChange={(e) => {
                                            if (e.target.value === '__custom_var__') {
                                              updateSelectedWidget((w) => ({
                                                ...w,
                                                props: { ...w.props, itemLayout: '{{variables.cardStyle}}' },
                                              }));
                                              return;
                                            }
                                            const nextLayout = e.target.value as
                                              | 'row'
                                              | 'card'
                                              | 'portrait_card'
                                              | 'profile_grid'
                                              | 'gradient_row'
                                              | 'wide_photo_bars'
                                              | 'split_banner_row'
                                              | 'vertical_typo_poster';
                                            updateSelectedWidget((w) => {
                                              const curCols = parseColumnCountValue(w.props.itemColumns, 9);
                                              const keepDynCols = isDynamicCardColumnsExpr(w.props.itemColumns);
                                              return {
                                                ...w,
                                                props: {
                                                  ...w.props,
                                                  itemLayout: nextLayout,
                                                  ...(nextLayout === 'portrait_card' ||
                                                  nextLayout === 'wide_photo_bars' ||
                                                  nextLayout === 'vertical_typo_poster'
                                                    ? {
                                                        ...(keepDynCols
                                                          ? {}
                                                          : {
                                                              itemColumns:
                                                                !curCols || curCols <= 1 ? 4 : curCols,
                                                            }),
                                                        imageOrientation:
                                                          nextLayout === 'wide_photo_bars' ? 'landscape' : 'portrait',
                                                        imagePosition: w.props.imagePosition ?? 'top',
                                                        hoverEffect: w.props.hoverEffect ?? 'lift_zoom',
                                                      }
                                                    : nextLayout === 'card' || nextLayout === 'profile_grid'
                                                      ? {
                                                          ...(keepDynCols
                                                            ? {}
                                                            : {
                                                                itemColumns:
                                                                  !curCols || curCols < 2 ? 2 : curCols,
                                                              }),
                                                          ...(nextLayout === 'profile_grid'
                                                            ? { imagePosition: w.props.imagePosition ?? 'top' }
                                                            : {}),
                                                        }
                                                      : nextLayout === 'gradient_row' || nextLayout === 'split_banner_row'
                                                        ? {
                                                            ...(keepDynCols ? {} : { itemColumns: 1 }),
                                                            imagePosition: w.props.imagePosition ?? 'top',
                                                          }
                                                        : {
                                                            ...(keepDynCols ? {} : { itemColumns: 1 }),
                                                          }),
                                                },
                                              };
                                            });
                                          }}
                                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                                        >
                                          {CARD_LAYOUT_STYLE_OPTIONS.map((opt) => (
                                            <option key={opt.value} value={opt.value}>
                                              {opt.label}
                                            </option>
                                          ))}
                                          <option value="__custom_var__">Use Variable / Write Expression…</option>
                                        </select>
                                      );
                                    }
                                    const resolvedLayout = resolveDynamicCardLayoutFromData(
                                      rawLayout,
                                      project.data,
                                      'row',
                                    );
                                    return (
                                      <div className="space-y-1">
                                        <div className="flex items-center gap-1">
                                          <input
                                            id="insp-list-layout"
                                            data-testid="insp-list-layout-var-input"
                                            type="text"
                                            placeholder="e.g. {{variables.cardStyle}}"
                                            value={rawLayout}
                                            onChange={(e) =>
                                              updateSelectedWidget((w) => ({
                                                ...w,
                                                props: { ...w.props, itemLayout: e.target.value },
                                              }))
                                            }
                                            className="flex-1 min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-xs font-mono"
                                          />
                                          <button
                                            type="button"
                                            data-testid="insp-list-layout-preset-btn"
                                            onClick={() =>
                                              updateSelectedWidget((w) => ({
                                                ...w,
                                                props: { ...w.props, itemLayout: 'row' },
                                              }))
                                            }
                                            className="shrink-0 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-1.5 py-1 text-[10px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                                          >
                                            Preset
                                          </button>
                                        </div>
                                        <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                                          Live style:{' '}
                                          <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                                            {resolvedLayout}
                                          </span>{' '}
                                          · Valid:{' '}
                                          <span className="font-mono">
                                            row, portrait_card, wide_photo_bars, split_banner_row, vertical_typo_poster, profile_grid, gradient_row, card
                                          </span>
                                        </p>
                                      </div>
                                    );
                                  })()}
                                </div>
                                <div className={isPreset ? '' : 'col-span-2'}>
                                  <label
                                    htmlFor="insp-list-hover-effect"
                                    className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                                  >
                                    Hover Animation
                                  </label>
                                  <select
                                    id="insp-list-hover-effect"
                                    data-testid="insp-list-hover-effect"
                                    value={
                                      selectedWidget.props.hoverEffect ??
                                      (() => {
                                        const rl = resolveDynamicCardLayoutFromData(
                                          selectedWidget.props.itemLayout,
                                          project.data,
                                          'row',
                                        );
                                        return rl === 'portrait_card' ||
                                          rl === 'wide_photo_bars' ||
                                          rl === 'vertical_typo_poster'
                                          ? 'lift_zoom'
                                          : 'none';
                                      })()
                                    }
                                    onChange={(e) =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: {
                                          ...w.props,
                                          hoverEffect: e.target.value as HoverAnimationType,
                                        },
                                      }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                                  >
                                    {HOVER_ANIMATION_OPTIONS.map((opt) => (
                                      <option key={opt.id} value={opt.id}>
                                        {opt.label}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                                );
                              })()}

                              <div>
                                <div className="flex items-center justify-between mb-1">
                                  <label
                                    htmlFor="insp-list-card-bg"
                                    className="block font-semibold text-slate-700 dark:text-slate-300"
                                  >
                                    Card Background Color
                                  </label>
                                  {selectedWidget.props.itemCardBgColor && (
                                    <button
                                      type="button"
                                      data-testid="insp-list-card-bg-reset"
                                      onClick={() =>
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: { ...w.props, itemCardBgColor: '' },
                                        }))
                                      }
                                      className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                                    >
                                      Reset
                                    </button>
                                  )}
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="color"
                                    data-testid="insp-list-card-bg-picker"
                                    aria-label="Pick card background color"
                                    value={
                                      /^#[0-9a-f]{6}$/i.test(selectedWidget.props.itemCardBgColor ?? '')
                                        ? selectedWidget.props.itemCardBgColor
                                        : (() => {
                                            const rl = resolveDynamicCardLayoutFromData(
                                              selectedWidget.props.itemLayout,
                                              project.data,
                                              'row',
                                            );
                                            return rl === 'wide_photo_bars'
                                              ? '#24262b'
                                              : rl === 'split_banner_row'
                                                ? '#333333'
                                                : '#1e293b';
                                          })()
                                    }
                                    onChange={(e) =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: { ...w.props, itemCardBgColor: e.target.value },
                                      }))
                                    }
                                    className="h-7 w-8 rounded border border-slate-300 dark:border-slate-700 bg-transparent cursor-pointer shrink-0"
                                  />
                                  <input
                                    id="insp-list-card-bg"
                                    data-testid="insp-list-card-bg"
                                    type="text"
                                    placeholder={(() => {
                                      const rl = resolveDynamicCardLayoutFromData(
                                        selectedWidget.props.itemLayout,
                                        project.data,
                                        'row',
                                      );
                                      return rl === 'wide_photo_bars'
                                        ? 'Default (#24262b bars)'
                                        : rl === 'split_banner_row'
                                          ? 'Default (#333333 bar)'
                                          : 'Theme Default (e.g. #1e293b)';
                                    })()}
                                    value={selectedWidget.props.itemCardBgColor ?? ''}
                                    onChange={(e) =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: { ...w.props, itemCardBgColor: e.target.value },
                                      }))
                                    }
                                    className="flex-1 min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1 text-xs font-mono"
                                  />
                                </div>
                                <div className="flex items-center gap-1.5 mt-1.5">
                                  {[
                                    { label: 'Charcoal', hex: '#24262b' },
                                    { label: 'Slate', hex: '#1e293b' },
                                    { label: 'Snow', hex: '#ffffff' },
                                    { label: 'Indigo', hex: '#312e81' },
                                    { label: 'Rose', hex: '#9f1239' },
                                    { label: 'Emerald', hex: '#065f46' },
                                  ].map((swatch) => (
                                    <button
                                      key={swatch.hex}
                                      type="button"
                                      title={`${swatch.label} (${swatch.hex})`}
                                      aria-label={`Set card background to ${swatch.label}`}
                                      onClick={() =>
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: { ...w.props, itemCardBgColor: swatch.hex },
                                        }))
                                      }
                                      style={{ backgroundColor: swatch.hex }}
                                      className={`h-5 w-5 rounded-md border transition-transform hover:scale-110 cursor-pointer ${
                                        (selectedWidget.props.itemCardBgColor ?? '').toLowerCase() ===
                                        swatch.hex.toLowerCase()
                                          ? 'border-blue-500 ring-2 ring-blue-500/40'
                                          : 'border-slate-300 dark:border-slate-600'
                                      }`}
                                    />
                                  ))}
                                </div>
                              </div>

                              {resolveDynamicCardLayoutFromData(
                                selectedWidget.props.itemLayout,
                                project.data,
                                'row',
                              ) === 'portrait_card' && (
                                <div>
                                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                    Portrait Card Text Align
                                  </label>
                                  <div className="grid grid-cols-3 gap-1.5">
                                    {(['left', 'center', 'right'] as const).map((al) => {
                                      const active = (selectedWidget.props.textAlign ?? 'left') === al;
                                      return (
                                        <button
                                          key={al}
                                          type="button"
                                          data-testid={`insp-portrait-align-${al}`}
                                          onClick={() =>
                                            updateSelectedWidget((w) => ({
                                              ...w,
                                              props: { ...w.props, textAlign: al },
                                            }))
                                          }
                                          className={`px-2 py-1.5 rounded-lg border text-xs font-semibold capitalize transition-colors cursor-pointer ${
                                            active
                                              ? 'border-blue-500 bg-blue-500/15 text-blue-600 dark:text-blue-400'
                                              : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                                          }`}
                                        >
                                          {al}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}

                              <div className="grid grid-cols-3 gap-2">
                                <div>
                                  <label
                                    htmlFor="insp-list-badge-key"
                                    className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                                  >
                                    Badge / Tag
                                  </label>
                                  <input
                                    id="insp-list-badge-key"
                                    data-testid="insp-list-badge-key"
                                    type="text"
                                    list={nonIdFieldKeys.length > 0 ? 'insp-bound-array-fields' : undefined}
                                    placeholder="e.g. group"
                                    value={selectedWidget.props.itemBadgeKey ?? ''}
                                    onChange={(e) =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: { ...w.props, itemBadgeKey: e.target.value },
                                      }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1.5 text-xs font-mono"
                                  />
                                </div>
                                <div>
                                  <label
                                    htmlFor="insp-list-subtitle-key"
                                    className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                                  >
                                    Subtitle
                                  </label>
                                  <input
                                    id="insp-list-subtitle-key"
                                    type="text"
                                    list={nonIdFieldKeys.length > 0 ? 'insp-bound-array-fields' : undefined}
                                    placeholder="e.g. bio"
                                    value={selectedWidget.props.itemSubtitleKey ?? ''}
                                    onChange={(e) =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: { ...w.props, itemSubtitleKey: e.target.value },
                                      }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1.5 text-xs font-mono"
                                  />
                                </div>
                                <div>
                                  <label
                                    htmlFor="insp-list-meta-key"
                                    className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                                  >
                                    Meta / Date
                                  </label>
                                  <input
                                    id="insp-list-meta-key"
                                    type="text"
                                    list={nonIdFieldKeys.length > 0 ? 'insp-bound-array-fields' : undefined}
                                    placeholder="e.g. date"
                                    value={selectedWidget.props.itemMetaKey ?? ''}
                                    onChange={(e) =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: { ...w.props, itemMetaKey: e.target.value },
                                      }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1.5 text-xs font-mono"
                                  />
                                </div>
                              </div>

                              {/* Additional Profile Details (Stats / Extra Fields) */}
                              <div className="space-y-1.5">
                                <label
                                  htmlFor="insp-list-detail-fields"
                                  className="block font-semibold text-slate-700 dark:text-slate-300"
                                >
                                  Additional Profile Details (Stats &amp; Extra Fields)
                                </label>
                                <input
                                  id="insp-list-detail-fields"
                                  data-testid="insp-list-detail-fields"
                                  type="text"
                                  placeholder="e.g. vocal, dance, Skill Points:skillPoints"
                                  value={selectedWidget.props.itemDetailFields ?? ''}
                                  onChange={(e) =>
                                    updateSelectedWidget((w) => ({
                                      ...w,
                                      props: { ...w.props, itemDetailFields: e.target.value },
                                    }))
                                  }
                                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-mono"
                                />
                                {nonIdFieldKeys.length > 0 && (() => {
                                  const selectedKeys = new Set(
                                    parseItemDetailFields(selectedWidget.props.itemDetailFields).map(
                                      (f) => f.key,
                                    ),
                                  );
                                  const detailSuggestions = nonIdFieldKeys.filter(
                                    (k) =>
                                      k !== selectedWidget.props.itemImageKey &&
                                      k !== 'photo' &&
                                      k !== 'portrait' &&
                                      k !== 'avatar' &&
                                      k !== 'image',
                                  );
                                  if (detailSuggestions.length === 0) return null;
                                  return (
                                    <div className="flex flex-wrap gap-1 pt-0.5">
                                      {detailSuggestions.slice(0, 12).map((fieldKey) => {
                                        const active = selectedKeys.has(fieldKey);
                                        return (
                                          <button
                                            key={fieldKey}
                                            type="button"
                                            data-testid={`insp-detail-chip-${fieldKey}`}
                                            onClick={() =>
                                              updateSelectedWidget((w) => ({
                                                ...w,
                                                props: {
                                                  ...w.props,
                                                  itemDetailFields: toggleItemDetailField(
                                                    w.props.itemDetailFields,
                                                    fieldKey,
                                                  ),
                                                },
                                              }))
                                            }
                                            className={`px-1.5 py-0.5 rounded border text-[10px] font-mono transition-colors cursor-pointer ${
                                              active
                                                ? 'border-blue-500 bg-blue-500/15 text-blue-600 dark:text-blue-400 font-semibold'
                                                : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 hover:border-blue-400'
                                            }`}
                                          >
                                            {active ? '✓ ' : '+ '}
                                            {fieldKey}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  );
                                })()}
                                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
                                  Click fields above or type comma-separated keys. Use{' '}
                                  <code className="font-mono">Label:fieldKey</code> for custom labels (e.g.{' '}
                                  <code className="font-mono">Skill Pts:skillPoints</code>).
                                </p>
                              </div>

                              {/* Card / Row Corner Style (Horizontal Row, Card Grid & Compact) */}
                              {resolveDynamicCardLayoutFromData(selectedWidget.props.itemLayout, project.data, 'row') !== 'portrait_card' && (
                                <div>
                                  <label
                                    htmlFor="insp-list-row-shape"
                                    className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                                  >
                                    Card / Row Corner Style
                                  </label>
                                  <select
                                    id="insp-list-row-shape"
                                    data-testid="insp-list-row-shape"
                                    value={selectedWidget.props.itemRowShape ?? 'default'}
                                    onChange={(e) =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: {
                                          ...w.props,
                                          itemRowShape: e.target.value as
                                            | 'default'
                                            | 'rounded'
                                            | 'pill'
                                            | 'square',
                                        },
                                      }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                                  >
                                    <option value="default">Theme Default</option>
                                    <option value="rounded">Rounded (Soft Corners)</option>
                                    <option value="pill">Full Rounded (Pill / Extra Soft)</option>
                                    <option value="square">Sharp Corners</option>
                                  </select>
                                </div>
                              )}

                              {(() => {
                                const rawCols = selectedWidget.props.itemColumns ?? selectedWidget.props.columns;
                                const isDynCols = isDynamicCardColumnsExpr(rawCols);
                                const resolvedLayout = resolveDynamicCardLayoutFromData(
                                  selectedWidget.props.itemLayout,
                                  project.data,
                                  'row',
                                );
                                const resolvedColsPreview = isDynCols
                                  ? resolveDynamicCardColumnsFromData(rawCols, project.data, 9)
                                  : undefined;
                                const effectiveColsValue = resolveEffectiveListColumns(
                                  resolvedLayout,
                                  parseColumnCountValue(rawCols, 9),
                                  undefined,
                                  undefined,
                                  9,
                                  isDynamicCardLayoutExpr(selectedWidget.props.itemLayout),
                                  resolvedColsPreview,
                                );
                                return (
                              <div className="grid grid-cols-3 gap-2">
                                <div className={isDynCols ? 'col-span-3' : 'col-span-2'}>
                                  <label
                                    htmlFor="insp-list-action-label"
                                    className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                                  >
                                    Item Button / Link Label
                                  </label>
                                  <input
                                    id="insp-list-action-label"
                                    type="text"
                                    value={selectedWidget.props.itemActionLabel ?? 'Select'}
                                    onChange={(e) =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: { ...w.props, itemActionLabel: e.target.value },
                                      }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs"
                                  />
                                </div>
                                <div className={isDynCols ? 'col-span-3' : ''}>
                                  <div className="flex items-center justify-between gap-1 mb-1">
                                    <label
                                      htmlFor="insp-list-cols"
                                      className="block font-semibold text-slate-700 dark:text-slate-300"
                                    >
                                      Columns
                                    </label>
                                    <InsertVariableButton
                                      project={project}
                                      compact
                                      label="Use Var"
                                      ariaLabel="Pick variable for Columns"
                                      testId="insp-list-cols-var-btn"
                                      onInsert={(token) =>
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: { ...w.props, itemColumns: token },
                                        }))
                                      }
                                    />
                                  </div>
                                  {!isDynCols ? (
                                    <select
                                      id="insp-list-cols"
                                      data-testid="insp-list-cols"
                                      value={effectiveColsValue}
                                      onChange={(e) => {
                                        if (e.target.value === '__custom_var__') {
                                          updateSelectedWidget((w) => ({
                                            ...w,
                                            props: { ...w.props, itemColumns: '{{variables.listColumns}}' },
                                          }));
                                          return;
                                        }
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: { ...w.props, itemColumns: Number(e.target.value) || 1 },
                                        }));
                                      }}
                                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs tabular-nums"
                                    >
                                      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((c) => (
                                        <option key={c} value={c}>
                                          {c}
                                        </option>
                                      ))}
                                      <option value="__custom_var__">Use Variable / Write Expression…</option>
                                    </select>
                                  ) : (
                                    <div className="space-y-1">
                                      <div className="flex items-center gap-1">
                                        <input
                                          id="insp-list-cols"
                                          data-testid="insp-list-cols-var-input"
                                          type="text"
                                          placeholder="e.g. {{variables.listColumns}}"
                                          value={String(rawCols ?? '')}
                                          onChange={(e) =>
                                            updateSelectedWidget((w) => ({
                                              ...w,
                                              props: { ...w.props, itemColumns: e.target.value },
                                            }))
                                          }
                                          className="flex-1 min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-xs font-mono"
                                        />
                                        <button
                                          type="button"
                                          data-testid="insp-list-cols-preset-btn"
                                          onClick={() =>
                                            updateSelectedWidget((w) => ({
                                              ...w,
                                              props: { ...w.props, itemColumns: effectiveColsValue || 2 },
                                            }))
                                          }
                                          className="shrink-0 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-1.5 py-1 text-[10px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                                        >
                                          Preset
                                        </button>
                                      </div>
                                      <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                                        Live columns:{' '}
                                        <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                                          {resolvedColsPreview ?? effectiveColsValue}
                                        </span>{' '}
                                        · Bind a Dropdown to this variable (1–9) to let players switch columns live.
                                      </p>
                                    </div>
                                  )}
                                </div>
                              </div>
                                );
                              })()}

                              {/* Optional Mobile / Portrait Columns Override */}
                              {(() => {
                                const rawMobCols = selectedWidget.props.itemColumnsMobile;
                                const isDynMobCols = isDynamicCardColumnsExpr(rawMobCols);
                                const resolvedMobPreview = isDynMobCols
                                  ? resolveDynamicCardColumnsFromData(rawMobCols, project.data, 9)
                                  : parseColumnCountValue(rawMobCols, 9);
                                return (
                                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-2.5 space-y-1.5">
                                    <div className="flex items-center justify-between gap-1">
                                      <label
                                        htmlFor="insp-list-cols-mobile"
                                        className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                                      >
                                        Mobile / Portrait Columns (Optional)
                                      </label>
                                      <InsertVariableButton
                                        project={project}
                                        compact
                                        label="Use Var"
                                        ariaLabel="Pick variable for Mobile Columns"
                                        testId="insp-list-cols-mobile-var-btn"
                                        onInsert={(token) =>
                                          updateSelectedWidget((w) => ({
                                            ...w,
                                            props: { ...w.props, itemColumnsMobile: token },
                                          }))
                                        }
                                      />
                                    </div>
                                    {!isDynMobCols ? (
                                      <select
                                        id="insp-list-cols-mobile"
                                        data-testid="insp-list-cols-mobile"
                                        value={resolvedMobPreview ?? ''}
                                        onChange={(e) => {
                                          if (e.target.value === '') {
                                            updateSelectedWidget((w) => ({
                                              ...w,
                                              props: { ...w.props, itemColumnsMobile: undefined },
                                            }));
                                          } else if (e.target.value === '__custom_var__') {
                                            updateSelectedWidget((w) => ({
                                              ...w,
                                              props: { ...w.props, itemColumnsMobile: '{{variables.mobileColumns}}' },
                                            }));
                                          } else {
                                            updateSelectedWidget((w) => ({
                                              ...w,
                                              props: { ...w.props, itemColumnsMobile: Number(e.target.value) || 1 },
                                            }));
                                          }
                                        }}
                                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs tabular-nums"
                                      >
                                        <option value="">Same as Desktop Columns</option>
                                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((c) => (
                                          <option key={c} value={c}>
                                            {c} {c === 1 ? 'Column' : 'Columns'} on Mobile / Portrait
                                          </option>
                                        ))}
                                        <option value="__custom_var__">Use Variable / Write Expression…</option>
                                      </select>
                                    ) : (
                                      <div className="flex items-center gap-1">
                                        <input
                                          id="insp-list-cols-mobile"
                                          data-testid="insp-list-cols-mobile-var-input"
                                          type="text"
                                          placeholder="e.g. {{variables.mobileColumns}}"
                                          value={String(rawMobCols ?? '')}
                                          onChange={(e) =>
                                            updateSelectedWidget((w) => ({
                                              ...w,
                                              props: { ...w.props, itemColumnsMobile: e.target.value || undefined },
                                            }))
                                          }
                                          className="flex-1 min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-xs font-mono"
                                        />
                                        <button
                                          type="button"
                                          onClick={() =>
                                            updateSelectedWidget((w) => ({
                                              ...w,
                                              props: { ...w.props, itemColumnsMobile: undefined },
                                            }))
                                          }
                                          className="shrink-0 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-1.5 py-1 text-[10px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                                        >
                                          Reset
                                        </button>
                                      </div>
                                    )}
                                    <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                                      Automatically switches column count on phones / portrait screens without writing Event Sheet rules.
                                    </p>
                                  </div>
                                );
                              })()}

                              <div>
                                <span className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                  Card Alignment
                                </span>
                                <div
                                  role="radiogroup"
                                  aria-label="Data list card alignment"
                                  className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 p-1 border border-slate-200 dark:border-slate-700"
                                >
                                  {(
                                    [
                                      ['left', 'Left'],
                                      ['center', 'Center'],
                                      ['right', 'Right'],
                                    ] as const
                                  ).map(([alignId, alignLabel]) => {
                                    const active = (selectedWidget.props.dataListAlign ?? 'left') === alignId;
                                    return (
                                      <button
                                        key={alignId}
                                        type="button"
                                        role="radio"
                                        aria-checked={active}
                                        data-testid={`insp-datalist-align-${alignId}`}
                                        onClick={() =>
                                          updateSelectedWidget((w) => ({
                                            ...w,
                                            props: { ...w.props, dataListAlign: alignId },
                                          }))
                                        }
                                        className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                                          active
                                            ? 'bg-blue-600 text-white shadow-xs'
                                            : 'text-slate-700 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-700'
                                        }`}
                                      >
                                        {alignLabel}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              <div>
                                <label
                                  htmlFor="insp-list-empty-text"
                                  className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                                >
                                  Empty State Text
                                </label>
                                <input
                                  id="insp-list-empty-text"
                                  type="text"
                                  placeholder="No items to display yet."
                                  value={selectedWidget.props.emptyText ?? ''}
                                  onChange={(e) =>
                                    updateSelectedWidget((w) => ({
                                      ...w,
                                      props: { ...w.props, emptyText: e.target.value },
                                    }))
                                  }
                                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs"
                                />
                              </div>
                            </>
                          )}

                          {/* Default Sort (Optional) for Data List & Item Grid */}
                          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-3.5 space-y-3">
                            <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                              Default Sort Order (Optional)
                            </div>
                            <div className="grid grid-cols-1 gap-2">
                              <div>
                                <div className="flex items-center justify-between gap-2 mb-1">
                                  <label
                                    htmlFor="insp-list-sort-key"
                                    className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400"
                                  >
                                    Sort Items By Field (Static or Variable)
                                  </label>
                                  <InsertVariableButton
                                    project={project}
                                    compact
                                    label="Use Var"
                                    ariaLabel="Pick variable for Sort Items By Field"
                                    testId="insp-list-sort-key-var-btn"
                                    onInsert={(token) =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: {
                                          ...w.props,
                                          sortByKey: token,
                                          sortDirection: w.props.sortDirection ?? 'desc',
                                        },
                                      }))
                                    }
                                  />
                                </div>
                                <input
                                  id="insp-list-sort-key"
                                  data-testid="insp-list-sort-key"
                                  type="text"
                                  list={nonIdFieldKeys.length > 0 ? 'insp-bound-array-fields' : undefined}
                                  placeholder="None, field name, or {{variables.sortBy}}"
                                  value={selectedWidget.props.sortByKey ?? ''}
                                  onChange={(e) => {
                                    const nextVal = e.target.value;
                                    const nextDefaultDir = isDynamicSortExpression(nextVal) ? 'desc' : 'asc';
                                    updateSelectedWidget((w) => ({
                                      ...w,
                                      props: {
                                        ...w.props,
                                        sortByKey: nextVal,
                                        sortDirection: w.props.sortDirection ?? nextDefaultDir,
                                      },
                                    }));
                                  }}
                                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-mono"
                                />
                              </div>
                              <div>
                                <div className="flex items-center justify-between gap-2 mb-1">
                                  <label
                                    htmlFor="insp-list-sort-dir"
                                    className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400"
                                  >
                                    Direction (Static or Variable)
                                  </label>
                                  <InsertVariableButton
                                    project={project}
                                    compact
                                    label="Use Var"
                                    ariaLabel="Pick variable for Sort Direction"
                                    testId="insp-list-sort-dir-var-btn"
                                    onInsert={(token) =>
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: { ...w.props, sortDirection: token },
                                      }))
                                    }
                                  />
                                </div>
                                {isDynamicSortExpression(selectedWidget.props.sortDirection) ? (
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-1">
                                      <input
                                        id="insp-list-sort-dir"
                                        data-testid="insp-list-sort-dir-var-input"
                                        type="text"
                                        placeholder="{{variables.sortDir}} (asc / desc)"
                                        value={selectedWidget.props.sortDirection ?? ''}
                                        onChange={(e) =>
                                          updateSelectedWidget((w) => ({
                                            ...w,
                                            props: { ...w.props, sortDirection: e.target.value },
                                          }))
                                        }
                                        className="flex-1 min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-xs font-mono"
                                      />
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateSelectedWidget((w) => ({
                                            ...w,
                                            props: { ...w.props, sortDirection: 'desc' },
                                          }))
                                        }
                                        className="shrink-0 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-1.5 py-1 text-[10px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                                      >
                                        Preset
                                      </button>
                                    </div>
                                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                      Live direction:{' '}
                                      <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                                        {resolveDynamicSortDirectionFromData(
                                          selectedWidget.props.sortDirection,
                                          selectedWidget.props.sortByKey,
                                          selectedWidget.type,
                                          project.data,
                                        )}
                                      </span>
                                    </p>
                                  </div>
                                ) : (
                                  <select
                                    id="insp-list-sort-dir"
                                    data-testid="insp-list-sort-dir"
                                    value={resolveWidgetSortDirection(
                                      selectedWidget.props.sortDirection,
                                      selectedWidget.props.sortByKey,
                                      selectedWidget.type,
                                    )}
                                    onChange={(e) => {
                                      if (e.target.value === '__custom_var__') {
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: { ...w.props, sortDirection: '{{variables.sortDir}}' },
                                        }));
                                        return;
                                      }
                                      updateSelectedWidget((w) => ({
                                        ...w,
                                        props: {
                                          ...w.props,
                                          sortDirection: e.target.value as 'asc' | 'desc',
                                        },
                                      }));
                                    }}
                                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-xs"
                                  >
                                    <option value="desc">High → Low / Z → A</option>
                                    <option value="asc">Low → High / A → Z</option>
                                    <option value="__custom_var__">Use Variable / Expression…</option>
                                  </select>
                                )}
                              </div>
                            </div>
                            <div>
                              <label
                                htmlFor="insp-list-max-items"
                                className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1"
                              >
                                Max Items / Top N Limit (Optional)
                              </label>
                              <input
                                id="insp-list-max-items"
                                data-testid="insp-list-max-items"
                                type="number"
                                min={0}
                                placeholder="Show all items (e.g. enter 10 for Top 10)"
                                value={selectedWidget.props.maxItems ?? ''}
                                onChange={(e) => {
                                  const n = Number(e.target.value);
                                  updateSelectedWidget((w) => ({
                                    ...w,
                                    props: { ...w.props, maxItems: n > 0 ? Math.floor(n) : undefined },
                                  }));
                                }}
                                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs tabular-nums"
                              />
                            </div>
                            {/* Pagination / Load More Controls */}
                            <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-2">
                              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
                                <input
                                  type="checkbox"
                                  data-testid="insp-list-pagination-toggle"
                                  checked={Boolean(selectedWidget.props.paginationEnabled)}
                                  onChange={(e) =>
                                    updateSelectedWidget((w) => ({
                                      ...w,
                                      props: {
                                        ...w.props,
                                        paginationEnabled: e.target.checked,
                                        pageSize: w.props.pageSize ?? 12,
                                        paginationStyle: w.props.paginationStyle ?? 'pages',
                                      },
                                    }))
                                  }
                                />
                                Enable Pagination / Load More
                              </label>
                              {selectedWidget.props.paginationEnabled && (
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <label
                                      htmlFor="insp-list-page-size"
                                      className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1"
                                    >
                                      Items Per Page
                                    </label>
                                    <input
                                      id="insp-list-page-size"
                                      data-testid="insp-list-page-size"
                                      type="number"
                                      min={1}
                                      max={200}
                                      value={selectedWidget.props.pageSize ?? 12}
                                      onChange={(e) =>
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: {
                                            ...w.props,
                                            pageSize: Math.max(1, Math.min(200, Math.round(Number(e.target.value) || 12))),
                                          },
                                        }))
                                      }
                                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-xs tabular-nums"
                                    />
                                  </div>
                                  <div>
                                    <label
                                      htmlFor="insp-list-page-style"
                                      className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1"
                                    >
                                      Navigation Style
                                    </label>
                                    <select
                                      id="insp-list-page-style"
                                      data-testid="insp-list-page-style"
                                      value={selectedWidget.props.paginationStyle ?? 'pages'}
                                      onChange={(e) =>
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: {
                                            ...w.props,
                                            paginationStyle: e.target.value as 'pages' | 'load_more',
                                          },
                                        }))
                                      }
                                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-xs"
                                    >
                                      <option value="pages">Prev / Next Pages</option>
                                      <option value="load_more">Load More Button</option>
                                    </select>
                                  </div>
                                </div>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400">
                              Leave sort blank if you sort dynamically with <strong>Sort Array</strong> buttons in the Event Sheet.
                            </p>
                          </div>

                          {/* Beginner-Friendly Quick Action & Cross-Scene Group -> Member Linking */}
                          {(() => {
                            const otherLists: Array<{
                              key: string;
                              sceneId: string;
                              sceneName: string;
                              widgetId: string;
                              widgetName: string;
                              dataSource: string;
                              clickSaveToVariable?: string;
                            }> = [];
                            for (const sc of project.scenes) {
                              for (const fw of flattenWidgets(sc.widgets)) {
                                if (
                                  (fw.type === 'data_list' || fw.type === 'item_grid' || fw.type === 'data_table') &&
                                  fw.id !== selectedWidget.id
                                ) {
                                  otherLists.push({
                                    key: `${sc.id}::${fw.id}`,
                                    sceneId: sc.id,
                                    sceneName: sc.name,
                                    widgetId: fw.id,
                                    widgetName: fw.name,
                                    dataSource: fw.props.dataSource || '',
                                    clickSaveToVariable: fw.props.clickSaveToVariable,
                                  });
                                }
                              }
                            }

                            const allVarNames = Array.from(
                              new Set([
                                ...Object.keys(project.data.variables),
                                ...otherLists
                                  .map((l) => (l.clickSaveToVariable || '').trim())
                                  .filter(Boolean),
                              ]),
                            );

                            const thisArraySlug = (selectedWidget.props.dataSource ?? 'item')
                              .replace(/^arrays\./, '')
                              .replace(/[^a-zA-Z0-9_]/g, '_');

                            const guessMemberMatchField = (
                              parentSource: string,
                              fields: string[],
                            ): string => {
                              const parentBase = parentSource
                                .replace(/^arrays\./, '')
                                .replace(/s$/i, '')
                                .toLowerCase();
                              const exactMatch = fields.find(
                                (f) =>
                                  f.toLowerCase() === `${parentBase}id` ||
                                  f.toLowerCase() === `${parentBase}_id` ||
                                  f.toLowerCase() === parentBase,
                              );
                              if (exactMatch) return exactMatch;
                              const commonMatch = fields.find((f) =>
                                /^(groupId|group_id|group|teamId|team_id|team|categoryId|category|parentId|parent_id)$/i.test(
                                  f,
                                ),
                              );
                              return commonMatch ?? fields.find((f) => f !== 'id') ?? fields[0] ?? 'groupId';
                            };

                            const effectiveParentKey =
                              autoLinkParentKey && otherLists.some((l) => l.key === autoLinkParentKey)
                                ? autoLinkParentKey
                                : otherLists[0]?.key ?? '';

                            const handleAutoLinkParent = () => {
                              const chosen = otherLists.find((l) => l.key === effectiveParentKey);
                              if (!chosen) return;
                              const parentSlug = (chosen.dataSource || chosen.widgetName)
                                .replace(/^arrays\./, '')
                                .replace(/[^a-zA-Z0-9_]/g, '_');
                              const varName =
                                (chosen.clickSaveToVariable || '').trim() ||
                                `selected_${parentSlug}_id`;
                              const matchField =
                                (selectedWidget.props.filterKey || '').trim() ||
                                guessMemberMatchField(chosen.dataSource, boundFieldKeys);

                              onUpdateProject((prev) => ({
                                ...prev,
                                data: {
                                  ...prev.data,
                                  variables: {
                                    ...prev.data.variables,
                                    ...(varName in prev.data.variables ? {} : { [varName]: '' }),
                                  },
                                },
                                scenes: prev.scenes.map((sc) => {
                                  let nextWidgets = sc.widgets;
                                  if (sc.id === chosen.sceneId) {
                                    nextWidgets = updateWidgetInTree(
                                      nextWidgets,
                                      chosen.widgetId,
                                      (pw) => ({
                                        ...pw,
                                        props: {
                                          ...pw.props,
                                          clickNavigateSceneId: activeScene.id,
                                          clickSaveToVariable: varName,
                                          clickSaveField: pw.props.clickSaveField || 'id',
                                        },
                                      }),
                                    );
                                  }
                                  if (sc.id === activeScene.id) {
                                    nextWidgets = updateWidgetInTree(
                                      nextWidgets,
                                      selectedWidget.id,
                                      (cw) => ({
                                        ...cw,
                                        props: {
                                          ...cw.props,
                                          filterKey: matchField,
                                          filterEqualsExpr: `{{variables.${varName}}}`,
                                        },
                                      }),
                                    );
                                  }
                                  return { ...sc, widgets: nextWidgets };
                                }),
                              }));
                              showToast(
                                `Linked! Clicking "${chosen.widgetName}" opens "${activeScene.name}" and shows only items where ${matchField} matches.`,
                              );
                            };

                            return (
                              <div className="space-y-5 pt-6 border-t border-slate-200 dark:border-slate-800">
                                {/* 1. When an Item is Clicked (Parent List Setup) */}
                                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 space-y-3.5">
                                  <div className={INSPECTOR_SECTION_HEADING}>
                                    When an Item is Clicked (Quick Link)
                                  </div>
                                  <div>
                                    <label
                                      htmlFor="insp-list-click-scene"
                                      className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                                    >
                                      Open Scene on Click
                                    </label>
                                    <select
                                      id="insp-list-click-scene"
                                      data-testid="insp-list-click-scene"
                                      value={selectedWidget.props.clickNavigateSceneId ?? ''}
                                      onChange={(e) => {
                                        const nextSceneId = e.target.value || undefined;
                                        const defaultVar =
                                          selectedWidget.props.clickSaveToVariable ||
                                          (nextSceneId ? `selected_${thisArraySlug}_id` : undefined);
                                        if (defaultVar && !(defaultVar in project.data.variables)) {
                                          onUpdateProject((prev) => ({
                                            ...prev,
                                            data: {
                                              ...prev.data,
                                              variables: {
                                                ...prev.data.variables,
                                                [defaultVar]: '',
                                              },
                                            },
                                          }));
                                        }
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: {
                                            ...w.props,
                                            clickNavigateSceneId: nextSceneId,
                                            clickSaveToVariable: defaultVar,
                                            clickSaveField: w.props.clickSaveField || 'id',
                                          },
                                        }));
                                      }}
                                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                                    >
                                      <option value="">Stay on current scene (Event Sheet only)</option>
                                      {project.scenes.map((sc) => (
                                        <option key={sc.id} value={sc.id}>
                                          Go to: {sc.name}
                                        </option>
                                      ))}
                                    </select>
                                  </div>

                                  <div className="grid grid-cols-2 gap-2">
                                    <div>
                                      <label
                                        htmlFor="insp-list-click-field"
                                        className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                                      >
                                        Save Item Field
                                      </label>
                                      <select
                                        id="insp-list-click-field"
                                        data-testid="insp-list-click-field"
                                        value={selectedWidget.props.clickSaveField ?? 'id'}
                                        onChange={(e) =>
                                          updateSelectedWidget((w) => ({
                                            ...w,
                                            props: { ...w.props, clickSaveField: e.target.value },
                                          }))
                                        }
                                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                                      >
                                        {(boundFieldKeys.length > 0 ? boundFieldKeys : ['id', 'name']).map(
                                          (fk) => (
                                            <option key={fk} value={fk}>
                                              {fk}
                                            </option>
                                          ),
                                        )}
                                      </select>
                                    </div>
                                    <div>
                                      <label
                                        htmlFor="insp-list-click-var"
                                        className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                                      >
                                        Into Variable
                                      </label>
                                      <input
                                        id="insp-list-click-var"
                                        data-testid="insp-list-click-var"
                                        type="text"
                                        placeholder="e.g. selectedGroupId"
                                        value={selectedWidget.props.clickSaveToVariable ?? ''}
                                        onChange={(e) => {
                                          const cleanVar = e.target.value.replace(/[^a-zA-Z0-9_]/g, '');
                                          updateSelectedWidget((w) => ({
                                            ...w,
                                            props: {
                                              ...w.props,
                                              clickSaveToVariable: cleanVar || undefined,
                                            },
                                          }));
                                        }}
                                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                                      />
                                    </div>
                                  </div>
                                  {selectedWidget.props.clickNavigateSceneId && (
                                    <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                                      Clicking any item saves its{' '}
                                      <code className="font-mono">{selectedWidget.props.clickSaveField || 'id'}</code>{' '}
                                      to{' '}
                                      <code className="font-mono">
                                        variables.{selectedWidget.props.clickSaveToVariable || `selected_${thisArraySlug}_id`}
                                      </code>{' '}
                                      and opens{' '}
                                      <strong>
                                        {project.scenes.find((s) => s.id === selectedWidget.props.clickNavigateSceneId)?.name}
                                      </strong>
                                      .
                                    </p>
                                  )}
                                </div>

                                {/* 2. Show Only Matching Items (Child / Member List Filter) */}
                                <div className="rounded-lg border border-blue-200 dark:border-blue-900/70 bg-blue-50/50 dark:bg-blue-950/30 p-3 space-y-3">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className={INSPECTOR_SECTION_HEADING}>
                                      Show Only Matching Items (Filter)
                                    </span>
                                    {(selectedWidget.props.filterKey ||
                                      selectedWidget.props.filterEqualsExpr) && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateSelectedWidget((w) => ({
                                            ...w,
                                            props: {
                                              ...w.props,
                                              filterKey: undefined,
                                              filterEqualsExpr: undefined,
                                            },
                                          }))
                                        }
                                        className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                                      >
                                        Show All
                                      </button>
                                    )}
                                  </div>

                                  {otherLists.length > 0 && (
                                    <div className="rounded-md border border-blue-200/80 dark:border-blue-800/70 bg-white dark:bg-slate-900 p-2 space-y-1.5">
                                      <label
                                        htmlFor="insp-auto-link-parent"
                                        className="block text-[11px] font-semibold text-slate-700 dark:text-slate-200"
                                      >
                                        Easy Setup: Link from a Group/Category List
                                      </label>
                                      <select
                                        id="insp-auto-link-parent"
                                        data-testid="insp-auto-link-parent"
                                        value={effectiveParentKey}
                                        onChange={(e) => setAutoLinkParentKey(e.target.value)}
                                        className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-[11px]"
                                      >
                                        {otherLists.map((ol) => (
                                          <option key={ol.key} value={ol.key}>
                                            {ol.sceneName} → {ol.widgetName} ({ol.dataSource || 'no array'})
                                          </option>
                                        ))}
                                      </select>
                                      <button
                                        type="button"
                                        data-testid="insp-auto-link-btn"
                                        onClick={handleAutoLinkParent}
                                        className="w-full rounded-md bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold px-2.5 py-1.5 cursor-pointer transition-colors"
                                      >
                                        Auto-Link Both Lists (1 Click)
                                      </button>
                                      <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                                        Automatically makes clicking a group in that list open this scene and filter to only its matching members.
                                      </p>
                                    </div>
                                  )}

                                  <div className="grid grid-cols-2 gap-2">
                                    <div>
                                      <label
                                        htmlFor="insp-list-filter-key"
                                        className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                                      >
                                        Item Field to Match
                                      </label>
                                      <select
                                        id="insp-list-filter-key"
                                        data-testid="insp-list-filter-key"
                                        value={selectedWidget.props.filterKey ?? ''}
                                        onChange={(e) =>
                                          updateSelectedWidget((w) => ({
                                            ...w,
                                            props: {
                                              ...w.props,
                                              filterKey: e.target.value || undefined,
                                            },
                                          }))
                                        }
                                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                                      >
                                        <option value="">(Show All Items)</option>
                                        {boundFieldKeys.map((fk) => (
                                          <option key={fk} value={fk}>
                                            {fk}
                                          </option>
                                        ))}
                                        {selectedWidget.props.filterKey &&
                                          !boundFieldKeys.includes(selectedWidget.props.filterKey) && (
                                            <option value={selectedWidget.props.filterKey}>
                                              {selectedWidget.props.filterKey}
                                            </option>
                                          )}
                                      </select>
                                    </div>

                                    <div>
                                      <label
                                        htmlFor="insp-list-filter-var-pick"
                                        className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                                      >
                                        Pick Variable
                                      </label>
                                      <select
                                        id="insp-list-filter-var-pick"
                                        data-testid="insp-list-filter-var-pick"
                                        value={
                                          allVarNames.find(
                                            (vn) =>
                                              selectedWidget.props.filterEqualsExpr === `{{variables.${vn}}}` ||
                                              selectedWidget.props.filterEqualsExpr === `variables.${vn}`,
                                          ) ?? ''
                                        }
                                        onChange={(e) => {
                                          const vn = e.target.value;
                                          updateSelectedWidget((w) => ({
                                            ...w,
                                            props: {
                                              ...w.props,
                                              filterEqualsExpr: vn ? `{{variables.${vn}}}` : undefined,
                                            },
                                          }));
                                        }}
                                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                                      >
                                        <option value="">Custom / None</option>
                                        {allVarNames.map((vn) => (
                                          <option key={vn} value={vn}>
                                            variables.{vn}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                  </div>

                                  {selectedWidget.props.filterKey && (
                                    <div className="space-y-2">
                                      <div>
                                        <label
                                          htmlFor="insp-list-filter-op"
                                          className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                                        >
                                          Match Mode
                                        </label>
                                        <select
                                          id="insp-list-filter-op"
                                          data-testid="insp-list-filter-op"
                                          value={selectedWidget.props.filterOperator ?? 'equals'}
                                          onChange={(e) =>
                                            updateSelectedWidget((w) => ({
                                              ...w,
                                              props: {
                                                ...w.props,
                                                filterOperator: e.target.value as DataFilterOperator,
                                              },
                                            }))
                                          }
                                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                                        >
                                          <option value="equals">Equals (Exact / Alias)</option>
                                          <option value="not_equals">Does Not Equal</option>
                                          <option value="contains">Contains Text</option>
                                          <option value="not_contains">Does Not Contain</option>
                                          <option value="gte">&gt;= At Least (Number)</option>
                                          <option value="lte">&lt;= At Most (Number)</option>
                                        </select>
                                      </div>
                                      <div>
                                        <label
                                          htmlFor="insp-list-filter-expr"
                                          className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                                        >
                                          Filter Value (Variable or Text)
                                        </label>
                                        <input
                                          id="insp-list-filter-expr"
                                          data-testid="insp-list-filter-expr"
                                          type="text"
                                          placeholder="{{variables.selectedGroupId}} or exact value"
                                          value={selectedWidget.props.filterEqualsExpr ?? ''}
                                          onChange={(e) =>
                                            updateSelectedWidget((w) => ({
                                              ...w,
                                              props: {
                                                ...w.props,
                                                filterEqualsExpr: e.target.value || undefined,
                                              },
                                            }))
                                          }
                                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                                        />
                                        {!selectedWidget.props.filterEqualsExpr && (
                                          <p className="text-[10px] text-amber-700 dark:text-amber-400 mt-1">
                                            Pick a variable above (or type a value) so this list knows which{' '}
                                            <code className="font-mono">{selectedWidget.props.filterKey}</code> to show.
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                  )}

                                  {/* Additional Stacked Filters (Multi-Filter AND) */}
                                  <div className="pt-2 border-t border-blue-200/70 dark:border-blue-900/60 space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                                        Additional Filters (Multi-Filter)
                                      </span>
                                      <button
                                        type="button"
                                        data-testid="insp-list-add-extra-filter"
                                        onClick={() =>
                                          updateSelectedWidget((w) => {
                                            const nextRule: DataFilterRule = {
                                              id: `flt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
                                              key: boundFieldKeys[0] ?? 'name',
                                              operator: 'equals',
                                              valueExpr: '',
                                            };
                                            return {
                                              ...w,
                                              props: {
                                                ...w.props,
                                                extraFilters: [...(w.props.extraFilters ?? []), nextRule],
                                              },
                                            };
                                          })
                                        }
                                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                                      >
                                        <Plus className="h-3 w-3" aria-hidden="true" />
                                        Add Filter
                                      </button>
                                    </div>
                                    {(selectedWidget.props.extraFilters ?? []).map((rule, rIdx) => (
                                      <div
                                        key={rule.id}
                                        className="rounded-md border border-blue-200/80 dark:border-blue-800/70 bg-white dark:bg-slate-900 p-2 space-y-1.5"
                                      >
                                        <div className="flex items-center justify-between gap-1">
                                          <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                                            AND Filter #{rIdx + 2}
                                          </span>
                                          <button
                                            type="button"
                                            aria-label={`Remove filter ${rIdx + 2}`}
                                            onClick={() =>
                                              updateSelectedWidget((w) => ({
                                                ...w,
                                                props: {
                                                  ...w.props,
                                                  extraFilters: (w.props.extraFilters ?? []).filter(
                                                    (f) => f.id !== rule.id,
                                                  ),
                                                },
                                              }))
                                            }
                                            className="text-slate-400 hover:text-red-600 cursor-pointer"
                                          >
                                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                                          </button>
                                        </div>
                                        <div className="grid grid-cols-2 gap-1.5">
                                          <select
                                            aria-label={`Filter ${rIdx + 2} field`}
                                            value={rule.key}
                                            onChange={(e) =>
                                              updateSelectedWidget((w) => ({
                                                ...w,
                                                props: {
                                                  ...w.props,
                                                  extraFilters: (w.props.extraFilters ?? []).map((f) =>
                                                    f.id === rule.id ? { ...f, key: e.target.value } : f,
                                                  ),
                                                },
                                              }))
                                            }
                                            className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-1.5 py-1 text-[11px] font-mono"
                                          >
                                            {boundFieldKeys.map((fk) => (
                                              <option key={fk} value={fk}>
                                                {fk}
                                              </option>
                                            ))}
                                            {rule.key && !boundFieldKeys.includes(rule.key) && (
                                              <option value={rule.key}>{rule.key}</option>
                                            )}
                                          </select>
                                          <select
                                            aria-label={`Filter ${rIdx + 2} operator`}
                                            value={rule.operator ?? 'equals'}
                                            onChange={(e) =>
                                              updateSelectedWidget((w) => ({
                                                ...w,
                                                props: {
                                                  ...w.props,
                                                  extraFilters: (w.props.extraFilters ?? []).map((f) =>
                                                    f.id === rule.id
                                                      ? { ...f, operator: e.target.value as DataFilterOperator }
                                                      : f,
                                                  ),
                                                },
                                              }))
                                            }
                                            className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-1.5 py-1 text-[11px]"
                                          >
                                            <option value="equals">Equals</option>
                                            <option value="not_equals">Not Equals</option>
                                            <option value="contains">Contains</option>
                                            <option value="not_contains">Not Contains</option>
                                            <option value="gte">&gt;= Min</option>
                                            <option value="lte">&lt;= Max</option>
                                          </select>
                                        </div>
                                        <div className="flex items-center gap-1">
                                          <input
                                            type="text"
                                            aria-label={`Filter ${rIdx + 2} value`}
                                            placeholder="{{variables.filterPosition}} (blank = All)"
                                            value={rule.valueExpr}
                                            onChange={(e) =>
                                              updateSelectedWidget((w) => ({
                                                ...w,
                                                props: {
                                                  ...w.props,
                                                  extraFilters: (w.props.extraFilters ?? []).map((f) =>
                                                    f.id === rule.id ? { ...f, valueExpr: e.target.value } : f,
                                                  ),
                                                },
                                              }))
                                            }
                                            className="flex-1 min-w-0 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-[11px] font-mono"
                                          />
                                          <InsertVariableButton
                                            project={project}
                                            compact
                                            label="Var"
                                            ariaLabel={`Insert variable into filter ${rIdx + 2}`}
                                            onInsert={(tok) =>
                                              updateSelectedWidget((w) => ({
                                                ...w,
                                                props: {
                                                  ...w.props,
                                                  extraFilters: (w.props.extraFilters ?? []).map((f) =>
                                                    f.id === rule.id ? { ...f, valueExpr: tok } : f,
                                                  ),
                                                },
                                              }))
                                            }
                                          />
                                        </div>
                                      </div>
                                    ))}
                                    <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                                      Tip: Blank variable values automatically act as <strong>Show All</strong>, perfect for multi-dropdown filters.
                                    </p>
                                  </div>

                                  {/* Exclude items present in another array */}
                                  <div className="pt-2 border-t border-blue-200/70 dark:border-blue-900/60 space-y-1.5">
                                    <label
                                      htmlFor="insp-list-exclude-array"
                                      className="block text-[11px] font-semibold text-slate-700 dark:text-slate-200"
                                    >
                                      Exclude Items Already in Array (Optional)
                                    </label>
                                    <select
                                      id="insp-list-exclude-array"
                                      data-testid="insp-list-exclude-array"
                                      value={selectedWidget.props.excludeArrayName ?? ''}
                                      onChange={(e) =>
                                        updateSelectedWidget((w) => ({
                                          ...w,
                                          props: { ...w.props, excludeArrayName: e.target.value || undefined },
                                        }))
                                      }
                                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                                    >
                                      <option value="">None (Do not exclude by another array)</option>
                                      {arrayNames.map((name) => (
                                        <option key={name} value={name}>
                                          Hide items already in arrays.{name}
                                        </option>
                                      ))}
                                    </select>
                                  </div>

                                  {/* 3. Live Search Bar & Variable Search */}
                                  <div className="pt-2 border-t border-blue-200/70 dark:border-blue-900/60 space-y-2">
                                    <div className={INSPECTOR_SECTION_HEADING}>Live Search</div>
                                    <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
                                      <input
                                        type="checkbox"
                                        data-testid="insp-list-show-search"
                                        checked={Boolean(selectedWidget.props.showSearchBar)}
                                        onChange={(e) =>
                                          updateSelectedWidget((w) => ({
                                            ...w,
                                            props: { ...w.props, showSearchBar: e.target.checked },
                                          }))
                                        }
                                      />
                                      Show Built-In Search Bar Above List
                                    </label>
                                    {selectedWidget.props.showSearchBar && (
                                      <input
                                        type="text"
                                        data-testid="insp-list-search-placeholder"
                                        aria-label="Search bar placeholder"
                                        placeholder="Placeholder (e.g. Search member name or group...)"
                                        value={selectedWidget.props.searchPlaceholder ?? ''}
                                        onChange={(e) =>
                                          updateSelectedWidget((w) => ({
                                            ...w,
                                            props: { ...w.props, searchPlaceholder: e.target.value || undefined },
                                          }))
                                        }
                                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                                      />
                                    )}
                                    <div>
                                      <label
                                        htmlFor="insp-list-search-expr"
                                        className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1"
                                      >
                                        Or Bind Search to Text Input Variable (Optional)
                                      </label>
                                      <div className="flex items-center gap-1">
                                        <input
                                          id="insp-list-search-expr"
                                          data-testid="insp-list-search-expr"
                                          type="text"
                                          placeholder="{{variables.searchQuery}}"
                                          value={selectedWidget.props.searchExpr ?? ''}
                                          onChange={(e) =>
                                            updateSelectedWidget((w) => ({
                                              ...w,
                                              props: { ...w.props, searchExpr: e.target.value || undefined },
                                            }))
                                          }
                                          className="flex-1 min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                                        />
                                        <InsertVariableButton
                                          project={project}
                                          compact
                                          label="Var"
                                          ariaLabel="Pick variable for Live Search"
                                          onInsert={(tok) =>
                                            updateSelectedWidget((w) => ({
                                              ...w,
                                              props: { ...w.props, searchExpr: tok },
                                            }))
                                          }
                                        />
                                      </div>
                                    </div>
                                    <div>
                                      <label
                                        htmlFor="insp-list-search-fields"
                                        className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1"
                                      >
                                        Searchable Fields (Optional, comma-separated)
                                      </label>
                                      <input
                                        id="insp-list-search-fields"
                                        type="text"
                                        placeholder="Blank = search all text fields (e.g. name,group,position)"
                                        value={selectedWidget.props.searchFields ?? ''}
                                        onChange={(e) =>
                                          updateSelectedWidget((w) => ({
                                            ...w,
                                            props: { ...w.props, searchFields: e.target.value || undefined },
                                          }))
                                        }
                                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                                      />
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })()}
                        </>
                      )}
                    </div>
                  );
                })()}

                {selectedWidget.type === 'stat_chart' && (
                  <div className={INSPECTOR_SECTION_WRAP}>
                    <div className={INSPECTOR_SECTION_HEADING}>Chart Settings</div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Chart Type</label>
                        <select
                          value={selectedWidget.props.chartType ?? 'radar'}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, chartType: e.target.value as 'bar' | 'radar' },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                        >
                          <option value="radar">Radar Polygon</option>
                          <option value="bar">Horizontal Bars</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Max Scale</label>
                        <input
                          type="number"
                          min={1}
                          value={selectedWidget.props.chartMax ?? 100}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, chartMax: Math.max(1, Number(e.target.value) || 100) },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs tabular-nums"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Chart Title</label>
                      <input
                        type="text"
                        value={selectedWidget.props.chartTitle ?? ''}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({ ...w, props: { ...w.props, chartTitle: e.target.value } }))
                        }
                        placeholder="Ability Profile"
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Data Source Path</label>
                      <input
                        type="text"
                        value={selectedWidget.props.chartSourcePath ?? ''}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: { ...w.props, chartSourcePath: e.target.value },
                          }))
                        }
                        placeholder="dictionaries.selectedMember or arrays.leaderboard"
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Stat Fields (comma-separated, or label:value for arrays)
                      </label>
                      <input
                        type="text"
                        value={selectedWidget.props.chartKeys ?? 'vocal,dance,charm,stamina'}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({ ...w, props: { ...w.props, chartKeys: e.target.value } }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block font-semibold text-slate-700 dark:text-slate-300">Chart Accent Color</label>
                        {selectedWidget.props.chartColor && (
                          <button
                            type="button"
                            onClick={() =>
                              updateSelectedWidget((w) => ({ ...w, props: { ...w.props, chartColor: '' } }))
                            }
                            className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                          >
                            Use Theme
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={selectedWidget.props.chartColor || project.theme?.accentColor || '#2563eb'}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({ ...w, props: { ...w.props, chartColor: e.target.value } }))
                          }
                          className="h-8 w-8 rounded border border-slate-300 dark:border-slate-700 cursor-pointer p-0.5 bg-white dark:bg-slate-900"
                        />
                        <input
                          type="text"
                          value={selectedWidget.props.chartColor ?? ''}
                          placeholder="Inherit active theme"
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({ ...w, props: { ...w.props, chartColor: e.target.value } }))
                          }
                          className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-mono"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {selectedWidget.type === 'character_stage' && (
                  <div className={INSPECTOR_SECTION_WRAP}>
                    <div className={INSPECTOR_SECTION_HEADING}>Character Stage</div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Stage Height (px)</label>
                        <input
                          type="number"
                          min={140}
                          max={540}
                          value={selectedWidget.props.stageHeight ?? 240}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, stageHeight: Math.max(140, Number(e.target.value) || 240) },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Active Speaker Slot</label>
                        <select
                          value={selectedWidget.props.activeSpeakerSlotId ?? ''}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, activeSpeakerSlotId: e.target.value || undefined },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                        >
                          <option value="">Highlight All</option>
                          {(selectedWidget.props.stageSlots ?? []).map((sl) => (
                            <option key={sl.id} value={sl.id}>
                              {sl.name} ({sl.position})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Stage Backdrop</label>
                      <select
                        value={selectedWidget.props.stageBgUrl?.startsWith('asset:') ? selectedWidget.props.stageBgUrl : ''}
                        onChange={(e) => {
                          if (e.target.value) {
                            updateSelectedWidget((w) => ({ ...w, props: { ...w.props, stageBgUrl: e.target.value } }));
                          }
                        }}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs mb-1.5"
                      >
                        <option value="">Pick from Media Assets…</option>
                        {(project.imageAssets ?? []).map((a) => (
                          <option key={a.id} value={`asset:${a.id}`}>
                            {a.name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={selectedWidget.props.stageBgUrl ?? ''}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({ ...w, props: { ...w.props, stageBgUrl: e.target.value } }))
                        }
                        placeholder="asset:ast_backdrop_title or URL"
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-[11px] font-mono"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">Character Slots ({(selectedWidget.props.stageSlots ?? []).length}/3)</span>
                        {(selectedWidget.props.stageSlots ?? []).length < 3 && (
                          <button
                            type="button"
                            onClick={() => {
                              const current = selectedWidget.props.stageSlots ?? [];
                              const usedPos = new Set(current.map((s) => s.position));
                              const nextPos: CharacterSlot['position'] = !usedPos.has('left')
                                ? 'left'
                                : !usedPos.has('center')
                                  ? 'center'
                                  : 'right';
                              const newSlot: CharacterSlot = {
                                id: `slot_${Date.now().toString(36)}`,
                                name: `Character ${current.length + 1}`,
                                position: nextPos,
                                activeExpression: 'neutral',
                                expressions: {
                                  neutral: project.imageAssets?.[0]?.id ? `asset:${project.imageAssets[0].id}` : '',
                                  happy: project.imageAssets?.[0]?.id ? `asset:${project.imageAssets[0].id}` : '',
                                },
                              };
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, stageSlots: [...current, newSlot] },
                              }));
                            }}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-900 text-white text-[11px] font-semibold cursor-pointer"
                          >
                            <Plus className="h-3 w-3" aria-hidden="true" />
                            Add Slot
                          </button>
                        )}
                      </div>
                      {(selectedWidget.props.stageSlots ?? []).map((slot) => (
                        <div key={slot.id} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/70 p-2.5 space-y-2">
                          <div className="flex items-center justify-between gap-1.5">
                            <input
                              type="text"
                              value={slot.name}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: {
                                    ...w.props,
                                    stageSlots: (w.props.stageSlots ?? []).map((s) =>
                                      s.id === slot.id ? { ...s, name: e.target.value } : s,
                                    ),
                                  },
                                }))
                              }
                              className="flex-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-semibold"
                            />
                            <select
                              value={slot.position}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: {
                                    ...w.props,
                                    stageSlots: (w.props.stageSlots ?? []).map((s) =>
                                      s.id === slot.id ? { ...s, position: e.target.value as CharacterSlot['position'] } : s,
                                    ),
                                  },
                                }))
                              }
                              className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-1 text-[11px]"
                            >
                              <option value="left">Left</option>
                              <option value="center">Center</option>
                              <option value="right">Right</option>
                            </select>
                            <button
                              type="button"
                              aria-label={`Remove slot ${slot.name}`}
                              onClick={() =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: {
                                    ...w.props,
                                    stageSlots: (w.props.stageSlots ?? []).filter((s) => s.id !== slot.id),
                                  },
                                }))
                              }
                              className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">Slot ID: {slot.id}</div>
                          <div className="space-y-1">
                            {(['neutral', 'happy', 'surprised', 'serious'] as const).map((exprKey) => (
                              <div key={exprKey} className="flex items-center gap-1.5">
                                <span className="w-16 text-[10px] font-semibold text-slate-600 dark:text-slate-400 capitalize">{exprKey}</span>
                                <select
                                  value={slot.expressions?.[exprKey] ?? ''}
                                  onChange={(e) =>
                                    updateSelectedWidget((w) => ({
                                      ...w,
                                      props: {
                                        ...w.props,
                                        stageSlots: (w.props.stageSlots ?? []).map((s) =>
                                          s.id === slot.id
                                            ? { ...s, expressions: { ...(s.expressions ?? {}), [exprKey]: e.target.value } }
                                            : s,
                                        ),
                                      },
                                    }))
                                  }
                                  className="flex-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-1 text-[10px]"
                                >
                                  <option value="">Inherit / None</option>
                                  {(project.imageAssets ?? []).map((a) => (
                                    <option key={a.id} value={`asset:${a.id}`}>
                                      {a.name}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedWidget.type === 'dialogue_runner' && (
                  <div className={INSPECTOR_SECTION_WRAP}>
                    <div className={INSPECTOR_SECTION_HEADING}>Dialogue Tree Script</div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Dialogue Script</label>
                      <select
                        value={selectedWidget.props.scriptId ?? ''}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({ ...w, props: { ...w.props, scriptId: e.target.value } }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                      >
                        <option value="">Select script…</option>
                        {(project.dialogueScripts ?? []).map((sc) => (
                          <option key={sc.id} value={sc.id}>
                            {sc.name} ({sc.nodes.length} nodes)
                          </option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCenterMode('dialogue_tree')}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-semibold hover:bg-blue-100 dark:hover:bg-blue-900/50 cursor-pointer"
                    >
                      <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                      Open Visual Dialogue Tree Editor
                    </button>
                  </div>
                )}

                {selectedWidget.type === 'activity_log' && (() => {
                  const dsRaw = (selectedWidget.props.dataSource || '').trim();
                  const arrKey = dsRaw.replace(/^arrays\./, '');
                  const fieldKeys = arrKey ? getArrayFieldKeys(project.data.arrays, arrKey) : [];
                  const fieldListId = `insp-activity-log-fields-${selectedWidget.id}`;
                  return (
                    <div className={INSPECTOR_SECTION_WRAP} data-testid="insp-activity-log-section">
                      <div className={INSPECTOR_SECTION_HEADING}>Activity Feed / News Log</div>
                      <datalist id={fieldListId}>
                        {fieldKeys.map((fk) => (
                          <option key={fk} value={fk} />
                        ))}
                      </datalist>
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Feed Title
                        </label>
                        <input
                          type="text"
                          aria-label="Activity log feed title"
                          value={selectedWidget.props.fieldLabel ?? 'Activity Log'}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, fieldLabel: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Data Source
                        </label>
                        <select
                          aria-label="Activity log data source"
                          value={selectedWidget.props.dataSource ?? ''}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, dataSource: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                        >
                          <option value="">Built-in Game History (Notifications &amp; Events)</option>
                          {arrayNames.map((n) => (
                            <option key={n} value={`arrays.${n}`}>
                              arrays.{n}
                            </option>
                          ))}
                        </select>
                      </div>
                      {dsRaw && (
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                              Title Field
                            </label>
                            <input
                              type="text"
                              list={fieldListId}
                              aria-label="Activity log title field"
                              value={selectedWidget.props.itemTitleKey ?? 'title'}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, itemTitleKey: e.target.value },
                                }))
                              }
                              placeholder="title"
                              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                              Detail / Subtitle Field
                            </label>
                            <input
                              type="text"
                              list={fieldListId}
                              aria-label="Activity log detail field"
                              value={selectedWidget.props.itemSubtitleKey ?? 'detail'}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, itemSubtitleKey: e.target.value },
                                }))
                              }
                              placeholder="detail"
                              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                              Tag / Category Field
                            </label>
                            <input
                              type="text"
                              list={fieldListId}
                              aria-label="Activity log tag field"
                              value={selectedWidget.props.itemBadgeKey ?? 'tag'}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, itemBadgeKey: e.target.value },
                                }))
                              }
                              placeholder="tag"
                              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                              Timestamp / Date Field
                            </label>
                            <input
                              type="text"
                              list={fieldListId}
                              aria-label="Activity log timestamp field"
                              value={selectedWidget.props.logTimestampKey ?? 'date'}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: { ...w.props, logTimestampKey: e.target.value },
                                }))
                              }
                              placeholder="date"
                              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono"
                            />
                          </div>
                        </div>
                      )}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Max Height (px)
                          </label>
                          <input
                            type="number"
                            min={100}
                            max={900}
                            aria-label="Activity log max height"
                            value={selectedWidget.props.maxHeight ?? 240}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, maxHeight: Math.max(100, Number(e.target.value) || 240) },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Max Entries
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={200}
                            aria-label="Activity log max entries"
                            value={selectedWidget.props.maxItems ?? 20}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: { ...w.props, maxItems: Math.max(1, Number(e.target.value) || 20) },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono"
                          />
                        </div>
                      </div>
                      <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedWidget.props.logNewestFirst !== false}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, logNewestFirst: e.target.checked },
                            }))
                          }
                        />
                        Show newest entries at the top
                      </label>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                          Empty State Text
                        </label>
                        <input
                          type="text"
                          aria-label="Activity log empty text"
                          value={selectedWidget.props.emptyText ?? 'No activity recorded yet.'}
                          onChange={(e) =>
                            updateSelectedWidget((w) => ({
                              ...w,
                              props: { ...w.props, emptyText: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    </div>
                  );
                })()}

                {selectedWidget.type === 'achievements_list' && (
                  <div className={INSPECTOR_SECTION_WRAP}>
                    <div className={INSPECTOR_SECTION_HEADING}>Achievements &amp; Quests</div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Gallery Title</label>
                      <input
                        type="text"
                        value={selectedWidget.props.fieldLabel ?? 'Achievements & Quests'}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({ ...w, props: { ...w.props, fieldLabel: e.target.value } }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Default Filter</label>
                      <select
                        value={selectedWidget.props.achievementFilter ?? 'all'}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: {
                              ...w.props,
                              achievementFilter: e.target.value as 'all' | 'achievement' | 'quest',
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                      >
                        <option value="all">Show All (Achievements + Quests)</option>
                        <option value="achievement">Achievements Only</option>
                        <option value="quest">Quests Only</option>
                      </select>
                    </div>
                    <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedWidget.props.showAchievementProgress !== false}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: { ...w.props, showAchievementProgress: e.target.checked },
                          }))
                        }
                      />
                      Show overall completion progress bar
                    </label>
                  </div>
                )}

                {selectedWidget.type === 'cg_gallery' && (
                  <div className={INSPECTOR_SECTION_WRAP}>
                    <div className={INSPECTOR_SECTION_HEADING}>CG Artwork Gallery</div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">Gallery Title</label>
                      <input
                        type="text"
                        value={selectedWidget.props.galleryTitle ?? 'Unlockable CG Gallery'}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({ ...w, props: { ...w.props, galleryTitle: e.target.value } }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">Grid Columns</label>
                      <select
                        value={selectedWidget.props.galleryColumns ?? 3}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: { ...w.props, galleryColumns: Number(e.target.value) },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                      >
                        <option value={2}>2 Columns</option>
                        <option value={3}>3 Columns</option>
                        <option value={4}>4 Columns</option>
                      </select>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        CG Artwork Items ({(selectedWidget.props.galleryItems ?? []).length})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const fallbackImg = project.imageAssets[0]?.dataUrl ?? ARTWORK_GALLERY[0]?.url ?? '';
                          const nextItem: GalleryItemDef = {
                            id: `cg_${Date.now().toString(36)}`,
                            title: 'New CG Artwork',
                            caption: 'Describe this unlockable scene.',
                            imageUrl: fallbackImg,
                          };
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: {
                              ...w.props,
                              galleryItems: [...(w.props.galleryItems ?? []), nextItem],
                            },
                          }));
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-blue-600 text-white text-[11px] font-semibold hover:bg-blue-700 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                        Add CG
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      {(selectedWidget.props.galleryItems ?? []).map((item, idx) => (
                        <div
                          key={item.id}
                          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-2.5 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                              CG #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: {
                                    ...w.props,
                                    galleryItems: (w.props.galleryItems ?? []).filter((g) => g.id !== item.id),
                                  },
                                }))
                              }
                              className="text-red-500 hover:text-red-400 text-[11px] cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                          <input
                            type="text"
                            value={item.title}
                            placeholder="CG Title"
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  galleryItems: (w.props.galleryItems ?? []).map((g) =>
                                    g.id === item.id ? { ...g, title: e.target.value } : g,
                                  ),
                                },
                              }))
                            }
                            className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px]"
                          />
                          <input
                            type="text"
                            value={item.caption ?? ''}
                            placeholder="Caption shown in lightbox"
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  galleryItems: (w.props.galleryItems ?? []).map((g) =>
                                    g.id === item.id ? { ...g, caption: e.target.value } : g,
                                  ),
                                },
                              }))
                            }
                            className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px]"
                          />
                          <select
                            value={item.imageUrl}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  galleryItems: (w.props.galleryItems ?? []).map((g) =>
                                    g.id === item.id ? { ...g, imageUrl: e.target.value } : g,
                                  ),
                                },
                              }))
                            }
                            className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px]"
                          >
                            {project.imageAssets.map((ast) => (
                              <option key={ast.id} value={ast.dataUrl}>
                                Asset: {ast.name}
                              </option>
                            ))}
                          </select>
                          <select
                            value={item.unlockAchievementId ?? ''}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  galleryItems: (w.props.galleryItems ?? []).map((g) =>
                                    g.id === item.id
                                      ? { ...g, unlockAchievementId: e.target.value || undefined }
                                      : g,
                                  ),
                                },
                              }))
                            }
                            className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px]"
                          >
                            <option value="">Unlock Achievement: None</option>
                            {(project.achievements ?? []).map((ach) => (
                              <option key={ach.id} value={ach.id}>
                                Requires Achievement: {ach.title}
                              </option>
                            ))}
                          </select>
                          <div className="grid grid-cols-3 gap-1">
                            <input
                              type="text"
                              value={item.unlockConditionPath ?? ''}
                              placeholder="variables.score"
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: {
                                    ...w.props,
                                    galleryItems: (w.props.galleryItems ?? []).map((g) =>
                                      g.id === item.id
                                        ? { ...g, unlockConditionPath: e.target.value || undefined }
                                        : g,
                                    ),
                                  },
                                }))
                              }
                              className="col-span-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px] font-mono"
                            />
                            <input
                              type="text"
                              value={item.unlockConditionValue ?? ''}
                              placeholder=">= 100"
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: {
                                    ...w.props,
                                    galleryItems: (w.props.galleryItems ?? []).map((g) =>
                                      g.id === item.id
                                        ? {
                                            ...g,
                                            unlockConditionOp: g.unlockConditionOp ?? 'gte',
                                            unlockConditionValue: e.target.value,
                                          }
                                        : g,
                                    ),
                                  },
                                }))
                              }
                              className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px] font-mono"
                            />
                          </div>
                          <input
                            type="text"
                            value={item.lockedHint ?? ''}
                            placeholder="Locked hint (e.g. Reach 2,500 Score)"
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  galleryItems: (w.props.galleryItems ?? []).map((g) =>
                                    g.id === item.id ? { ...g, lockedHint: e.target.value } : g,
                                  ),
                                },
                              }))
                            }
                            className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px]"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedWidget.type === 'music_jukebox' && (
                  <div className={INSPECTOR_SECTION_WRAP}>
                    <div className={INSPECTOR_SECTION_HEADING}>Music Jukebox</div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">Jukebox Title</label>
                      <input
                        type="text"
                        value={selectedWidget.props.jukeboxTitle ?? 'Soundtrack Jukebox'}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({ ...w, props: { ...w.props, jukeboxTitle: e.target.value } }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        Tracks ({(selectedWidget.props.jukeboxTracks ?? []).length})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const firstTrack = project.audioTracks[0];
                          const nextTrack: JukeboxTrackDef = {
                            id: `jb_${Date.now().toString(36)}`,
                            trackId: firstTrack?.id ?? 'bgm_menu',
                            title: firstTrack?.name ?? 'Bonus Theme',
                            subtitle: firstTrack?.durationLabel ?? 'Soundtrack',
                          };
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: {
                              ...w.props,
                              jukeboxTracks: [...(w.props.jukeboxTracks ?? []), nextTrack],
                            },
                          }));
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-blue-600 text-white text-[11px] font-semibold hover:bg-blue-700 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                        Add Track
                      </button>
                    </div>
                    <div className="space-y-2">
                      {(selectedWidget.props.jukeboxTracks ?? []).map((tr) => (
                        <div
                          key={tr.id}
                          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-2.5 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <input
                              type="text"
                              value={tr.title}
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: {
                                    ...w.props,
                                    jukeboxTracks: (w.props.jukeboxTracks ?? []).map((x) =>
                                      x.id === tr.id ? { ...x, title: e.target.value } : x,
                                    ),
                                  },
                                }))
                              }
                              className="flex-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px]"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: {
                                    ...w.props,
                                    jukeboxTracks: (w.props.jukeboxTracks ?? []).filter((x) => x.id !== tr.id),
                                  },
                                }))
                              }
                              className="text-red-500 hover:text-red-400 text-[11px] cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                          <select
                            value={tr.trackId}
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  jukeboxTracks: (w.props.jukeboxTracks ?? []).map((x) =>
                                    x.id === tr.id ? { ...x, trackId: e.target.value } : x,
                                  ),
                                },
                              }))
                            }
                            className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px]"
                          >
                            {project.audioTracks.map((a) => (
                              <option key={a.id} value={a.id}>
                                Audio: {a.name}
                              </option>
                            ))}
                          </select>
                          <div className="grid grid-cols-3 gap-1">
                            <input
                              type="text"
                              value={tr.unlockConditionPath ?? ''}
                              placeholder="variables.score"
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: {
                                    ...w.props,
                                    jukeboxTracks: (w.props.jukeboxTracks ?? []).map((x) =>
                                      x.id === tr.id
                                        ? { ...x, unlockConditionPath: e.target.value || undefined }
                                        : x,
                                    ),
                                  },
                                }))
                              }
                              className="col-span-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px] font-mono"
                            />
                            <input
                              type="text"
                              value={tr.unlockConditionValue ?? ''}
                              placeholder=">= 100"
                              onChange={(e) =>
                                updateSelectedWidget((w) => ({
                                  ...w,
                                  props: {
                                    ...w.props,
                                    jukeboxTracks: (w.props.jukeboxTracks ?? []).map((x) =>
                                      x.id === tr.id
                                        ? {
                                            ...x,
                                            unlockConditionOp: x.unlockConditionOp ?? 'gte',
                                            unlockConditionValue: e.target.value,
                                          }
                                        : x,
                                    ),
                                  },
                                }))
                              }
                              className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px] font-mono"
                            />
                          </div>
                          <input
                            type="text"
                            value={tr.lockedHint ?? ''}
                            placeholder="Locked hint"
                            onChange={(e) =>
                              updateSelectedWidget((w) => ({
                                ...w,
                                props: {
                                  ...w.props,
                                  jukeboxTracks: (w.props.jukeboxTracks ?? []).map((x) =>
                                    x.id === tr.id ? { ...x, lockedHint: e.target.value } : x,
                                  ),
                                },
                              }))
                            }
                            className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px]"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedWidget.type === 'reading_controls' && (
                  <div className={INSPECTOR_SECTION_WRAP}>
                    <div className={INSPECTOR_SECTION_HEADING}>Reading &amp; Accessibility Controls</div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">Section Title</label>
                      <input
                        type="text"
                        value={selectedWidget.props.readingTitle ?? 'Reading, Auto-Play & Accessibility'}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({ ...w, props: { ...w.props, readingTitle: e.target.value } }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedWidget.props.showReadingAudio !== false}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: { ...w.props, showReadingAudio: e.target.checked },
                          }))
                        }
                      />
                      Show Audio Volume sliders (Master, Music, SFX)
                    </label>
                    <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedWidget.props.showReadingDisplay !== false}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: { ...w.props, showReadingDisplay: e.target.checked },
                          }))
                        }
                      />
                      Show Screen Resolution, Screen Scaling, Desktop &amp; Mobile UI Zoom &amp; Font Type
                    </label>
                    <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedWidget.props.showReadingAutoPlay !== false}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: { ...w.props, showReadingAutoPlay: e.target.checked },
                          }))
                        }
                      />
                      Show Text Speed &amp; Auto-Play Delay controls
                    </label>
                    <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedWidget.props.showReadingContrast !== false}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: { ...w.props, showReadingContrast: e.target.checked },
                          }))
                        }
                      />
                      Show High Contrast &amp; Reduced Motion toggles
                    </label>
                  </div>
                )}

                {selectedWidget.type === 'save_slots' && (
                  <div className={INSPECTOR_SECTION_WRAP}>
                    <div className={INSPECTOR_SECTION_HEADING}>Save Slots &amp; Player Backup</div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                        Number of Save Slots (1–12)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={selectedWidget.props.slotCount ?? 6}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: {
                              ...w.props,
                              slotCount: Math.max(1, Math.min(12, Math.round(Number(e.target.value) || 6))),
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                        Go To Scene After Load (Optional)
                      </label>
                      <select
                        value={selectedWidget.props.afterLoadSceneId ?? ''}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: { ...w.props, afterLoadSceneId: e.target.value || undefined },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                      >
                        <option value="">Stay on Saved Scene</option>
                        {project.scenes.map((sc) => (
                          <option key={sc.id} value={sc.id}>
                            {sc.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        data-testid="insp-save-slots-backup-toggle"
                        checked={selectedWidget.props.showSaveBackup !== false}
                        onChange={(e) =>
                          updateSelectedWidget((w) => ({
                            ...w,
                            props: { ...w.props, showSaveBackup: e.target.checked },
                          }))
                        }
                      />
                      Show Export / Import Save File (.json) &amp; Copy/Paste Save Code
                    </label>
                  </div>
                )}
              </>
            )}
          </div>
        </aside>
      )}
    </div>
  );
}
