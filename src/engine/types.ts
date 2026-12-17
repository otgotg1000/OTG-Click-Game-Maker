export type BuiltInFontFamily =
  | 'Plus Jakarta Sans'
  | 'DM Sans'
  | 'Inter'
  | 'Space Grotesk'
  | 'Lora'
  | 'JetBrains Mono';

export type FontFamilyOption = BuiltInFontFamily | (string & {});

export type TextWrapMode = 'wrap' | 'break_all' | 'nowrap';

export interface CustomFontAsset {
  id: string;
  name: string;
  fontFamily: string;
  dataUrl: string;
  format: 'woff2' | 'woff' | 'truetype' | 'opentype';
}

export type ArrayRowGroupMode = 'none' | 'manual' | 'field';

export interface ArrayRowFolder {
  id: string;
  name: string;
}

export interface ArrayRowGroupingConfig {
  mode: ArrayRowGroupMode;
  groupByField?: string;
  folders: ArrayRowFolder[];
  rowFolderMap: Record<string, string>;
}

export interface LocalizationLanguage {
  code: string;
  label: string;
}

export interface LocalizationConfig {
  defaultLang: string;
  languages: LocalizationLanguage[];
  entries: Record<string, Record<string, string>>;
}

export type SfxPresetId =
  | 'sfx_click'
  | 'sfx_coin'
  | 'sfx_levelup'
  | 'sfx_alert'
  | 'sfx_whoosh';

export type FontSizeOption = 'small' | 'medium' | 'large' | 'xlarge';
export type TextSpeedOption = 'slow' | 'normal' | 'fast' | 'instant';

export type ResolutionPresetOption =
  | '960x540'
  | '1280x720'
  | '1920x1080'
  | '2560x1440'
  | '540x960'
  | '720x1280'
  | '1080x1920'
  | '1440x2560';

export type ResolutionOption =
  | ResolutionPresetOption
  | 'fit'
  | 'fill'
  | 'stretch'
  | 'scale'
  | '1024x768'
  | '1600x900';

export type SceneTransitionType = 'none' | 'fade' | 'slide' | 'pop';
export type WidgetAnimationType = 'none' | 'fade' | 'pop' | 'slide-up';
export type HoverAnimationType = 'none' | 'lift_zoom' | 'zoom' | 'lift' | 'glow';

export type ThemePresetId =
  | 'light'
  | 'dark'
  | 'warm'
  | 'cotton_candy'
  | 'cyberpunk_volt'
  | 'glass_frost'
  | 'glass_aurora'
  | 'dark_edge'
  | 'twilight_amber';
export type StudioThemeId =
  | 'dark'
  | 'light'
  | 'cotton_candy'
  | 'cyberpunk_volt'
  | 'dark_edge'
  | 'twilight_amber'
  | 'paper';
export type ProjectTemplateId =
  | 'starter_agency'
  | 'visual_novel'
  | 'idle_clicker'
  | 'portrait_rpg_clicker'
  | 'card_collector'
  | 'blank';
export type ScreenOrientation = 'landscape' | 'portrait';
export type DevicePreviewMode = 'desktop' | 'tablet' | 'phone';

export interface GameThemeConfig {
  preset: ThemePresetId;
  accentColor: string;
  secondaryAccentColor?: string;
  backgroundColor: string;
  surfaceColor: string;
  textColor: string;
  borderRadius: 'sharp' | 'rounded' | 'pill';
  glassmorphism?: boolean;
  glassBlurPx?: number;
}

export interface NamedGameTheme {
  id: string;
  name: string;
  theme: GameThemeConfig;
}

export interface ImageAsset {
  id: string;
  name: string;
  dataUrl: string;
  category: 'portrait' | 'background' | 'icon' | 'ui';
}

export type ParticleEffectType = 'none' | 'confetti' | 'rain' | 'snow' | 'sparkles' | 'petals';

export interface HistoryLogEntry {
  id: string;
  kind: 'dialogue' | 'choice' | 'notice' | 'achievement';
  speaker?: string;
  text: string;
  sceneName?: string;
  timestamp: string;
}

export interface ToastNotification {
  id: string;
  title: string;
  subtitle?: string;
  icon?: 'trophy' | 'star' | 'coins' | 'sparkles' | 'heart' | 'check';
}

export interface CharacterSlot {
  id: string;
  name: string;
  position: 'left' | 'center' | 'right';
  activeExpression: string;
  expressions: Record<string, string>;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  category: 'achievement' | 'quest';
  icon: 'trophy' | 'star' | 'coins' | 'sparkles' | 'heart' | 'check';
  secret?: boolean;
  rewardText?: string;
  condition?: EventCondition;
  sfxPreset?: SfxPresetId;
}

export interface DialogueChoiceNode {
  id: string;
  label: string;
  nextNodeId?: string;
  condition?: EventCondition;
  setPath?: string;
  setValue?: string;
  addPath?: string;
  addDelta?: number;
}

export interface DialogueNode {
  id: string;
  speaker: string;
  portraitUrl?: string;
  expression?: string;
  text: string;
  nextNodeId?: string;
  choices?: DialogueChoiceNode[];
  endSceneId?: string;
}

export interface DialogueScript {
  id: string;
  name: string;
  startNodeId: string;
  nodes: DialogueNode[];
}

export type ScreenScaleMode = 'fit' | 'fill' | 'stretch' | 'scale';
export type MobileLandscapeMode = 'responsive' | 'auto_rotate' | 'rotate_prompt';
export type MobileUiScaleOption = 'auto' | '1' | '1.35' | '1.65' | '2' | (string & {});
export type DesktopUiScaleOption = '1' | '1.15' | '1.25' | '1.5' | '1.75' | '2' | (string & {});
export type WidgetStickyPosition = 'none' | 'top' | 'bottom';

export interface ExportPolishConfig {
  faviconUrl?: string;
  splashEnabled: boolean;
  splashTitle?: string;
  splashSubtitle?: string;
  splashButtonLabel?: string;
  aspectRatioMode: 'responsive' | '16:9' | '4:3' | '9:16';
  screenScaleMode?: ScreenScaleMode;
  mobileLandscapeMode?: MobileLandscapeMode;
  mobileUiScale?: MobileUiScaleOption;
  desktopUiScale?: DesktopUiScaleOption;
  hapticFeedback?: boolean;
  lockPinchZoom?: boolean;
  confirmExitOnBack?: boolean;
}

export interface OfflineProgressConfig {
  enabled: boolean;
  targetVariable: string;
  ratePerSecondExpr: string;
  maxOfflineHours: number;
  minAwaySeconds: number;
  welcomeTitle: string;
  currencyPrefix: string;
}

export type UniversalWidgetType =
  // Containers (can hold children)
  | 'vbox'
  | 'hbox'
  | 'grid'
  | 'panel'
  | 'banner'
  | 'tabs'
  | 'modal'
  | 'sidebar'
  | 'scroll_box'
  | 'collapsible'
  // Basic UI & Interactive Elements
  | 'text'
  | 'button'
  | 'image'
  | 'image_map'
  | 'character_stage'
  | 'dialogue_box'
  | 'dialogue_runner'
  | 'choice_menu'
  | 'countdown_timer'
  | 'stat_counter'
  | 'progress_bar'
  | 'status_badge'
  | 'spacer'
  | 'divider'
  | 'callout'
  // Inputs & Controls
  | 'input'
  | 'textarea'
  | 'date_input'
  | 'select'
  | 'slider'
  | 'checkbox'
  | 'toggle_switch'
  | 'number_stepper'
  | 'star_rating'
  | 'radio_group'
  // Universal Data, Media & Prefabs
  | 'data_list'
  | 'item_grid'
  | 'data_table'
  | 'activity_log'
  | 'stat_chart'
  | 'achievements_list'
  | 'cg_gallery'
  | 'music_jukebox'
  | 'reading_controls'
  | 'save_slots'
  | 'audio_player'
  | 'prefab_instance';

export const CONTAINER_WIDGET_TYPES: UniversalWidgetType[] = [
  'vbox',
  'hbox',
  'grid',
  'panel',
  'banner',
  'tabs',
  'modal',
  'sidebar',
  'scroll_box',
  'collapsible',
];

export type SidebarSide = 'left' | 'right';

export function isContainerWidget(type: UniversalWidgetType): boolean {
  return CONTAINER_WIDGET_TYPES.includes(type);
}

export type PrimitiveValue = string | number | boolean;
export type DataRecord = Record<string, unknown>;

export interface UniversalDataStore {
  variables: Record<string, PrimitiveValue>;
  arrays: Record<string, DataRecord[]>;
  dictionaries: Record<string, Record<string, DataRecord | PrimitiveValue>>;
}

export interface TableColumnDef {
  key: string;
  label: string;
  format?: 'text' | 'number' | 'money' | 'date';
  align?: 'left' | 'right';
}

export interface SelectOptionDef {
  label: string;
  value: string;
  imageUrl?: string;
}

export interface ImageHotspot {
  id: string;
  label: string;
  xPct: number; // 0..100
  yPct: number; // 0..100
  wPct: number; // 5..100
  hPct: number; // 5..100
  tooltip?: string;
}

export interface WeightedChoiceDef {
  id: string;
  label: string;
  value: string;
  weight: number;
}

export interface ChoiceMenuOption {
  id: string;
  label: string;
  sublabel?: string;
  conditionPath?: string;
  conditionOp?: ConditionOperator;
  conditionValue?: string;
  lockMode?: 'hide' | 'disable';
}

export interface GalleryItemDef {
  id: string;
  title: string;
  caption?: string;
  imageUrl: string;
  unlockAchievementId?: string;
  unlockConditionPath?: string;
  unlockConditionOp?: ConditionOperator;
  unlockConditionValue?: string;
  lockedHint?: string;
}

export interface JukeboxTrackDef {
  id: string;
  trackId: string;
  title: string;
  subtitle?: string;
  unlockAchievementId?: string;
  unlockConditionPath?: string;
  unlockConditionOp?: ConditionOperator;
  unlockConditionValue?: string;
  lockedHint?: string;
}

export type DataFilterOperator =
  | 'equals'
  | 'not_equals'
  | 'contains'
  | 'not_contains'
  | 'gte'
  | 'lte';

export interface DataFilterRule {
  id: string;
  key: string;
  operator?: DataFilterOperator;
  valueExpr: string;
}

export type ResponsiveVisibilityMode = 'all' | 'desktop_only' | 'mobile_only';

export type ArrayStatOperator = 'sum' | 'avg' | 'min' | 'max' | 'count';

export interface StatusBadgeRule {
  id: string;
  match: string;
  bgColor: string;
  textColor?: string;
  label?: string;
}

export interface WidgetProps {
  // Per-widget custom appearance (supported across all widgets & containers)
  bgColor?: string;
  bgOpacity?: number; // 0..100 background/underlay opacity (default 100)
  textColor?: string;
  fontFamily?: FontFamilyOption | '';
  opacity?: number; // 0..100 (default 100)
  borderColor?: string;
  borderWidth?: number; // 0..6 px
  borderOff?: boolean; // explicitly removes all borders
  borderRadiusPx?: number; // optional px override
  shadow?: 'none' | 'sm' | 'md' | 'lg';
  textAlign?: 'left' | 'center' | 'right';
  textWrap?: TextWrapMode;
  fontSizePx?: number; // optional px override
  fontWeight?: '' | 'normal' | 'medium' | 'semibold' | 'bold';
  visibleCondition?: {
    leftPath: string;
    operator: ConditionOperator;
    rightValue: string;
  };

  // Layout & container props
  gap?: number;
  padding?: number;
  columns?: number;
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'between' | 'end';
  wrap?: boolean;
  surface?: 'transparent' | 'white' | 'subtle' | 'dark';
  minHeight?: number;
  maxHeight?: number;
  maxWidth?: number;
  scrollDirection?: 'vertical' | 'horizontal';
  visible?: boolean;
  /** Quick responsive screen visibility: show on all screens, desktop/landscape only, or mobile/portrait only. */
  responsiveVisibility?: ResponsiveVisibilityMode;
  stickyPosition?: WidgetStickyPosition;
  stickyOffsetPx?: number;
  enterAnimation?: WidgetAnimationType;
  hoverEffect?: HoverAnimationType;
  glassmorphism?: boolean;

  // Tabs & Modal & Sidebar & Spacer
  tabLabels?: string[];
  defaultTabIndex?: number;
  modalTitle?: string;
  modalAlign?: 'center' | 'top' | 'bottom';
  openByDefault?: boolean;
  sidebarSide?: SidebarSide;
  sidebarTitle?: string;
  sidebarWidth?: number | string;
  sidebarShowTrigger?: boolean;
  sidebarTriggerLabel?: string;
  sidebarBackdrop?: boolean;
  collapsibleTitle?: string;
  collapsibleSubtitle?: string;
  collapsibleDefaultOpen?: boolean;
  spacerDirection?: 'horizontal' | 'vertical';
  spacerHeight?: number;
  spacerWidth?: number;
  showDivider?: boolean;
  // Section Divider & Callout Box
  dividerStyle?: 'solid' | 'dashed' | 'dotted';
  dividerLabel?: string;
  calloutTone?: 'info' | 'success' | 'warning' | 'danger';
  calloutTitle?: string;

  // Text & Heading & Dialogue Box & Stat Counter
  text?: string;
  textVariant?: 'h1' | 'h2' | 'h3' | 'body' | 'caption';
  speakerExpr?: string;
  typeSpeedMs?: number;
  statFormat?: 'text' | 'number' | 'money';
  statSubtext?: string;
  showStatLabel?: boolean;
  showStatSubtext?: boolean;
  showStatUnderlay?: boolean;
  statAlign?: 'left' | 'center' | 'right';

  // Choice Menu & Countdown Timer
  choiceOptions?: ChoiceMenuOption[];
  durationSec?: number;
  autoStart?: boolean;
  showProgressBar?: boolean;

  // Button
  label?: string;
  buttonVariant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  buttonSize?: 'sm' | 'md' | 'lg' | 'xl';
  buttonShape?: 'theme' | 'square' | 'rounded' | 'pill';
  hoverBgColor?: string;
  hoverTextColor?: string;
  hoverButtonSize?: '' | 'sm' | 'md' | 'lg' | 'xl';
  hoverButtonShape?: '' | 'square' | 'rounded' | 'pill';
  // Confirmation Dialog before button click executes
  confirmEnabled?: boolean;
  confirmTitle?: string;
  confirmMessage?: string;
  confirmOkLabel?: string;
  confirmCancelLabel?: string;
  // Status Badge props
  badgePrefix?: string;
  badgeSize?: 'sm' | 'md' | 'lg';
  badgeShape?: 'pill' | 'rounded' | 'square';
  badgeDefaultColor?: string;
  badgeRules?: StatusBadgeRule[];
  // Toggle Switch props
  toggleOnLabel?: string;
  toggleOffLabel?: string;
  toggleActiveColor?: string;
  buttonAlign?: 'left' | 'center' | 'right';
  buttonStockIcon?: string;
  buttonIconUrl?: string;
  buttonIconColor?: string;
  buttonIconOnly?: boolean;
  buttonIconPosition?: 'left' | 'right' | 'top';
  buttonIconSize?: number;
  fullWidth?: boolean;
  cooldownSec?: number;
  disabledHint?: string;
  disabledCondition?: {
    leftPath: string;
    operator: ConditionOperator;
    rightValue: string;
  };

  // Image / Photo / Banner / Image Map
  imageUrl?: string;
  alt?: string;
  aspectRatio?: '1:1' | '16:9' | '4:3' | 'auto';
  imageOrientation?: 'square' | 'portrait' | 'landscape';
  imageWidth?: number;
  imageHeight?: number;
  imageFit?: 'cover' | 'contain';
  imagePosition?: 'center' | 'top' | 'bottom';
  imageAlign?: 'left' | 'center' | 'right';
  imageScreenMode?: 'default' | 'fill' | 'fit' | 'stretch';
  imageAsUnderlay?: boolean;
  imageFadeBottom?: boolean;
  imageFadeLeft?: boolean;
  imageFadeRight?: boolean;
  imageFadeColor?: string;
  imageFadeStrength?: number; // 15..85% edge fade depth
  rounded?: 'none' | 'md' | 'xl' | 'full';
  clickableHint?: boolean;
  hotspots?: ImageHotspot[];
  // Banner-specific visual styling
  bannerBottomFade?: boolean;
  bannerFadeColor?: string;
  bannerFadeStrength?: number; // 20..90% height of bottom fade
  bannerUnderlayMode?: boolean;
  bannerOverlayOffset?: number; // px overlap for underlay children (default 72)

  // Form Controls (bind to any variable or dictionary path)
  bindPath?: string;
  fieldLabel?: string;
  placeholder?: string;
  textareaRows?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  step?: number;
  /** Optional unit suffix shown in Number Stepper (e.g. 'x', 'px', 'pts'). */
  stepperUnit?: string;
  /** Star Rating widget props (interactive or read-only display). */
  starMax?: number;
  starInteractive?: boolean;
  starColor?: string;
  starSize?: 'sm' | 'md' | 'lg';
  starShowNumeric?: boolean;
  options?: SelectOptionDef[];
  radioDirection?: 'horizontal' | 'vertical';
  /** Display style for radio_group: 'classic' (radio dots) or 'segmented' (pill/bar control). */
  radioStyle?: 'classic' | 'segmented';
  /** Optional custom active highlight color for segmented radio_group (defaults to game theme accent). */
  radioActiveColor?: string;
  /** Optional Array source for select dropdown options (e.g. 'arrays.allIdols'). */
  optionsDataSource?: string;
  /** Optional additional Array sources merged into this select dropdown (e.g. ['arrays.boygroups']). */
  optionsExtraDataSources?: string[];
  /** Display label format for Array-backed select options, e.g. '(arrays.allIdols.groupAsal + arrays.allIdols.nama)' or '{{groupAsal}} {{nama}}'. */
  optionsLabelTemplate?: string;
  /** Which item field to save as the selected value for Array-backed select options (defaults to 'id'). */
  optionsValueField?: string;
  /** Optional blank/placeholder top option label for Array-backed select dropdowns (saved value is ''). */
  optionsPlaceholder?: string;
  /** Optional filter field for Array-backed select options (e.g. 'groupId'). */
  optionsFilterKey?: string;
  /** Optional filter match expression for Array-backed select options (e.g. '{{variables.selectedGroupId}}'). */
  optionsFilterEqualsExpr?: string;
  /** Optional sort field for Array-backed select options. */
  optionsSortField?: string;
  /** Optional sort direction for Array-backed select options. */
  optionsSortDirection?: 'asc' | 'desc';
  required?: boolean;

  // Progress / Stat Bar
  valueExpr?: string;
  maxValue?: number;
  showValueLabel?: boolean;

  // Universal Data List & Item Grid
  dataSource?: string;
  /** Optional additional Array sources merged with dataSource (Multi-Array Leaderboard / Combined List). */
  extraDataSources?: string[];
  /** Optional Array name whose item IDs are automatically hidden from this list/table/grid/select. */
  excludeArrayName?: string;
  /** Optional max number of items/rows to show after filtering and sorting (e.g. Top 10 Leaderboard). */
  maxItems?: number;
  /** Optional timestamp field key for Activity Feed / News Log widget. */
  logTimestampKey?: string;
  /** Display newest entries at top of Activity Feed / News Log (default true). */
  logNewestFirst?: boolean;
  filterKey?: string;
  filterOperator?: DataFilterOperator;
  filterEqualsExpr?: string;
  /** Additional stacked filter rules (AND logic) for Data List, Item Grid & Data Table. */
  extraFilters?: DataFilterRule[];
  /** Built-in live search bar rendered above Data List, Item Grid & Data Table. */
  showSearchBar?: boolean;
  searchPlaceholder?: string;
  /** Optional variable / template expression driving live search (e.g. '{{variables.searchQuery}}'). */
  searchExpr?: string;
  /** Optional comma-separated field names to search (blank = all non-image text/number fields). */
  searchFields?: string;
  /** Pagination / Load More controls for large Data Lists, Item Grids & Data Tables. */
  paginationEnabled?: boolean;
  pageSize?: number;
  paginationStyle?: 'pages' | 'load_more';
  clickNavigateSceneId?: string;
  clickSaveToVariable?: string;
  clickSaveField?: string;
  itemLayout?:
    | 'card'
    | 'row'
    | 'portrait_card'
    | 'profile_grid'
    | 'gradient_row'
    | 'wide_photo_bars'
    | 'split_banner_row'
    | 'vertical_typo_poster'
    | (string & {});
  itemCardBgColor?: string;
  itemRowShape?: 'default' | 'rounded' | 'pill' | 'square';
  itemColumns?: number | string;
  /** Optional Mobile / Portrait column override (1–9 or variable expression; blank = inherit Desktop itemColumns). */
  itemColumnsMobile?: number | string;
  dataListAlign?: 'left' | 'center' | 'right';
  itemTitleKey?: string;
  itemSubtitleKey?: string;
  itemBadgeKey?: string;
  itemMetaKey?: string;
  itemDetailFields?: string;
  itemImageKey?: string;
  itemQtyKey?: string;
  itemActionLabel?: string;
  emptyText?: string;
  highlightKey?: string;
  highlightEqualsExpr?: string;

  // Universal Data Table
  tableColumns?: TableColumnDef[];
  sortByKey?: string;
  sortDirection?: 'asc' | 'desc' | (string & {});
  showRankColumn?: boolean;
  highlightRowKey?: string;
  highlightRowValue?: string;

  // Save Slots
  slotCount?: number;
  afterLoadSceneId?: string;
  /** Show Export/Import Save File (.json) & Save Code backup bar inside Save Slots (default true). */
  showSaveBackup?: boolean;

  // Stat Bar / Radar Chart
  chartType?: 'bar' | 'radar';
  chartTitle?: string;
  chartSourcePath?: string;
  chartKeys?: string; // comma-separated fields for dict OR "labelKey:valueKey" for array
  chartMax?: number;
  chartColor?: string;

  // Multi-Character Stage (VN / Dialogue Layer)
  stageSlots?: CharacterSlot[];
  activeSpeakerSlotId?: string;
  stageHeight?: number;
  stageBgUrl?: string;

  // Visual Branching Dialogue Runner
  scriptId?: string;
  dialogueStageWidgetId?: string;

  // Achievements & Quests Gallery
  achievementFilter?: 'all' | 'achievement' | 'quest';
  showAchievementProgress?: boolean;

  // Unlockable CG Gallery
  galleryTitle?: string;
  galleryColumns?: number;
  galleryItems?: GalleryItemDef[];

  // Unlockable Music Jukebox
  jukeboxTitle?: string;
  jukeboxTracks?: JukeboxTrackDef[];

  // Player Reading & Accessibility Controls
  readingTitle?: string;
  showReadingAudio?: boolean;
  showReadingDisplay?: boolean;
  showReadingAutoPlay?: boolean;
  showReadingContrast?: boolean;

  // Prefab Instance
  prefabId?: string;
}

export interface SceneWidget {
  id: string;
  type: UniversalWidgetType;
  name: string;
  props: WidgetProps;
  children?: SceneWidget[];
  prefabInstanceId?: string;
}

export interface WidgetPrefab {
  id: string;
  name: string;
  description: string;
  rootWidget: SceneWidget;
}

// ============================================================
// GDevelop-style Event Sheet (WHEN Trigger + Conditions -> THEN Actions)
// ============================================================

export type EventTriggerType =
  | 'on_widget_click'
  | 'on_item_click'
  | 'on_choice_click'
  | 'on_countdown_end'
  | 'on_input_change'
  | 'on_widget_hover'
  | 'on_hotspot_click'
  | 'on_key_press'
  | 'on_timer'
  | 'on_game_start'
  | 'on_scene_start'
  | 'on_date_change'
  | 'on_achievement_unlock'
  | 'on_viewport_change'
  | 'on_variable_change'
  | 'on_custom_event';

export interface EventTrigger {
  type: EventTriggerType;
  widgetId?: string; // widget click, item click, choice click, countdown end, input change, hover, hotspot
  hotspotId?: string; // specific hotspot on an image_map widget (empty = any hotspot)
  choiceId?: string; // specific choice on a choice_menu widget (empty = any choice)
  key?: string; // keyboard key for on_key_press (e.g. 'Space', 'Enter', 'Escape', 'KeyH')
  intervalSec?: number; // periodic interval in seconds for on_timer
  eventName?: string; // for on_custom_event (linked events)
  achievementId?: string; // for on_achievement_unlock (empty = any achievement)
  variablePath?: string; // for on_variable_change (e.g. 'variables.hp', blank = any variable)
}

export type ConditionOperator =
  | 'equals'
  | 'not_equals'
  | 'contains'
  | 'not_contains'
  | 'starts_with'
  | 'ends_with'
  | 'between'
  | 'gte'
  | 'lte'
  | 'gt'
  | 'lt'
  | 'not_empty'
  | 'is_empty'
  | 'array_contains_id'
  | 'array_not_contains_id'
  | 'array_contains_field'
  | 'array_not_contains_field'
  | 'array_length_gte'
  | 'array_length_lte'
  | 'array_is_empty'
  | 'array_not_empty'
  | 'dict_has_key'
  | 'dict_not_has_key'
  | 'achievement_unlocked'
  | 'is_birthday_today'
  | 'array_has_birthday_today'
  | 'is_desktop_landscape'
  | 'is_mobile_portrait';

export type RuntimeViewportMode = 'desktop_landscape' | 'mobile_portrait';

export interface EventCondition {
  id: string;
  leftPath: string;
  operator: ConditionOperator;
  rightValue: string;
}

export type EventActionType =
  | 'go_to_scene'
  | 'go_back_scene'
  | 'confirm_dialog'
  | 'prompt_input_dialog'
  | 'set_value'
  | 'toggle_boolean'
  | 'transform_text'
  | 'add_number'
  | 'compute_math'
  | 'set_random_number'
  | 'weighted_choice'
  | 'chance_branch'
  | 'for_each_array'
  | 'update_array_items'
  | 'filter_array'
  | 'remove_matching_array_items'
  | 'slice_array'
  | 'deduplicate_array'
  | 'sort_array'
  | 'shuffle_array'
  | 'clear_array'
  | 'pick_random_from_array'
  | 'compute_array_stat'
  | 'merge_arrays'
  | 'copy_item_to_array'
  | 'move_item_between_arrays'
  | 'lookup_array_item'
  | 'reset_array'
  | 'clone_array'
  | 'remove_item_from_array'
  | 'set_dict_entry'
  | 'delete_dict_entry'
  | 'clear_dictionary'
  | 'append_record_to_array'
  | 'set_widget_prop'
  | 'scroll_to_widget'
  | 'control_countdown'
  | 'open_modal'
  | 'close_modal'
  | 'open_sidebar'
  | 'close_sidebar'
  | 'toggle_sidebar'
  | 'expand_collapsible'
  | 'collapse_collapsible'
  | 'toggle_collapsible'
  | 'set_active_tab'
  | 'wait'
  | 'trigger_event'
  | 'repeat_event'
  | 'advance_date'
  | 'sync_real_date'
  | 'play_audio'
  | 'stop_audio'
  | 'play_sfx'
  | 'screen_shake'
  | 'screen_flash'
  | 'screen_particles'
  | 'set_character_expression'
  | 'unlock_achievement'
  | 'start_dialogue'
  | 'save_slot'
  | 'auto_save'
  | 'load_slot'
  | 'load_auto_save'
  | 'delete_save_slot'
  | 'reset_game'
  | 'show_toast'
  | 'show_notice'
  | 'floating_text'
  | 'copy_to_clipboard'
  | 'set_game_theme'
  | 'set_language';

export type TextTransformOp =
  | 'uppercase'
  | 'lowercase'
  | 'trim'
  | 'capitalize'
  | 'replace'
  | 'join_array';

export interface EventAction {
  id: string;
  type: EventActionType;
  // Navigation
  targetSceneId?: string;
  // Variable / path mutation
  targetPath?: string;
  valueExpr?: string;
  deltaExpr?: string;
  // Math expression & Random & Weighted Choice
  formulaExpr?: string;
  minVal?: number;
  maxVal?: number;
  choices?: WeightedChoiceDef[];
  // For-Each Array Loop, Update Matching & Sort Array
  itemField?: string;
  loopOp?: 'add' | 'set' | 'multiply';
  matchField?: string;
  matchValueExpr?: string;
  sortDirection?: 'asc' | 'desc';
  // Array / Dictionary ops
  arrayName?: string;
  /** Source array names to combine for merge_arrays action (e.g. ['girlgroups', 'boygroups']). */
  sourceArrays?: string[];
  /** Destination array name for merge_arrays action (e.g. 'leaderboard'). */
  targetArrayName?: string;
  sourceExpr?: string;
  itemIdExpr?: string;
  preventDuplicates?: boolean;
  dictName?: string;
  dictKeyExpr?: string;
  // Append record fields
  recordTemplate?: Record<string, string>;
  // Dynamic widget / Modal / Tab controls
  targetWidgetId?: string;
  propName?:
    | 'text'
    | 'imageUrl'
    | 'visible'
    | 'label'
    | 'bgColor'
    | 'textColor'
    | 'itemLayout'
    | 'itemColumns'
    | 'itemColumnsMobile'
    | 'itemImageKey'
    | 'sortByKey'
    | 'sortDirection'
    | 'sidebarWidth';
  propValueExpr?: string;
  tabIndex?: number;
  // Wait delay (seconds)
  delaySec?: number;
  // Link / chain to another Event by name
  eventName?: string;
  // Date / Audio / SFX / Screen FX / Save / Toast / Notice
  days?: number;
  trackId?: string;
  sfxTrackId?: string;
  sfxPreset?: SfxPresetId;
  shakeIntensity?: 'light' | 'medium' | 'heavy';
  flashColor?: string;
  particleEffect?: Exclude<ParticleEffectType, 'none'>;
  durationMs?: number;
  slotId?: number;
  messageExpr?: string;
  toastTitle?: string;
  toastSubtitle?: string;
  toastIcon?: 'trophy' | 'star' | 'coins' | 'sparkles' | 'heart' | 'check';
  // Floating Click Text Popup
  floatingTextExpr?: string;
  floatingColor?: string;
  floatingSize?: 'sm' | 'md' | 'lg';
  // Character Stage / Achievement / Branching Dialogue
  slotIdStr?: string;
  expressionName?: string;
  setActiveSpeaker?: boolean;
  achievementId?: string;
  scriptId?: string;
  // Multi-theme switching
  themeId?: string;
  startNodeId?: string;
  // Go Back Scene fallback
  fallbackSceneId?: string;
  // Confirmation Dialog event action
  confirmTitle?: string;
  confirmMessage?: string;
  confirmOkLabel?: string;
  confirmCancelLabel?: string;
  cancelEventName?: string;
  // Advanced Array Ops & Repeat Loop
  statOp?: ArrayStatOperator;
  excludeArrayName?: string;
  removeFromSource?: boolean;
  repeatCountExpr?: string;
  filterOperator?: DataFilterOperator;
  // Countdown Timer control
  countdownAction?: 'start' | 'pause' | 'reset' | 'restart';
  durationSec?: number;
  // Ask Text Input Popup
  promptPlaceholder?: string;
  // Slice / Trim Array
  sliceMode?: 'first' | 'last' | 'range';
  sliceStartExpr?: string;
  sliceCountExpr?: string;
  // Transform Text / Join Array
  textOp?: TextTransformOp;
  searchText?: string;
  replaceText?: string;
  separator?: string;
  // Probability Chance Branch
  chancePctExpr?: string;
  failEventName?: string;
  // Deduplicate Array
  dedupeKeep?: 'first' | 'last';
  // Switch Language
  languageCode?: string;
}

export interface GameEvent {
  id: string;
  name: string;
  group?: string;
  enabled: boolean;
  conditionLogic?: 'all' | 'any';
  trigger: EventTrigger;
  conditions: EventCondition[];
  actions: EventAction[];
  elseActions?: EventAction[];
}

export interface CustomEventRecipe {
  id: string;
  label: string;
  description: string;
  group: string;
  trigger: EventTrigger;
  conditionLogic?: 'all' | 'any';
  conditions: EventCondition[];
  actions: EventAction[];
  elseActions?: EventAction[];
}

export interface GameScene {
  id: string;
  name: string;
  description: string;
  transition?: SceneTransitionType;
  weatherEffect?: ParticleEffectType;
  backgroundImage?: string;
  bgmTrackId?: string;
  widgets: SceneWidget[];
  events: GameEvent[];
}

export type SynthPresetId =
  | 'menu_serenade'
  | 'agency_lounge'
  | 'rehearsal_pulse'
  | 'dialogue_warm'
  | 'leaderboard_fanfare';

export interface AudioTrack {
  id: string;
  name: string;
  artist: string;
  kind: 'synth' | 'uploaded';
  channel?: 'bgm' | 'sfx';
  synthPreset?: SynthPresetId;
  sfxPreset?: SfxPresetId;
  dataUrl?: string;
  loop: boolean;
  durationLabel: string;
}

export interface MonetaryConfig {
  currencySymbol: string;
  abbreviationThreshold: number;
  decimals: number;
  abbreviateEnabled: boolean;
}

export interface DateConfig {
  mode: 'realtime' | 'calendar';
  format: 'MMM D, YYYY' | 'DD-MM-YYYY' | 'YYYY-MM-DD' | 'full';
  startDateIso: string;
}

export interface GameSettings {
  masterVolume: number;
  bgmVolume: number;
  sfxVolume: number;
  resolution: ResolutionOption;
  screenScaleMode?: ScreenScaleMode;
  mobileUiScale?: MobileUiScaleOption;
  desktopUiScale?: DesktopUiScaleOption;
  fontSize: FontSizeOption;
  fontFamily: FontFamilyOption;
  language?: string;
  textSpeed?: TextSpeedOption;
  autoPlayDelaySec?: number;
  highContrast?: boolean;
  reducedMotion?: boolean;
  activeThemeId?: string;
}

export interface EventTraceEntry {
  id: string;
  timestamp: string;
  scope: 'scene' | 'global';
  eventName: string;
  triggerLabel: string;
  outcome: 'ran_then' | 'ran_else' | 'skipped';
  actionsSummary: string[];
}

export interface GameRuntimeState {
  currentSceneId: string;
  sceneHistory?: string[];
  sceneHistoryIndex?: number;
  currentDateIso: string;
  data: UniversalDataStore;
  settings: GameSettings;
  widgetOverrides: Record<string, Partial<WidgetProps>>;
  activeTabs: Record<string, number>;
  openModals: Record<string, boolean>;
  openSidebars?: Record<string, boolean>;
  openCollapsibles?: Record<string, boolean>;
  activeTrackId: string | null;
  unlockedAchievements?: Record<string, string>;
  stageStates?: Record<string, { activeSpeakerSlotId?: string; expressions: Record<string, string> }>;
  dialogueStates?: Record<string, { scriptId: string; currentNodeId: string | null }>;
  historyLog?: HistoryLogEntry[];
  lastActiveAtMs?: number;
  /** Transient runtime viewport mode used by Desktop/Landscape & Mobile/Portrait conditions. */
  viewportMode?: RuntimeViewportMode;
}

export interface SaveSlot {
  slotId: number;
  savedAtIso: string;
  title: string;
  subtitle: string;
  inGameDateIso: string;
  state: GameRuntimeState;
}

export interface SaveBackupPayload {
  format: 'otg_save_backup_v1';
  projectId: string;
  projectTitle: string;
  exportedAtIso: string;
  currentState: GameRuntimeState;
  saveSlots: SaveSlot[];
  autoSave?: SaveSlot | null;
}

export interface ProjectSummary {
  id: string;
  title: string;
  author: string;
  sceneCount: number;
  updatedAtIso: string;
}

export interface PlaytestCheckpoint {
  id: string;
  name: string;
  createdAtIso: string;
  sceneId: string;
  sceneName: string;
  inGameDateIso: string;
  summary: string;
  state: GameRuntimeState;
}

export interface GameProject {
  id: string;
  title: string;
  author: string;
  version: string;
  description: string;
  startSceneId: string;
  screenOrientation?: ScreenOrientation;
  itchWidth: number;
  itchHeight: number;
  scenes: GameScene[];
  globalEvents: GameEvent[];
  customEventRecipes?: CustomEventRecipe[];
  prefabs: WidgetPrefab[];
  imageAssets: ImageAsset[];
  customFonts?: CustomFontAsset[];
  localization?: LocalizationConfig;
  achievements?: AchievementDef[];
  dialogueScripts?: DialogueScript[];
  exportPolish?: ExportPolishConfig;
  offlineProgress?: OfflineProgressConfig;
  theme: GameThemeConfig;
  gameThemes?: NamedGameTheme[];
  data: UniversalDataStore;
  arrayRowGroups?: Record<string, ArrayRowGroupingConfig>;
  audioTracks: AudioTrack[];
  monetaryConfig: MonetaryConfig;
  dateConfig: DateConfig;
  defaultSettings: GameSettings;
}
