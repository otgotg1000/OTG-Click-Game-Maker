import assert from 'node:assert/strict';
import test from 'node:test';
import { createDefaultProject } from './defaultProject';
import {
  addAllPresetThemes,
  advanceCalendarDay,
  ALL_PRESET_THEME_IDS,
  applyActionNumericLimits,
  applyBackgroundOpacity,
  applyOfflineProgressToState,
  applyTextTransform,
  arrayHasMatchingField,
  assignArrayRowToFolder,
  BUILT_IN_FONTS,
  buildSplitBannerEyebrow,
  buildStudioQuickFindItems,
  calculateAgeFromDob,
  calculateOfflineProgress,
  captureArrayFieldGroupSnapshot,
  CARD_LAYOUT_STYLE_OPTIONS,
  clampChancePercent,
  clampHotspotRect,
  clampNumberStepperValue,
  coerceWidgetPropOverride,
  computeArrayAggregateStat,
  computeAutoFitFontSize,
  computeDialogueGraph,
  computeVerticalPosterTypography,
  copyEventToTarget,
  countMediaAssetUsage,
  countStaleFieldGroupRows,
  createArrayRowFolder,
  createInitialRuntimeState,
  deduplicateArrayRecords,
  DEFAULT_THEME_PRESETS,
  deleteArrayRowFolder,
  duplicateArrayRecordWithNewId,
  duplicateDialogueScriptWithNewIds,
  duplicateEventWithNewIds,
  duplicateProjectArray,
  duplicateSceneWithNewIds,
  evaluateAutoAchievements,
  evaluateConditions,
  evaluateMathExpression,
  executeEventActions,
  extractChartData,
  extractMonthDay,
  extractRowDetailItems,
  extractWidgetStyleProps,
  filterDataListItems,
  filterStudioQuickFindItems,
  findBirthdayItemsInArray,
  formatDateAsDdMmYyyy,
  formatElapsedAwayDuration,
  formatMoney,
  formatRealLifeDate,
  getArrayFieldKeys,
  getButtonHoverScale,
  getButtonHoverStyleVars,
  getButtonIconOnlyPadClass,
  getButtonShapeRadius,
  getButtonSizeClasses,
  getCardTextAlignStyles,
  getContrastTextColor,
  getFontSizeScale,
  getGameScreenFrameConfig,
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
  groupIndexedArrayRows,
  HOVER_ANIMATION_OPTIONS,
  humanizeFieldKey,
  isBirthdayOnDate,
  isDarkGameTheme,
  isDynamicCardLayoutExpr,
  isGlassTheme,
  isNumberBetweenRange,
  isPresetThemeSaved,
  isUnlockableItemUnlocked,
  isValidCardLayoutPreset,
  toHtmlDateInputValue,
  isWidgetDisabled,
  isWidgetVisibleForViewport,
  matchesArrayFieldFilter,
  moveItemInList,
  navigateToSceneInState,
  normalizeBindPath,
  normalizeScrollBoxMaxHeight,
  normalizeScrollBoxMaxWidth,
  parseItemDetailFields,
  pickDefaultGroupByField,
  pickRandomRecordFromArray,
  renameArrayRowFolder,
  renameFieldInArrayRecords,
  renameProjectArray,
  renameProjectArrayField,
  renameProjectDictionary,
  renameProjectVariable,
  resolveGameStageConfig,
  resolveImagePickerSelection,
  reorderArrayRecordFields,
  reorderObjectKeys,
  removeFieldFromArrayRecords,
  resolveActiveGameTheme,
  resolveCardSurfaceColors,
  resolveDynamicCardLayout,
  resolveDynamicCardLayoutFromData,
  resolveEffectiveListColumns,
  resolveEffectiveMobileUiZoom,
  resolveHboxChildAlign,
  resolveSpacerConfig,
  resolveStarRatingValue,
  resolveStatusBadgePresentation,
  SCENE_NAV_NEXT,
  SCENE_NAV_PREV,
  SCROLL_BOX_MAX_HEIGHT_MAX,
  SCROLL_BOX_MAX_WIDTH_MAX,
  shuffleArrayCopy,
  sliceArrayRecords,
  sortArrayRecordFields,
  sortObjectKeys,
  updateMatchingArrayRecords,
  resolveListItemRawImage,
  resolveLocalizedText,
  resolveSelectWidgetOptions,
  resolveTemplateString,
  sortArrayRecords,
  THEME_PRESET_LABELS,
  toggleItemDetailField,
  togglePresetInGameThemes,
  buildImageDirectionalFadeCss,
  getDataListAlignLayout,
  formatDataTableCellValue,
  formatSelectArrayItemLabel,
  getCombinedArraySources,
  getDataTableThumbDimensions,
  getMultiArrayFieldKeys,
  resolveDataTableCellValue,
  resolveDynamicSelectOptions,
  resolveDynamicSortField,
  resolveDynamicSortFieldFromData,
  resolveInitialScreenScaleMode,
  resolveBaselineResolutionPreset,
  isDynamicCardColumnsExpr,
  isValidCardColumnsPreset,
  parseColumnCountValue,
  resolveDynamicCardColumns,
  resolveDynamicCardColumnsFromData,
  SCREEN_RESOLUTION_OPTIONS,
  SCREEN_SCALE_MODE_OPTIONS,
  getDesktopUiScaleSliderState,
  normalizeStickyOffsetPx,
  resolveEffectiveDesktopUiZoom,
  normalizeSidebarWidth,
  evaluateSingleCondition,
  getStateViewportMode,
  isDynamicSidebarWidthExpr,
  isViewportConditionOperator,
  resolveCollapsibleConfig,
  resolveCollapsibleOpenState,
  resolveDynamicSidebarWidth,
  resolveDynamicSidebarWidthFromData,
  resolveLinkedVariablePreviewFromData,
  resolvePathValue,
  resolveRuntimeViewportMode,
  resolveSidebarLayoutConfig,
  resolveSidebarOpenState,
  resolveSidebarSide,
  resolveStickyWidgetCssText,
  resolveStickyWidgetStyle,
  resolveMultiArrayRecords,
  resolveSortableRecordValue,
  resolveWidgetSortDirection,
  resolveRadioSegmentedColors,
  resolveStatCounterAlign,
  resolveStageViewportCssConfig,
  resolveTextWrapClass,
  resolveTextWrapConfig,
  triggerAllEvents,
  triggerSceneEvents,
  VERTICAL_TYPO_POSTER_FONT_FAMILY,
  filterDataListItemsAdvanced,
  paginateItems,
  parseSortDirectionToken,
  resolveDynamicSortDirection,
  resolveDynamicSortDirectionFromData,
  resolveResponsiveCardColumns,
  SAVE_CODE_PREFIX,
  serializeSaveBackupPayload,
  encodeSaveCode,
  decodeSaveCode,
  parseAndValidateSaveBackup,
} from './logic';
import { isContainerWidget } from './types';
import { WIDGET_CATALOG } from './widgetCatalog';
import {
  ENGINE_CHANGELOG,
  ENGINE_VERSION,
  getEngineUpdateModalCopy,
  getLatestEngineChangelog,
  resolveEngineUiLocale,
  shouldShowEngineUpdatePopup,
} from './engineVersion';
import {
  STOCK_BUTTON_ICONS,
  getStockButtonIcon,
  renderStockButtonIconSvg,
} from './buttonIcons';
import {
  arrayTemplateCsv,
  arrayToCsv,
  csvToArrayRecords,
  csvToDictionary,
  csvToLocalization,
  csvToVariables,
  dictionaryToCsv,
  localizationToCsv,
  mergeArrayRecordsFromCsv,
  parseCsv,
  variablesToCsv,
} from './csvUtils';
import {
  EVENT_RECIPES,
  createCustomRecipeFromEvent,
  createEventFromCustomRecipe,
  createEventFromRecipe,
} from './eventRecipes';
import { generateStandaloneHtml } from './itchExporter';
import { validateGameProject } from './projectHealth';
import { createProjectFromTemplate } from './projectTemplates';
import {
  buildCacheBustedReloadUrl,
  checkForEngineUpdate,
  extractModuleScriptSrcs,
  hasNewerBundleInHtml,
  isRemoteVersionNewer,
  parseEngineVersionManifest,
  resolveAppRelativeUrl,
} from './pwaController';
import {
  DEFAULT_STUDIO_THEME_ID,
  getStudioThemeOption,
  isValidStudioThemeId,
  STUDIO_THEMES,
} from './studioThemes';
import {
  cloneProjectWithNewId,
  createPlaytestCheckpoint,
  createSeedSaveSlot,
  exportProjectJson,
  exportSaveSlotsJson,
  formatStorageBytes,
  getBrowserStorageStats,
  hydrateProject,
  importSaveSlotsJson,
  loadSaveSlots,
  parseImportedProjectJson,
} from './storage';
import {
  cloneWidgetTreeWithNewIds,
  computeSceneFlowGraph,
  getMatchingWidgetIdsForNode,
  insertWidgetIntoTree,
  moveWidgetByDrag,
  moveWidgetInTree,
  removeWidgetFromTree,
  resolveSceneWidgetsWithPrefabs,
} from './treeUtils';
import type { GameEvent, SceneWidget } from './types';

test('formatMoney keeps full format below 1B threshold and abbreviates at/above 1B', () => {
  const config = {
    currencySymbol: '$',
    abbreviationThreshold: 1_000_000_000,
    decimals: 2,
    abbreviateEnabled: true,
  };

  assert.equal(formatMoney(950_000_000, config), '$950,000,000');
  assert.equal(formatMoney(1_000_000_000, config), '$1.00B');
  assert.equal(formatMoney(1_250_000_000, config), '$1.25B');
  assert.equal(formatMoney(2_400_000_000_000, config), '$2.40T');
});

test('real-life date formatting, advancing, and age calculation', () => {
  assert.equal(
    formatRealLifeDate('2026-12-04', { mode: 'realtime', format: 'MMM D, YYYY', startDateIso: '2026-12-04' }),
    'Dec 4, 2026',
  );
  assert.equal(advanceCalendarDay('2026-12-31', 1), '2027-01-01');
  assert.equal(calculateAgeFromDob('2000-05-18', '2026-12-04'), 26);
  assert.equal(calculateAgeFromDob('2000-12-20', '2026-12-04'), 25);
});

test('nested container tree helpers, drag-and-drop nesting, circular-drop guard, and prefab resolution work cleanly', () => {
  const vbox: SceneWidget = { id: 'v1', type: 'vbox', name: 'Root VBox', props: {}, children: [] };
  const panel: SceneWidget = { id: 'p1', type: 'panel', name: 'Child Panel', props: {}, children: [] };
  const btn1: SceneWidget = { id: 'b1', type: 'button', name: 'Btn 1', props: { label: 'One' } };
  const btn2: SceneWidget = { id: 'b2', type: 'button', name: 'Btn 2', props: { label: 'Two' } };

  let tree = insertWidgetIntoTree([vbox], btn1, 'v1');
  tree = insertWidgetIntoTree(tree, btn2, 'v1');
  tree = insertWidgetIntoTree(tree, panel, 'v1');
  assert.equal(tree[0].children?.length, 3);

  tree = moveWidgetInTree(tree, 'b2', -1);
  assert.equal(tree[0].children?.[0].id, 'b2');

  // Drag btn1 inside Child Panel
  tree = moveWidgetByDrag(tree, 'b1', 'p1', 'inside');
  assert.equal(tree[0].children?.length, 2);
  assert.equal(tree[0].children?.[1].children?.[0].id, 'b1');

  // Guard: dragging Root VBox into its own child Panel must be a no-op
  const guarded = moveWidgetByDrag(tree, 'v1', 'p1', 'inside');
  assert.equal(guarded[0].id, 'v1');

  tree = removeWidgetFromTree(tree, 'b1');
  assert.equal(tree[0].children?.[1].children?.length, 0);

  const prefabs = [
    {
      id: 'pf_hud',
      name: 'HUD Prefab',
      description: 'Reusable HUD',
      rootWidget: { id: 'hud_box', type: 'hbox' as const, name: 'HUD', props: {}, children: [btn2] },
    },
  ];
  const resolved = resolveSceneWidgetsWithPrefabs(
    [{ id: 'inst_1', type: 'prefab_instance', name: 'My HUD', props: { prefabId: 'pf_hud' } }],
    prefabs,
  );
  assert.equal(resolved[0].type, 'hbox');
  assert.equal(resolved[0].children?.[0].id, 'b2');
});

test('safe recursive math expression parser evaluates arithmetic & functions without eval', () => {
  assert.equal(evaluateMathExpression('94 + 81 + 89'), 264);
  assert.equal(evaluateMathExpression('(100 + 50) * 2 - 40 / 4'), 290);
  assert.equal(evaluateMathExpression('max(10, min(50, 120)) + round(3.6)'), 54);
  assert.equal(evaluateMathExpression('10 / 0'), 0);
});

test('GDevelop Event Sheet links photo click -> condition -> array transfer -> linked custom event', () => {
  const project = createDefaultProject();
  const state = createInitialRuntimeState(project);
  const scoutScene = project.scenes.find((s) => s.id === 'scene_scout_groups')!;
  const hana = state.data.arrays.scoutMembers[0];

  const res = triggerSceneEvents(
    scoutScene.events,
    'on_item_click',
    { widgetId: 'list_group_members' },
    state,
    project,
    { clickedItem: hana, clickedIndex: 0 },
  );

  assert.equal(res.nextState.data.arrays.playerGroup.length, 1);
  assert.equal(res.nextState.data.arrays.playerGroup[0].name, 'Hana Sato');
  assert.ok(res.nextState.data.dictionaries.memberDirectory.mem_hana);
  assert.ok(res.notices.some((n) => n.includes('Transferred Hana Sato')));
  assert.ok(res.traces.length >= 2);
});

test('Global events, random roll, weighted choice, for-each array loop, modal/tab, hotspot, and wait continuations work', () => {
  const project = createDefaultProject();
  const state = createInitialRuntimeState(project);
  state.data.arrays.playerGroup = [
    { id: 'm1', name: 'Hana', stamina: 80 },
    { id: 'm2', name: 'Ren', stamina: 70 },
  ];

  const customEvents: GameEvent[] = [
    {
      id: 'ev_combo',
      name: 'Hotspot + Math + Random + For-Each + Wait',
      enabled: true,
      trigger: { type: 'on_hotspot_click', widgetId: 'map_studio', hotspotId: 'hs_stage' },
      conditions: [],
      actions: [
        { id: 'a1', type: 'set_random_number', targetPath: 'variables.roll', minVal: 1, maxVal: 10 },
        {
          id: 'a2',
          type: 'weighted_choice',
          targetPath: 'variables.rarity',
          choices: [
            { id: 'c1', label: 'Common', value: 'Common', weight: 70 },
            { id: 'c2', label: 'SSR', value: 'SSR', weight: 30 },
          ],
          messageExpr: 'Pulled {{@choiceLabel}}!',
        },
        { id: 'a3', type: 'compute_math', targetPath: 'variables.total', formulaExpr: '{{variables.roll}} * 10 + 5' },
        { id: 'a4', type: 'for_each_array', arrayName: 'playerGroup', itemField: 'stamina', loopOp: 'add', valueExpr: '5' },
        { id: 'a5', type: 'open_modal', targetWidgetId: 'modal_reward' },
        { id: 'a6', type: 'set_active_tab', targetWidgetId: 'tabs_main', tabIndex: 2 },
        { id: 'a7', type: 'wait', delaySec: 0.5 },
        { id: 'a8', type: 'show_notice', messageExpr: 'After wait!' },
      ],
    },
  ];

  const fixedRng = () => 0.8;
  const res = triggerAllEvents(
    customEvents,
    project.globalEvents ?? [],
    'on_hotspot_click',
    { widgetId: 'map_studio', hotspotId: 'hs_stage' },
    state,
    project,
    { hotspotId: 'hs_stage', hotspotLabel: 'Main Stage' },
    0,
    fixedRng,
  );

  assert.equal(res.nextState.data.variables.roll, 9);
  assert.equal(res.nextState.data.variables.rarity, 'SSR');
  assert.equal(res.nextState.data.variables.total, 95);
  assert.equal(res.nextState.data.arrays.playerGroup[0].stamina, 85);
  assert.equal(res.nextState.data.arrays.playerGroup[1].stamina, 75);
  assert.equal(res.nextState.openModals.modal_reward, true);
  assert.equal(res.nextState.activeTabs.tabs_main, 2);
  assert.equal(res.delayedContinuations.length, 1);
  assert.equal(res.delayedContinuations[0].delayMs, 500);
  assert.equal(res.delayedContinuations[0].remainingActions.length, 1);
  assert.ok(res.notices.includes('Pulled SSR!'));
  assert.equal(res.traces[0].outcome, 'ran_then');
});

test('OR condition logic, variable-to-variable comparison, choice/countdown triggers, toasts, autosave, and reset_game work', () => {
  const vn = createProjectFromTemplate('visual_novel');
  const state = createInitialRuntimeState(vn);
  state.data.variables.money = 1200;
  state.data.variables.upgradeCost = 1000;

  // Variable-to-variable direct comparison (money >= upgradeCost)
  const varComp = evaluateConditions(
    [{ id: 'c1', leftPath: 'variables.money', operator: 'gte', rightValue: 'variables.upgradeCost' }],
    state,
    vn,
  );
  assert.equal(varComp, true);

  // OR condition logic (first fails, second passes -> overall true)
  const orPass = evaluateConditions(
    [
      { id: 'c1', leftPath: 'variables.money', operator: 'gte', rightValue: '999999' },
      { id: 'c2', leftPath: 'variables.trust', operator: 'gte', rightValue: '5' },
    ],
    state,
    vn,
    undefined,
    'any',
  );
  assert.equal(orPass, true);

  // Trigger choice click -> toast + scene transition
  const ch1 = vn.scenes[0];
  const resChoice = triggerAllEvents(
    ch1.events,
    vn.globalEvents,
    'on_choice_click',
    { widgetId: 'vn_choices', choiceId: 'c_acoustic' },
    state,
    vn,
    { choiceId: 'c_acoustic', choiceLabel: 'Perform the classic acoustic encore' },
  );
  assert.equal(resChoice.nextState.data.variables.trust, 15);
  assert.equal(resChoice.toasts.length, 1);
  assert.equal(resChoice.toasts[0].title, 'Standing Ovation!');
  assert.equal(resChoice.nextState.currentSceneId, 'vn_scene_2');

  // Trigger reset_game on ending scene
  const ch2 = vn.scenes[1];
  const resReset = triggerAllEvents(
    ch2.events,
    vn.globalEvents,
    'on_widget_click',
    { widgetId: 'vn_btn_restart' },
    resChoice.nextState,
    vn,
  );
  assert.equal(resReset.resetGame, true);
  assert.equal(resReset.nextState.currentSceneId, 'vn_scene_1');
  assert.equal(resReset.nextState.data.variables.trust, 5);
});

test('Scene Flow Graph computes edges and reachability across multi-scene templates', () => {
  const project = createDefaultProject();
  const graph = computeSceneFlowGraph(project);
  assert.equal(graph.nodes.length, project.scenes.length);
  assert.ok(graph.edges.length >= 10);
  assert.equal(graph.nodes.find((n) => n.sceneId === project.startSceneId)?.isStart, true);

  // Add an orphan scene and confirm it is flagged unreachable
  const withOrphan = {
    ...project,
    scenes: [
      ...project.scenes,
      { id: 'scene_orphan', name: 'Secret Orphan', description: '', widgets: [], events: [] },
    ],
  };
  const orphanGraph = computeSceneFlowGraph(withOrphan);
  assert.equal(orphanGraph.nodes.find((n) => n.sceneId === 'scene_orphan')?.unreachable, true);
});

test('Localization resolves {{t:key}} by active language with default fallback', () => {
  const project = createDefaultProject();
  const state = createInitialRuntimeState(project);

  assert.equal(resolveLocalizedText('btn_new_game', 'en', project), 'New Game');
  assert.equal(resolveLocalizedText('btn_new_game', 'ja', project), 'はじめから');
  assert.equal(resolveLocalizedText('btn_new_game', 'fr', project), 'New Game');

  state.settings.language = 'id';
  assert.equal(resolveTemplateString('Menu: {{t:btn_new_game}} / {{t:btn_settings}}', state, project), 'Menu: Permainan Baru / Pengaturan');
});

test('extractChartData extracts numeric stats from both dictionary objects and arrays', () => {
  const project = createDefaultProject();
  const state = createInitialRuntimeState(project);
  state.data.dictionaries.selectedMember = { name: 'Hana', vocal: 94, dance: 82, charm: 88, stamina: 76 };

  const radarData = extractChartData(
    { chartSourcePath: 'dictionaries.selectedMember', chartKeys: 'vocal,dance,charm,stamina', chartMax: 100 },
    state,
    project,
  );
  assert.equal(radarData.length, 4);
  assert.deepEqual(
    radarData.map((d) => [d.label, d.value]),
    [
      ['Vocal', 94],
      ['Dance', 82],
      ['Charm', 88],
      ['Stamina', 76],
    ],
  );

  const barData = extractChartData(
    { chartSourcePath: 'arrays.leaderboard', chartKeys: 'groupName:score', chartMax: 10000 },
    state,
    project,
  );
  assert.ok(barData.length > 0);
  assert.equal(typeof barData[0].label, 'string');
  assert.equal(typeof barData[0].value, 'number');
});

test('play_sfx, screen_shake, and screen_flash actions emit commands and propagate across linked events', () => {
  const project = createDefaultProject();
  const state = createInitialRuntimeState(project);

  const events: GameEvent[] = [
    {
      id: 'ev_fx_main',
      name: 'Trigger Juice',
      enabled: true,
      trigger: { type: 'on_widget_click', widgetId: 'btn_hit' },
      conditions: [],
      actions: [
        { id: 'a1', type: 'play_sfx', sfxPreset: 'sfx_coin' },
        { id: 'a2', type: 'screen_shake', shakeIntensity: 'heavy', durationMs: 450 },
        { id: 'a3', type: 'trigger_event', eventName: 'ev_flash_chain' },
      ],
    },
    {
      id: 'ev_fx_chain',
      name: 'Chain Flash',
      enabled: true,
      trigger: { type: 'on_custom_event', eventName: 'ev_flash_chain' },
      conditions: [],
      actions: [{ id: 'a4', type: 'screen_flash', flashColor: '#fde047', durationMs: 280 }],
    },
  ];

  const res = triggerAllEvents(events, [], 'on_widget_click', { widgetId: 'btn_hit' }, state, project);
  assert.equal(res.sfxCommands.length, 1);
  assert.equal(res.sfxCommands[0].preset, 'sfx_coin');
  assert.equal(res.screenEffects.length, 2);
  assert.equal(res.screenEffects[0].type, 'shake');
  assert.equal(res.screenEffects[0].intensity, 'heavy');
  assert.equal(res.screenEffects[1].type, 'flash');
  assert.equal(res.screenEffects[1].color, '#fde047');
});

test('cloneWidgetTreeWithNewIds assigns fresh unique IDs recursively for cross-scene paste', () => {
  const original: SceneWidget = {
    id: 'box_orig',
    type: 'vbox',
    name: 'Card',
    props: { gap: 8 },
    children: [{ id: 'btn_orig', type: 'button', name: 'Go', props: { label: 'Go' } }],
  };
  const cloned = cloneWidgetTreeWithNewIds(original, true);
  assert.notEqual(cloned.id, original.id);
  assert.equal(cloned.name, 'Card Copy');
  assert.notEqual(cloned.children?.[0].id, original.children?.[0].id);
});

test('Project JSON and Player Save Slots JSON export and import round-trip cleanly', () => {
  const project = createDefaultProject();
  const projectJson = exportProjectJson(project);
  const parsedProject = parseImportedProjectJson(projectJson);
  assert.equal(parsedProject.ok, true);
  if (parsedProject.ok) {
    assert.equal(parsedProject.project.title, project.title);
    assert.equal(parsedProject.project.scenes.length, project.scenes.length);
  }

  const slot1 = createSeedSaveSlot(project);
  const savesJson = exportSaveSlotsJson([slot1, null, null, null, null, null], project);
  const importedSaves = importSaveSlotsJson(savesJson, project);
  assert.equal(importedSaves.ok, true);
  if (importedSaves.ok) {
    assert.equal(importedSaves.slots.length, 6);
    assert.equal(importedSaves.slots[0]?.title, slot1.title);
    assert.equal(importedSaves.slots[1], null);
  }
});

test('set_character_expression, start_dialogue, unlock_achievement, and auto-achievement evaluation work cleanly', () => {
  const project = createDefaultProject();
  const state = createInitialRuntimeState(project);

  const events: GameEvent[] = [
    {
      id: 'ev_polish',
      name: 'Studio Polish Actions',
      enabled: true,
      trigger: { type: 'on_widget_click', widgetId: 'btn_polish' },
      conditions: [],
      actions: [
        {
          id: 'a1',
          type: 'set_character_expression',
          targetWidgetId: 'stage_1',
          slotIdStr: 'slot_left',
          expressionName: 'happy',
          setActiveSpeaker: true,
        },
        {
          id: 'a2',
          type: 'start_dialogue',
          targetWidgetId: 'dlg_1',
          scriptId: 'dlg_audition_intro',
        },
        {
          id: 'a3',
          type: 'set_value',
          targetPath: 'variables.money',
          valueExpr: '1500000000',
        },
      ],
    },
  ];

  const res = triggerAllEvents(events, [], 'on_widget_click', { widgetId: 'btn_polish' }, state, project);
  assert.equal(res.nextState.stageStates?.stage_1?.activeSpeakerSlotId, 'slot_left');
  assert.equal(res.nextState.stageStates?.stage_1?.expressions.slot_left, 'happy');
  assert.equal(res.nextState.dialogueStates?.dlg_1?.scriptId, 'dlg_audition_intro');
  assert.equal(res.nextState.dialogueStates?.dlg_1?.currentNodeId, 'n_greet');

  // Auto-achievement ach_billionaire should unlock automatically when money >= 1B and fire toast + SFX once
  assert.ok(res.nextState.unlockedAchievements?.ach_billionaire);
  assert.ok(res.toasts.some((t) => t.title.includes('Billion-Dollar Agency')));
  assert.ok(res.sfxCommands.length >= 1);

  // Calling evaluateAutoAchievements again must not duplicate unlocks or toasts
  const secondPass = evaluateAutoAchievements(res.nextState, project);
  assert.equal(secondPass.toasts.length, 0);
});

test('validateGameProject passes on clean starter project and detects broken links, missing localization keys, and dialogue issues', () => {
  const clean = createDefaultProject();
  const cleanReport = validateGameProject(clean);
  assert.equal(cleanReport.errorCount, 0);

  const broken = JSON.parse(JSON.stringify(clean));
  broken.scenes[0].widgets.push({
    id: 'w_bad_loc',
    type: 'text',
    name: 'Bad Key Text',
    props: { text: 'Hello {{t:undefined_key_xyz}}' },
  });
  broken.scenes[0].events.push({
    id: 'ev_bad_link',
    name: 'Broken Scene Jump',
    enabled: true,
    trigger: { type: 'on_widget_click', widgetId: 'w_bad_loc' },
    conditions: [],
    actions: [
      { id: 'ba1', type: 'go_to_scene', targetSceneId: 'scene_does_not_exist' },
      { id: 'ba2', type: 'play_audio', trackId: 'trk_missing' },
    ],
  });
  broken.scenes.push({
    id: 'scene_unreachable_test',
    name: 'Unreachable Room',
    description: '',
    widgets: [],
    events: [],
  });
  broken.dialogueScripts[0].nodes[0].nextNodeId = 'node_missing_999';

  const report = validateGameProject(broken);
  assert.ok(report.errorCount >= 2);
  assert.ok(report.warningCount >= 2);
  assert.ok(report.issues.some((i) => i.detail.includes('scene_does_not_exist')));
  assert.ok(report.issues.some((i) => i.detail.includes('trk_missing')));
  assert.ok(report.issues.some((i) => i.title.includes('undefined_key_xyz')));
  assert.ok(report.issues.some((i) => i.detail.includes('node_missing_999')));
  assert.ok(report.issues.some((i) => i.category === 'Scenes' && i.title.includes('Unreachable Room')));
});

test('generateStandaloneHtml embeds Favicon, Launch Splash Screen, Aspect-Ratio Fit, and new studio widgets', () => {
  const project = createDefaultProject();
  project.exportPolish = {
    faviconUrl: 'data:image/png;base64,iVBORw0KGgo=',
    splashEnabled: true,
    splashTitle: 'Launch Starlight',
    splashSubtitle: 'Tap to enable audio',
    splashButtonLabel: 'Play Now',
    aspectRatioMode: '16:9',
  };

  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('<link rel="icon" href="data:image/png;base64,iVBORw0KGgo=" />'));
  assert.ok(html.includes('id="sc-splash-screen"'));
  assert.ok(html.includes('Launch Starlight'));
  assert.ok(html.includes('Play Now'));
  assert.ok(html.includes('aspect-ratio: 16 / 9;'));
  assert.ok(html.includes("w.type === 'character_stage'"));
  assert.ok(html.includes("w.type === 'dialogue_runner'"));
  assert.ok(html.includes("w.type === 'achievements_list'"));
  assert.ok(html.includes('evalAutoAchievements()'));
  assert.ok(html.includes('id="sc-particles-canvas"'));
  assert.ok(html.includes("a.type === 'screen_particles'"));
  assert.ok(html.includes('pushHistory('));
  assert.ok(html.includes('data-toggle-history'));
});

test('RFC-4180 CSV parser, Data Array CSV round-trip, and Localization CSV round-trip work cleanly', () => {
  const tricky = '\uFEFFid,name,bio,score,active,dob\r\n"001","Hana ""Star"" Sato","Sings, dances\nand smiles",98.5,true,2004-05-12\r\n';
  const rows = parseCsv(tricky);
  assert.equal(rows.length, 2);
  assert.equal(rows[1][1], 'Hana "Star" Sato');
  assert.equal(rows[1][2], 'Sings, dances\nand smiles');

  const importedArr = csvToArrayRecords(tricky, 'member');
  assert.equal(importedArr.ok, true);
  if (importedArr.ok) {
    assert.equal(importedArr.records.length, 1);
    assert.equal(importedArr.records[0].id, '001'); // ID string preserved
    assert.equal(importedArr.records[0].score, 98.5);
    assert.equal(importedArr.records[0].active, true);
    assert.equal(importedArr.records[0].dob, '2004-05-12'); // Date string preserved

    const reExported = arrayToCsv(importedArr.records);
    const reparsed = csvToArrayRecords(reExported, 'member');
    assert.equal(reparsed.ok, true);
    if (reparsed.ok) {
      assert.equal(reparsed.records[0].name, 'Hana "Star" Sato');
      assert.equal(reparsed.records[0].bio, 'Sings, dances\nand smiles');
    }
  }

  const project = createDefaultProject();
  const locCsv = localizationToCsv(project.localization!);
  assert.ok(locCsv.startsWith('key,en,'));
  const augmentedCsv = `${locCsv}\r\nbtn_encore,Encore!,アンコール!,Encore!`;
  const withNewLang = augmentedCsv.replace(/^key,en,ja,id/m, 'key,en,ja,id,es').replace(/Encore!$/m, 'Encore!,¡Otra!');
  const importedLoc = csvToLocalization(withNewLang, project.localization!);
  assert.equal(importedLoc.ok, true);
  if (importedLoc.ok) {
    assert.ok(importedLoc.localization.languages.some((l) => l.code === 'es'));
    assert.equal(importedLoc.localization.entries.btn_encore?.en, 'Encore!');
    assert.equal(importedLoc.localization.entries.btn_encore?.es, '¡Otra!');
  }
});

test('screen_particles event action emits particle burst command and initial runtime initializes historyLog', () => {
  const project = createDefaultProject();
  const state = createInitialRuntimeState(project);
  assert.ok(Array.isArray(state.historyLog));
  assert.equal(state.historyLog?.length, 0);

  const events: GameEvent[] = [
    {
      id: 'ev_particles',
      name: 'Celebrate Debut',
      enabled: true,
      trigger: { type: 'on_widget_click', widgetId: 'btn_debut' },
      conditions: [],
      actions: [
        { id: 'ap1', type: 'screen_particles', particleEffect: 'confetti', durationMs: 3200 },
        { id: 'ap2', type: 'screen_particles', particleEffect: 'petals', durationMs: 2500 },
      ],
    },
  ];

  const res = triggerAllEvents(events, [], 'on_widget_click', { widgetId: 'btn_debut' }, state, project);
  assert.equal(res.screenEffects.length, 2);
  assert.equal(res.screenEffects[0].type, 'particles');
  assert.equal(res.screenEffects[0].particleEffect, 'confetti');
  assert.equal(res.screenEffects[0].durationMs, 3200);
  assert.equal(res.screenEffects[1].particleEffect, 'petals');
});

test('isUnlockableItemUnlocked and getTypewriterMsForSpeed enforce achievement/condition gates and reading speeds', () => {
  const project = createDefaultProject();
  const state = createInitialRuntimeState(project);

  // Default dark theme + accessibility defaults
  assert.equal(project.theme?.preset, 'dark');
  assert.equal(state.settings.textSpeed, 'normal');
  assert.equal(state.settings.highContrast, false);
  assert.equal(state.settings.reducedMotion, false);

  // No gate -> unlocked by default
  assert.equal(isUnlockableItemUnlocked({}, state, project), true);

  // Achievement gate
  assert.equal(isUnlockableItemUnlocked({ unlockAchievementId: 'ach_first_scout' }, state, project), false);
  state.unlockedAchievements = { ach_first_scout: '2026-12-04T00:00:00.000Z' };
  assert.equal(isUnlockableItemUnlocked({ unlockAchievementId: 'ach_first_scout' }, state, project), true);

  // Variable condition gate
  const scoreRule = { unlockConditionPath: 'variables.score', unlockConditionOp: 'gte' as const, unlockConditionValue: '3000' };
  assert.equal(isUnlockableItemUnlocked(scoreRule, state, project), false);
  state.data.variables.score = 3500;
  assert.equal(isUnlockableItemUnlocked(scoreRule, state, project), true);

  // Combined gate (both achievement + condition must pass)
  assert.equal(
    isUnlockableItemUnlocked({ unlockAchievementId: 'ach_billionaire', ...scoreRule }, state, project),
    false,
  );
  state.unlockedAchievements.ach_billionaire = '2026-12-04T00:00:00.000Z';
  assert.equal(
    isUnlockableItemUnlocked({ unlockAchievementId: 'ach_billionaire', ...scoreRule }, state, project),
    true,
  );

  // Typewriter speed scaling
  assert.equal(getTypewriterMsForSpeed('instant', 24), 0);
  assert.ok(getTypewriterMsForSpeed('fast', 24) < getTypewriterMsForSpeed('normal', 24));
  assert.ok(getTypewriterMsForSpeed('slow', 24) > getTypewriterMsForSpeed('normal', 24));
});

test('generateStandaloneHtml embeds CG Gallery, Music Jukebox, Reading Controls, Accessibility Modal, Auto/Skip, and Dark Theme CSS', () => {
  const project = createDefaultProject();
  assert.ok(project.scenes.some((s) => s.id === 'scene_extras'));
  const html = generateStandaloneHtml(project);

  assert.ok(html.includes("w.type === 'cg_gallery'"));
  assert.ok(html.includes("w.type === 'music_jukebox'"));
  assert.ok(html.includes("w.type === 'reading_controls'"));
  assert.ok(html.includes('id="sc-a11y-modal"'));
  assert.ok(html.includes('data-toggle-a11y'));
  assert.ok(html.includes('data-toggle-auto'));
  assert.ok(html.includes('data-toggle-skip'));
  assert.ok(html.includes('isUnlockableUnlocked('));
  assert.ok(html.includes('#stage-frame.sc-dark-theme'));
});

test('computeDialogueGraph lays out branching trees, detects loops and unreachable nodes', () => {
  const layout = computeDialogueGraph({
    id: 'dlg_test',
    name: 'Audition Branch',
    startNodeId: 'n_start',
    nodes: [
      {
        id: 'n_start',
        speaker: 'Director',
        text: 'Ready to audition?',
        choices: [
          { id: 'c1', label: 'Sing Ballad', nextNodeId: 'n_ballad' },
          { id: 'c2', label: 'Dance Routine', nextNodeId: 'n_dance' },
        ],
      },
      {
        id: 'n_ballad',
        speaker: 'Hana',
        text: 'Here goes my best high note!',
        nextNodeId: 'n_end',
      },
      {
        id: 'n_dance',
        speaker: 'Mina',
        text: 'Watch the footwork!',
        nextNodeId: 'n_start', // intentional back-edge loop
      },
      {
        id: 'n_end',
        speaker: 'Director',
        text: 'Bravo!',
        endSceneId: 'scene_home',
      },
      {
        id: 'n_orphan',
        speaker: 'Secret NPC',
        text: 'Nobody links here yet.',
      },
    ],
  });

  assert.equal(layout.nodes.length, 5);
  assert.equal(layout.unreachableCount, 1);

  const start = layout.nodes.find((n) => n.node.id === 'n_start')!;
  const ballad = layout.nodes.find((n) => n.node.id === 'n_ballad')!;
  const dance = layout.nodes.find((n) => n.node.id === 'n_dance')!;
  const end = layout.nodes.find((n) => n.node.id === 'n_end')!;
  const orphan = layout.nodes.find((n) => n.node.id === 'n_orphan')!;

  assert.equal(start.isStart, true);
  assert.equal(start.level, 0);
  assert.equal(ballad.level, 1);
  assert.equal(dance.level, 1);
  assert.equal(end.level, 2);
  assert.equal(end.isTerminal, true);
  assert.equal(orphan.reachable, false);
  assert.equal(orphan.level, 3);

  assert.equal(layout.edges.length, 4);
  const backEdge = layout.edges.find((e) => e.fromId === 'n_dance' && e.toId === 'n_start')!;
  assert.equal(backEdge.isBackEdge, true);
  assert.equal(backEdge.kind, 'next');

  const emptyLayout = computeDialogueGraph(null);
  assert.equal(emptyLayout.nodes.length, 0);
  assert.equal(emptyLayout.unreachableCount, 0);
});

test('cloneProjectWithNewId and createPlaytestCheckpoint produce deeply isolated snapshots', () => {
  const original = createDefaultProject();
  const cloned = cloneProjectWithNewId(original, 'Sequel Edition');

  assert.notEqual(cloned.id, original.id);
  assert.equal(cloned.title, 'Sequel Edition');
  assert.equal(cloned.scenes.length, original.scenes.length);

  // Mutating clone must not mutate original
  cloned.data.variables.money = 999;
  assert.notEqual(original.data.variables.money, 999);

  // Playtest checkpoint snapshot must isolate runtime state mutations
  const state = createInitialRuntimeState(original);
  state.currentSceneId = 'scene_home';
  state.data.variables.money = 250000;
  state.unlockedAchievements = { ach_first_scout: '2026-12-05T00:00:00.000Z' };

  const checkpoint = createPlaytestCheckpoint('Before Audition Choice', state, original);
  assert.equal(checkpoint.name, 'Before Audition Choice');
  assert.equal(checkpoint.sceneId, 'scene_home');
  assert.ok(checkpoint.summary.includes('1 unlocked'));

  // Mutate live state after pinning checkpoint
  state.currentSceneId = 'scene_title';
  state.data.variables.money = 0;
  state.unlockedAchievements = {};

  // Snapshot remains intact
  assert.equal(checkpoint.state.currentSceneId, 'scene_home');
  assert.equal(checkpoint.state.data.variables.money, 250000);
  assert.ok(checkpoint.state.unlockedAchievements?.ach_first_scout);
});

test('resolveTemplateString dereferences asset: image references stored inside variables and dictionaries', () => {
  const project = createDefaultProject();
  const state = createInitialRuntimeState(project);
  const firstAsset = project.imageAssets[0];
  assert.ok(firstAsset?.id && firstAsset.dataUrl);

  state.data.variables.heroPortrait = `asset:${firstAsset.id}`;
  state.data.dictionaries.playerProfile = {
    ...(state.data.dictionaries.playerProfile ?? {}),
    avatar: `asset:${firstAsset.id}`,
  };

  assert.equal(resolveTemplateString('{{variables.heroPortrait}}', state, project), firstAsset.dataUrl);
  assert.equal(
    resolveTemplateString('{{dictionaries.playerProfile.avatar}}', state, project),
    firstAsset.dataUrl,
  );
});

test('removeFieldFromArrayRecords deletes a custom field across all rows while protecting id', () => {
  const rows = [
    { id: 'grp_1', name: 'Solaris Five', logoImage: 'asset:a1', tempField: 'x' },
    { id: 'grp_2', name: 'Velvet Echo', logoImage: 'asset:a2', tempField: 'y' },
  ];

  const cleaned = removeFieldFromArrayRecords(rows, 'tempField');
  assert.equal('tempField' in cleaned[0], false);
  assert.equal('tempField' in cleaned[1], false);
  assert.equal(cleaned[0].logoImage, 'asset:a1');
  // Original array rows remain untouched
  assert.equal(rows[0].tempField, 'x');

  // Attempting to remove protected id field returns rows unchanged
  const protectedResult = removeFieldFromArrayRecords(cleaned, 'id');
  assert.equal(protectedResult[0].id, 'grp_1');
  assert.equal(protectedResult[1].id, 'grp_2');
});

test('getArrayFieldKeys extracts unique column keys from arrays.* or bare array names', () => {
  const arrays = {
    groups: [
      { id: 'grp_1', name: 'Solaris Five', agency: 'Starlight' },
      { id: 'grp_2', name: 'Velvet Echo', agency: 'Moonbeam', logoImage: 'asset:a1' },
    ],
  };

  assert.deepEqual(getArrayFieldKeys(arrays, 'arrays.groups'), [
    'id',
    'name',
    'agency',
    'logoImage',
  ]);
  assert.deepEqual(getArrayFieldKeys(arrays, 'groups'), ['id', 'name', 'agency', 'logoImage']);
  assert.deepEqual(getArrayFieldKeys(arrays, 'arrays.unknown'), []);
  assert.deepEqual(getArrayFieldKeys(arrays, ''), []);
});

test('getImageDisplayDimensions computes portrait, landscape, and square proportions across contexts', () => {
  // List thumbnails
  const listPortrait = getImageDisplayDimensions('portrait', 'list');
  const listLandscape = getImageDisplayDimensions('landscape', 'list');
  const listSquare = getImageDisplayDimensions('square', 'list');
  assert.ok(listPortrait.heightPx > listPortrait.widthPx);
  assert.ok(listLandscape.widthPx > listLandscape.heightPx);
  assert.equal(listSquare.widthPx, listSquare.heightPx);

  // Item grid thumbnails
  const gridPortrait = getImageDisplayDimensions('portrait', 'grid');
  const gridLandscape = getImageDisplayDimensions('landscape', 'grid');
  const gridSquare = getImageDisplayDimensions(undefined, 'grid');
  assert.ok(gridPortrait.heightPx > gridPortrait.widthPx);
  assert.ok(gridLandscape.widthPx > gridLandscape.heightPx);
  assert.equal(gridSquare.widthPx, gridSquare.heightPx);

  // Standalone image widget with baseHeightPx & legacy aspectRatio fallback
  const imgPortrait = getImageDisplayDimensions('portrait', 'image', 200);
  assert.equal(imgPortrait.widthPx, 150);
  assert.equal(imgPortrait.heightPx, 200);

  const imgLandscape = getImageDisplayDimensions('landscape', 'image', 180);
  assert.equal(imgLandscape.widthPx, 320);
  assert.equal(imgLandscape.heightPx, 180);

  const imgLegacyFallback = getImageDisplayDimensions(undefined, 'image', 180, '16:9');
  assert.equal(imgLegacyFallback.orientation, 'landscape');
  assert.equal(imgLegacyFallback.widthPx, 320);

  // Custom width & height overrides
  const customBoth = getImageDisplayDimensions('square', 'list', undefined, undefined, 96, 54);
  assert.equal(customBoth.widthPx, 96);
  assert.equal(customBoth.heightPx, 54);
  assert.equal(customBoth.isCustomSize, true);

  const customWidthOnlyPortrait = getImageDisplayDimensions('portrait', 'list', undefined, undefined, 60, undefined);
  assert.equal(customWidthOnlyPortrait.widthPx, 60);
  assert.equal(customWidthOnlyPortrait.heightPx, 80);
  assert.equal(customWidthOnlyPortrait.isCustomSize, true);

  // Rounded corner radius mapping
  assert.equal(getImageRadiusCss('none'), '0px');
  assert.equal(getImageRadiusCss('md'), '8px');
  assert.equal(getImageRadiusCss('xl'), '16px');
  assert.equal(getImageRadiusCss('full'), '9999px');

  // Fit & crop focus mapping
  assert.equal(getImageObjectFitCss(undefined), 'cover');
  assert.equal(getImageObjectFitCss('contain'), 'contain');
  assert.equal(getImageObjectPositionCss(undefined), 'center center');
  assert.equal(getImageObjectPositionCss('top'), 'center top');
  assert.equal(getImageObjectPositionCss('bottom'), 'center bottom');
});

test('moveItemInList, duplicateEventWithNewIds, and duplicateArrayRecordWithNewId produce clean immutable updates', () => {
  // Reordering actions / events
  assert.deepEqual(moveItemInList(['a', 'b', 'c'], 1, 'up'), ['b', 'a', 'c']);
  assert.deepEqual(moveItemInList(['a', 'b', 'c'], 1, 'down'), ['a', 'c', 'b']);
  assert.deepEqual(moveItemInList(['a', 'b', 'c'], 0, 'up'), ['a', 'b', 'c']);
  assert.deepEqual(moveItemInList(['a', 'b', 'c'], 2, 'down'), ['a', 'b', 'c']);

  // Deep event duplication with fresh IDs
  let seq = 1;
  const makeId = (p: string) => `${p}_${seq++}`;
  const ev: GameEvent = {
    id: 'ev_orig',
    name: 'Recruit Member',
    enabled: true,
    trigger: { type: 'on_item_click', widgetId: 'w_list' },
    conditions: [{ id: 'cond_orig', leftPath: 'variables.money', operator: 'gte', rightValue: '500' }],
    actions: [{ id: 'act_orig', type: 'show_notice', messageExpr: 'Hi {{@clickedItem.name}}' }],
    elseActions: [{ id: 'else_orig', type: 'show_notice', messageExpr: 'Not enough funds' }],
  };
  const dup = duplicateEventWithNewIds(ev, makeId);
  assert.notEqual(dup.id, ev.id);
  assert.equal(dup.name, 'Recruit Member (Copy)');
  assert.notEqual(dup.conditions[0].id, ev.conditions[0].id);
  assert.notEqual(dup.actions[0].id, ev.actions[0].id);
  assert.notEqual(dup.elseActions?.[0].id, ev.elseActions?.[0].id);
  dup.actions[0].messageExpr = 'Mutated';
  assert.equal(ev.actions[0].messageExpr, 'Hi {{@clickedItem.name}}');

  // Deep array row duplication with unique id & (Copy) name
  const row = { id: 'grp_solaris', name: 'Solaris Five', agency: 'Helios' };
  const rowDup1 = duplicateArrayRecordWithNewId(row, ['grp_solaris'], makeId);
  assert.equal(rowDup1.id, 'grp_solaris_copy');
  assert.equal(rowDup1.name, 'Solaris Five (Copy)');
  const rowDup2 = duplicateArrayRecordWithNewId(row, ['grp_solaris', 'grp_solaris_copy'], makeId);
  assert.equal(rowDup2.id, 'grp_solaris_copy_2');
});

test('all 6 built-in templates pass health checks with zero errors before and after hydration, and isolate saves & asset paths', () => {
  const templates = [
    'starter_agency',
    'visual_novel',
    'idle_clicker',
    'portrait_rpg_clicker',
    'card_collector',
    'blank',
  ] as const;
  for (const tpl of templates) {
    const fresh = createProjectFromTemplate(tpl);
    const freshReport = validateGameProject(fresh);
    assert.equal(freshReport.errorCount, 0, `${tpl} fresh errors: ${JSON.stringify(freshReport.issues)}`);

    // Round-trip through hydrateProject (simulating localStorage reload)
    const hydrated = hydrateProject(JSON.parse(JSON.stringify(fresh)));
    const hydratedReport = validateGameProject(hydrated);
    assert.equal(hydratedReport.errorCount, 0, `${tpl} hydrated errors: ${JSON.stringify(hydratedReport.issues)}`);

    // Built-in artwork uses /assets/images/ (never dev-only /src/assets/images/)
    const serialized = JSON.stringify(hydrated);
    assert.equal(serialized.includes('/src/assets/images/'), false, `${tpl} should not contain /src/assets/images/`);

    // Save slots only seed Starlight Agency demo slot on projects with scene_home
    const slots = loadSaveSlots(hydrated);
    if (tpl === 'starter_agency') {
      assert.ok(slots[0] !== null);
    } else {
      assert.equal(slots[0], null, `${tpl} should not inherit Starlight Agency demo save slot`);
    }
  }

  // Legacy saved projects with /src/assets/images/ auto-migrate cleanly on hydration
  const legacyBlank = createProjectFromTemplate('blank');
  legacyBlank.imageAssets[0].dataUrl = '/src/assets/images/portrait_member_hana_1796433678982.jpg';
  delete (legacyBlank as unknown as Record<string, unknown>).dialogueScripts;
  const migrated = hydrateProject(legacyBlank);
  assert.equal(migrated.imageAssets[0].dataUrl, '/assets/images/portrait_member_hana_1796433678982.jpg');
  assert.equal(migrated.dialogueScripts?.length, 0);
});

test('duplicateSceneWithNewIds deeply clones scene, remaps nested widget IDs and event triggers/targets, and storage stats compute cleanly', () => {
  const project = createDefaultProject();
  const titleScene = project.scenes[0];
  let seq = 1;
  const makeId = (p: string) => `${p}_dup_${seq++}`;
  const dup = duplicateSceneWithNewIds(
    titleScene,
    project.scenes.map((s) => s.id),
    makeId,
  );

  assert.notEqual(dup.id, titleScene.id);
  assert.equal(dup.name, `${titleScene.name} (Copy)`);
  assert.equal(dup.widgets.length, titleScene.widgets.length);
  assert.equal(dup.events.length, titleScene.events.length);

  // Every event trigger widgetId in the duplicated scene must point to a NEW widget ID inside dup, not the original
  const origWidgetIds = new Set<string>();
  const collectIds = (ws: typeof titleScene.widgets, out: Set<string>) => {
    for (const w of ws) {
      out.add(w.id);
      if (w.children) collectIds(w.children, out);
    }
  };
  const dupWidgetIds = new Set<string>();
  collectIds(titleScene.widgets, origWidgetIds);
  collectIds(dup.widgets, dupWidgetIds);

  for (const id of dupWidgetIds) {
    assert.equal(origWidgetIds.has(id), false, `duplicated widget ID ${id} must be unique`);
  }
  const clickEv = dup.events.find((e) => e.trigger.widgetId);
  assert.ok(clickEv?.trigger.widgetId);
  assert.equal(dupWidgetIds.has(clickEv!.trigger.widgetId!), true);
  assert.equal(origWidgetIds.has(clickEv!.trigger.widgetId!), false);

  // Browser storage stats & formatter
  const stats = getBrowserStorageStats(project);
  assert.ok(stats.projectBytes > 0);
  assert.ok(stats.percentUsed >= 0 && stats.percentUsed <= 100);
  assert.equal(stats.status, 'ok');
  assert.equal(formatStorageBytes(512 * 1024), '512 KB');
  assert.equal(formatStorageBytes(2.5 * 1024 * 1024), '2.50 MB');
});

test('new color theme presets, copyEventToTarget, duplicateDialogueScriptWithNewIds, and countMediaAssetUsage work cleanly', () => {
  // All game color themes exist with valid hex tokens
  for (const id of [
    'light',
    'dark',
    'warm',
    'cotton_candy',
    'cyberpunk_volt',
    'glass_frost',
    'glass_aurora',
    'dark_edge',
    'twilight_amber',
  ] as const) {
    const preset = DEFAULT_THEME_PRESETS[id];
    assert.ok(preset, `missing preset ${id}`);
    assert.equal(preset.preset, id);
    assert.ok(preset.accentColor.startsWith('#'));
    assert.ok(preset.backgroundColor.startsWith('#'));
  }

  const project = createDefaultProject();
  let seq = 1;
  const makeId = (p: string) => `${p}_t_${seq++}`;

  // Copy an event to another scene and to global events
  const srcEvent = project.scenes[0].events[0];
  assert.ok(srcEvent);
  const targetSceneId = project.scenes[1].id;
  const origTargetCount = project.scenes[1].events.length;
  const withSceneCopy = copyEventToTarget(project, srcEvent, targetSceneId, makeId);
  assert.equal(withSceneCopy.scenes[1].events.length, origTargetCount + 1);
  assert.notEqual(withSceneCopy.scenes[1].events.at(-1)?.id, srcEvent.id);

  const origGlobalCount = (project.globalEvents ?? []).length;
  const withGlobalCopy = copyEventToTarget(project, srcEvent, '__global__', makeId);
  assert.equal((withGlobalCopy.globalEvents ?? []).length, origGlobalCount + 1);

  // Duplicate dialogue script remaps node & choice IDs cleanly
  const srcScript = (project.dialogueScripts ?? [])[0];
  assert.ok(srcScript);
  const dupScript = duplicateDialogueScriptWithNewIds(
    srcScript,
    (project.dialogueScripts ?? []).map((s) => s.id),
    makeId,
  );
  assert.notEqual(dupScript.id, srcScript.id);
  assert.equal(dupScript.name, `${srcScript.name} (Copy)`);
  assert.equal(dupScript.nodes.length, srcScript.nodes.length);
  assert.ok(dupScript.nodes.some((n) => n.id === dupScript.startNodeId));
  assert.notEqual(dupScript.startNodeId, srcScript.startNodeId);

  // Count media asset usage detects referenced vs unused assets
  const withUnused = {
    ...project,
    imageAssets: [
      ...(project.imageAssets ?? []),
      { id: 'img_unused_test', name: 'Unused Test', dataUrl: 'data:image/png;base64,AA==', category: 'ui' as const },
    ],
  };
  const usage = countMediaAssetUsage(withUnused);
  assert.equal(usage.images['img_unused_test'], 0);
  const usedImgCount = Object.values(usage.images).filter((c) => c > 0).length;
  assert.ok(usedImgCount > 0, 'at least one built-in image asset should be detected as used');
  const usedAudioCount = Object.values(usage.audio).filter((c) => c > 0).length;
  assert.ok(usedAudioCount > 0, 'at least one built-in audio track should be detected as used');
});

test('floating_text action, button disabledCondition, screen orientation frame config, event recipes, health jump targets, and Cyberpunk Volt default', () => {
  // Default Studio Theme is Cyberpunk Volt
  assert.equal(DEFAULT_STUDIO_THEME_ID, 'cyberpunk_volt');
  assert.equal(getStudioThemeOption('cyberpunk_volt').label, 'Cyberpunk Volt');

  // Floating click text action resolves templates & emits commands
  const project = createDefaultProject();
  const state = createInitialRuntimeState(project);
  state.data.variables.clickBonus = 25;
  const events: GameEvent[] = [
    {
      id: 'ev_float',
      name: 'Click Pop',
      enabled: true,
      trigger: { type: 'on_widget_click', widgetId: 'btn_tap' },
      conditions: [],
      actions: [
        {
          id: 'af1',
          type: 'floating_text',
          floatingTextExpr: '+{{variables.clickBonus}} Gold!',
          floatingColor: '#d9ff00',
          floatingSize: 'lg',
        },
      ],
    },
  ];
  const res = triggerAllEvents(events, [], 'on_widget_click', { widgetId: 'btn_tap' }, state, project);
  assert.equal(res.floatingTexts.length, 1);
  assert.equal(res.floatingTexts[0].text, '+25 Gold!');
  assert.equal(res.floatingTexts[0].color, '#d9ff00');
  assert.equal(res.floatingTexts[0].size, 'lg');

  // Button disabledCondition evaluates cleanly
  assert.equal(
    isWidgetDisabled(
      {
        disabledCondition: { leftPath: 'variables.clickBonus', operator: 'lt', rightValue: '50' },
      },
      state,
      project,
    ),
    true,
  );
  assert.equal(
    isWidgetDisabled(
      {
        disabledCondition: { leftPath: 'variables.clickBonus', operator: 'lt', rightValue: '10' },
      },
      state,
      project,
    ),
    false,
  );

  // Screen Orientation & Device Preview Frame Config
  assert.equal(getGameScreenFrameConfig('landscape', 'desktop').maxWidthPx, null);
  assert.equal(getGameScreenFrameConfig('portrait', 'desktop').maxWidthPx, 480);
  assert.equal(getGameScreenFrameConfig('portrait', 'desktop').isPortrait, true);
  assert.equal(getGameScreenFrameConfig('landscape', 'tablet').maxWidthPx, 768);
  assert.equal(getGameScreenFrameConfig('landscape', 'phone').maxWidthPx, 390);

  // All 5 One-Click Event Recipes generate valid unique events
  for (const r of EVENT_RECIPES) {
    const ev = createEventFromRecipe(r.id, project, project.scenes[0]);
    assert.ok(ev.id.startsWith('ev_'));
    assert.ok(ev.actions.length > 0);
  }

  // Portrait Standalone HTML export & floating_text / cooldown parity
  project.screenOrientation = 'portrait';
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('max-width: 480px;'));
  assert.ok(html.includes("a.type === 'floating_text'"));
  assert.ok(html.includes('data-cooldown-sec'));

  // Project Health Check attaches jump targets for broken events
  project.scenes[0].events.push({
    id: 'ev_broken_jump',
    name: 'Broken Jump',
    enabled: true,
    trigger: { type: 'on_scene_start' },
    conditions: [],
    actions: [{ id: 'ab1', type: 'go_to_scene', targetSceneId: 'nonexistent_scene_404' }],
  });
  const report = validateGameProject(project);
  const broken = report.issues.find((i) => i.title === 'Broken scene transition link');
  assert.ok(broken);
  assert.equal(broken?.sceneId, project.scenes[0].id);
  assert.equal(broken?.targetCenterMode, 'events');
});

test('clampHotspotRect, Offline Idle Progress calculation/capping/state award, and HTML export parity work cleanly', () => {
  // Visual hotspot coordinate clamping
  assert.deepEqual(clampHotspotRect(-10, -5, 25, 30), { xPct: 0, yPct: 0, wPct: 25, hPct: 30 });
  assert.deepEqual(clampHotspotRect(90, 88, 25, 30), { xPct: 75, yPct: 70, wPct: 25, hPct: 30 });
  assert.deepEqual(clampHotspotRect(50, 50, 1, 2), { xPct: 50, yPct: 50, wPct: 4, hPct: 4 });

  // Duration formatting
  assert.equal(formatElapsedAwayDuration(45), '45s');
  assert.equal(formatElapsedAwayDuration(310), '5m 10s');
  assert.equal(formatElapsedAwayDuration(7200 + 900), '2h 15m');
  assert.equal(formatElapsedAwayDuration(8 * 3600), '8h');

  // Offline idle earnings calculation with dynamic formula & cap
  const project = createDefaultProject();
  project.offlineProgress = {
    enabled: true,
    targetVariable: 'money',
    ratePerSecondExpr: 'variables.fans * 0.5 + 10',
    maxOfflineHours: 4,
    minAwaySeconds: 60,
    welcomeTitle: 'Studio Earnings Ready!',
    currencyPrefix: '$',
  };
  const state = createInitialRuntimeState(project);
  state.data.variables.money = 1000;
  state.data.variables.fans = 20; // rate = 20 * 0.5 + 10 = 20/sec
  const now = 1_800_000_000_000;

  // Below minAwaySeconds => ineligible
  const tooShort = calculateOfflineProgress(project, state, now - 30_000, now);
  assert.equal(tooShort.eligible, false);
  assert.equal(tooShort.earned, 0);

  // 10 hours away => capped at 4 hours (14,400s * 20/s = 288,000)
  const capped = calculateOfflineProgress(project, state, now - 10 * 3600 * 1000, now);
  assert.equal(capped.eligible, true);
  assert.equal(capped.wasCapped, true);
  assert.equal(capped.cappedSeconds, 4 * 3600);
  assert.equal(capped.ratePerSecond, 20);
  assert.equal(capped.earned, 288_000);
  assert.equal(capped.formattedDuration, '4h');

  // Applying award does not mutate previous state
  const updated = applyOfflineProgressToState(state, capped, now);
  assert.equal(state.data.variables.money, 1000);
  assert.equal(updated.data.variables.money, 289_000);
  assert.equal(updated.lastActiveAtMs, now);

  // Standalone HTML embeds offline progress runner
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('checkOfflineIdleEarnings'));
  assert.ok(html.includes('Studio Earnings Ready!'));
});

test('Portrait RPG Clicker & Card Collector templates configure expected gameplay mechanics and mobile polish HTML flags', () => {
  const rpg = createProjectFromTemplate('portrait_rpg_clicker');
  assert.equal(rpg.screenOrientation, 'portrait');
  assert.equal(rpg.offlineProgress?.enabled, true);
  assert.equal(rpg.exportPolish?.hapticFeedback, true);
  assert.equal(rpg.exportPolish?.lockPinchZoom, true);

  const rpgHtml = generateStandaloneHtml(rpg);
  assert.ok(rpgHtml.includes('user-scalable=no'));
  assert.ok(rpgHtml.includes('touch-action: manipulation'));
  assert.ok(rpgHtml.includes('if (true) { try { if (navigator.vibrate) navigator.vibrate(14);'));

  const cards = createProjectFromTemplate('card_collector');
  assert.equal(cards.theme?.preset, 'twilight_amber');
  assert.ok(Array.isArray(cards.data.arrays.myDeck));
  assert.ok(
    cards.scenes.some((s) =>
      s.events.some((ev) => ev.actions.some((a) => a.type === 'weighted_choice')),
    ),
  );
  assert.ok(
    cards.scenes.some((s) =>
      s.events.some((ev) => ev.actions.some((a) => a.type === 'append_record_to_array')),
    ),
  );

  // Turning off lockPinchZoom & hapticFeedback cleanly omits them from exported HTML
  cards.exportPolish = {
    ...(cards.exportPolish ?? { splashEnabled: true, aspectRatioMode: 'responsive' }),
    hapticFeedback: false,
    lockPinchZoom: false,
  };
  const cardsHtml = generateStandaloneHtml(cards);
  assert.equal(cardsHtml.includes('user-scalable=no'), false);
  assert.equal(cardsHtml.includes('touch-action: manipulation'), false);
  assert.ok(cardsHtml.includes('if (false) { try { if (navigator.vibrate) navigator.vibrate(14);'));
});

test('getHoverEffectClass maps all hover animation presets and standalone HTML embeds Portrait Photo Card + hover CSS parity', () => {
  assert.equal(HOVER_ANIMATION_OPTIONS.length, 5);
  assert.equal(getHoverEffectClass(undefined), '');
  assert.equal(getHoverEffectClass('none'), '');
  assert.equal(getHoverEffectClass('lift_zoom'), 'sc-hover-lift-zoom');
  assert.equal(getHoverEffectClass('zoom'), 'sc-hover-zoom');
  assert.equal(getHoverEffectClass('lift'), 'sc-hover-lift');
  assert.equal(getHoverEffectClass('glow'), 'sc-hover-glow');

  const project = createDefaultProject();
  project.scenes[0].widgets.push({
    id: 'w_portrait_showcase',
    type: 'data_list',
    name: 'Portrait Photo Showcase',
    props: {
      dataSource: 'arrays.scoutMembers',
      itemLayout: 'portrait_card',
      itemColumns: 4,
      itemImageKey: 'photo',
      itemBadgeKey: 'role',
      itemTitleKey: 'name',
      itemSubtitleKey: 'bio',
      itemMetaKey: 'agency',
      itemActionLabel: 'Read profile',
      hoverEffect: 'lift_zoom',
    },
  });

  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('.portrait-card'));
  assert.ok(html.includes('.sc-hover-lift-zoom'));
  assert.ok(html.includes('.sc-hover-img'));
  assert.ok(html.includes('.sc-hover-cta-arrow'));
  assert.ok(html.includes('portrait_card'));
  assert.ok(html.includes('itemBadgeKey'));
});

test('Inter & Space Grotesk built-in fonts, auto-contrast Cyberpunk Volt button ink, multi-theme switching, and slower hover export parity work cleanly', () => {
  const fontValues = BUILT_IN_FONTS.map((f) => f.value);
  assert.ok(fontValues.includes('Inter'));
  assert.ok(fontValues.includes('Space Grotesk'));

  // Bright accents like Cyberpunk Volt lime (#d9ff00) & Twilight Amber (#F6B17A) get crisp dark text
  assert.equal(getContrastTextColor(DEFAULT_THEME_PRESETS.cyberpunk_volt.accentColor), '#0f172a');
  assert.equal(getContrastTextColor(DEFAULT_THEME_PRESETS.twilight_amber.accentColor), '#0f172a');
  assert.equal(getContrastTextColor(DEFAULT_THEME_PRESETS.light.accentColor), '#ffffff');
  assert.equal(isDarkGameTheme(DEFAULT_THEME_PRESETS.cyberpunk_volt), true);
  assert.equal(isDarkGameTheme(DEFAULT_THEME_PRESETS.light), false);

  // Multi-theme storage, resolution, and set_game_theme event action
  const project = createDefaultProject();
  project.gameThemes = [
    { id: 'thm_dark', name: 'Midnight Dark', theme: { ...DEFAULT_THEME_PRESETS.dark } },
    { id: 'thm_volt', name: 'Cyberpunk Volt', theme: { ...DEFAULT_THEME_PRESETS.cyberpunk_volt } },
    { id: 'thm_light', name: 'Clean Light', theme: { ...DEFAULT_THEME_PRESETS.light } },
  ];
  assert.equal(getProjectThemes(project).length, 3);
  assert.equal(resolveActiveGameTheme(project, 'thm_volt').accentColor, '#d9ff00');
  assert.equal(resolveActiveGameTheme(project, 'Clean Light').backgroundColor, '#f1f5f9');

  const state = createInitialRuntimeState(project);
  const events: GameEvent[] = [
    {
      id: 'ev_theme_switch',
      name: 'Switch to Volt',
      enabled: true,
      trigger: { type: 'on_widget_click', widgetId: 'btn_volt' },
      conditions: [],
      actions: [{ id: 'at1', type: 'set_game_theme', themeId: 'thm_volt' }],
    },
  ];
  const res = triggerAllEvents(events, [], 'on_widget_click', { widgetId: 'btn_volt' }, state, project);
  assert.equal(res.nextState.settings.activeThemeId, 'thm_volt');
  assert.equal(resolveActiveGameTheme(project, res.nextState.settings.activeThemeId).preset, 'cyberpunk_volt');

  // Standalone HTML embeds Google Fonts (Inter + Space Grotesk), slower hover timings, auto-contrast ink, and dynamic theme switching
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('family=Inter'));
  assert.ok(html.includes('Space+Grotesk'));
  assert.ok(html.includes('520ms cubic-bezier(0.16,1,0.3,1)'));
  assert.ok(html.includes('720ms cubic-bezier(0.16,1,0.3,1)'));
  assert.ok(html.includes('getContrastInk('));
  assert.ok(html.includes('syncActiveTheme()'));
  assert.ok(html.includes('data-a11y-theme'));
  assert.ok(html.includes('--sc-accent'));
  assert.ok(html.includes('--sc-track'));
  assert.ok(html.includes('var(--sc-accent'));
  assert.ok(html.includes('--sc-font-scale'));
  assert.ok(html.includes('data-a11y-font'));
  assert.ok(html.includes('data-a11y-res'));
  assert.ok(html.includes('data-a11y-vol'));
  assert.equal(getFontSizeScale('small'), 0.875);
  assert.equal(getFontSizeScale('medium'), 1);
  assert.equal(getFontSizeScale('large'), 1.2);
  assert.equal(getFontSizeScale('xlarge'), 1.38);

  // Legacy saved settings.fontFamily dropdowns automatically include Inter, Space Grotesk, and custom fonts
  const legacyOpts = [
    { label: 'Plus Jakarta Sans', value: 'Plus Jakarta Sans' },
    { label: 'DM Sans', value: 'DM Sans' },
    { label: 'Lora (Serif)', value: 'Lora' },
    { label: 'JetBrains Mono', value: 'JetBrains Mono' },
  ];
  project.customFonts = [{ id: 'cf1', name: 'PixelRetro', fontFamily: 'PixelRetro', format: 'woff2', dataUrl: 'data:font/woff2;base64,AA==' }];
  const mergedFontOpts = resolveSelectWidgetOptions('settings.fontFamily', legacyOpts, project);
  const mergedVals = mergedFontOpts.map((o) => o.value);
  assert.ok(mergedVals.includes('Inter'));
  assert.ok(mergedVals.includes('Space Grotesk'));
  assert.ok(mergedVals.includes('PixelRetro'));
  assert.equal(mergedFontOpts.find((o) => o.value === 'Lora')?.label, 'Lora (Serif)');
});

test('Container bgOpacity, button size/shape, normalizeBindPath, cross-scene group filtering, and mobile back-key HTML export', () => {
  // 1. Container background opacity
  assert.equal(applyBackgroundOpacity('#0f172a', 50), 'color-mix(in srgb, #0f172a 50%, transparent)');
  assert.equal(applyBackgroundOpacity('#fff', 25), 'color-mix(in srgb, #fff 25%, transparent)');
  assert.equal(applyBackgroundOpacity('#0f172a', 100), '#0f172a');
  assert.equal(applyBackgroundOpacity('rgb(10, 20, 30)', 40), 'color-mix(in srgb, rgb(10, 20, 30) 40%, transparent)');

  // 2. Button size & shape helpers
  assert.ok(getButtonSizeClasses('sm').includes('text-xs'));
  assert.ok(getButtonSizeClasses('md').includes('text-sm'));
  assert.ok(getButtonSizeClasses('lg').includes('text-base'));
  assert.ok(getButtonSizeClasses('xl').includes('text-lg'));
  assert.equal(getButtonShapeRadius('square', '12px'), '0px');
  assert.equal(getButtonShapeRadius('rounded', '4px'), '12px');
  assert.equal(getButtonShapeRadius('pill', '12px'), '9999px');
  assert.equal(getButtonShapeRadius('theme', '8px'), '8px');

  // 3. Bind path normalization (prevents locked text inputs if user wrapped path in {{...}})
  assert.equal(normalizeBindPath('{{variables.playerName}}'), 'variables.playerName');
  assert.equal(normalizeBindPath('  variables.bio  '), 'variables.bio');
  assert.equal(normalizeBindPath(''), '');

  // 4. Cross-scene Group -> Member filtering (supports both {{variables.x}} and bare variables.x)
  const project = createDefaultProject();
  project.data.variables.selectedGroupId = 'grp_a';
  const members = [
    { id: 'm1', name: 'Karina', groupId: 'grp_a' },
    { id: 'm2', name: 'Winter', groupId: 'grp_a' },
    { id: 'm3', name: 'Wonyoung', groupId: 'grp_b' },
  ];
  const state = createInitialRuntimeState(project);
  const filteredTpl = filterDataListItems(members, 'groupId', '{{variables.selectedGroupId}}', state, project);
  assert.deepEqual(
    filteredTpl.map((m) => m.name),
    ['Karina', 'Winter'],
  );
  const filteredBare = filterDataListItems(members, 'groupId', 'variables.selectedGroupId', state, project);
  assert.deepEqual(
    filteredBare.map((m) => m.name),
    ['Karina', 'Winter'],
  );

  // Switch selectedGroupId to grp_b -> shows only grp_b members
  const stateB = {
    ...state,
    data: { ...state.data, variables: { ...state.data.variables, selectedGroupId: 'grp_b' } },
  };
  const filteredB = filterDataListItems(members, 'groupId', '{{variables.selectedGroupId}}', stateB, project);
  assert.deepEqual(
    filteredB.map((m) => m.name),
    ['Wonyoung'],
  );

  // 5. Standalone HTML export includes mobile back-key modal, bgOpacity, buttonShape/Size, and quick-link list navigation
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('sc-exit-modal'));
  assert.ok(html.includes('confirmExitOnBack'));
  assert.ok(html.includes('applyBgOpacity'));
  assert.ok(html.includes('clickNavigateSceneId'));
  assert.ok(html.includes('filterListItems'));
  assert.ok(html.includes('caret-color:var(--sc-text,inherit)'));
});

test('Manual engine update check detects offline, waiting service worker, newer server HTML bundles, and up-to-date state', async () => {
  assert.deepEqual(
    extractModuleScriptSrcs('<script type="module" crossorigin src="./assets/index-abc123.js"></script>'),
    ['assets/index-abc123.js'],
  );

  assert.equal(
    hasNewerBundleInHtml(
      ['./assets/index-abc123.js'],
      '<!doctype html><script type="module" src="./assets/index-def456.js"></script>',
    ),
    true,
  );
  assert.equal(
    hasNewerBundleInHtml(
      ['./assets/index-abc123.js'],
      '<!doctype html><script type="module" src="./assets/index-abc123.js"></script>',
    ),
    false,
  );

  const offlineRes = await checkForEngineUpdate({
    isOnline: () => false,
    hasPendingUpdate: () => false,
  });
  assert.equal(offlineRes.status, 'offline');

  const upToDateRes = await checkForEngineUpdate({
    isOnline: () => true,
    hasPendingUpdate: () => false,
    getRegistrations: async () => [{ update: async () => {}, waiting: null, installing: null }],
    getCurrentModuleScripts: () => ['/src/main.tsx'],
    fetchLatestHtml: async () => '<html><script type="module" src="/src/main.tsx"></script></html>',
  });
  assert.equal(upToDateRes.status, 'up-to-date');

  const waitingSwRes = await checkForEngineUpdate({
    isOnline: () => true,
    hasPendingUpdate: () => false,
    getRegistrations: async () => [{ update: async () => {}, waiting: { state: 'installed' } }],
  });
  assert.equal(waitingSwRes.status, 'update-ready');

  const newerHtmlRes = await checkForEngineUpdate({
    isOnline: () => true,
    hasPendingUpdate: () => false,
    getRegistrations: async () => [],
    getCurrentModuleScripts: () => ['./assets/index-v1.js'],
    fetchLatestHtml: async () => '<html><script type="module" src="./assets/index-v2.js"></script></html>',
  });
  assert.equal(newerHtmlRes.status, 'update-ready');
});

test('Horizontal Row additional profile details parsing, toggling, extraction, rounded row corners, and HTML export parity', () => {
  assert.equal(humanizeFieldKey('skillPoints'), 'Skill Points');
  assert.equal(humanizeFieldKey('group_id'), 'Group ID');
  assert.equal(humanizeFieldKey('hp'), 'HP');

  const specs = parseItemDetailFields('vocal, Skill Pts:skillPoints, salary, vocal');
  assert.deepEqual(specs, [
    { label: 'Vocal', key: 'vocal' },
    { label: 'Skill Pts', key: 'skillPoints' },
    { label: 'Salary', key: 'salary' },
  ]);

  const project = createDefaultProject();
  const extracted = extractRowDetailItems(
    { id: 'm1', name: 'Hana', vocal: 92, skillPoints: 18, salary: 5000, emptyField: '' },
    'vocal, Skill Pts:skillPoints, salary, emptyField',
    project.monetaryConfig,
  );
  assert.deepEqual(extracted, [
    { label: 'Vocal', key: 'vocal', value: '92' },
    { label: 'Skill Pts', key: 'skillPoints', value: '18' },
    { label: 'Salary', key: 'salary', value: '$5,000' },
  ]);

  assert.equal(toggleItemDetailField('', 'vocal'), 'vocal');
  assert.equal(toggleItemDetailField('vocal', 'skillPoints'), 'vocal, skillPoints');
  assert.equal(toggleItemDetailField('vocal, Skill Pts:skillPoints', 'skillPoints'), 'vocal');

  assert.equal(getRowCornerRadiusCss('rounded', undefined, '12px'), '20px');
  assert.equal(getRowCornerRadiusCss('pill', undefined, '12px'), '9999px');
  assert.equal(getRowCornerRadiusCss('square', undefined, '12px'), '4px');
  assert.equal(getRowCornerRadiusCss('default', 16, '12px'), '16px');
  assert.equal(getRowCornerRadiusCss('default', undefined, '12px'), '12px');

  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('itemDetailFields'));
  assert.ok(html.includes('itemRowShape'));
});

test('Card/Compact pill cap, Button hover styles, Glassmorphism UI presets/surfaces, and standalone HTML export parity', () => {
  // Tall Card Grid caps pill radius at 28px instead of 9999px
  assert.equal(getRowCornerRadiusCss('pill', undefined, '12px', true), '28px');
  assert.equal(getRowCornerRadiusCss('rounded', undefined, '12px', true), '20px');
  assert.equal(getRowCornerRadiusCss('square', undefined, '12px', true), '4px');

  // Button hover scale & CSS variable generation
  assert.equal(getButtonHoverScale('md', undefined), 1);
  assert.equal(getButtonHoverScale('md', 'lg'), 1.075);
  assert.equal(getButtonHoverScale('md', 'xl'), 1.15);
  assert.ok((getButtonHoverScale('lg', 'sm') ?? 1) < 1);

  const noHover = getButtonHoverStyleVars({}, '8px');
  assert.equal(noHover.hasCustomHover, false);
  assert.deepEqual(noHover.vars, {});

  const fullHover = getButtonHoverStyleVars(
    {
      buttonSize: 'md',
      hoverBgColor: '#10b981',
      hoverTextColor: '#022c22',
      hoverButtonSize: 'lg',
      hoverButtonShape: 'pill',
    },
    '8px',
  );
  assert.equal(fullHover.hasCustomHover, true);
  assert.equal(fullHover.vars['--sc-btn-hover-bg'], '#10b981');
  assert.equal(fullHover.vars['--sc-btn-hover-text'], '#022c22');
  assert.equal(fullHover.vars['--sc-btn-hover-radius'], '9999px');
  assert.equal(fullHover.vars['--sc-btn-hover-scale'], '1.075');

  // Glassmorphism themes & surface helpers
  assert.equal(isGlassTheme(DEFAULT_THEME_PRESETS.glass_frost), true);
  assert.equal(isGlassTheme(DEFAULT_THEME_PRESETS.glass_aurora), true);
  assert.equal(isGlassTheme(DEFAULT_THEME_PRESETS.dark), false);
  assert.equal(isGlassTheme({ ...DEFAULT_THEME_PRESETS.dark, glassmorphism: true }), true);

  const darkGlass = getGlassSurfaceCssProps(true, '#16233d', 18);
  assert.ok(darkGlass.backdropFilter.includes('blur(18px)'));
  assert.ok(darkGlass.backgroundColor.startsWith('color-mix('));
  const darkDefaultGlass = getGlassSurfaceCssProps(true, undefined, 16);
  assert.ok(darkDefaultGlass.backgroundColor.startsWith('rgba('));
  const lightGlass = getGlassSurfaceCssProps(false, '#ffffff', 14);
  assert.ok(lightGlass.backdropFilter.includes('blur(14px)'));

  const frostBackdrop = getGlassStageBackdrop(DEFAULT_THEME_PRESETS.glass_frost);
  assert.ok(frostBackdrop && frostBackdrop.includes('radial-gradient'));
  assert.equal(getGlassStageBackdrop(DEFAULT_THEME_PRESETS.light), undefined);

  // Standalone HTML export parity for all 4 features
  const project = createDefaultProject();
  project.theme = { ...DEFAULT_THEME_PRESETS.glass_frost };
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('sc-custom-hover-btn'));
  assert.ok(html.includes('sc-glass-theme'));
  assert.ok(html.includes('glass_frost'));
  assert.ok(html.includes('glass_aurora'));
  assert.ok(html.includes('renderDetailsChips'));
  assert.ok(html.includes('o.imageUrl'));
});

test('Remote engine-version.json manifest parsing, newer build detection, and cache-busted reload URLs work reliably', async () => {
  // Parsing validation
  assert.equal(parseEngineVersionManifest(null), null);
  assert.equal(parseEngineVersionManifest({ version: '2.4.0' }), null);
  assert.deepEqual(
    parseEngineVersionManifest({
      version: '2.4.0',
      buildId: '2.4.0-1700000001',
      releaseLabel: 'v2.4 · Glassmorphism UI',
    }),
    {
      version: '2.4.0',
      buildId: '2.4.0-1700000001',
      releaseLabel: 'v2.4 · Glassmorphism UI',
    },
  );

  // Version & buildId comparison
  const cur = {
    version: '2.3.0',
    buildId: '2.3.0-100',
    releaseLabel: 'v2.3 · Prior Build',
  };
  assert.equal(isRemoteVersionNewer(cur, null), false);
  assert.equal(isRemoteVersionNewer(cur, { ...cur }), false);
  assert.equal(
    isRemoteVersionNewer(cur, {
      version: '2.3.0',
      buildId: '2.3.0-200',
      releaseLabel: 'v2.3 · Patched Build',
    }),
    true,
  );
  assert.equal(
    isRemoteVersionNewer(cur, {
      version: '2.4.0',
      buildId: '2.4.0-300',
      releaseLabel: 'v2.4 · Glassmorphism UI',
    }),
    true,
  );

  // Cache-busted reload URL replaces _otg_check with _otg_r while preserving path & other params
  const busted = buildCacheBustedReloadUrl(
    'https://example.com/app/?project=abc&_otg_check=123#home',
    99999,
  );
  assert.equal(busted, 'https://example.com/app/?project=abc&_otg_r=99999#home');

  // GitHub Pages subpath resolution works with or without trailing slash
  assert.equal(
    resolveAppRelativeUrl('https://otgotg1000.github.io/OTG-Click-Game-Maker/', 'engine-version.json'),
    'https://otgotg1000.github.io/OTG-Click-Game-Maker/engine-version.json',
  );
  assert.equal(
    resolveAppRelativeUrl('https://otgotg1000.github.io/OTG-Click-Game-Maker', 'engine-version.json'),
    'https://otgotg1000.github.io/OTG-Click-Game-Maker/engine-version.json',
  );
  assert.equal(
    resolveAppRelativeUrl('https://otgotg1000.github.io/OTG-Click-Game-Maker/index.html', './engine-version.json'),
    'https://otgotg1000.github.io/OTG-Click-Game-Maker/engine-version.json',
  );

  // checkForEngineUpdate detects a newer remote engine-version.json even when module script paths match (e.g. dev / cached SW)
  const newerManifestRes = await checkForEngineUpdate({
    isOnline: () => true,
    hasPendingUpdate: () => false,
    getRegistrations: async () => [{ update: async () => {}, waiting: null, installing: null }],
    getCurrentVersion: () => cur,
    fetchRemoteVersion: async () => ({
      version: '2.4.0',
      buildId: '2.4.0-300',
      releaseLabel: 'v2.4 · Glassmorphism UI',
    }),
    getCurrentModuleScripts: () => ['/src/main.tsx'],
    fetchLatestHtml: async () => '<html><script type="module" src="/src/main.tsx"></script></html>',
  });
  assert.equal(newerManifestRes.status, 'update-ready');
  assert.equal(newerManifestRes.remoteVersion, '2.4.0');
  assert.ok(newerManifestRes.message.includes('v2.4 · Glassmorphism UI'));

  // Matching remote manifest reports up-to-date with current version label
  const sameManifestRes = await checkForEngineUpdate({
    isOnline: () => true,
    hasPendingUpdate: () => false,
    getRegistrations: async () => [{ update: async () => {}, waiting: null, installing: null }],
    getCurrentVersion: () => cur,
    fetchRemoteVersion: async () => ({ ...cur }),
    getCurrentModuleScripts: () => ['/src/main.tsx'],
    fetchLatestHtml: async () => '<html><script type="module" src="/src/main.tsx"></script></html>',
  });
  assert.equal(sameManifestRes.status, 'up-to-date');
  assert.ok(sameManifestRes.message.includes('v2.3 · Prior Build'));
});

test('Portrait Photo Card textAlign helper, Square Profile Grid & Gradient Fade Banner Row helpers, and HTML export parity', () => {
  // 1. Text alignment mapping for Portrait Photo Cards
  const alignLeft = getCardTextAlignStyles('left');
  assert.equal(alignLeft.textClass, 'text-left');
  assert.equal(alignLeft.itemsClass, 'items-start');
  assert.equal(alignLeft.justifyClass, 'justify-start');
  assert.equal(alignLeft.ctaJustifyClass, 'justify-end');

  const alignCenter = getCardTextAlignStyles('center');
  assert.equal(alignCenter.textClass, 'text-center');
  assert.equal(alignCenter.itemsClass, 'items-center');
  assert.equal(alignCenter.justifyClass, 'justify-center');
  assert.equal(alignCenter.ctaJustifyClass, 'justify-center');

  const alignRight = getCardTextAlignStyles('right');
  assert.equal(alignRight.textClass, 'text-right');
  assert.equal(alignRight.itemsClass, 'items-end');
  assert.equal(alignRight.justifyClass, 'justify-end');
  assert.equal(alignRight.ctaJustifyClass, 'justify-end');

  // 2. Gradient fade banner CSS mask
  const mask = getGradientBannerMaskCss();
  assert.ok(mask.includes('linear-gradient(to right'));
  assert.ok(mask.includes('rgba(0, 0, 0, 0) 100%'));

  // 3. Profile card detail extraction (auto fallback skips id, photo, header fields)
  const project = createDefaultProject();
  const sampleRec = {
    id: 'm1',
    name: 'Karina',
    role: 'Leader',
    group: 'aespa',
    photo: 'asset:img_1',
    vocal: 95,
    dance: 96,
    visual: 99,
    salary: 8000,
  };
  const autoDetails = getProfileCardDetailItems(
    sampleRec,
    '',
    ['name', 'role', 'group', 'photo'],
    project.monetaryConfig,
    6,
  );
  assert.deepEqual(
    autoDetails.map((d) => `${d.label}:${d.value}`),
    ['Vocal:95', 'Dance:96', 'Visual:99', 'Salary:$8,000'],
  );

  // Explicit detail fields override auto-pick
  const explicitDetails = getProfileCardDetailItems(
    sampleRec,
    'Vocal Power:vocal, Salary:salary',
    ['name', 'role', 'group', 'photo'],
    project.monetaryConfig,
    6,
  );
  assert.deepEqual(explicitDetails, [
    { label: 'Vocal Power', key: 'vocal', value: '95' },
    { label: 'Salary', key: 'salary', value: '$8,000' },
  ]);

  // 4. Standalone HTML export includes text-align on portrait_card plus profile_grid & gradient_row layouts
  project.scenes[0].widgets.push(
    {
      id: 'w_pc_center',
      type: 'data_list',
      name: 'Centered Portrait Cards',
      props: {
        dataSource: 'arrays.scoutMembers',
        itemLayout: 'portrait_card',
        textAlign: 'center',
        itemTitleKey: 'name',
        itemImageKey: 'photo',
      },
    },
    {
      id: 'w_prof_grid',
      type: 'data_list',
      name: 'Square Profile Grid',
      props: {
        dataSource: 'arrays.scoutMembers',
        itemLayout: 'profile_grid',
        itemTitleKey: 'name',
        itemSubtitleKey: 'role',
        itemImageKey: 'photo',
        itemDetailFields: 'vocal, dance, visual',
      },
    },
    {
      id: 'w_grad_row',
      type: 'data_list',
      name: 'Gradient Fade Row',
      props: {
        dataSource: 'arrays.scoutMembers',
        itemLayout: 'gradient_row',
        itemTitleKey: 'name',
        itemSubtitleKey: 'role',
        itemImageKey: 'photo',
        itemDetailFields: 'vocal, dance',
      },
    },
  );
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('pcAlign'));
  assert.ok(html.includes("dataListLayout === 'profile_grid'"));
  assert.ok(html.includes("dataListLayout === 'gradient_row'"));
  assert.ok(html.includes('-webkit-mask-image'));
});

test('42. Card background color resolver + Photo Banner & Tall Poster bar cards export parity', () => {
  // Default non-bar card falls back to theme surface + theme text
  const defCard = resolveCardSurfaceColors({}, '#ffffff', '#0f172a', false);
  assert.equal(defCard.cardBgColor, '#ffffff');
  assert.equal(defCard.cardTextColor, '#0f172a');
  assert.equal(defCard.hasCustomCardBg, false);

  // Dark custom card background automatically flips ink to white when textColor is unset
  const darkCustom = resolveCardSurfaceColors({ itemCardBgColor: '#1e1b4b' }, '#ffffff', '#0f172a', false);
  assert.equal(darkCustom.cardBgColor, '#1e1b4b');
  assert.equal(darkCustom.cardTextColor, '#ffffff');
  assert.equal(darkCustom.hasCustomCardBg, true);

  // Light custom card background automatically flips ink to dark slate when textColor is unset
  const lightCustom = resolveCardSurfaceColors({ itemCardBgColor: '#f8fafc' }, '#111827', '#f8fafc', false);
  assert.equal(lightCustom.cardBgColor, '#f8fafc');
  assert.equal(lightCustom.cardTextColor, '#0f172a');
  assert.equal(lightCustom.hasCustomCardBg, true);

  // Explicit textColor overrides automatic contrast ink
  const explicitText = resolveCardSurfaceColors({ itemCardBgColor: '#1e1b4b', textColor: '#fde047' }, '#ffffff', '#0f172a', false);
  assert.equal(explicitText.cardTextColor, '#fde047');

  // Bar layouts default to matte charcoal #24262b with crisp white ink, and honor custom itemCardBgColor
  const defBars = resolveCardSurfaceColors({}, '#ffffff', '#0f172a', true);
  assert.equal(defBars.cardBgColor, '#24262b');
  assert.equal(defBars.cardTextColor, '#ffffff');
  assert.equal(defBars.hasCustomCardBg, false);

  const customBars = resolveCardSurfaceColors({ itemCardBgColor: '#fce7f3' }, '#ffffff', '#0f172a', true);
  assert.equal(customBars.cardBgColor, '#fce7f3');
  assert.equal(customBars.cardTextColor, '#0f172a');
  assert.equal(customBars.hasCustomCardBg, true);

  // Exported standalone HTML includes wide photo bar layout and custom card bg color resolver
  const project = createDefaultProject();
  project.scenes[0].widgets.push({
    id: 'w_wide_bars',
    type: 'data_list',
    name: 'Wide Banner Bars',
    props: {
      dataSource: 'arrays.scoutMembers',
      itemLayout: 'wide_photo_bars',
      itemCardBgColor: '#312e81',
      itemTitleKey: 'name',
      itemSubtitleKey: 'role',
      itemImageKey: 'photo',
      columns: 4,
    },
  });
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('const resolveCardColors ='));
  assert.ok(html.includes("dataListLayout === 'wide_photo_bars'"));
  assert.ok(html.includes('#312e81'));
});

test('43. Auto-fitting card text sizing scales down long text cleanly and exports fitAllCardText parity', () => {
  // Short text fits comfortably at maxPx without wrapping
  const shortFit = computeAutoFitFontSize('KARINA', 15, 8.5, 200, { uppercase: true, letterSpacingEm: 0.06 });
  assert.equal(shortFit.fontSizePx, 15);
  assert.equal(shortFit.needsWrap, false);

  // Medium-long text shrinks proportionally between minPx and maxPx on a single line
  const medFit = computeAutoFitFontSize('MAIN RAPPER & PRODUCER', 15, 8.5, 200, { uppercase: true, letterSpacingEm: 0.06 });
  assert.ok(medFit.fontSizePx < 15 && medFit.fontSizePx >= 8.5, `Expected shrunk font between 8.5 and 15, got ${medFit.fontSizePx}`);
  assert.equal(medFit.needsWrap, false);

  // Extremely long text clamps cleanly at minPx and signals needsWrap
  const hugeFit = computeAutoFitFontSize('ALEXANDRIA VALENTINA-KENSINGTON EXECUTIVE PRODUCER', 15, 8.5, 160, { uppercase: true, letterSpacingEm: 0.06 });
  assert.equal(hugeFit.fontSizePx, 8.5);
  assert.equal(hugeFit.needsWrap, true);

  // Uppercase + tracking shrinks more aggressively than lowercase normal text of the same length
  const lower = computeAutoFitFontSize('Lead Choreographer Plus', 15, 8.5, 165, { uppercase: false });
  const upper = computeAutoFitFontSize('Lead Choreographer Plus', 15, 8.5, 165, { uppercase: true, letterSpacingEm: 0.08 });
  assert.ok(upper.fontSizePx <= lower.fontSizePx);

  // Standalone HTML export embeds fitAllCardText + sc-autofit-text hooks
  const project = createDefaultProject();
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('function fitAllCardText()'));
  assert.ok(html.includes('sc-autofit-text'));
  assert.ok(html.includes('data-autofit-max'));
});

test('44. Reference-safe array and dictionary renaming preserves key order, updates references, and blocks duplicates', () => {
  const project = createDefaultProject();
  const originalArrayKeys = Object.keys(project.data.arrays);
  assert.ok(originalArrayKeys.includes('scoutMembers'));
  const scoutIdx = originalArrayKeys.indexOf('scoutMembers');

  // Add explicit references across widget, condition, event action, and achievement
  project.scenes[0].widgets.push({
    id: 'w_rename_test',
    type: 'text',
    name: 'Roster Count Label',
    props: {
      text: 'Total scouts: {{count(scoutMembers)}} | First: {{arrays.scoutMembers.0.name}} | Agency: {{dictionaries.playerProfile.agencyName}} | Lookup: {{lookup:playerProfile:variables.selectedId:name}}',
      dataSource: 'arrays.scoutMembers',
    },
  });
  project.scenes[0].events.push({
    id: 'ev_rename_test',
    name: 'Rename Ref Test',
    enabled: true,
    trigger: { type: 'on_scene_start' },
    conditions: [
      { id: 'c_r1', leftPath: 'arrays.scoutMembers', operator: 'array_length_gte', rightValue: '1' },
      { id: 'c_r2', leftPath: 'dictionaries.playerProfile.agencyName', operator: 'not_empty', rightValue: '' },
    ],
    actions: [
      { id: 'a_r1', type: 'copy_item_to_array', arrayName: 'scoutMembers', sourceExpr: '@clickedItem' },
      { id: 'a_r2', type: 'set_dict_entry', dictName: 'playerProfile', dictKeyExpr: 'title', valueExpr: 'CEO' },
    ],
  });

  // 1. Validation: empty and duplicate array names are rejected cleanly
  const emptyArrRes = renameProjectArray(project, 'scoutMembers', '   ');
  assert.equal(emptyArrRes.ok, false);
  assert.ok(emptyArrRes.error);

  const otherArr = originalArrayKeys.find((k) => k !== 'scoutMembers')!;
  const dupArrRes = renameProjectArray(project, 'scoutMembers', otherArr);
  assert.equal(dupArrRes.ok, false);
  assert.ok(dupArrRes.error?.includes('already exists'));

  // 2. Rename array with spaces -> sanitized, preserves key order, updates all references
  const arrRes = renameProjectArray(project, 'scoutMembers', 'idol trainees');
  assert.equal(arrRes.ok, true);
  assert.equal(arrRes.newName, 'idol_trainees');
  assert.ok(arrRes.updatedRefs >= 4, `Expected >= 4 updated array refs, got ${arrRes.updatedRefs}`);

  const nextArrayKeys = Object.keys(arrRes.project.data.arrays);
  assert.equal(nextArrayKeys[scoutIdx], 'idol_trainees');
  assert.equal('scoutMembers' in arrRes.project.data.arrays, false);
  assert.equal(arrRes.project.data.arrays.idol_trainees.length, project.data.arrays.scoutMembers.length);

  const renamedTextWidget = arrRes.project.scenes[0].widgets.find((w) => w.id === 'w_rename_test')!;
  assert.equal(renamedTextWidget.props.dataSource, 'arrays.idol_trainees');
  assert.ok(renamedTextWidget.props.text?.includes('{{count(idol_trainees)}}'));
  assert.ok(renamedTextWidget.props.text?.includes('{{arrays.idol_trainees.0.name}}'));

  const renamedEvent = arrRes.project.scenes[0].events.find((e) => e.id === 'ev_rename_test')!;
  assert.equal(renamedEvent.conditions[0].leftPath, 'arrays.idol_trainees');
  assert.equal(renamedEvent.actions[0].arrayName, 'idol_trainees');

  // 3. Dictionary rename: rejects empty/duplicate, preserves key order, updates paths + dictName + lookup:
  const originalDictKeys = Object.keys(arrRes.project.data.dictionaries);
  const profileIdx = originalDictKeys.indexOf('playerProfile');
  assert.ok(profileIdx >= 0);

  const emptyDictRes = renameProjectDictionary(arrRes.project, 'playerProfile', '');
  assert.equal(emptyDictRes.ok, false);

  const otherDict = originalDictKeys.find((k) => k !== 'playerProfile');
  if (otherDict) {
    const dupDictRes = renameProjectDictionary(arrRes.project, 'playerProfile', otherDict);
    assert.equal(dupDictRes.ok, false);
  }

  const dictRes = renameProjectDictionary(arrRes.project, 'playerProfile', 'agencyProfile');
  assert.equal(dictRes.ok, true);
  assert.equal(dictRes.newName, 'agencyProfile');
  assert.ok(dictRes.updatedRefs >= 4, `Expected >= 4 updated dict refs, got ${dictRes.updatedRefs}`);

  const nextDictKeys = Object.keys(dictRes.project.data.dictionaries);
  assert.equal(nextDictKeys[profileIdx], 'agencyProfile');
  assert.equal('playerProfile' in dictRes.project.data.dictionaries, false);

  const dictTextWidget = dictRes.project.scenes[0].widgets.find((w) => w.id === 'w_rename_test')!;
  assert.ok(dictTextWidget.props.text?.includes('{{dictionaries.agencyProfile.agencyName}}'));
  assert.ok(dictTextWidget.props.text?.includes('{{lookup:agencyProfile:variables.selectedId:name}}'));

  const dictEvent = dictRes.project.scenes[0].events.find((e) => e.id === 'ev_rename_test')!;
  assert.equal(dictEvent.conditions[1].leftPath, 'dictionaries.agencyProfile.agencyName');
  assert.equal(dictEvent.actions[1].dictName, 'agencyProfile');
});

test('45. Update Matching Array Items updates specific ID or group rows, preserves others, resets cleanly, and exports HTML parity', () => {
  // 1. Pure helper checks: set string, add number, multiply number, boolean preservation
  const rows = [
    { id: 'm1', name: 'Hana', groupId: 'grp_solaris', vocal: 80, active: true },
    { id: 'm2', name: 'Ren', groupId: 'grp_solaris', vocal: 75, active: true },
    { id: 'm3', name: 'Mina', groupId: 'grp_nova', vocal: 90, active: false },
  ];

  // Recruit m1 into my_group (only m1 changes)
  const recruited = updateMatchingArrayRecords(rows, {
    matchField: 'id',
    matchValue: 'm1',
    itemField: 'groupId',
    op: 'set',
    resolveValue: () => 'my_group',
  });
  assert.equal(recruited[0].groupId, 'my_group');
  assert.equal(recruited[1].groupId, 'grp_solaris');
  assert.equal(recruited[2].groupId, 'grp_nova');

  // Train only my_group (+2 vocal)
  const trained = updateMatchingArrayRecords(recruited, {
    matchField: 'groupId',
    matchValue: 'my_group',
    itemField: 'vocal',
    op: 'add',
    resolveValue: () => '2',
  });
  assert.equal(trained[0].vocal, 82);
  assert.equal(trained[1].vocal, 75);
  assert.equal(trained[2].vocal, 90);

  // 2. End-to-end executeEventActions via triggerEvents on a project
  const project = createDefaultProject();
  project.data.arrays.members = [
    { id: 'm1', name: 'Hana', groupId: 'grp_solaris', vocal: 80, popularity: 100 },
    { id: 'm2', name: 'Ren', groupId: 'my_group', vocal: 70, popularity: 95 },
    { id: 'm3', name: 'Mina', groupId: 'grp_nova', vocal: 88, popularity: 140 },
  ];
  project.data.variables.selectedMemberId = 'm3';

  project.scenes[0].events.push(
    {
      id: 'ev_recruit_in_place',
      name: 'Recruit Member In Place',
      enabled: true,
      trigger: { type: 'on_custom_event', eventName: 'recruit_clicked' },
      conditions: [],
      actions: [
        {
          id: 'a_rec',
          type: 'update_array_items',
          arrayName: 'members',
          matchField: 'id',
          matchValueExpr: '@clickedItem.id',
          itemField: 'groupId',
          loopOp: 'set',
          valueExpr: 'my_group',
        },
      ],
    },
    {
      id: 'ev_train_my_group',
      name: 'Train My Group Vocal +2',
      enabled: true,
      trigger: { type: 'on_custom_event', eventName: 'train_vocal' },
      conditions: [],
      actions: [
        {
          id: 'a_trn',
          type: 'update_array_items',
          arrayName: 'members',
          matchField: 'groupId',
          matchValueExpr: 'my_group',
          itemField: 'vocal',
          loopOp: 'add',
          valueExpr: '2',
        },
        {
          id: 'a_pop',
          type: 'update_array_items',
          arrayName: 'members',
          matchField: 'id',
          matchValueExpr: '{{variables.selectedMemberId}}',
          itemField: 'popularity',
          loopOp: 'add',
          valueExpr: '15',
        },
      ],
    },
  );

  let state = createInitialRuntimeState(project);
  // Recruit m1 via clickedItem
  state = triggerAllEvents(
    project.scenes[0].events,
    project.globalEvents ?? [],
    'on_custom_event',
    { eventName: 'recruit_clicked' },
    state,
    project,
    { clickedItem: state.data.arrays.members[0] },
  ).nextState;
  assert.equal(state.data.arrays.members[0].groupId, 'my_group');
  assert.equal(state.data.arrays.members[2].groupId, 'grp_nova');

  // Train my_group (+2 vocal for m1 & m2, m3 stays 88) and boost m3 popularity (+15 -> 155)
  state = triggerAllEvents(
    project.scenes[0].events,
    project.globalEvents ?? [],
    'on_custom_event',
    { eventName: 'train_vocal' },
    state,
    project,
  ).nextState;
  assert.equal(state.data.arrays.members[0].vocal, 82);
  assert.equal(state.data.arrays.members[1].vocal, 72);
  assert.equal(state.data.arrays.members[2].vocal, 88);
  assert.equal(state.data.arrays.members[2].popularity, 155);

  // Starting a New Game resets all array stats back to initial project values
  const fresh = createInitialRuntimeState(project);
  assert.equal(fresh.data.arrays.members[0].groupId, 'grp_solaris');
  assert.equal(fresh.data.arrays.members[0].vocal, 80);
  assert.equal(fresh.data.arrays.members[2].popularity, 140);

  // 3. Standalone HTML export includes update_array_items runtime handler
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes("a.type === 'update_array_items'"));
});

test('46. Sort Array action and sortArrayRecords handle A-Z / Z-A text, numeric stats, empty values, and HTML export parity', () => {
  const members = [
    { id: 'm1', name: 'Winter', vocal: 91 },
    { id: 'm2', name: 'aespa Karina', vocal: 96 },
    { id: 'm3', name: 'Giselle', vocal: 84 },
    { id: 'm4', name: 'Ningning', vocal: 100 },
  ];

  // Case-insensitive A -> Z sorting
  const az = sortArrayRecords(members, 'name', 'asc');
  assert.deepEqual(
    az.map((m) => m.name),
    ['aespa Karina', 'Giselle', 'Ningning', 'Winter'],
  );

  // Z -> A sorting
  const za = sortArrayRecords(members, 'name', 'desc');
  assert.deepEqual(
    za.map((m) => m.name),
    ['Winter', 'Ningning', 'Giselle', 'aespa Karina'],
  );

  // Numeric descending (100 > 96 > 91 > 84, not lexicographic '96' > '100')
  const byVocalDesc = sortArrayRecords(members, 'vocal', 'desc');
  assert.deepEqual(
    byVocalDesc.map((m) => m.vocal),
    [100, 96, 91, 84],
  );

  // End-to-end sort_array Event Sheet action via button / custom trigger
  const project = createDefaultProject();
  project.data.arrays.members = [...members];
  project.scenes[0].events.push(
    {
      id: 'ev_sort_az',
      name: 'Sort Members A-Z',
      enabled: true,
      trigger: { type: 'on_custom_event', eventName: 'sort_az' },
      conditions: [],
      actions: [
        { id: 'a_s1', type: 'sort_array', arrayName: 'members', itemField: 'name', sortDirection: 'asc' },
      ],
    },
    {
      id: 'ev_sort_za',
      name: 'Sort Members Z-A',
      enabled: true,
      trigger: { type: 'on_custom_event', eventName: 'sort_za' },
      conditions: [],
      actions: [
        { id: 'a_s2', type: 'sort_array', arrayName: 'members', itemField: 'name', sortDirection: 'desc' },
      ],
    },
  );

  let state = createInitialRuntimeState(project);
  state = triggerAllEvents(
    project.scenes[0].events,
    project.globalEvents ?? [],
    'on_custom_event',
    { eventName: 'sort_az' },
    state,
    project,
  ).nextState;
  assert.deepEqual(
    state.data.arrays.members.map((m) => m.name),
    ['aespa Karina', 'Giselle', 'Ningning', 'Winter'],
  );

  state = triggerAllEvents(
    project.scenes[0].events,
    project.globalEvents ?? [],
    'on_custom_event',
    { eventName: 'sort_za' },
    state,
    project,
  ).nextState;
  assert.deepEqual(
    state.data.arrays.members.map((m) => m.name),
    ['Winter', 'Ningning', 'Giselle', 'aespa Karina'],
  );

  // Standalone HTML export embeds sortRecordsList + sort_array action parity
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('function sortRecordsList('));
  assert.ok(html.includes("a.type === 'sort_array'"));
});

test('set_widget_prop supports dynamic Card Layout Style (itemLayout) and Card Grid Columns (itemColumns) switching with smart column fallback and HTML export parity', () => {
  // All 8 Card Layout Style options are exposed (tall_poster_bars & compact permanently removed)
  assert.equal(CARD_LAYOUT_STYLE_OPTIONS.length, 8);
  assert.ok(CARD_LAYOUT_STYLE_OPTIONS.some((o) => o.value === 'portrait_card'));
  assert.ok(CARD_LAYOUT_STYLE_OPTIONS.some((o) => o.value === 'wide_photo_bars'));
  assert.ok(CARD_LAYOUT_STYLE_OPTIONS.some((o) => o.value === 'split_banner_row'));
  assert.ok(CARD_LAYOUT_STYLE_OPTIONS.some((o) => o.value === 'vertical_typo_poster'));
  assert.ok(CARD_LAYOUT_STYLE_OPTIONS.some((o) => o.value === 'profile_grid'));

  // Coercion handles itemLayout, itemColumns (clamped 1..9), and visible
  assert.equal(coerceWidgetPropOverride('itemLayout', '  wide_photo_bars  '), 'wide_photo_bars');
  assert.equal(coerceWidgetPropOverride('itemColumns', '3'), 3);
  assert.equal(coerceWidgetPropOverride('itemColumns', '99'), 9);
  assert.equal(coerceWidgetPropOverride('itemColumns', '0'), 2);
  assert.equal(coerceWidgetPropOverride('visible', 'false'), false);
  assert.equal(coerceWidgetPropOverride('visible', 'true'), true);

  // Smart column fallback when switching a 1-col Horizontal Row dynamically to Portrait Photo Card / Card Grid / back to Row
  assert.equal(resolveEffectiveListColumns('portrait_card', 1, 'portrait_card', undefined, 4), 4);
  assert.equal(resolveEffectiveListColumns('card', 1, 'card', undefined, 4), 2);
  assert.equal(resolveEffectiveListColumns('row', 4, 'row', undefined, 4), 1);
  // Explicit itemColumns override always wins
  assert.equal(resolveEffectiveListColumns('portrait_card', 1, 'portrait_card', 3, 4), 3);

  // End-to-end set_widget_prop switching itemLayout & itemColumns via button events
  const project = createDefaultProject();
  project.scenes[0].events.push(
    {
      id: 'ev_layout_poster',
      name: 'Switch to Vertical Typo Poster',
      enabled: true,
      trigger: { type: 'on_widget_click', widgetId: 'btn_poster_view' },
      conditions: [],
      actions: [
        {
          id: 'a_lp1',
          type: 'set_widget_prop',
          targetWidgetId: 'w_members_list',
          propName: 'itemLayout',
          propValueExpr: 'vertical_typo_poster',
        },
        {
          id: 'a_lp2',
          type: 'set_widget_prop',
          targetWidgetId: 'w_members_list',
          propName: 'itemColumns',
          propValueExpr: '3',
        },
      ],
    },
    {
      id: 'ev_layout_row',
      name: 'Switch to Horizontal Row',
      enabled: true,
      trigger: { type: 'on_widget_click', widgetId: 'btn_row_view' },
      conditions: [],
      actions: [
        {
          id: 'a_lr1',
          type: 'set_widget_prop',
          targetWidgetId: 'w_members_list',
          propName: 'itemLayout',
          propValueExpr: 'row',
        },
      ],
    },
  );

  let state = createInitialRuntimeState(project);
  const res1 = triggerAllEvents(
    project.scenes[0].events,
    project.globalEvents ?? [],
    'on_widget_click',
    { widgetId: 'btn_poster_view' },
    state,
    project,
  );
  state = res1.nextState;
  assert.equal(state.widgetOverrides.w_members_list?.itemLayout, 'vertical_typo_poster');
  assert.equal(state.widgetOverrides.w_members_list?.itemColumns, 3);

  const res2 = triggerAllEvents(
    project.scenes[0].events,
    project.globalEvents ?? [],
    'on_widget_click',
    { widgetId: 'btn_row_view' },
    state,
    project,
  );
  state = res2.nextState;
  assert.equal(state.widgetOverrides.w_members_list?.itemLayout, 'row');

  // Standalone HTML export coerces itemColumns & itemLayout and uses resolveListCols
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes("a.propName === 'itemColumns'"));
  assert.ok(html.includes("a.propName === 'itemLayout'"));
  assert.ok(html.includes('const resolveListCols ='));
});

test('renameFieldInArrayRecords and renameProjectArrayField preserve key order, member values, block conflicts/id, and auto-update widget & event references', () => {
  const rows = [
    { id: 'm1', name: 'Karina', vcl: 95, dance: 92 },
    { id: 'm2', name: 'Winter', vcl: 97, dance: 89 },
  ];

  // Exact key order & value preservation
  const renamedRows = renameFieldInArrayRecords(rows, 'vcl', 'vocal');
  assert.deepEqual(Object.keys(renamedRows[0]), ['id', 'name', 'vocal', 'dance']);
  assert.equal(renamedRows[0].vocal, 95);
  assert.equal(renamedRows[1].vocal, 97);
  assert.equal('vcl' in renamedRows[0], false);

  // Reserved id cannot be renamed
  assert.deepEqual(renameFieldInArrayRecords(rows, 'id', 'memberId'), rows);

  // Full project field rename with widget & event reference updates
  const project = createDefaultProject();
  project.data.arrays.members = [...rows];
  project.data.arrays.otherGroup = [{ id: 'o1', name: 'Other', vcl: 80 }];
  project.scenes[0].widgets.push(
    {
      id: 'w_members_list_rf',
      type: 'data_list',
      name: 'Members List',
      props: {
        dataSource: 'arrays.members',
        itemTitleKey: 'name',
        itemMetaKey: 'vcl',
        itemDetailFields: 'Vocal:vcl, dance',
        sortByKey: 'vcl',
      },
    },
    {
      id: 'w_members_table_rf',
      type: 'data_table',
      name: 'Members Table',
      props: {
        dataSource: 'arrays.members',
        tableColumns: [
          { key: 'name', label: 'Name' },
          { key: 'vcl', label: 'Vocal' },
        ],
      },
    },
    {
      id: 'w_other_list_rf',
      type: 'data_list',
      name: 'Other List',
      props: {
        dataSource: 'arrays.otherGroup',
        itemMetaKey: 'vcl',
      },
    },
  );
  project.scenes[0].events.push({
    id: 'ev_train_vcl',
    name: 'Train Vocal',
    enabled: true,
    trigger: { type: 'on_custom_event', eventName: 'train_vcl' },
    conditions: [],
    actions: [
      { id: 'a_rf1', type: 'update_array_items', arrayName: 'members', matchField: 'vcl', itemField: 'vcl', loopOp: 'add', deltaExpr: '2' },
      { id: 'a_rf2', type: 'sort_array', arrayName: 'members', itemField: 'vcl', sortDirection: 'desc' },
      { id: 'a_rf3', type: 'show_notice', messageExpr: 'Top vocal: {{arrays.members.0.vcl}}' },
    ],
  });

  // Reject invalid / reserved / duplicate names
  assert.equal(renameProjectArrayField(project, 'members', 'id', 'uid').ok, false);
  assert.equal(renameProjectArrayField(project, 'members', 'vcl', 'id').ok, false);
  assert.equal(renameProjectArrayField(project, 'members', 'vcl', '   ').ok, false);
  assert.equal(renameProjectArrayField(project, 'members', 'vcl', 'dance').ok, false);

  // Successful rename updates all rows + references on target array only
  const res = renameProjectArrayField(project, 'members', 'vcl', 'vocalSkill');
  assert.equal(res.ok, true);
  assert.equal(res.newName, 'vocalSkill');
  assert.ok(res.updatedRefs >= 7);

  const nextMembers = res.project.data.arrays.members;
  assert.deepEqual(Object.keys(nextMembers[0]), ['id', 'name', 'vocalSkill', 'dance']);
  assert.equal(nextMembers[0].vocalSkill, 95);
  assert.equal(nextMembers[1].vocalSkill, 97);

  // Other array untouched
  assert.equal(res.project.data.arrays.otherGroup[0].vcl, 80);

  // Target widgets updated
  const listW = res.project.scenes[0].widgets.find((w) => w.id === 'w_members_list_rf')!;
  assert.equal(listW.props.itemMetaKey, 'vocalSkill');
  assert.equal(listW.props.itemDetailFields, 'Vocal:vocalSkill, dance');
  assert.equal(listW.props.sortByKey, 'vocalSkill');

  const tableW = res.project.scenes[0].widgets.find((w) => w.id === 'w_members_table_rf')!;
  assert.equal(tableW.props.tableColumns?.[1].key, 'vocalSkill');

  // Other array's widget untouched
  const otherW = res.project.scenes[0].widgets.find((w) => w.id === 'w_other_list_rf')!;
  assert.equal(otherW.props.itemMetaKey, 'vcl');

  // Target events updated
  const ev = res.project.scenes[0].events.find((e) => e.id === 'ev_train_vcl')!;
  assert.equal(ev.actions[0].matchField, 'vocalSkill');
  assert.equal(ev.actions[0].itemField, 'vocalSkill');
  assert.equal(ev.actions[1].itemField, 'vocalSkill');
  assert.equal(ev.actions[2].messageExpr, 'Top vocal: {{arrays.members.0.vocalSkill}}');
});

test('reorderArrayRecordFields, sortArrayRecordFields (A-Z / Z-A), and dynamic itemImageKey switching via set_widget_prop work cleanly with export parity', () => {
  const rows = [
    { id: 'm1', vocal: 95, name: 'Karina', photo_stage: 'stage1.png', photo_casual: 'casual1.png' },
    { id: 'm2', vocal: 92, name: 'Winter', photo_stage: 'stage2.png', photo_casual: 'casual2.png', extraNote: 'lead' },
  ];

  // Manual reorder keeps id pinned first & preserves all values and sparse extra keys
  const manual = reorderArrayRecordFields(rows, ['name', 'photo_casual', 'photo_stage', 'vocal']);
  assert.deepEqual(Object.keys(manual[0]), ['id', 'name', 'photo_casual', 'photo_stage', 'vocal']);
  assert.deepEqual(Object.keys(manual[1]), [
    'id',
    'name',
    'photo_casual',
    'photo_stage',
    'vocal',
    'extraNote',
  ]);
  assert.equal(manual[0].photo_casual, 'casual1.png');
  assert.equal(manual[1].extraNote, 'lead');

  // Auto-sort A -> Z and Z -> A keep id pinned first
  const asc = sortArrayRecordFields(rows, 'asc');
  assert.deepEqual(Object.keys(asc[0]), ['id', 'name', 'photo_casual', 'photo_stage', 'vocal']);
  assert.deepEqual(Object.keys(asc[1]), [
    'id',
    'extraNote',
    'name',
    'photo_casual',
    'photo_stage',
    'vocal',
  ]);

  const desc = sortArrayRecordFields(rows, 'desc');
  assert.deepEqual(Object.keys(desc[0]), ['id', 'vocal', 'photo_stage', 'photo_casual', 'name']);

  // Dynamic itemImageKey switching via set_widget_prop (static key + variable template)
  const project = createDefaultProject();
  project.data.arrays.members = [...rows];
  project.data.variables.selectedPhotoField = 'photo_casual';
  project.scenes[0].widgets.push({
    id: 'w_photo_list',
    type: 'data_list',
    name: 'Members Photo List',
    props: {
      dataSource: 'arrays.members',
      itemTitleKey: 'name',
      itemImageKey: 'photo_stage',
    },
  });
  project.scenes[0].events.push(
    {
      id: 'ev_photo_stage',
      name: 'Use Stage Photo',
      enabled: true,
      trigger: { type: 'on_widget_click', widgetId: 'btn_stage_photo' },
      conditions: [],
      actions: [
        {
          id: 'a_img1',
          type: 'set_widget_prop',
          targetWidgetId: 'w_photo_list',
          propName: 'itemImageKey',
          propValueExpr: 'photo_stage',
        },
      ],
    },
    {
      id: 'ev_photo_var',
      name: 'Use Variable Photo Field',
      enabled: true,
      trigger: { type: 'on_widget_click', widgetId: 'btn_var_photo' },
      conditions: [],
      actions: [
        {
          id: 'a_img2',
          type: 'set_widget_prop',
          targetWidgetId: 'w_photo_list',
          propName: 'itemImageKey',
          propValueExpr: '{{variables.selectedPhotoField}}',
        },
      ],
    },
  );

  let state = createInitialRuntimeState(project);
  state = triggerAllEvents(
    project.scenes[0].events,
    project.globalEvents ?? [],
    'on_widget_click',
    { widgetId: 'btn_stage_photo' },
    state,
    project,
  ).nextState;
  assert.equal(state.widgetOverrides.w_photo_list?.itemImageKey, 'photo_stage');

  state = triggerAllEvents(
    project.scenes[0].events,
    project.globalEvents ?? [],
    'on_widget_click',
    { widgetId: 'btn_var_photo' },
    state,
    project,
  ).nextState;
  assert.equal(state.widgetOverrides.w_photo_list?.itemImageKey, 'photo_casual');

  // Renaming the array field also updates set_widget_prop itemImageKey action referencing it
  const renamed = renameProjectArrayField(project, 'members', 'photo_stage', 'photo_concert');
  assert.equal(renamed.ok, true);
  const syncedEv = renamed.project.scenes[0].events.find((e) => e.id === 'ev_photo_stage')!;
  assert.equal(syncedEv.actions[0].propValueExpr, 'photo_concert');

  // Standalone HTML export handles itemImageKey override cleanly
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes("a.propName === 'itemImageKey'"));
});

test('50. Dark Edge theme is registered across Engine UI, Game Theme presets, Event Sheet switching, and HTML export', () => {
  // 1. Studio / Engine UI theme option
  assert.equal(isValidStudioThemeId('dark_edge'), true);
  assert.ok(STUDIO_THEMES.some((t) => t.id === 'dark_edge'));
  const studioDarkEdge = getStudioThemeOption('dark_edge');
  assert.equal(studioDarkEdge.id, 'dark_edge');
  assert.equal(studioDarkEdge.label, 'Dark Edge');
  assert.equal(studioDarkEdge.mode, 'dark');
  assert.equal(studioDarkEdge.swatchBg.toLowerCase(), '#0a0c0e');
  assert.equal(studioDarkEdge.swatchAccent.toLowerCase(), '#405273');
  assert.equal(studioDarkEdge.swatchAccent2?.toLowerCase(), '#6c81a1');

  // 2. Game Theme preset with exact requested palette
  const gameDarkEdge = DEFAULT_THEME_PRESETS.dark_edge;
  assert.ok(gameDarkEdge);
  assert.equal(gameDarkEdge.preset, 'dark_edge');
  assert.equal(THEME_PRESET_LABELS.dark_edge, 'Dark Edge');
  assert.equal(gameDarkEdge.backgroundColor.toLowerCase(), '#0a0c0e');
  assert.equal(gameDarkEdge.textColor.toLowerCase(), '#eeeeee');
  assert.equal(gameDarkEdge.accentColor.toLowerCase(), '#405273');
  assert.equal(gameDarkEdge.secondaryAccentColor?.toLowerCase(), '#6c81a1');
  assert.equal(isDarkGameTheme(gameDarkEdge), true);
  assert.equal(getContrastTextColor(gameDarkEdge.accentColor), '#ffffff');

  // 3. Runtime theme resolution & Event Sheet set_game_theme switching
  const project = createDefaultProject();
  const resolvedPreset = resolveActiveGameTheme(project, 'dark_edge');
  assert.equal(resolvedPreset.preset, 'dark_edge');
  assert.equal(resolvedPreset.backgroundColor.toLowerCase(), '#0a0c0e');
  assert.equal(resolvedPreset.textColor.toLowerCase(), '#eeeeee');
  assert.equal(resolvedPreset.accentColor.toLowerCase(), '#405273');
  assert.equal(resolvedPreset.secondaryAccentColor?.toLowerCase(), '#6c81a1');

  project.scenes[0].events.push({
    id: 'ev_switch_dark_edge',
    name: 'Switch to Dark Edge',
    enabled: true,
    trigger: { type: 'on_widget_click', widgetId: 'btn_dark_edge' },
    conditions: [],
    actions: [{ id: 'a_de', type: 'set_game_theme', themeId: 'dark_edge' }],
  });
  const initialState = createInitialRuntimeState(project);
  const res = triggerAllEvents(
    project.scenes[0].events,
    project.globalEvents ?? [],
    'on_widget_click',
    { widgetId: 'btn_dark_edge' },
    initialState,
    project,
  );
  assert.equal(res.nextState.settings.activeThemeId, 'dark_edge');
  assert.equal(resolveActiveGameTheme(project, res.nextState.settings.activeThemeId).preset, 'dark_edge');

  // 4. Standalone HTML export parity
  project.theme = { ...DEFAULT_THEME_PRESETS.dark_edge };
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes("dark_edge: { preset:'dark_edge'"));
  assert.ok(html.includes('#0a0c0e'));
  assert.ok(html.includes('#EEEEEE'));
  assert.ok(html.includes('#405273'));
  assert.ok(html.includes('#6c81a1'));
  assert.ok(html.includes('--sc-accent-2'));
});

test('51. Twilight Amber theme is registered across Engine UI, Game Theme presets, Event Sheet switching, and HTML export', () => {
  // 1. Studio / Engine UI theme option
  assert.equal(isValidStudioThemeId('twilight_amber'), true);
  assert.ok(STUDIO_THEMES.some((t) => t.id === 'twilight_amber'));
  const studioTwilight = getStudioThemeOption('twilight_amber');
  assert.equal(studioTwilight.id, 'twilight_amber');
  assert.equal(studioTwilight.label, 'Twilight Amber');
  assert.equal(studioTwilight.mode, 'dark');
  assert.equal(studioTwilight.swatchBg.toLowerCase(), '#2d3250');
  assert.equal(studioTwilight.swatchAccent.toLowerCase(), '#f6b17a');
  assert.equal(studioTwilight.swatchAccent2?.toLowerCase(), '#424769');

  // 2. Game Theme preset with exact requested palette
  const gameTwilight = DEFAULT_THEME_PRESETS.twilight_amber;
  assert.ok(gameTwilight);
  assert.equal(gameTwilight.preset, 'twilight_amber');
  assert.equal(THEME_PRESET_LABELS.twilight_amber, 'Twilight Amber');
  assert.equal(gameTwilight.backgroundColor.toLowerCase(), '#2d3250');
  assert.equal(gameTwilight.surfaceColor.toLowerCase(), '#424769');
  assert.equal(gameTwilight.textColor.toLowerCase(), '#e2e6f5');
  assert.equal(gameTwilight.accentColor.toLowerCase(), '#f6b17a');
  assert.equal(gameTwilight.secondaryAccentColor?.toLowerCase(), '#424769');
  assert.equal(isDarkGameTheme(gameTwilight), true);
  // Warm amber #F6B17A gets dark legible button ink automatically
  assert.equal(getContrastTextColor(gameTwilight.accentColor), '#0f172a');

  // 3. Runtime theme resolution & Event Sheet set_game_theme switching
  const project = createDefaultProject();
  const resolved = resolveActiveGameTheme(project, 'twilight_amber');
  assert.equal(resolved.preset, 'twilight_amber');
  assert.equal(resolved.backgroundColor.toLowerCase(), '#2d3250');
  assert.equal(resolved.textColor.toLowerCase(), '#e2e6f5');
  assert.equal(resolved.accentColor.toLowerCase(), '#f6b17a');
  assert.equal(resolved.secondaryAccentColor?.toLowerCase(), '#424769');

  project.scenes[0].events.push({
    id: 'ev_switch_twilight',
    name: 'Switch to Twilight Amber',
    enabled: true,
    trigger: { type: 'on_widget_click', widgetId: 'btn_twilight' },
    conditions: [],
    actions: [{ id: 'a_tw', type: 'set_game_theme', themeId: 'twilight_amber' }],
  });
  const res = triggerAllEvents(
    project.scenes[0].events,
    project.globalEvents ?? [],
    'on_widget_click',
    { widgetId: 'btn_twilight' },
    createInitialRuntimeState(project),
    project,
  );
  assert.equal(res.nextState.settings.activeThemeId, 'twilight_amber');

  // 4. Standalone HTML export parity
  project.theme = { ...DEFAULT_THEME_PRESETS.twilight_amber };
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes("twilight_amber: { preset:'twilight_amber'"));
  assert.ok(html.includes('#2D3250'));
  assert.ok(html.includes('#E2E6F5'));
  assert.ok(html.includes('#F6B17A'));
  assert.ok(html.includes('#424769'));
});

test('52. Array row collapsible folders support Manual Folders, Auto-Group by Field, and array/field rename syncing', () => {
  const sampleRows = [
    { id: 'm1', name: 'Sora', group: 'Starlight', role: 'Vocal', photo: 'a.png' },
    { id: 'm2', name: 'Hana', group: 'Eclipse', role: 'Dance', photo: 'b.png' },
    { id: 'm3', name: 'Mina', group: 'Starlight', role: 'Visual', photo: 'c.png' },
    { id: 'm4', name: 'Yuri', group: '', role: 'Rapper', photo: 'd.png' },
  ];
  const indexed = sampleRows.map((row, rowIdx) => ({ row, rowIdx }));

  // 1. Default group-by field smartly prefers category/group over id & photo
  assert.equal(pickDefaultGroupByField(sampleRows), 'group');

  // 2. Manual Folders CRUD: create, block duplicate/empty, rename, assign, delete (keeps all rows!)
  const badEmpty = createArrayRowFolder(undefined, '   ', 'f_bad');
  assert.equal(badEmpty.ok, false);

  const c1 = createArrayRowFolder(undefined, 'Main Lineup', 'fld_1');
  assert.equal(c1.ok, true);
  assert.equal(c1.config.mode, 'manual');

  const dup = createArrayRowFolder(c1.config, 'main lineup', 'fld_dup');
  assert.equal(dup.ok, false);

  const c2 = createArrayRowFolder(c1.config, 'Trainees', 'fld_2');
  assert.equal(c2.ok, true);

  let cfg = assignArrayRowToFolder(c2.config, 'm1', 'fld_1');
  cfg = assignArrayRowToFolder(cfg, 'm3', 'fld_1');
  cfg = assignArrayRowToFolder(cfg, 'm4', 'fld_2');

  const manualSections = groupIndexedArrayRows(indexed, cfg);
  assert.deepEqual(
    manualSections.map((s) => `${s.label}:${s.items.map((i) => i.row.id).join(',')}`),
    ['Main Lineup:m1,m3', 'Trainees:m4', 'Ungrouped:m2'],
  );

  // Rename folder
  const renamedFolder = renameArrayRowFolder(cfg, 'fld_2', 'Rookies');
  assert.equal(renamedFolder.ok, true);
  assert.equal(renamedFolder.config.folders[1].name, 'Rookies');

  // Delete folder preserves all rows and moves its members back to Ungrouped
  const afterDelete = deleteArrayRowFolder(renamedFolder.config, 'fld_1');
  const afterDeleteSections = groupIndexedArrayRows(indexed, afterDelete);
  assert.deepEqual(
    afterDeleteSections.map((s) => `${s.label}:${s.items.map((i) => i.row.id).join(',')}`),
    ['Rookies:m4', 'Ungrouped:m1,m2,m3'],
  );

  // 3. Auto-Group by Field sorts folders naturally A-Z and puts empty values in "No <Field>"
  const fieldSections = groupIndexedArrayRows(indexed, {
    mode: 'field',
    groupByField: 'group',
    folders: [],
    rowFolderMap: {},
  });
  assert.deepEqual(
    fieldSections.map((s) => `${s.label}:${s.items.map((i) => i.row.id).join(',')}`),
    ['Eclipse:m2', 'Starlight:m1,m3', 'No Group:m4'],
  );

  // 4. Renaming an array or its grouped field keeps arrayRowGroups in sync without modifying row data
  const project = createDefaultProject();
  project.data.arrays.members = sampleRows;
  project.arrayRowGroups = {
    members: {
      mode: 'field',
      groupByField: 'group',
      folders: [{ id: 'fld_1', name: 'Favorites' }],
      rowFolderMap: { m1: 'fld_1' },
    },
  };
  const fieldRenamed = renameProjectArrayField(project, 'members', 'group', 'unit');
  assert.equal(fieldRenamed.ok, true);
  assert.equal(fieldRenamed.project.arrayRowGroups?.members?.groupByField, 'unit');

  const arrRenamed = renameProjectArray(fieldRenamed.project, 'members', 'roster');
  assert.equal(arrRenamed.ok, true);
  assert.equal(arrRenamed.project.arrayRowGroups?.members, undefined);
  assert.equal(arrRenamed.project.arrayRowGroups?.roster?.groupByField, 'unit');
  assert.equal(arrRenamed.project.arrayRowGroups?.roster?.rowFolderMap.m1, 'fld_1');
  // Game array rows remain completely untouched (no editor-only folder keys injected)
  assert.equal('folder' in arrRenamed.project.data.arrays.roster[0], false);
});

test('53. Calendar birthday matching (MM-DD), date tokens, on_date_change trigger, birthday recipe, and HTML export parity', () => {
  // 1. Pure MM-DD parsing & birthday comparison across different years
  assert.equal(extractMonthDay('2001-04-18'), '04-18');
  assert.equal(extractMonthDay('4-8'), '04-08');
  assert.equal(extractMonthDay('invalid-date'), null);
  assert.equal(isBirthdayOnDate('2001-04-18', '2026-04-18'), true);
  assert.equal(isBirthdayOnDate('04-18', '2026-04-18'), true);
  assert.equal(isBirthdayOnDate('2001-04-18', '2026-04-19'), false);

  const roster = [
    { id: 'm1', name: 'Sora Aoi', dob: '2001-04-18' },
    { id: 'm2', name: 'Mina Kim', dob: '1999-04-18' },
    { id: 'm3', name: 'Hana Lin', dob: '2000-09-22' },
  ];
  assert.deepEqual(
    findBirthdayItemsInArray(roster, '2026-04-18', 'dob').map((r) => r.name),
    ['Sora Aoi', 'Mina Kim'],
  );
  assert.equal(findBirthdayItemsInArray(roster, '2026-04-19', 'dob').length, 0);

  // 2. Built-in tokens: monthDay, currentMonth, currentDay, currentYear, age(), birthdayNames(), birthdayCount()
  const project = createDefaultProject();
  project.dateConfig = { mode: 'calendar', startDateIso: '2026-04-17', format: 'MMM D, YYYY' };
  project.data.dictionaries.playerProfile = { name: 'Riku', dob: '2000-04-18' };
  project.data.arrays.members = roster;

  let state = createInitialRuntimeState(project);
  assert.equal(state.currentDateIso, '2026-04-17');
  assert.equal(
    resolveTemplateString(
      '{{monthDay}}|{{currentMonth}}|{{currentDay}}|{{currentYear}}|{{age(dictionaries.playerProfile.dob)}}|{{birthdayCount(members)}}',
      state,
      project,
    ),
    '04-17|4|17|2026|25|0',
  );

  // 3. Advancing calendar date automatically fires on_date_change + matches both is_birthday_today and array_has_birthday_today
  project.globalEvents = [
    {
      id: 'ev_bday_player',
      name: 'Player Birthday',
      enabled: true,
      trigger: { type: 'on_date_change' },
      conditions: [
        { id: 'c_p', leftPath: 'dictionaries.playerProfile.dob', operator: 'is_birthday_today', rightValue: 'ignored_stale_text' },
      ],
      actions: [
        { id: 'a_p', type: 'set_value', targetPath: 'variables.playerBdayMsg', valueExpr: 'Happy {{age(dictionaries.playerProfile.dob)}}th, {{dictionaries.playerProfile.name}}!' },
      ],
    },
    {
      id: 'ev_bday_members',
      name: 'Member Birthday',
      enabled: true,
      trigger: { type: 'on_date_change' },
      conditions: [
        { id: 'c_m', leftPath: 'arrays.members', operator: 'array_has_birthday_today', rightValue: 'dob' },
      ],
      actions: [
        { id: 'a_m', type: 'show_toast', toastTitle: 'Birthday: {{birthdayNames(members)}} ({{birthdayCount(members)}})', toastSubtitle: 'Date: {{monthDay}}' },
      ],
    },
  ];
  project.scenes[0].events.push({
    id: 'ev_next_day',
    name: 'Next Day Button',
    enabled: true,
    trigger: { type: 'on_widget_click', widgetId: 'btn_next_day' },
    conditions: [],
    actions: [{ id: 'a_adv', type: 'advance_date', days: 1 }],
  });

  // Advance 2026-04-17 -> 2026-04-18 (matches player + Sora Aoi + Mina Kim!)
  const hitRes = triggerAllEvents(
    project.scenes[0].events,
    project.globalEvents,
    'on_widget_click',
    { widgetId: 'btn_next_day' },
    state,
    project,
  );
  state = hitRes.nextState;
  assert.equal(state.currentDateIso, '2026-04-18');
  assert.equal(state.data.variables.playerBdayMsg, 'Happy 26th, Riku!');
  assert.equal(hitRes.toasts.length, 1);
  assert.equal(hitRes.toasts[0].title, 'Birthday: Sora Aoi, Mina Kim (2)');
  assert.equal(hitRes.toasts[0].subtitle, 'Date: 04-18');

  // Advance 2026-04-18 -> 2026-04-19 (no birthdays)
  const missRes = triggerAllEvents(
    project.scenes[0].events,
    project.globalEvents,
    'on_widget_click',
    { widgetId: 'btn_next_day' },
    state,
    project,
  );
  assert.equal(missRes.nextState.currentDateIso, '2026-04-19');
  assert.equal(missRes.toasts.length, 0);

  // 4. Birthday recipe generates a valid on_date_change event
  const recipeEv = createEventFromRecipe('birthday_celebration', project, project.scenes[0]);
  assert.equal(recipeEv.trigger.type, 'on_date_change');
  assert.equal(recipeEv.conditions[0].operator, 'array_has_birthday_today');

  // 5. Standalone HTML export includes full birthday parity
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('function isBirthdayOnDate('));
  assert.ok(html.includes("c.operator === 'is_birthday_today'"));
  assert.ok(html.includes("c.operator === 'array_has_birthday_today'"));
  assert.ok(html.includes("fireEvents(scene, 'on_date_change'"));
  assert.ok(html.includes("c.startsWith('birthdayNames(')"));
});

test('54. reorderObjectKeys, sortObjectKeys (A-Z / Z-A), and reference-safe renameProjectVariable work cleanly', () => {
  const sample = { zeta: 1, alpha: 2, stage10: 3, stage2: 4 };
  assert.deepEqual(Object.keys(sortObjectKeys(sample, 'asc')), ['alpha', 'stage2', 'stage10', 'zeta']);
  assert.deepEqual(Object.keys(sortObjectKeys(sample, 'desc')), ['zeta', 'stage10', 'stage2', 'alpha']);
  assert.deepEqual(Object.keys(reorderObjectKeys(sample, 'stage2', 'zeta')), ['stage2', 'zeta', 'alpha', 'stage10']);

  const project = createDefaultProject();
  project.data.variables = {
    money: 500,
    fanScore: 120,
    energy: 80,
  };
  project.offlineProgress = {
    enabled: true,
    targetVariable: 'fanScore',
    ratePerSecondExpr: 'variables.fanScore * 0.1',
    maxOfflineHours: 8,
    minAwaySeconds: 60,
    welcomeTitle: 'Welcome Back',
    currencyPrefix: '',
  };
  project.scenes[0].widgets.push({
    id: 'w_score_txt',
    type: 'text',
    name: 'Score Label',
    props: { text: 'Score: {{variables.fanScore}} / {{fanScore}} / {{money}}', visible: true },
  });
  project.scenes[0].events.push({
    id: 'ev_score_up',
    name: 'Add Score',
    enabled: true,
    trigger: { type: 'on_widget_click', widgetId: 'btn_1' },
    conditions: [{ id: 'c1', leftPath: 'variables.fanScore', operator: 'gte', rightValue: '10' }],
    actions: [{ id: 'a1', type: 'add_number', targetPath: 'variables.fanScore', deltaExpr: '5' }],
  });

  // Validation checks
  assert.equal(renameProjectVariable(project, 'fanScore', '   ').ok, false);
  assert.equal(renameProjectVariable(project, 'fanScore', 'energy').ok, false);
  assert.equal(renameProjectVariable(project, 'missingVar', 'newName').ok, false);

  // Successful rename preserves key order and rewrites all references
  const res = renameProjectVariable(project, 'fanScore', 'fame Points');
  assert.equal(res.ok, true);
  assert.equal(res.newName, 'fame_Points');
  assert.deepEqual(Object.keys(res.project.data.variables), ['money', 'fame_Points', 'energy']);
  assert.equal(res.project.data.variables.fame_Points, 120);
  assert.ok(res.updatedRefs >= 5);

  const updatedTxt = res.project.scenes[0].widgets.find((w) => w.id === 'w_score_txt');
  assert.equal(updatedTxt?.props.text, 'Score: {{variables.fame_Points}} / {{fame_Points}} / {{money}}');

  const updatedEv = res.project.scenes[0].events.find((e) => e.id === 'ev_score_up');
  assert.equal(updatedEv?.conditions[0].leftPath, 'variables.fame_Points');
  assert.equal(updatedEv?.actions[0].targetPath, 'variables.fame_Points');
  assert.equal(res.project.offlineProgress?.targetVariable, 'fame_Points');
  assert.equal(res.project.offlineProgress?.ratePerSecondExpr, 'variables.fame_Points * 0.1');
});

test('55. Field-group snapshot locks row folder placement while editing grouped field until confirmed', () => {
  const initialRows = [
    { id: 'm1', name: 'Hana', role: 'Vocal' },
    { id: 'm2', name: 'Sora', role: 'Dance' },
    { id: 'm3', name: 'Mina', role: 'Visual' },
  ];
  const snapshot = captureArrayFieldGroupSnapshot(initialRows, 'name');
  assert.deepEqual(snapshot, { m1: 'Hana', m2: 'Sora', m3: 'Mina' });
  assert.equal(countStaleFieldGroupRows(initialRows, 'name', snapshot), 0);

  // Simulate user typing into m1.name ("Hana" -> "Zoe") while grouped by "name"
  const editedRows = [
    { id: 'm1', name: 'Zoe', role: 'Vocal' },
    { id: 'm2', name: 'Sora', role: 'Dance' },
    { id: 'm3', name: 'Mina', role: 'Visual' },
  ];
  assert.equal(countStaleFieldGroupRows(editedRows, 'name', snapshot), 1);

  const groupingCfg = {
    mode: 'field' as const,
    groupByField: 'name',
    folders: [],
    rowFolderMap: {},
  };

  // With snapshot overrides, m1 remains in folder "Hana" (no re-sort / no unmount / no focus loss)
  const lockedSections = groupIndexedArrayRows(
    editedRows.map((row, rowIdx) => ({ row, rowIdx })),
    groupingCfg,
    { fieldValueOverrides: snapshot },
  );
  assert.deepEqual(
    lockedSections.map((s) => `${s.label}:${s.items.map((i) => i.row.id).join(',')}`),
    ['Hana:m1', 'Mina:m3', 'Sora:m2'],
  );

  // After user clicks Confirm, refreshed snapshot re-sorts m1 into folder "Zoe"
  const confirmedSnapshot = captureArrayFieldGroupSnapshot(editedRows, 'name');
  assert.equal(countStaleFieldGroupRows(editedRows, 'name', confirmedSnapshot), 0);
  const confirmedSections = groupIndexedArrayRows(
    editedRows.map((row, rowIdx) => ({ row, rowIdx })),
    groupingCfg,
    { fieldValueOverrides: confirmedSnapshot },
  );
  assert.deepEqual(
    confirmedSections.map((s) => `${s.label}:${s.items.map((i) => i.row.id).join(',')}`),
    ['Mina:m3', 'Sora:m2', 'Zoe:m1'],
  );
});

test('56. DD-MM-YYYY DOB format works across age calculation, birthday matching, date_input normalization, and HTML export', () => {
  // 1. DD-MM-YYYY and short DD-MM parsing & conversion
  assert.equal(extractMonthDay('18-04-2001'), '04-18');
  assert.equal(extractMonthDay('18/04/2001'), '04-18');
  assert.equal(extractMonthDay('18-04'), '04-18');
  assert.equal(formatDateAsDdMmYyyy('2001-04-18'), '18-04-2001');
  assert.equal(formatDateAsDdMmYyyy('18-04-2001'), '18-04-2001');
  assert.equal(toHtmlDateInputValue('18-04-2001'), '2001-04-18');
  assert.equal(toHtmlDateInputValue('2001-04-18'), '2001-04-18');

  // 2. Age calculation with DD-MM-YYYY DOB
  assert.equal(calculateAgeFromDob('18-05-1999', '2026-05-17'), 26);
  assert.equal(calculateAgeFromDob('18-05-1999', '2026-05-18'), 27);

  // 3. Calendar display format DD-MM-YYYY
  assert.equal(
    formatRealLifeDate('2026-04-18', { mode: 'calendar', format: 'DD-MM-YYYY', startDateIso: '2026-04-18' }),
    '18-04-2026',
  );

  // 4. Birthday matching on DD-MM-YYYY records in default project & runtime events
  const project = createDefaultProject();
  assert.equal(project.data.dictionaries.playerProfile.dob, '18-05-1999');
  assert.equal(project.data.arrays.scoutMembers[0].dob, '18-04-2001');

  assert.equal(isBirthdayOnDate('18-04-2001', '2026-04-18'), true);
  assert.equal(isBirthdayOnDate('18-04-2001', '2026-04-19'), false);
  assert.deepEqual(
    findBirthdayItemsInArray(project.data.arrays.scoutMembers, '2026-04-18', 'dob').map((r) => r.name),
    ['Hana Sato'],
  );

  // 5. Standalone HTML export includes DD-MM-YYYY parsing, date_input normalization, and valid executable JS syntax
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('function parseDateParts('));
  assert.ok(html.includes('function toDdMmYyyy('));
  assert.ok(html.includes("PROJECT.dateConfig.format === 'DD-MM-YYYY'"));

  const scriptMatch = /<script>([\s\S]*)<\/script>/.exec(html);
  assert.ok(scriptMatch, 'Exported HTML must contain an inline <script> block');
  assert.doesNotThrow(
    () => new Function(scriptMatch[1]),
    'Exported HTML <script> block must compile as valid JavaScript with zero syntax errors',
  );
});

test('57. Prefab root button events, cross-array id/name Data List filtering, photo column fallback, click SFX, and fixed export resolution & aspect ratio', () => {
  const project = createDefaultProject();
  project.itchWidth = 1280;
  project.itchHeight = 720;
  project.screenOrientation = 'landscape';

  // 1. Root Prefab button ("Kembali Button Prefab") preserves both rootWidget.id and prefabInstanceId
  project.prefabs = [
    {
      id: 'pf_back',
      name: 'Kembali Button Prefab',
      description: 'Reusable back button',
      rootWidget: {
        id: 'btn_kembali_orig',
        type: 'button',
        name: 'Kembali Button',
        props: { label: '<', visible: true },
      },
    },
  ];
  const instNode: SceneWidget = {
    id: 'pf_inst_back_scene4',
    type: 'prefab_instance',
    name: 'Kembali Button Prefab',
    props: { prefabId: 'pf_back', visible: true },
  };
  const resolved = resolveSceneWidgetsWithPrefabs([instNode], project.prefabs);
  assert.equal(resolved.length, 1);
  assert.equal(resolved[0].id, 'btn_kembali_orig');
  assert.equal(resolved[0].prefabInstanceId, 'pf_inst_back_scene4');
  assert.deepEqual(getMatchingWidgetIdsForNode(instNode, project.prefabs), [
    'pf_inst_back_scene4',
    'btn_kembali_orig',
  ]);

  const state = createInitialRuntimeState(project);
  state.currentSceneId = 'scene_group';

  // Event targeting original prefab root widget ID fires when prefab instance is clicked
  const evTargetingRoot: GameEvent[] = [
    {
      id: 'ev_back_root',
      name: 'Back via Root ID',
      enabled: true,
      trigger: { type: 'on_widget_click', widgetId: 'btn_kembali_orig' },
      conditions: [],
      actions: [{ id: 'a1', type: 'go_to_scene', targetSceneId: 'scene_title' }],
    },
  ];
  const resRoot = triggerAllEvents(
    evTargetingRoot,
    [],
    'on_widget_click',
    { widgetId: resolved[0].id, prefabInstanceId: resolved[0].prefabInstanceId },
    state,
    project,
  );
  assert.equal(resRoot.nextState.currentSceneId, 'scene_title');

  // Event targeting prefab_instance ID also fires when prefab instance is clicked
  const evTargetingInstance: GameEvent[] = [
    {
      id: 'ev_back_inst',
      name: 'Back via Prefab Instance ID',
      enabled: true,
      trigger: { type: 'on_widget_click', widgetId: 'pf_inst_back_scene4' },
      conditions: [],
      actions: [{ id: 'a2', type: 'go_to_scene', targetSceneId: 'scene_home' }],
    },
  ];
  const resInst = triggerAllEvents(
    evTargetingInstance,
    [],
    'on_widget_click',
    { widgetId: resolved[0].id, prefabInstanceId: resolved[0].prefabInstanceId },
    state,
    project,
  );
  assert.equal(resInst.nextState.currentSceneId, 'scene_home');

  // 2. Cross-array id <-> name matching in filterDataListItems
  // Simulates Quick Link saving group's id ("groups_1") into selectedGroupId while allIdols stores groupId = "AESPA"
  state.data.arrays.groups = [
    { id: 'groups_1', name: 'AESPA', photo: 'asset:img_aespa' },
    { id: 'groups_2', name: 'BABYMONSTER', photo: 'asset:img_bm' },
  ];
  state.data.arrays.allIdols = [
    { id: 'idol_1', name: 'Ahyeon', groupId: 'BABYMONSTER', photo: 'asset:img_ahyeon' },
    { id: 'idol_2', name: 'Asa', groupId: 'BABYMONSTER', photo: 'asset:img_asa' },
    { id: 'idol_3', name: 'Giselle', groupId: 'AESPA', photo1: 'asset:img_giselle' },
  ];
  state.data.variables.selectedGroupId = 'groups_1';

  const filteredAespa = filterDataListItems(
    state.data.arrays.allIdols,
    'groupId',
    '{{variables.selectedGroupId}}',
    state,
    project,
  );
  assert.deepEqual(
    filteredAespa.map((m) => m.name),
    ['Giselle'],
  );

  // Reverse alias also works: if selectedGroupId = "BABYMONSTER" and member has groupId = "groups_2" or "babymonster"
  state.data.variables.selectedGroupId = 'groups_2';
  const filteredBm = filterDataListItems(
    state.data.arrays.allIdols,
    'groupId',
    '{{variables.selectedGroupId}}',
    state,
    project,
  );
  assert.deepEqual(
    filteredBm.map((m) => m.name),
    ['Ahyeon', 'Asa'],
  );

  // 3. Photo column fallback when widget specifies itemImageKey = "photo1" but some records use "photo"
  assert.equal(
    resolveListItemRawImage(state.data.arrays.allIdols[0], 'photo1', true),
    'asset:img_ahyeon',
  );
  assert.equal(
    resolveListItemRawImage(state.data.arrays.allIdols[2], 'photo1', true),
    'asset:img_giselle',
  );

  // 4. Standalone HTML export includes prefabInstanceId matching, click SFX, cross-array filtering, and fixed aspect-ratio stage
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('clone.prefabInstanceId = w.id'));
  assert.ok(html.includes('data-prefab-instance-id'));
  assert.ok(html.includes("playSfxTrack(null, 'sfx_click')"));
  assert.ok(html.includes('a.sfxTrackId || a.trackId'));
  assert.ok(html.includes('function applyStageResolution('));
  assert.ok(html.includes('aspect-ratio: 1280 / 720;'));

  // 5. v2.21: Non-fullWidth buttons use fit-content + flex-start, data_list uses exact repeat(cols, minmax(0, 1fr)), and topUtilHtml is removed
  assert.ok(html.includes('width:fit-content;align-self:flex-start;'));
  assert.ok(html.includes("grid-template-columns:repeat('+cols+',minmax(0,1fr))"));
  assert.ok(!html.includes('topUtilHtml'));
  assert.ok(!html.includes('>Aa Reading</button>'));
  assert.equal(resolveEffectiveListColumns('portrait_card', 3, undefined, undefined), 3);
  assert.equal(resolveEffectiveListColumns('portrait_card', 5, undefined, undefined), 5);
});

test('v2.22: resolveGameStageConfig, Button Align, HBox right-align parity, and Fit/Fill/Stretch export modes', () => {
  const project = createDefaultProject();
  project.itchWidth = 1600;
  project.itchHeight = 900;
  project.exportPolish = {
    ...(project.exportPolish ?? {
      splashEnabled: false,
      aspectRatioMode: 'responsive',
    }),
    screenScaleMode: 'fit',
  };

  // 1. resolveGameStageConfig handles custom landscape, portrait, and scaleMode
  const fitCfg = resolveGameStageConfig(project);
  assert.equal(fitCfg.width, 1600);
  assert.equal(fitCfg.height, 900);
  assert.equal(fitCfg.aspectRatio, '1600 / 900');
  assert.equal(fitCfg.scaleMode, 'fit');
  assert.equal(fitCfg.isPortrait, false);

  const portraitCfg = resolveGameStageConfig({
    ...project,
    screenOrientation: 'portrait',
    itchWidth: 540,
    itchHeight: 960,
  });
  assert.equal(portraitCfg.width, 540);
  assert.equal(portraitCfg.height, 960);
  assert.equal(portraitCfg.isPortrait, true);

  // 2. Fit export preserves aspect ratio, HBox flex-end, container width:100%, and buttonAlign CSS
  const fitHtml = generateStandaloneHtml(project);
  assert.ok(fitHtml.includes('aspect-ratio: 1600 / 900;'));
  assert.ok(fitHtml.includes("p.justify === 'end' ? 'flex-end'"));
  assert.ok(fitHtml.includes("p.textAlign === 'right') ? 'flex-end'"));
  assert.ok(fitHtml.includes('style="width:100%;min-width:0;max-width:100%;display:flex;flex-direction:row;'));
  assert.ok(fitHtml.includes("bAlign === 'right' ? 'width:fit-content;align-self:flex-end;margin-left:auto;'"));
  assert.ok(fitHtml.includes("bAlign === 'center' ? 'width:fit-content;align-self:center;margin-left:auto;margin-right:auto;'"));
  assert.ok(fitHtml.includes('function renderWidget(w, inHbox, inheritedTw)'));

  // 3. Fill export fills 100% viewport while bounding #stage-frame height for internal iframe scrolling
  project.exportPolish.screenScaleMode = 'fill';
  const fillCfg = resolveGameStageConfig(project);
  assert.equal(fillCfg.scaleMode, 'fill');
  const fillHtml = generateStandaloneHtml(project);
  assert.ok(fillHtml.includes('flex: 1 1 0%; width: 100%; max-width: none; height: 100%; min-height: 0; max-height: 100%;'));
  assert.ok(fillHtml.includes('padding: 0; margin: 0; width: 100%; height: 100%; min-height: 100%; overflow: hidden;'));

  // 4. Stretch export renders exact virtual width x height with transform-origin: top left & resize scaling
  project.exportPolish.screenScaleMode = 'stretch';
  const stretchCfg = resolveGameStageConfig(project);
  assert.equal(stretchCfg.scaleMode, 'stretch');
  const stretchHtml = generateStandaloneHtml(project);
  assert.ok(stretchHtml.includes('width: 1600px; height: 900px;'));
  assert.ok(stretchHtml.includes('transform-origin: top left;'));
  assert.ok(stretchHtml.includes("root.style.transform = 'scale(' + sx + ', ' + sy + ')'"));
  assert.ok(stretchHtml.includes("applyStageResolution(document.getElementById('stage-frame'))"));

  // 5. Exported inline <script> parses cleanly as valid JS
  const scriptMatches = [...stretchHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(scriptMatches.length >= 1, 'Expected inline script tag in exported HTML');
  const runtimeScript = scriptMatches[scriptMatches.length - 1][1];
  assert.doesNotThrow(() => new Function(runtimeScript));
});

test('v2.23: Scene Back/Forward history, Fill/Stretch runtime resolution, Border Off, Horizontal Scroll Box, Button Icon, Image Align, and Banner Fade/Underlay export parity', () => {
  const project = createDefaultProject();
  assert.ok(project.scenes.length >= 3, 'Expected default project to have at least 3 scenes');
  const s0 = project.scenes[0].id;
  const s1 = project.scenes[1].id;
  const s2 = project.scenes[2].id;

  // 1. Initial runtime state starts history at startSceneId
  let state = createInitialRuntimeState(project);
  assert.equal(state.currentSceneId, s0);
  assert.deepEqual(state.sceneHistory, [s0]);
  assert.equal(state.sceneHistoryIndex, 0);

  // Back at start is a safe no-op
  state = navigateToSceneInState(state, SCENE_NAV_PREV, project);
  assert.equal(state.currentSceneId, s0);
  assert.equal(state.sceneHistoryIndex, 0);

  // Navigate forward through s1 -> s2
  state = navigateToSceneInState(state, s1, project);
  state = navigateToSceneInState(state, s2, project);
  assert.equal(state.currentSceneId, s2);
  assert.deepEqual(state.sceneHistory, [s0, s1, s2]);
  assert.equal(state.sceneHistoryIndex, 2);

  // Go Back via executeEventActions ('__prev_scene__')
  const backRes = executeEventActions(
    [{ id: 'a1', type: 'go_to_scene', targetSceneId: SCENE_NAV_PREV }],
    state,
    project,
    [],
  );
  assert.equal(backRes.nextState.currentSceneId, s1);
  assert.equal(backRes.nextState.sceneHistoryIndex, 1);

  // Go Forward via executeEventActions ('__next_scene__')
  const fwdRes = executeEventActions(
    [{ id: 'a2', type: 'go_to_scene', targetSceneId: SCENE_NAV_NEXT }],
    backRes.nextState,
    project,
    [],
  );
  assert.equal(fwdRes.nextState.currentSceneId, s2);
  assert.equal(fwdRes.nextState.sceneHistoryIndex, 2);

  // Go Back twice to s0, then jump to s2 -> truncates old forward stack [s1, s2] to [s0, s2]
  let branched = navigateToSceneInState(backRes.nextState, SCENE_NAV_PREV, project);
  assert.equal(branched.currentSceneId, s0);
  branched = navigateToSceneInState(branched, s2, project);
  assert.deepEqual(branched.sceneHistory, [s0, s2]);
  assert.equal(branched.sceneHistoryIndex, 1);

  // Forward at tip is a safe no-op
  const atTip = navigateToSceneInState(branched, SCENE_NAV_NEXT, project);
  assert.equal(atTip.currentSceneId, s2);
  assert.equal(atTip.sceneHistoryIndex, 1);

  // 2. Runtime Reading Controls Fill/Stretch resolution override + initial seeding
  project.exportPolish = {
    ...(project.exportPolish ?? { splashEnabled: false, aspectRatioMode: 'responsive' }),
    screenScaleMode: 'fill',
  };
  const seededFillState = createInitialRuntimeState(project);
  assert.equal(seededFillState.settings.resolution, '1280x720');
  assert.equal(seededFillState.settings.screenScaleMode, 'fill');
  assert.equal(resolveGameStageConfig(project, '1280x720', 'fill').scaleMode, 'fill');
  assert.equal(resolveGameStageConfig(project, 'fill').scaleMode, 'fill');
  assert.equal(resolveGameStageConfig(project, '1280x720', 'stretch').scaleMode, 'stretch');
  assert.equal(resolveGameStageConfig(project, '1280x720', 'fit').scaleMode, 'fit');

  // 3. Exported HTML5 runtime contains all v2.23 features and parses cleanly
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('function navigateToScene(targetId)'));
  assert.ok(html.includes("'__prev_scene__'"));
  assert.ok(html.includes("'__next_scene__'"));
  assert.ok(html.includes('border:none!important;'));
  assert.ok(html.includes("p.scrollDirection === 'horizontal'"));
  assert.ok(html.includes("['fill','Fill (Full Screen)']"));
  assert.ok(html.includes("['stretch','Stretch (Scale to Fill)']"));
  assert.ok(html.includes('p.buttonIconUrl'));
  assert.ok(html.includes('p.imageAlign'));
  assert.ok(html.includes('p.bannerBottomFade'));
  assert.ok(html.includes('p.bannerUnderlayMode'));

  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(scriptMatches.length >= 1, 'Expected inline script tag in exported HTML');
  const runtimeScript = scriptMatches[scriptMatches.length - 1][1];
  assert.doesNotThrow(() => new Function(runtimeScript));
});

test('v2.24: Custom Quick Recipes, Stock Button Icons + Icon-Only, Full-Screen Image + Directional Fades, Data List Card Alignment, and Full-Viewport Modal Underlay export parity', () => {
  const project = createDefaultProject();
  const scene0 = project.scenes[0];
  const scene1 = project.scenes[1];

  // 1. Custom Quick Recipes: save an existing event as a recipe and instantiate it into another scene with fresh IDs
  const sourceEvent: GameEvent = {
    id: 'ev_orig_1',
    name: 'Back Sound & Return',
    group: 'Navigation',
    enabled: true,
    trigger: { type: 'on_widget_click', widgetId: 'missing_widget_id_999' },
    conditionLogic: 'all',
    conditions: [
      { id: 'cond_orig_1', leftPath: 'variables.money', operator: 'gte', rightValue: '0' },
    ],
    actions: [
      { id: 'act_orig_1', type: 'play_sfx', sfxPreset: 'sfx_click' },
      { id: 'act_orig_2', type: 'go_to_scene', targetSceneId: SCENE_NAV_PREV },
    ],
    elseActions: [
      { id: 'act_else_1', type: 'show_toast', toastTitle: 'Blocked' },
    ],
  };

  const customRecipe = createCustomRecipeFromEvent(sourceEvent, {
    label: 'Quick Back Recipe',
    description: 'Plays click and navigates back',
    group: 'UI Nav',
  });
  assert.ok(customRecipe.id.startsWith('crecipe_'));
  assert.equal(customRecipe.label, 'Quick Back Recipe');
  assert.equal(customRecipe.description, 'Plays click and navigates back');
  assert.equal(customRecipe.group, 'UI Nav');
  assert.equal(customRecipe.actions.length, 2);
  assert.equal(customRecipe.conditions.length, 1);

  // Mutating original event does not mutate saved custom recipe
  sourceEvent.actions[0].sfxPreset = 'sfx_alert';
  assert.equal(customRecipe.actions[0].sfxPreset, 'sfx_click');

  const instantiated = createEventFromCustomRecipe(customRecipe, scene1);
  assert.notEqual(instantiated.id, sourceEvent.id);
  assert.equal(instantiated.name, 'Quick Back Recipe');
  assert.equal(instantiated.group, 'UI Nav');
  assert.equal(instantiated.actions.length, 2);
  assert.notEqual(instantiated.actions[0].id, 'act_orig_1');
  assert.notEqual(instantiated.conditions[0].id, 'cond_orig_1');
  assert.notEqual(instantiated.elseActions?.[0].id, 'act_else_1');
  // Since 'missing_widget_id_999' does not exist in scene1, trigger rebinds cleanly
  assert.notEqual(instantiated.trigger.widgetId, 'missing_widget_id_999');

  // 2. Built-in Stock Button Icons + color/size rendering
  assert.ok(STOCK_BUTTON_ICONS.length >= 30, 'Expected at least 30 stock icons');
  for (const requiredId of ['back', 'forward', 'menu', 'more_horiz', 'more_vert', 'home', 'close', 'settings']) {
    assert.ok(getStockButtonIcon(requiredId), `Expected stock icon "${requiredId}"`);
  }
  const svgHtml = renderStockButtonIconSvg('back', 28, '#f59e0b');
  assert.ok(svgHtml.includes('<svg'));
  assert.ok(svgHtml.includes('width="28"'));
  assert.ok(svgHtml.includes('stroke="#f59e0b"'));
  // Size clamps safely between 10 and 72
  assert.ok(renderStockButtonIconSvg('menu', 4, '#ffffff').includes('width="10"'));
  assert.ok(renderStockButtonIconSvg('menu', 180, '#ffffff').includes('width="72"'));
  // Unknown icon returns empty string
  assert.equal(renderStockButtonIconSvg('nonexistent_icon'), '');

  // 3. Directional Image Gradient Fade CSS
  assert.equal(buildImageDirectionalFadeCss({}), '');
  const bottomOnly = buildImageDirectionalFadeCss({ bottom: true, color: '#0b1020', strength: 55 });
  assert.equal(bottomOnly, 'linear-gradient(to top, #0b1020 0%, transparent 55%)');
  const allThree = buildImageDirectionalFadeCss({
    bottom: true,
    left: true,
    right: true,
    color: '#111827',
    strength: 40,
  });
  assert.ok(allThree.includes('linear-gradient(to top, #111827 0%, transparent 40%)'));
  assert.ok(allThree.includes('linear-gradient(to right, #111827 0%, transparent 40%)'));
  assert.ok(allThree.includes('linear-gradient(to left, #111827 0%, transparent 40%)'));
  assert.equal(allThree.split(', linear-gradient').length, 3);

  // 4. Data List Card Alignment Layout
  const leftLayout = getDataListAlignLayout(3, 16, 'left');
  assert.equal(leftLayout.isFlexAligned, false);
  assert.equal(leftLayout.containerStyle.display, 'grid');
  assert.equal(leftLayout.containerStyle.gridTemplateColumns, 'repeat(3, minmax(0, 1fr))');

  const centerLayout = getDataListAlignLayout(3, 16, 'center');
  assert.equal(centerLayout.isFlexAligned, true);
  assert.equal(centerLayout.containerStyle.display, 'flex');
  assert.equal(centerLayout.containerStyle.justifyContent, 'center');
  assert.equal(centerLayout.itemStyle.flex, '0 0 calc((100% - 32px) / 3)');

  const rightLayout = getDataListAlignLayout(4, 12, 'right');
  assert.equal(rightLayout.isFlexAligned, true);
  assert.equal(rightLayout.containerStyle.justifyContent, 'flex-end');
  assert.equal(rightLayout.itemStyle.maxWidth, 'calc((100% - 36px) / 4)');

  // 5. Standalone HTML5 exporter parity & JS syntax check
  project.customEventRecipes = [customRecipe];
  // Inject a v2.24 showcase widget set onto scene0 to exercise serialization too
  scene0.widgets.push(
    {
      id: 'w_v224_img',
      type: 'image',
      name: 'Title Underlay',
      props: {
        imageUrl: 'https://example.com/bg.png',
        imageScreenMode: 'fill',
        imageAsUnderlay: true,
        imageFadeBottom: true,
        imageFadeLeft: true,
        imageFadeRight: true,
        imageFadeColor: '#090d16',
        imageFadeStrength: 50,
      },
    },
    {
      id: 'w_v224_btn',
      type: 'button',
      name: 'Icon Only Back',
      props: {
        label: 'Back',
        buttonStockIcon: 'back',
        buttonIconColor: '#38bdf8',
        buttonIconSize: 22,
        buttonIconOnly: true,
      },
    },
    {
      id: 'w_v224_modal',
      type: 'modal',
      name: 'Center Popup',
      props: {
        modalTitle: 'Confirm Action',
        modalAlign: 'center',
        openByDefault: true,
      },
      children: [],
    },
  );

  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('const STOCK_ICONS ='));
  assert.ok(html.includes('data-stock-icon'));
  assert.ok(html.includes('data-icon-only'));
  assert.ok(html.includes('function buildImageFadeCss(p, fallbackColor)'));
  assert.ok(html.includes('data-image-underlay="true"'));
  assert.ok(html.includes('function listAlignCss(cols, gapPx, align)'));
  assert.ok(html.includes('data-card-align='));
  assert.ok(html.includes('<div id="sc-modal-layer"></div>'));
  assert.ok(html.includes('data-modal-align='));
  assert.ok(html.includes('const qAll = (sel) =>'));

  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(scriptMatches.length >= 1, 'Expected inline script tag in exported HTML');
  const runtimeScript = scriptMatches[scriptMatches.length - 1][1];
  assert.doesNotThrow(() => new Function(runtimeScript));
});

test('v2.25: Segmented Bar Radio Button style helper and HTML5 export parity', () => {
  // 1. Auto-contrast ink on bright Twilight Amber accent (#f6b272 -> dark ink) vs deep blue (#2563eb -> white ink)
  const amberSeg = resolveRadioSegmentedColors('#f6b272', '#262b40', undefined, true);
  assert.equal(amberSeg.activeBg, '#f6b272');
  assert.equal(amberSeg.activeText, '#0f172a');
  assert.equal(amberSeg.trackBg, '#262b40');

  const blueSeg = resolveRadioSegmentedColors('#2563eb', '#f8fafc', undefined, false);
  assert.equal(blueSeg.activeBg, '#2563eb');
  assert.equal(blueSeg.activeText, '#ffffff');

  // Custom active color override takes precedence over theme accent
  const customSeg = resolveRadioSegmentedColors('#2563eb', '#1e293b', '#fde047', true);
  assert.equal(customSeg.activeBg, '#fde047');
  assert.equal(customSeg.activeText, '#0f172a');

  // 2. Standalone HTML5 exporter emits segmented radio CSS, runtime branch, and parses cleanly
  const project = createDefaultProject();
  project.scenes[0].widgets.push({
    id: 'w_v225_radio',
    type: 'radio_group',
    name: 'Difficulty Selector',
    props: {
      fieldLabel: 'Difficulty',
      bindPath: 'variables.difficulty',
      radioStyle: 'segmented',
      radioDirection: 'horizontal',
      radioActiveColor: '#f6b272',
      options: [
        { label: 'Easy', value: 'easy' },
        { label: 'Normal', value: 'normal' },
        { label: 'Hard', value: 'hard' },
      ],
    },
  });

  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('.sc-radio-seg-track'));
  assert.ok(html.includes('.field label.sc-radio-seg-item'));
  assert.ok(html.includes("p.radioStyle === 'segmented'"));
  assert.ok(html.includes('data-radio-style="segmented"'));
  assert.ok(html.includes('class="sc-sr-only"'));

  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(scriptMatches.length >= 1, 'Expected inline script tag in exported HTML');
  const runtimeScript = scriptMatches[scriptMatches.length - 1][1];
  assert.doesNotThrow(() => new Function(runtimeScript));
});

test('v2.27: Array-powered Dropdown Options composite label formatting, filtering, sorting, and HTML5 export parity', () => {
  const karina = {
    id: 'idol_karina',
    groupAsal: 'aespa',
    nama: 'Karina',
    role: 'Leader',
    rank: 2,
  };
  const winter = {
    id: 'idol_winter',
    groupAsal: 'aespa',
    nama: 'Winter',
    role: 'Lead Vocalist',
    rank: 1,
  };
  const ahyeon = {
    id: 'idol_ahyeon',
    groupAsal: 'BABYMONSTER',
    nama: 'Ahyeon',
    role: 'Main Vocalist',
    rank: 3,
  };

  // 1. Composite label expressions with/without parens, quoted separators, mustache, single field, fallback
  assert.equal(
    formatSelectArrayItemLabel(karina, '(arrays.allIdols.groupAsal + arrays.allIdols.nama)', 'allIdols'),
    'aespa Karina',
  );
  assert.equal(
    formatSelectArrayItemLabel(karina, 'arrays.allIdols.groupAsal + " - " + arrays.allIdols.nama', 'allIdols'),
    'aespa - Karina',
  );
  assert.equal(
    formatSelectArrayItemLabel(karina, '{{groupAsal}} {{nama}}', 'allIdols'),
    'aespa Karina',
  );
  assert.equal(
    formatSelectArrayItemLabel(karina, '{{item.groupAsal}} ({{item.role}})', 'allIdols'),
    'aespa (Leader)',
  );
  assert.equal(
    formatSelectArrayItemLabel(karina, '{{arrays.allIdols.groupAsal}} - {{arrays.allIdols.nama}}', 'allIdols'),
    'aespa - Karina',
  );
  assert.equal(
    formatSelectArrayItemLabel(karina, 'nama', 'allIdols'),
    'Karina',
  );
  assert.equal(
    formatSelectArrayItemLabel(karina, '', 'allIdols'),
    'Karina',
  );

  // 2. resolveDynamicSelectOptions with placeholder, sorting, filtering, and live runtime state updates
  const project = createDefaultProject();
  project.data.arrays.allIdols = [karina, winter, ahyeon];
  const state = createInitialRuntimeState(project);

  const allOptions = resolveDynamicSelectOptions(
    {
      optionsDataSource: 'arrays.allIdols',
      optionsLabelTemplate: '(arrays.allIdols.groupAsal + arrays.allIdols.nama)',
      optionsValueField: 'id',
      optionsPlaceholder: '-- Pilih Member --',
      optionsSortField: 'nama',
      optionsSortDirection: 'asc',
    },
    state,
    project,
  );
  assert.deepEqual(allOptions, [
    { label: '-- Pilih Member --', value: '' },
    { label: 'BABYMONSTER Ahyeon', value: 'idol_ahyeon' },
    { label: 'aespa Karina', value: 'idol_karina' },
    { label: 'aespa Winter', value: 'idol_winter' },
  ]);

  // Filtered by groupAsal == 'aespa'
  const aespaOnly = resolveDynamicSelectOptions(
    {
      optionsDataSource: 'arrays.allIdols',
      optionsLabelTemplate: '(arrays.allIdols.groupAsal + arrays.allIdols.nama)',
      optionsValueField: 'id',
      optionsFilterKey: 'groupAsal',
      optionsFilterEqualsExpr: 'aespa',
      optionsSortField: 'rank',
      optionsSortDirection: 'asc',
    },
    state,
    project,
  );
  assert.deepEqual(aespaOnly, [
    { label: 'aespa Winter', value: 'idol_winter' },
    { label: 'aespa Karina', value: 'idol_karina' },
  ]);

  // Reflects live runtime state.data.arrays mutations
  state.data.arrays.allIdols.push({
    id: 'idol_giselle',
    groupAsal: 'aespa',
    nama: 'Giselle',
    role: 'Main Rapper',
    rank: 4,
  });
  const afterPush = resolveDynamicSelectOptions(
    {
      optionsDataSource: 'arrays.allIdols',
      optionsLabelTemplate: '(arrays.allIdols.groupAsal + arrays.allIdols.nama)',
      optionsValueField: 'id',
      optionsFilterKey: 'groupAsal',
      optionsFilterEqualsExpr: 'aespa',
    },
    state,
    project,
  );
  assert.equal(afterPush.length, 3);
  assert.equal(afterPush[2].label, 'aespa Giselle');
  assert.equal(afterPush[2].value, 'idol_giselle');

  // Manual fallback still works when optionsDataSource is empty
  const manualOptions = resolveDynamicSelectOptions(
    {
      options: [
        { label: 'Choice A', value: 'a' },
        { label: 'Choice B', value: 'b' },
      ],
    },
    state,
    project,
  );
  assert.deepEqual(manualOptions, [
    { label: 'Choice A', value: 'a' },
    { label: 'Choice B', value: 'b' },
  ]);

  // 3. Standalone HTML5 export parity & script syntax check
  project.scenes[0].widgets.push({
    id: 'w_v227_select',
    type: 'select',
    name: 'Idol Picker',
    props: {
      fieldLabel: 'Pilih Member',
      bindPath: 'variables.selectedIdolId',
      optionsDataSource: 'arrays.allIdols',
      optionsLabelTemplate: '(arrays.allIdols.groupAsal + arrays.allIdols.nama)',
      optionsValueField: 'id',
      optionsPlaceholder: '-- Pilih Member --',
      optionsSortField: 'nama',
      optionsSortDirection: 'asc',
    },
  });

  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('p.optionsDataSource'));
  assert.ok(html.includes('formatSelectItemLabel'));
  assert.ok(html.includes('data-options-source'));

  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(scriptMatches.length >= 1, 'Expected inline script tag in exported HTML');
  const runtimeScript = scriptMatches[scriptMatches.length - 1][1];
  assert.doesNotThrow(() => new Function(runtimeScript));
});

test('v2.28: Multi-Array combining (girlgroups + boygroups leaderboard), multi-array dropdowns, merge_arrays action, rename syncing, and HTML5 export parity', () => {
  const project = createDefaultProject();
  project.data.arrays.girlgroups = [
    { id: 'gg_aespa', name: 'aespa', agency: 'SM', fans: 950000 },
    { id: 'gg_babymonster', name: 'BABYMONSTER', agency: 'YG', fans: 720000 },
  ];
  project.data.arrays.boygroups = [
    { id: 'bg_seventeen', name: 'SEVENTEEN', agency: 'PLEDIS', fans: 1100000 },
    { id: 'bg_riize', name: 'RIIZE', agency: 'SM', fans: 840000 },
  ];

  // 1. Combined sources, records, field union, and Top-3 combined leaderboard ranking
  assert.deepEqual(
    getCombinedArraySources('arrays.girlgroups', ['arrays.boygroups', 'arrays.girlgroups']),
    ['girlgroups', 'boygroups'],
  );
  const combined = resolveMultiArrayRecords(
    project.data.arrays,
    'arrays.girlgroups',
    ['arrays.boygroups'],
  );
  assert.equal(combined.length, 4);
  assert.equal(combined[0]._sourceArray, 'girlgroups');
  assert.equal(combined[2]._sourceArray, 'boygroups');
  // Original source records are not mutated
  assert.equal('_sourceArray' in project.data.arrays.girlgroups[0], false);

  const rankedTop3 = sortArrayRecords(combined, 'fans', 'desc').slice(0, 3);
  assert.deepEqual(
    rankedTop3.map((r) => r.name),
    ['SEVENTEEN', 'aespa', 'RIIZE'],
  );

  // Union of field keys across arrays with differing extra keys
  project.data.arrays.boygroups[0].debutYear = 2015;
  const fieldUnion = getMultiArrayFieldKeys(
    project.data.arrays,
    'arrays.girlgroups',
    ['arrays.boygroups'],
  );
  assert.ok(fieldUnion.includes('name'));
  assert.ok(fieldUnion.includes('fans'));
  assert.ok(fieldUnion.includes('debutYear'));

  // 2. Multi-array Dropdown options with composite labels + descending sort
  const state = createInitialRuntimeState(project);
  const dropdownOpts = resolveDynamicSelectOptions(
    {
      optionsDataSource: 'arrays.girlgroups',
      optionsExtraDataSources: ['arrays.boygroups'],
      optionsLabelTemplate: '{{agency}} {{name}}',
      optionsValueField: 'id',
      optionsSortField: 'fans',
      optionsSortDirection: 'desc',
    },
    state,
    project,
  );
  assert.deepEqual(dropdownOpts, [
    { label: 'PLEDIS SEVENTEEN', value: 'bg_seventeen' },
    { label: 'SM aespa', value: 'gg_aespa' },
    { label: 'SM RIIZE', value: 'bg_riize' },
    { label: 'YG BABYMONSTER', value: 'gg_babymonster' },
  ]);

  // 3. Event Sheet merge_arrays action builds sorted combined array & skips duplicate IDs
  state.data.arrays.boygroups.push({ id: 'gg_aespa', name: 'aespa DUP', agency: 'SM', fans: 10 });
  const mergeResult = executeEventActions(
    [
      {
        id: 'act_merge_lb',
        type: 'merge_arrays',
        sourceArrays: ['girlgroups', 'boygroups'],
        targetArrayName: 'overallLeaderboard',
        itemField: 'fans',
        sortDirection: 'desc',
        preventDuplicates: true,
      },
    ],
    state,
    project,
    [],
  );
  const mergedArr = mergeResult.nextState.data.arrays.overallLeaderboard;
  assert.equal(mergedArr.length, 4);
  assert.deepEqual(
    mergedArr.map((r) => r.name),
    ['SEVENTEEN', 'aespa', 'RIIZE', 'BABYMONSTER'],
  );

  // 4. Reference-safe renameProjectArray updates extraDataSources, optionsExtraDataSources, and merge_arrays
  project.scenes[0].widgets.push(
    {
      id: 'w_v228_multi_list',
      type: 'data_list',
      name: 'Combined Leaderboard',
      props: {
        dataSource: 'arrays.girlgroups',
        extraDataSources: ['arrays.boygroups'],
        sortByKey: 'fans',
        sortDirection: 'desc',
        maxItems: 3,
      },
    },
    {
      id: 'w_v228_multi_select',
      type: 'select',
      name: 'All Groups Picker',
      props: {
        optionsDataSource: 'arrays.girlgroups',
        optionsExtraDataSources: ['arrays.boygroups'],
        optionsLabelTemplate: '{{agency}} {{name}}',
      },
    },
  );
  project.scenes[0].events.push({
    id: 'ev_v228_merge',
    name: 'Build Leaderboard',
    enabled: true,
    trigger: { type: 'on_scene_start' },
    conditions: [],
    actions: [
      {
        id: 'act_v228_merge',
        type: 'merge_arrays',
        sourceArrays: ['girlgroups', 'boygroups'],
        targetArrayName: 'overallLeaderboard',
        itemField: 'fans',
        sortDirection: 'desc',
        preventDuplicates: true,
      },
    ],
  });

  const renamedRes = renameProjectArray(project, 'boygroups', 'boyGroupsAll');
  assert.equal(renamedRes.ok, true);
  const listAfterRename = renamedRes.project.scenes[0].widgets.find((w) => w.id === 'w_v228_multi_list');
  const selectAfterRename = renamedRes.project.scenes[0].widgets.find((w) => w.id === 'w_v228_multi_select');
  const mergeActAfterRename = renamedRes.project.scenes[0].events.find((e) => e.id === 'ev_v228_merge')?.actions[0];
  assert.deepEqual(listAfterRename?.props.extraDataSources, ['arrays.boyGroupsAll']);
  assert.deepEqual(selectAfterRename?.props.optionsExtraDataSources, ['arrays.boyGroupsAll']);
  assert.deepEqual(mergeActAfterRename?.sourceArrays, ['girlgroups', 'boyGroupsAll']);

  // 5. Standalone HTML5 export parity & script syntax check
  const html = generateStandaloneHtml(renamedRes.project);
  assert.ok(html.includes('function resolveMultiArray(primary, extras, dedup)'));
  assert.ok(html.includes("if (a.type === 'merge_arrays')"));
  assert.ok(html.includes('p.extraDataSources'));
  assert.ok(html.includes('p.optionsExtraDataSources'));
  assert.ok(html.includes('p.maxItems'));

  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(scriptMatches.length >= 1, 'Expected inline script tag in exported HTML');
  const runtimeScript = scriptMatches[scriptMatches.length - 1][1];
  assert.doesNotThrow(() => new Function(runtimeScript));
});

test('v2.29: Data Table custom field picker (namaPanggung vs namaLengkap), score fallback to sortByKey, number formatting, and HTML5 export parity', () => {
  const project = createDefaultProject();
  const rowKarina = {
    id: 'idol_karina',
    namaPanggung: 'Karina',
    namaLengkap: 'Yoo Ji-min',
    popularitas: 985000,
    zeroStat: 0,
  };

  // 1. Explicit column selection chooses exact field (namaPanggung vs namaLengkap)
  assert.equal(resolveDataTableCellValue(rowKarina, 'namaPanggung', 'popularitas'), 'Karina');
  assert.equal(resolveDataTableCellValue(rowKarina, 'namaLengkap', 'popularitas'), 'Yoo Ji-min');
  assert.equal(resolveDataTableCellValue(rowKarina, 'popularitas', 'popularitas'), 985000);

  // 2. Legacy default 'score' column falls back to sortByKey ('popularitas') instead of 0
  assert.equal(resolveDataTableCellValue(rowKarina, 'score', 'popularitas'), 985000);
  // Legacy default 'name' column falls back to namaPanggung
  assert.equal(resolveDataTableCellValue(rowKarina, 'name', 'popularitas'), 'Karina');
  // Actual 0 value is preserved
  assert.equal(resolveDataTableCellValue(rowKarina, 'zeroStat', 'popularitas'), 0);

  // 3. Formatting: missing value renders '—' (not misleading 0), actual 0 renders '0', numbers format cleanly
  assert.equal(formatDataTableCellValue(undefined, 'number', project), '—');
  assert.equal(formatDataTableCellValue(0, 'number', project), '0');
  assert.equal(formatDataTableCellValue(985000, 'number', project), '985,000');
  assert.equal(formatDataTableCellValue('1250000', 'number', project), '1,250,000');
  assert.equal(formatDataTableCellValue('Karina', 'text', project), 'Karina');

  // 4. Standalone HTML5 export parity & script syntax check
  project.data.arrays.girlgroups = [rowKarina];
  project.scenes[0].widgets.push({
    id: 'w_v229_table',
    type: 'data_table',
    name: 'Idol Leaderboard',
    props: {
      dataSource: 'arrays.girlgroups',
      showRankColumn: true,
      sortByKey: 'popularitas',
      sortDirection: 'desc',
      tableColumns: [
        { key: 'namaPanggung', label: 'Nama Panggung', format: 'text', align: 'left' },
        { key: 'namaLengkap', label: 'Nama Lengkap', format: 'text', align: 'left' },
        { key: 'popularitas', label: 'Popularitas', format: 'number', align: 'right' },
      ],
    },
  });

  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('const resolveTableCell ='));
  assert.ok(html.includes('const formatTableCell ='));
  assert.ok(html.includes('namaPanggung'));

  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(scriptMatches.length >= 1, 'Expected inline script tag in exported HTML');
  const runtimeScript = scriptMatches[scriptMatches.length - 1][1];
  assert.doesNotThrow(() => new Function(runtimeScript));
});

test("v2.30: duplicateProjectArray, Data Table thumbnails (portrait/landscape/square + rounded), What's New changelog (max 3 versions), and clamp() math", () => {
  const project = createDefaultProject();
  project.data.arrays.idols = [
    { id: 'i1', nama: 'Karina', photo: 'asset:idol_aria', poin: 120 },
    { id: 'i2', nama: 'Winter', photo: 'asset:idol_mina', poin: 95 },
  ];
  project.arrayRowGroups = {
    ...(project.arrayRowGroups ?? {}),
    idols: {
      mode: 'manual',
      folders: [{ id: 'f1', name: 'Main Lineup' }],
      rowFolderMap: { i1: 'f1' },
    },
  };

  // 1. Duplicate Array: clones rows & arrayRowGroups, inserts right after source, unique suffixes
  const dup1 = duplicateProjectArray(project, 'idols');
  assert.equal(dup1.ok, true);
  assert.equal(dup1.newName, 'idols_copy');
  assert.equal(dup1.project.data.arrays.idols_copy.length, 2);
  assert.equal(dup1.project.data.arrays.idols_copy[0].nama, 'Karina');
  assert.equal(dup1.project.arrayRowGroups?.idols_copy?.folders[0]?.name, 'Main Lineup');
  // Deep clone check: mutating copy does not mutate source
  dup1.project.data.arrays.idols_copy[0].nama = 'Giselle';
  assert.equal(dup1.project.data.arrays.idols[0].nama, 'Karina');
  // Inserted right after source
  const keysAfter1 = Object.keys(dup1.project.data.arrays);
  assert.equal(keysAfter1.indexOf('idols_copy'), keysAfter1.indexOf('idols') + 1);
  // Second duplicate creates idols_copy_2
  const dup2 = duplicateProjectArray(dup1.project, 'idols');
  assert.equal(dup2.ok, true);
  assert.equal(dup2.newName, 'idols_copy_2');

  // 2. Data Table thumbnail dimensions & rounded corners + HTML5 export parity
  assert.deepEqual(getDataTableThumbDimensions('portrait'), {
    orientation: 'portrait',
    widthPx: 42,
    heightPx: 56,
  });
  assert.deepEqual(getDataTableThumbDimensions('landscape'), {
    orientation: 'landscape',
    widthPx: 64,
    heightPx: 40,
  });
  assert.deepEqual(getDataTableThumbDimensions('square'), {
    orientation: 'square',
    widthPx: 48,
    heightPx: 48,
  });
  assert.equal(getImageRadiusCss('full'), '9999px');
  assert.equal(getImageRadiusCss('none'), '0px');

  project.scenes[0].widgets.push({
    id: 'w_v230_table_thumb',
    type: 'data_table',
    name: 'Idol Photo Leaderboard',
    props: {
      dataSource: 'arrays.idols',
      itemImageKey: 'photo',
      imageOrientation: 'portrait',
      rounded: 'full',
      showRankColumn: true,
      sortByKey: 'poin',
      sortDirection: 'desc',
      tableColumns: [
        { key: 'nama', label: 'Nama', format: 'text', align: 'left' },
        { key: 'poin', label: 'Poin', format: 'number', align: 'right' },
      ],
    },
  });
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('const tblThumbKey ='));
  assert.ok(html.includes('tblThumbRad'));
  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  const runtimeScript = scriptMatches[scriptMatches.length - 1][1];
  assert.doesNotThrow(() => new Function(runtimeScript));

  // 3. Engine Update "What's New" Changelog (strictly max 3 versions)
  const latest3 = getLatestEngineChangelog();
  assert.equal(latest3.length, 3);
  assert.equal(latest3[0].version, ENGINE_VERSION);
  assert.equal(getLatestEngineChangelog(10).length, 3);
  assert.equal(shouldShowEngineUpdatePopup('2.30.0', '2.29.0', ''), true);
  assert.equal(shouldShowEngineUpdatePopup('2.30.0', '2.30.0', ''), false);
  assert.equal(shouldShowEngineUpdatePopup('2.30.0', null, ''), false);
  assert.equal(shouldShowEngineUpdatePopup('2.30.0', '2.30.0', '?engine_updated=1'), true);

  // 4. clamp(val, min, max) math helper for enforcing min/max point limits
  assert.equal(evaluateMathExpression('clamp(150, 0, 100)'), 100);
  assert.equal(evaluateMathExpression('clamp(-20, 0, 100)'), 0);
  assert.equal(evaluateMathExpression('clamp(65, 0, 100)'), 65);
  assert.equal(evaluateMathExpression('max(0, min(100, 120))'), 100);
});

test('v2.31: variable-powered Leaderboard Sort By Field (live Dropdown re-sorting) and HTML5 export parity', () => {
  const project = createDefaultProject();
  project.data.variables.leaderboardSortBy = 'vocal';
  project.data.dictionaries.ui = { activeSort: 'dance' };
  project.data.arrays.idols = [
    { id: 'i1', nama: 'Karina', vocal: 85, dance: 99, fans: 500 },
    { id: 'i2', nama: 'Winter', vocal: 98, dance: 82, fans: 420 },
  ];

  const state = createInitialRuntimeState(project);

  // 1. Supports {{variables.*}}, variables.*, dictionaries.*, and static field names
  assert.equal(resolveDynamicSortField('{{variables.leaderboardSortBy}}', state, project), 'vocal');
  assert.equal(resolveDynamicSortField('variables.leaderboardSortBy', state, project), 'vocal');
  assert.equal(resolveDynamicSortField('dictionaries.ui.activeSort', state, project), 'dance');
  assert.equal(resolveDynamicSortField('fans', state, project), 'fans');
  assert.equal(resolveDynamicSortField('{{variables.nonexistent}}', state, project), '');

  // Editor lightweight preview resolver matches
  assert.equal(resolveDynamicSortFieldFromData('{{variables.leaderboardSortBy}}', project.data), 'vocal');
  assert.equal(resolveDynamicSortFieldFromData('variables.leaderboardSortBy', project.data), 'vocal');
  assert.equal(resolveDynamicSortFieldFromData('dictionaries.ui.activeSort', project.data), 'dance');

  // 2. Live re-sort when Dropdown updates variables.leaderboardSortBy from 'vocal' -> 'dance'
  const sortKey1 = resolveDynamicSortField('{{variables.leaderboardSortBy}}', state, project);
  const sorted1 = sortArrayRecords(state.data.arrays.idols, sortKey1, 'desc');
  assert.equal(sorted1[0].nama, 'Winter');
  assert.equal(resolveDataTableCellValue(sorted1[0], 'score', sortKey1), 98);

  const nextState = {
    ...state,
    data: {
      ...state.data,
      variables: { ...state.data.variables, leaderboardSortBy: 'dance' },
    },
  };
  const sortKey2 = resolveDynamicSortField('{{variables.leaderboardSortBy}}', nextState, project);
  const sorted2 = sortArrayRecords(nextState.data.arrays.idols, sortKey2, 'desc');
  assert.equal(sorted2[0].nama, 'Karina');
  assert.equal(resolveDataTableCellValue(sorted2[0], 'score', sortKey2), 99);

  // 3. Standalone HTML5 export parity & script syntax check
  project.scenes[0].widgets.push({
    id: 'w_v231_dyn_table',
    type: 'data_table',
    name: 'Dynamic Leaderboard',
    props: {
      dataSource: 'arrays.idols',
      sortByKey: '{{variables.leaderboardSortBy}}',
      sortDirection: 'desc',
      showRankColumn: true,
      tableColumns: [
        { key: 'nama', label: 'Nama', format: 'text', align: 'left' },
        { key: 'score', label: 'Score', format: 'number', align: 'right' },
      ],
    },
  });
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('function resolveSortField('));
  assert.ok(html.includes('const effectiveTableSortKey = resolveSortField('));
  assert.ok(html.includes('getItemImg(r, p, false)'));
  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  const runtimeScript = scriptMatches[scriptMatches.length - 1][1];
  assert.doesNotThrow(() => new Function(runtimeScript));
});

test('v2.32: built-in Min/Max point limits on Event Sheet actions (variables, dictionaries, arrays), HTML5 export parity, and localized What\'s New popup', () => {
  // 1. Direct helper tests
  assert.equal(applyActionNumericLimits(150, 0, 100, false), 100);
  assert.equal(applyActionNumericLimits(-25, 0, 100, false), 0);
  assert.equal(applyActionNumericLimits(60, 0, 100, false), 60);
  assert.equal(applyActionNumericLimits(-10, undefined, 100, true), 0); // defaultFloorZero for add_number
  assert.equal(applyActionNumericLimits(-10, -50, 100, true), -10); // explicit negative minVal overrides 0 floor

  // 2. End-to-end executeEventActions with minVal & maxVal on variables, dictionaries, and arrays
  const project = createDefaultProject();
  project.data.variables.energy = 85;
  project.data.variables.score = 10;
  project.data.dictionaries.stats = { vocal: 92, stamina: 15 };
  project.data.arrays.idols = [
    { id: 'i1', nama: 'Karina', group: 'aespa', poin: 90, mood: 20 },
    { id: 'i2', nama: 'Winter', group: 'aespa', poin: 96, mood: 10 },
  ];

  let state = createInitialRuntimeState(project);
  const res = executeEventActions(
    [
      // add_number on variable with maxVal = 100
      {
        id: 'act_add_var',
        type: 'add_number',
        targetPath: 'variables.energy',
        deltaExpr: '30',
        minVal: 0,
        maxVal: 100,
      },
      // add_number on dictionary with minVal = 5 (clamps 15 - 20 = -5 -> 5)
      {
        id: 'act_sub_dict',
        type: 'add_number',
        targetPath: 'dictionaries.stats.stamina',
        deltaExpr: '-20',
        minVal: 5,
        maxVal: 100,
      },
      // set_value on variable with minVal = 0, maxVal = 50 (clamps 999 -> 50)
      {
        id: 'act_set_var',
        type: 'set_value',
        targetPath: 'variables.score',
        valueExpr: '999',
        minVal: 0,
        maxVal: 50,
      },
      // compute_math on dictionary with maxVal = 100 (clamps 92 + 25 = 117 -> 100)
      {
        id: 'act_math_dict',
        type: 'compute_math',
        targetPath: 'dictionaries.stats.vocal',
        formulaExpr: '{{dictionaries.stats.vocal}} + 25',
        minVal: 0,
        maxVal: 100,
      },
      // for_each_array with maxVal = 100 (clamps 90+15=105 -> 100, 96+15=111 -> 100)
      {
        id: 'act_for_each',
        type: 'for_each_array',
        arrayName: 'idols',
        itemField: 'poin',
        loopOp: 'add',
        deltaExpr: '15',
        minVal: 0,
        maxVal: 100,
      },
      // update_array_items with minVal = 15, maxVal = 100 (clamps i2 mood 10 - 20 = -10 -> 15)
      {
        id: 'act_update_arr',
        type: 'update_array_items',
        arrayName: 'idols',
        matchField: 'id',
        matchValueExpr: 'i2',
        itemField: 'mood',
        loopOp: 'add',
        deltaExpr: '-20',
        minVal: 15,
        maxVal: 100,
      },
    ],
    state,
    project,
    [],
  );
  state = res.nextState;

  assert.equal(state.data.variables.energy, 100);
  assert.equal(state.data.dictionaries.stats.stamina, 5);
  assert.equal(state.data.variables.score, 50);
  assert.equal(state.data.dictionaries.stats.vocal, 100);
  assert.equal(state.data.arrays.idols[0].poin, 100);
  assert.equal(state.data.arrays.idols[1].poin, 100);
  assert.equal(state.data.arrays.idols[1].mood, 15);

  // 3. Standalone HTML5 export embeds applyActionLimits and compiles cleanly
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('const applyActionLimits ='));
  assert.ok(html.includes('applyActionLimits(cur + d, a.minVal, a.maxVal, true)'));
  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  const runtimeScript = scriptMatches[scriptMatches.length - 1][1];
  assert.doesNotThrow(() => new Function(runtimeScript));

  // 4. Localized Engine Update "What's New" popup detection & copy
  assert.equal(
    resolveEngineUiLocale({ projectLanguage: 'en', browserLanguage: 'en-US' }),
    'en',
  );
  assert.equal(
    resolveEngineUiLocale({ projectLanguage: 'en', browserLanguage: 'id-ID' }),
    'id',
  );
  assert.equal(
    resolveEngineUiLocale({ projectLanguage: 'id', browserLanguage: 'en-US' }),
    'id',
  );
  assert.equal(
    resolveEngineUiLocale({ savedLocale: 'id', projectLanguage: 'en', browserLanguage: 'en-US' }),
    'id',
  );

  const enCopy = getEngineUpdateModalCopy('en', 'v2.32');
  const idCopy = getEngineUpdateModalCopy('id', 'v2.32');
  assert.equal(enCopy.heading, 'Game Engine Updated (v2.32)');
  assert.equal(enCopy.confirmButton, 'Got It & Continue');
  assert.equal(idCopy.heading, 'Game Engine Diperbarui (v2.32)');
  assert.equal(idCopy.confirmButton, 'Mengerti & Lanjutkan');

  const enLog = getLatestEngineChangelog(3, 'en');
  const idLog = getLatestEngineChangelog(3, 'id');
  assert.equal(enLog.length, 3);
  assert.equal(idLog.length, 3);
  assert.ok(ENGINE_CHANGELOG.some((e) => e.version === '2.32.0' && e.title.includes('Built-in Min/Max')));
  assert.ok(ENGINE_CHANGELOG.some((e) => e.version === '2.32.0' && (e.titleId ?? '').includes('Batas Min/Max Poin Built-in')));
});

test('v2.32 fix: case-insensitive/normalized Dropdown sort (Dance -> dance), comma numbers, dynamic High->Low defaults, and HTML5 export parity', () => {
  const idols = [
    { id: '1', nama: 'Winter', dance: 82, vocal: 98, danceScore: '950' },
    { id: '2', nama: 'Karina', dance: 99, vocal: 85, danceScore: '1,250' },
    { id: '3', nama: 'Ningning', dance: 88, vocal: 97, danceScore: '1,050' },
  ];

  // 1. Case-insensitive, prefix-stripped, and normalized alphanumeric field resolution
  assert.equal(resolveSortableRecordValue(idols[1], 'Dance'), 99);
  assert.equal(resolveSortableRecordValue(idols[1], 'DANCE'), 99);
  assert.equal(resolveSortableRecordValue(idols[1], 'arrays.idols.dance'), 99);
  assert.equal(resolveSortableRecordValue(idols[1], 'item.dance'), 99);
  assert.equal(resolveSortableRecordValue(idols[1], 'Dance Score'), '1,250');

  // 2. Sorting High -> Low when Dropdown saved value has different casing ("Dance" vs "dance")
  const byDanceDesc = sortArrayRecords(idols, 'Dance', 'desc');
  assert.deepEqual(byDanceDesc.map((r) => r.nama), ['Karina', 'Ningning', 'Winter']);

  // Comma-formatted numeric strings sort numerically ("1,250" > "1,050" > "950")
  const byCommaDesc = sortArrayRecords(idols, 'Dance Score', 'desc');
  assert.deepEqual(byCommaDesc.map((r) => r.nama), ['Karina', 'Ningning', 'Winter']);

  // 3. Default widget sort direction: dynamic variable on data_list / item_grid defaults to High -> Low ('desc')
  assert.equal(resolveWidgetSortDirection(undefined, '{{variables.sortBy}}', 'data_list'), 'desc');
  assert.equal(resolveWidgetSortDirection(undefined, 'variables.sortBy', 'item_grid'), 'desc');
  assert.equal(resolveWidgetSortDirection('asc', '{{variables.sortBy}}', 'data_list'), 'asc');
  assert.equal(resolveWidgetSortDirection(undefined, 'name', 'data_list'), 'asc');
  assert.equal(resolveWidgetSortDirection(undefined, 'vocal', 'data_table'), 'desc');

  // 4. Clean humanized header for dynamic variable columns
  assert.equal(humanizeFieldKey('{{variables.sortBy}}'), 'Sort By');

  // 5. sort_array & merge_arrays resolve dynamic itemField ({{variables.sortBy}} -> 'Dance')
  const project = createDefaultProject();
  project.data.variables.sortBy = 'Dance';
  project.data.arrays.idols = idols.map((r) => ({ ...r }));
  let state = createInitialRuntimeState(project);
  state = executeEventActions(
    [
      {
        id: 'act_dyn_sort',
        type: 'sort_array',
        arrayName: 'idols',
        itemField: '{{variables.sortBy}}',
        sortDirection: 'desc',
      },
    ],
    state,
    project,
    project.globalEvents,
  ).nextState;
  assert.deepEqual(state.data.arrays.idols.map((r) => r.nama), ['Karina', 'Ningning', 'Winter']);

  // 6. Standalone HTML5 export parity
  project.scenes[0].widgets.push({
    id: 'w_dd_sort',
    type: 'select',
    name: 'Sort Picker',
    props: {
      bindPath: 'variables.sortBy',
      options: [
        { label: 'Dance', value: 'Dance' },
        { label: 'Vocal', value: 'Vocal' },
      ],
    },
  });
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('function resolveRecordFieldVal('));
  assert.ok(html.includes('const sf = resolveSortField(a.itemField'));
  assert.ok(html.includes('— Select —'));
  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  const runtimeScript = scriptMatches[scriptMatches.length - 1][1];
  assert.doesNotThrow(() => new Function(runtimeScript));
});

test('v2.33: Exact Virtual Scale (1920x1080) and Mobile Browser Landscape Mode (auto_rotate & rotate_prompt) parity', () => {
  const project = createDefaultProject();
  project.screenOrientation = 'landscape';
  project.itchWidth = 1920;
  project.itchHeight = 1080;
  project.exportPolish = {
    ...(project.exportPolish ?? { splashEnabled: false, aspectRatioMode: 'responsive' }),
    screenScaleMode: 'scale',
    mobileLandscapeMode: 'auto_rotate',
  };

  // 1. resolveGameStageConfig & createInitialRuntimeState preserve 'scale'
  const cfg = resolveGameStageConfig(project);
  assert.equal(cfg.width, 1920);
  assert.equal(cfg.height, 1080);
  assert.equal(cfg.scaleMode, 'scale');
  assert.equal(cfg.isPortrait, false);
  assert.equal(resolveGameStageConfig(project, 'scale').scaleMode, 'scale');

  const initState = createInitialRuntimeState(project);
  assert.equal(initState.settings.screenScaleMode, 'scale');
  assert.equal(initState.settings.resolution, '1280x720');
  assert.equal(resolveGameStageConfig(project, initState.settings.resolution, initState.settings.screenScaleMode).width, 1920);

  // 2. Standalone HTML5 export with 'scale' + 'auto_rotate' includes proportional scaling & 90deg mobile rotation
  const autoHtml = generateStandaloneHtml(project);
  assert.ok(autoHtml.includes('<meta name="screen-orientation" content="landscape" />'));
  assert.ok(autoHtml.includes('width: 1920px; height: 1080px;'));
  assert.ok(autoHtml.includes('transform-origin: center center;'));
  assert.ok(autoHtml.includes('.sc-mobile-rotated-landscape #sc-modal-layer'));
  assert.ok(autoHtml.includes('Math.min(availW / effW, availH / effH)'));
  assert.ok(autoHtml.includes("translate(-50%, -50%) rotate(90deg) scale(' + s + ')'"));
  assert.ok(autoHtml.includes("['scale','Exact Virtual Scale (Keep Ratio)']"));
  const autoScriptMatches = [...autoHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.doesNotThrow(() => new Function(autoScriptMatches[autoScriptMatches.length - 1][1]));

  // 3. Standalone HTML5 export with 'rotate_prompt' renders mobile rotate dialog & fullscreen lock button
  project.exportPolish.mobileLandscapeMode = 'rotate_prompt';
  const promptHtml = generateStandaloneHtml(project);
  assert.ok(promptHtml.includes('id="sc-rotate-overlay"'));
  assert.ok(promptHtml.includes('id="sc-rotate-lock-btn"'));
  assert.ok(promptHtml.includes('Please Rotate Your Device to Landscape'));
  const promptScriptMatches = [...promptHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.doesNotThrow(() => new Function(promptScriptMatches[promptScriptMatches.length - 1][1]));

  // 4. v2.33 changelog entry remains localized in ENGINE_CHANGELOG
  assert.ok(ENGINE_CHANGELOG.some((e) => e.version === '2.33.0' && e.title.includes('Exact Virtual Scale')));
  assert.ok(ENGINE_CHANGELOG.some((e) => e.version === '2.33.0' && (e.titleId ?? '').includes('Exact Scale')));
});

test('v2.34: Mobile UI/Font Zoom helper, position:fixed render preservation, rotated touch swipe scroll, interactive scrollbar & changelog', () => {
  // 1. Desktop stays 1x; mobile 1920x1080 auto-boosts to 1.85x; explicit overrides apply cleanly
  assert.equal(resolveEffectiveMobileUiZoom(1920, false, 'auto'), 1);
  assert.equal(resolveEffectiveMobileUiZoom(1920, true, 'auto'), 1.85);
  assert.equal(resolveEffectiveMobileUiZoom(1280, true, 'auto'), 1.4);
  assert.equal(resolveEffectiveMobileUiZoom(1920, true, '1'), 1);
  assert.equal(resolveEffectiveMobileUiZoom(1920, true, '1.65'), 1.65);
  assert.equal(resolveEffectiveMobileUiZoom(1920, true, '2'), 2);

  // 2. HTML5 export preserves position:fixed in render(), preserves scrollTop, emits interactive scrollbar & touch scroll
  const project = createDefaultProject();
  project.screenOrientation = 'landscape';
  project.itchWidth = 1920;
  project.itchHeight = 1080;
  project.exportPolish = {
    ...(project.exportPolish ?? { splashEnabled: false, aspectRatioMode: 'responsive' }),
    screenScaleMode: 'scale',
    mobileLandscapeMode: 'auto_rotate',
    mobileUiScale: '1.65',
  };
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('id="sc-stage-scrollbar"'));
  assert.ok(html.includes('function syncStageScrollbar()'));
  assert.ok(html.includes('function setupMobileTouchAndScrollbar()'));
  assert.ok(html.includes('root.scrollTop = sceneChanged ? 0 : prevScrollTop;'));
  assert.ok(html.includes('data-a11y-mobscale="1"'));
  assert.ok(html.includes("const dScrollY = view.rotated ? (dx / s) : (-dy / s);"));
  // Confirm render() no longer clobbers position:fixed back to position:relative
  const renderFnStart = html.indexOf('function render() {');
  const renderFnEnd = html.indexOf('function syncStageScrollbar()');
  assert.ok(renderFnStart > 0 && renderFnEnd > renderFnStart);
  const renderBody = html.slice(renderFnStart, renderFnEnd);
  assert.equal(renderBody.includes("root.style.position = 'relative';"), false);

  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.doesNotThrow(() => new Function(scriptMatches[scriptMatches.length - 1][1]));

  // 3. v2.34 changelog entry remains documented in both EN & ID
  assert.ok(ENGINE_CHANGELOG.some((e) => e.version === '2.34.0' && e.title.includes('Mobile UI')));
  assert.ok(ENGINE_CHANGELOG.some((e) => e.version === '2.34.0' && (e.titleId ?? '').includes('Mobile UI Zoom')));
});

test('v2.35: Slim non-overlapping scrollbar, compact HBox-aligned Dropdown, themed landscape dropdown popup & changelog', () => {
  const project = createDefaultProject();
  project.screenOrientation = 'landscape';
  project.itchWidth = 1920;
  project.itchHeight = 1080;
  project.exportPolish = {
    ...(project.exportPolish ?? { splashEnabled: false, aspectRatioMode: 'responsive' }),
    screenScaleMode: 'scale',
    mobileLandscapeMode: 'auto_rotate',
    mobileUiScale: 'auto',
  };

  const scene = project.scenes[0];
  scene.widgets.push({
    id: 'hbox_top_bar',
    type: 'hbox',
    name: 'Top Bar HBox',
    props: { justify: 'end', gap: 12 },
    children: [
      {
        id: 'dd_sort',
        type: 'select',
        name: 'Sort Dropdown',
        props: {
          fieldLabel: 'Sort By',
          bindPath: 'variables.sortBy',
          options: [
            { label: 'Acting', value: 'acting' },
            { label: 'Dance', value: 'dance' },
          ],
        },
      },
    ],
  });

  const html = generateStandaloneHtml(project);

  // 1. Slim 4px translucent edge scrollbar without dark text-covering backdrop
  assert.ok(html.includes('thumb.style.height = \'4px\';'));
  assert.ok(html.includes('thumb.style.width = \'4px\';'));
  assert.ok(html.includes('bar.style.height = \'12px\';'));
  assert.equal(html.includes('rgba(15,23,42,0.28)'), false);

  // 2. Dropdown inside HBox stays compact and respects HBox align instead of .field 100% width
  assert.ok(html.includes('.field.sc-field-in-hbox { width: auto; max-width: 100%; min-width: 0; flex: 0 1 auto; }'));
  assert.ok(html.includes('.field.sc-field-in-hbox .sc-select-trigger { width: auto; min-width: 145px; max-width: 100%; }'));
  assert.ok(html.includes("const isHboxCompact = Boolean(inHbox) && !p.fullWidth;"));

  // 3. Custom themed dropdown popup rendered inside #sc-modal-layer (rotated to Landscape when mobile auto-rotated)
  assert.ok(html.includes('data-sc-select-trigger='));
  assert.ok(html.includes('data-options-source='));
  assert.ok(html.includes('class="sc-select-backdrop"'));
  assert.ok(html.includes('.sc-mobile-rotated-landscape #sc-modal-layer .sc-select-backdrop'));
  assert.ok(html.includes('sc-select-popup'));
  assert.ok(html.includes('sc-select-option'));

  // 4. Valid generated JS syntax
  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.doesNotThrow(() => new Function(scriptMatches[scriptMatches.length - 1][1]));

  // 5. v2.35 changelog remains documented in EN & ID
  assert.ok(ENGINE_CHANGELOG.some((e) => e.version === '2.35.0' && e.title.includes('Dropdown')));
  assert.ok(ENGINE_CHANGELOG.some((e) => e.version === '2.35.0' && (e.titleId ?? '').includes('Dropdown')));
});

test('v2.36: Mobile UI & Font Zoom slider, variable-driven Card Layout Style across Data List / Item Grid / Events, HTML5 export & changelog', () => {
  // 1. Continuous Mobile UI Zoom slider values & slider state helper
  assert.equal(resolveEffectiveMobileUiZoom(1920, false, '1.45'), 1);
  assert.equal(resolveEffectiveMobileUiZoom(1920, true, 'auto'), 1.85);
  assert.equal(resolveEffectiveMobileUiZoom(1920, true, '1.45'), 1.45);
  assert.equal(resolveEffectiveMobileUiZoom(1920, true, '2.25'), 2.25);
  assert.equal(resolveEffectiveMobileUiZoom(1920, true, '3.5'), 2.5);

  const autoSlider = getMobileUiScaleSliderState('auto', 1920);
  assert.equal(autoSlider.isAuto, true);
  assert.equal(autoSlider.value, 1.85);
  assert.equal(autoSlider.displayLabel, '1.85× (Auto)');

  const customSlider = getMobileUiScaleSliderState('1.45', 1920);
  assert.equal(customSlider.isAuto, false);
  assert.equal(customSlider.value, 1.45);
  assert.equal(customSlider.displayLabel, '1.45×');

  // 2. Dynamic Card Layout Style variable resolution & smart column adaptation
  assert.equal(isValidCardLayoutPreset('portrait_card'), true);
  assert.equal(isValidCardLayoutPreset('{{variables.cardStyle}}'), false);
  assert.equal(isDynamicCardLayoutExpr('{{variables.cardStyle}}'), true);
  assert.equal(isDynamicCardLayoutExpr('variables.cardStyle'), true);
  assert.equal(isDynamicCardLayoutExpr('portrait_card'), false);

  const project = createDefaultProject();
  project.screenOrientation = 'landscape';
  project.itchWidth = 1920;
  project.itchHeight = 1080;
  project.exportPolish = {
    ...(project.exportPolish ?? { splashEnabled: false, aspectRatioMode: 'responsive' }),
    screenScaleMode: 'scale',
    mobileLandscapeMode: 'auto_rotate',
    mobileUiScale: '1.45',
  };
  project.data.variables.cardStyle = 'portrait_card';
  project.data.dictionaries.ui = { layout: 'WIDE_PHOTO_BARS' };

  assert.equal(
    resolveDynamicCardLayoutFromData('{{variables.cardStyle}}', project.data, 'row'),
    'portrait_card',
  );
  assert.equal(
    resolveDynamicCardLayoutFromData('dictionaries.ui.layout', project.data, 'row'),
    'wide_photo_bars',
  );
  assert.equal(
    resolveDynamicCardLayoutFromData('{{variables.missing}}', project.data, 'row'),
    'row',
  );

  // Smart column adaptation kicks in when layout is driven by a variable expression
  assert.equal(resolveEffectiveListColumns('row', 1, undefined, undefined, 6, true), 1);
  assert.equal(resolveEffectiveListColumns('portrait_card', 1, undefined, undefined, 6, true), 4);
  assert.equal(resolveEffectiveListColumns('profile_grid', 1, undefined, undefined, 6, true), 2);
  assert.equal(resolveEffectiveListColumns('portrait_card', 1, undefined, undefined, 6, false), 1);

  // 3. Runtime state & set_widget_prop action resolving variable expressions for itemLayout
  let state = createInitialRuntimeState(project);
  assert.equal(resolveDynamicCardLayout('{{variables.cardStyle}}', state, project, 'row'), 'portrait_card');

  state = executeEventActions(
    [
      {
        id: 'act_set_layout_var',
        type: 'set_widget_prop',
        targetWidgetId: 'list_roster',
        propName: 'itemLayout',
        propValueExpr: 'variables.cardStyle',
      },
    ],
    state,
    project,
    [],
  ).nextState;
  assert.equal(state.widgetOverrides['list_roster']?.itemLayout, 'portrait_card');

  state.data.variables.cardStyle = 'wide_photo_bars';
  state = executeEventActions(
    [
      {
        id: 'act_set_layout_tpl',
        type: 'set_widget_prop',
        targetWidgetId: 'list_roster',
        propName: 'itemLayout',
        propValueExpr: '{{variables.cardStyle}}',
      },
    ],
    state,
    project,
    [],
  ).nextState;
  assert.equal(state.widgetOverrides['list_roster']?.itemLayout, 'wide_photo_bars');

  // 4. Standalone HTML5 export emits range slider for Mobile UI Zoom & resolveCardLayout for Data List / Item Grid
  project.scenes[0].widgets.push({
    id: 'w_dd_layout',
    type: 'select',
    name: 'Layout Switcher',
    props: {
      bindPath: 'variables.cardStyle',
      options: [
        { label: 'Row', value: 'row' },
        { label: 'Portrait', value: 'portrait_card' },
      ],
    },
  });
  project.scenes[0].widgets.push({
    id: 'w_dyn_list',
    type: 'data_list',
    name: 'Dynamic Roster List',
    props: {
      bindPath: 'arrays.items',
      itemLayout: '{{variables.cardStyle}}',
      itemTitleKey: 'name',
    },
  });

  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('<input type="range" min="1" max="2.5" step="0.05" value="'));
  assert.ok(html.includes('data-a11y-mobscale="1"'));
  assert.ok(html.includes('data-a11y-mobscale-val="1"'));
  assert.ok(html.includes('data-a11y-mobscale-reset="1"'));
  assert.ok(html.includes('function resolveCardLayout('));
  assert.ok(html.includes('function isDynLayoutExpr('));
  assert.ok(html.includes('data-item-layout="'));
  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.doesNotThrow(() => new Function(scriptMatches[scriptMatches.length - 1][1]));

  // 5. v2.36 changelog entry exists in EN & ID history
  const v236Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.36.0');
  assert.ok(v236Entry);
  assert.ok(v236Entry.title.includes('Slider'));
  assert.ok(v236Entry.titleId?.includes('Slider'));
});

test('v2.37: Scroll Box 1100px maxHeight ceiling, optional maxWidth across vertical & horizontal boxes, HTML5 export & changelog', () => {
  // 1. Bounds & normalizers
  assert.equal(SCROLL_BOX_MAX_HEIGHT_MAX, 1100);
  assert.equal(SCROLL_BOX_MAX_WIDTH_MAX, 2400);
  assert.equal(normalizeScrollBoxMaxHeight(1100, 240), 1100);
  assert.equal(normalizeScrollBoxMaxHeight(950, 240), 950);
  assert.equal(normalizeScrollBoxMaxHeight(1500, 240), 1100);
  assert.equal(normalizeScrollBoxMaxHeight(40, 240), 80);
  assert.equal(normalizeScrollBoxMaxHeight(undefined, 240), 240);

  assert.equal(normalizeScrollBoxMaxWidth(undefined), undefined);
  assert.equal(normalizeScrollBoxMaxWidth(''), undefined);
  assert.equal(normalizeScrollBoxMaxWidth(0), undefined);
  assert.equal(normalizeScrollBoxMaxWidth(640), 640);
  assert.equal(normalizeScrollBoxMaxWidth(80), 120);
  assert.equal(normalizeScrollBoxMaxWidth(3000), 2400);

  // 2. HTML5 export emits clamped 1100px max-height & optional max-width on vertical & horizontal scroll_box
  const project = createDefaultProject();
  project.scenes[0].widgets.push(
    {
      id: 'sb_vert_tall',
      type: 'scroll_box',
      name: 'Tall Scroll Box',
      props: {
        scrollDirection: 'vertical',
        maxHeight: 1100,
        maxWidth: 680,
      },
      children: [],
    },
    {
      id: 'sb_horiz_capped',
      type: 'scroll_box',
      name: 'Capped Horizontal Scroll Box',
      props: {
        scrollDirection: 'horizontal',
        maxWidth: 920,
      },
      children: [],
    },
  );

  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('Math.min(1100,'));
  assert.ok(html.includes("const sbMaxWCss = sbMaxW ? ('max-width:' + sbMaxW + 'px;') : '';"));
  assert.ok(html.includes('"maxHeight":1100'));
  assert.ok(html.includes('"maxWidth":680'));
  assert.ok(html.includes('"maxWidth":920'));
  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.doesNotThrow(() => new Function(scriptMatches[scriptMatches.length - 1][1]));

  // 3. v2.37 changelog entry exists in EN & ID history
  const v237Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.37.0');
  assert.ok(v237Entry);
  assert.ok(v237Entry.title.includes('1100px'));
  assert.ok(v237Entry.titleId?.includes('Max Width'));
});

test('v2.38: One-click Add All Themes, selective Toggle Theme Picker, scrollable export theme modal & changelog', () => {
  // 1. ALL_PRESET_THEME_IDS contains all curated built-in presets (9 after v2.40 cleanup)
  assert.equal(ALL_PRESET_THEME_IDS.length, 9);

  // 2. User can selectively toggle only a few desired themes
  let themes = togglePresetInGameThemes(undefined, 'dark');
  themes = togglePresetInGameThemes(themes, 'cotton_candy');
  assert.equal(themes.length, 2);
  assert.equal(isPresetThemeSaved(themes, 'dark'), true);
  assert.equal(isPresetThemeSaved(themes, 'cotton_candy'), true);
  assert.equal(isPresetThemeSaved(themes, 'cyberpunk_volt'), false);

  // Toggling an existing theme removes it cleanly
  themes = togglePresetInGameThemes(themes, 'dark');
  assert.equal(themes.length, 1);
  assert.equal(isPresetThemeSaved(themes, 'dark'), false);

  // 3. Adding all themes preserves custom themes & avoids duplicating already-saved presets (even legacy starter IDs)
  const customAndLegacy = [
    {
      id: 'thm_custom_studio',
      name: 'My Custom Brand',
      theme: {
        preset: 'dark' as const,
        accentColor: '#ff007f',
        backgroundColor: '#12030e',
        surfaceColor: '#23081c',
        textColor: '#ffffff',
        borderRadius: 'pill' as const,
      },
    },
    {
      id: 'thm_twilight',
      name: 'Twilight Amber',
      theme: { ...DEFAULT_THEME_PRESETS.twilight_amber },
    },
  ];
  assert.equal(isPresetThemeSaved(customAndLegacy, 'twilight_amber'), true);
  assert.equal(isPresetThemeSaved(customAndLegacy, 'dark'), false);

  const mergedAll = addAllPresetThemes(customAndLegacy);
  // 1 custom + 9 built-in presets (including legacy thm_twilight without duplicating twilight_amber)
  assert.equal(mergedAll.length, 10);
  assert.ok(mergedAll.some((t) => t.id === 'thm_custom_studio'));
  for (const presetId of ALL_PRESET_THEME_IDS) {
    assert.equal(isPresetThemeSaved(mergedAll, presetId), true);
  }
  // Idempotent if called again
  assert.equal(addAllPresetThemes(mergedAll).length, 10);

  // 4. Standalone HTML5 export embeds all 9 themes cleanly with scrollable modal container
  const project = createDefaultProject();
  project.gameThemes = addAllPresetThemes(undefined);
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('max-height: 88vh;'));
  assert.ok(html.includes('padding:16px;overflow-y:auto;'));
  assert.ok(html.includes('Twilight Amber'));
  assert.ok(html.includes('Cotton Candy'));
  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.doesNotThrow(() => new Function(scriptMatches[scriptMatches.length - 1][1]));

  // 5. v2.38 changelog entry exists in EN & ID history
  const v238Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.38.0');
  assert.ok(v238Entry);
  assert.ok(v238Entry.title.includes('15 Themes'));
  assert.ok(v238Entry.titleId?.includes('15 Theme'));
});

test('v2.39: Historical changelog entry remains localized in EN & ID', () => {
  const entry = ENGINE_CHANGELOG.find((e) => e.version === '2.39.0');
  assert.ok(entry);
  assert.ok(entry.title.includes('15 Built-In Theme'));
  assert.ok(entry.titleId?.includes('15 Preset Theme'));
});

test('v2.40: Permanently removes 6 legacy themes (neon, forest, ocean, velvet_gold, sunset, sakura) across engine, studio & HTML5 export', () => {
  const removedIds = ['neon', 'forest', 'ocean', 'velvet_gold', 'sunset', 'sakura'] as const;
  assert.equal(ALL_PRESET_THEME_IDS.length, 9);

  for (const deadId of removedIds) {
    assert.equal(ALL_PRESET_THEME_IDS.includes(deadId as never), false);
    assert.equal(deadId in DEFAULT_THEME_PRESETS, false);
    assert.equal(deadId in THEME_PRESET_LABELS, false);
  }

  // Remaining 9 themes all exist cleanly with labels & presets
  for (const presetId of ALL_PRESET_THEME_IDS) {
    assert.ok(DEFAULT_THEME_PRESETS[presetId]);
    assert.ok(THEME_PRESET_LABELS[presetId]);
  }

  // Velvet Noir & Gold removed from Studio Themes too
  assert.equal(STUDIO_THEMES.some((t) => (t.id as string) === 'velvet_gold'), false);
  assert.equal(isValidStudioThemeId('velvet_gold'), false);
  assert.equal(STUDIO_THEMES.length, 7);

  // Standalone HTML5 export does not include removed PRESET_THEMES entries
  const project = createDefaultProject();
  project.gameThemes = addAllPresetThemes(undefined);
  const html = generateStandaloneHtml(project);
  for (const deadId of removedIds) {
    assert.equal(html.includes(`preset:'${deadId}'`), false, `HTML export still had ${deadId}`);
  }
  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.doesNotThrow(() => new Function(scriptMatches[scriptMatches.length - 1][1]));

  // v2.40 changelog remains documented in EN & ID history
  const v240Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.40.0');
  assert.ok(v240Entry);
  assert.ok(v240Entry.title.includes('Removed 6'));
  assert.ok(v240Entry.titleId?.includes('Hapus Total 6'));
});

test('v2.41: Hideable Stat Counter label/subtext (Live Balance), Event Sheet Load Game actions (load_slot & load_auto_save), HTML5 export & changelog', () => {
  const project = createDefaultProject();
  const state = createInitialRuntimeState(project);

  // 1. Event Sheet load_slot returns loadSlotId + optional loadAfterSceneId cleanly
  const loadSlotRes = executeEventActions(
    [{ id: 'a_load_2', type: 'load_slot', slotId: 2, targetSceneId: 'scene_home' }],
    state,
    project,
    [],
  );
  assert.equal(loadSlotRes.loadSlotId, 2);
  assert.equal(loadSlotRes.loadAutoSave, false);
  assert.equal(loadSlotRes.loadAfterSceneId, 'scene_home');

  // Out-of-bounds slot clamps cleanly to 1..6
  const clampedLoadRes = executeEventActions(
    [{ id: 'a_load_99', type: 'load_slot', slotId: 99 }],
    state,
    project,
    [],
  );
  assert.equal(clampedLoadRes.loadSlotId, 6);
  assert.equal(clampedLoadRes.loadAfterSceneId, undefined);

  // 2. Event Sheet load_auto_save returns loadAutoSave + optional targetSceneId cleanly
  const loadAutoRes = executeEventActions(
    [{ id: 'a_load_auto', type: 'load_auto_save', targetSceneId: 'scene_home' }],
    state,
    project,
    [],
  );
  assert.equal(loadAutoRes.loadAutoSave, true);
  assert.equal(loadAutoRes.loadSlotId, undefined);
  assert.equal(loadAutoRes.loadAfterSceneId, 'scene_home');

  // 3. triggerAllEvents propagates loadSlotId and loadAutoSave cleanly
  const loadEvents: GameEvent[] = [
    {
      id: 'ev_load_btn',
      name: 'Load Slot 3',
      enabled: true,
      trigger: { type: 'on_widget_click', widgetId: 'btn_load_game' },
      conditions: [],
      actions: [{ id: 'a_ls3', type: 'load_slot', slotId: 3 }],
    },
  ];
  const trigRes = triggerAllEvents(
    loadEvents,
    [],
    'on_widget_click',
    { widgetId: 'btn_load_game' },
    state,
    project,
  );
  assert.equal(trigRes.loadSlotId, 3);

  // 4. Stat Counter with hidden label & hidden subtext + Event Sheet Load actions export cleanly in HTML5
  project.scenes[0].widgets.push({
    id: 'w_stat_hidden',
    type: 'stat_counter',
    name: 'Hidden Label Counter',
    props: {
      fieldLabel: 'Stat',
      valueExpr: '{{variables.money}}',
      statFormat: 'money',
      statSubtext: 'Live balance',
      showStatLabel: false,
      showStatSubtext: false,
    },
  });
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('p.showStatLabel !== false'));
  assert.ok(html.includes('p.showStatSubtext !== false'));
  assert.ok(html.includes("if (a.type === 'load_slot')"));
  assert.ok(html.includes("if (a.type === 'load_auto_save')"));
  assert.ok(html.includes('"showStatLabel":false'));
  assert.ok(html.includes('"showStatSubtext":false'));
  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.doesNotThrow(() => new Function(scriptMatches[scriptMatches.length - 1][1]));

  // 5. Historical v2.41 changelog remains localized in EN & ID
  const v241Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.41.0');
  assert.ok(v241Entry);
  assert.ok(v241Entry.title.includes('Stat Counter'));
  assert.ok(v241Entry.titleId?.includes('Stat Counter'));
});

test('v2.42: Stat Counter underlay transparency (bgOpacity) fades background across CSS helper, HTML5 export & changelog', () => {
  // 1. Background opacity helper preserves numbers/text by returning background-only colors
  assert.equal(applyBackgroundOpacity('#0f172a', 0), 'transparent');
  assert.equal(applyBackgroundOpacity('#0f172a', 35), 'color-mix(in srgb, #0f172a 35%, transparent)');
  assert.equal(applyBackgroundOpacity('#0f172a', 100), '#0f172a');

  // 2. HTML5 export emits underlay opacity for stat_counter with both custom bgColor and theme default surface
  const project = createDefaultProject();
  project.scenes[0].widgets.push(
    {
      id: 'w_stat_semi',
      type: 'stat_counter',
      name: 'Semi-Transparent Stat',
      props: {
        fieldLabel: 'Cash',
        valueExpr: '2500',
        statFormat: 'money',
        bgOpacity: 35,
      },
    },
    {
      id: 'w_stat_clear',
      type: 'stat_counter',
      name: 'Clear Stat',
      props: {
        fieldLabel: 'Stamina',
        valueExpr: '80',
        bgOpacity: 0,
      },
    },
  );
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('applyBgOpacity(p.bgColor || THEME.surfaceColor, p.bgOpacity)'));
  assert.ok(html.includes('"bgOpacity":35'));
  assert.ok(html.includes('"bgOpacity":0'));
  assert.ok(html.includes('data-bg-opacity="'));
  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.doesNotThrow(() => new Function(scriptMatches[scriptMatches.length - 1][1]));

  // 3. Historical v2.42 changelog remains localized in EN & ID
  const v242Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.42.0');
  assert.ok(v242Entry);
  assert.ok(v242Entry.title.includes('Underlay Transparency'));
  assert.ok(v242Entry.titleId?.includes('Transparansi Underlay'));
});

test('v2.43: Complete Stat Counter underlay removal (showStatUnderlay: false) removes card box, background, border & padding in HTML5 export and bumps v2.43', () => {
  const project = createDefaultProject();
  project.scenes[0].widgets.push({
    id: 'w_stat_borderless',
    type: 'stat_counter',
    name: 'No Underlay Stat',
    props: {
      fieldLabel: 'Points',
      valueExpr: '999',
      statFormat: 'number',
      showStatUnderlay: false,
      bgColor: '#1e293b',
      borderWidth: 2,
      shadow: 'md',
    },
  });

  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('p.showStatUnderlay !== false'));
  assert.ok(html.includes('background:transparent;border:none!important;border-radius:0px;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none;padding:0px;'));
  assert.ok(html.includes('"showStatUnderlay":false'));
  assert.ok(html.includes('data-show-underlay="'));
  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.doesNotThrow(() => new Function(scriptMatches[scriptMatches.length - 1][1]));

  // Historical v2.43 changelog remains localized in EN & ID
  const v243Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.43.0');
  assert.ok(v243Entry);
  assert.ok(v243Entry.title.includes('Underlay Removal'));
  assert.ok(v243Entry.titleId?.includes('Hapus Total Underlay'));
});

test('v2.44: Stat Counter Align (Left/Center/Right) and HBox right/center positioning work across logic helper, HTML5 export & changelog', () => {
  // 1. Pure alignment resolver prioritizes statAlign over textAlign fallback
  assert.equal(resolveStatCounterAlign(undefined, undefined), 'left');
  assert.equal(resolveStatCounterAlign(undefined, 'right'), 'right');
  assert.equal(resolveStatCounterAlign(undefined, 'center'), 'center');
  assert.equal(resolveStatCounterAlign('left', 'right'), 'left');
  assert.equal(resolveStatCounterAlign('right', 'left'), 'right');
  assert.equal(resolveStatCounterAlign('center', undefined), 'center');

  // 2. HTML5 export positions stat_counter inside HBox with margin-left:auto & text-align:right
  const project = createDefaultProject();
  project.scenes[0].widgets.push({
    id: 'w_hbox_stat_align',
    type: 'hbox',
    name: 'Header HBox',
    props: { gap: 12 },
    children: [
      {
        id: 'w_hbox_title',
        type: 'text',
        name: 'Header Title',
        props: { text: 'Stage 1' },
      },
      {
        id: 'w_hbox_stat_right',
        type: 'stat_counter',
        name: 'Right Cash Stat',
        props: {
          fieldLabel: 'Cash',
          valueExpr: '5000',
          statFormat: 'money',
          statAlign: 'right',
        },
      },
    ],
  });

  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('inHbox'));
  assert.ok(html.includes('suppressAutoMl'));
  assert.ok(html.includes('"statAlign":"right"'));
  assert.ok(html.includes('data-stat-align="'));
  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.doesNotThrow(() => new Function(scriptMatches[scriptMatches.length - 1][1]));

  // 3. Historical v2.44 changelog remains localized in EN & ID
  const v244Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.44.0');
  assert.ok(v244Entry);
  assert.ok(v244Entry.title.includes('Stat Counter Align'));
  assert.ok(v244Entry.titleId?.includes('Stat Counter Align'));
});

test('v2.45: Multiple right-aligned widgets inside an HBox group together on the right edge without drifting to center', () => {
  // 1. resolveHboxChildAlign handles button, image, select, and stat_counter consistently
  assert.equal(resolveHboxChildAlign({ type: 'button', props: { buttonAlign: 'right' } }), 'right');
  assert.equal(resolveHboxChildAlign({ type: 'button', props: { buttonAlign: 'right', fullWidth: true } }), 'left');
  assert.equal(resolveHboxChildAlign({ type: 'select', props: { textAlign: 'right' } }), 'right');
  assert.equal(resolveHboxChildAlign({ type: 'select', props: { textAlign: 'right', fullWidth: true } }), 'left');
  assert.equal(resolveHboxChildAlign({ type: 'stat_counter', props: { statAlign: 'right' } }), 'right');
  assert.equal(resolveHboxChildAlign({ type: 'stat_counter', props: { textAlign: 'right' } }), 'right');
  assert.equal(resolveHboxChildAlign({ type: 'image', props: { imageAlign: 'center' } }), 'center');

  // 2. HTML5 export passes suppressAutoMl=true for subsequent right-aligned HBox children (Stat Counter + Dropdown)
  const project = createDefaultProject();
  project.scenes[0].widgets.push({
    id: 'w_hbox_grouped_right',
    type: 'hbox',
    name: 'Leaderboard Header HBox',
    props: { gap: 12 },
    children: [
      { id: 'w_hb_back', type: 'button', name: 'Back', props: { label: '<-' } },
      { id: 'w_hb_title', type: 'text', name: 'Title', props: { text: 'Leaderboard | Acting' } },
      {
        id: 'w_hb_stat',
        type: 'stat_counter',
        name: 'Money',
        props: { valueExpr: '$0', statAlign: 'right', showStatUnderlay: false, showStatLabel: false },
      },
      {
        id: 'w_hb_select',
        type: 'select',
        name: 'Sort Select',
        props: { fieldLabel: 'Poin', textAlign: 'right', options: [{ label: 'Acting', value: 'acting' }] },
      },
    ],
  });

  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('function getHboxChildAlign(c)'));
  assert.ok(html.includes('_hboxSuppressAutoMl = seenRightHbox'));
  assert.ok(html.includes('if (cHtml && getHboxChildAlign(c) === \'right\') seenRightHbox = true;'));
  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.doesNotThrow(() => new Function(scriptMatches[scriptMatches.length - 1][1]));

  // 3. Historical v2.45 changelog remains localized in EN & ID
  const v245Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.45.0');
  assert.ok(v245Entry);
  assert.ok(v245Entry.title.includes('Grouped Right-Aligned'));
  assert.ok(v245Entry.titleId?.includes('Widget Rata Kanan'));
});

test('v2.46: Spacer / Divider supports Vertical orientation & horizontal Width (px) across logic helper, HTML5 export & changelog', () => {
  // 1. Pure helper resolves horizontal defaults, vertical defaults, clamping, and showDivider
  const defH = resolveSpacerConfig(undefined);
  assert.equal(defH.direction, 'horizontal');
  assert.equal(defH.isVertical, false);
  assert.equal(defH.heightPx, 16);
  assert.equal(defH.widthPx, 24);
  assert.equal(defH.showDivider, false);

  const vert = resolveSpacerConfig({
    spacerDirection: 'vertical',
    spacerWidth: 64,
    showDivider: true,
  });
  assert.equal(vert.direction, 'vertical');
  assert.equal(vert.isVertical, true);
  assert.equal(vert.widthPx, 64);
  assert.equal(vert.showDivider, true);

  const clamped = resolveSpacerConfig({
    spacerDirection: 'vertical',
    spacerWidth: 1500,
    spacerHeight: 2,
    showDivider: false,
  });
  assert.equal(clamped.widthPx, 800);
  assert.equal(clamped.heightPx, 4);
  assert.equal(clamped.showDivider, false);

  // 2. Standalone HTML5 export renders vertical spacer width (flex: 0 0 Npx) & optional vertical hairline
  const project = createDefaultProject();
  project.scenes[0].widgets.push({
    id: 'w_hbox_vert_spacer',
    type: 'hbox',
    name: 'Spaced Header HBox',
    props: { gap: 8 },
    children: [
      { id: 'w_sp_txt_l', type: 'text', name: 'Left', props: { text: 'Left Label' } },
      {
        id: 'w_sp_vertical_gap',
        type: 'spacer',
        name: 'Wide Side Spacer',
        props: { spacerDirection: 'vertical', spacerWidth: 64, showDivider: false },
      },
      {
        id: 'w_sp_vertical_line',
        type: 'spacer',
        name: 'Vertical Hairline',
        props: { spacerDirection: 'vertical', spacerWidth: 20, showDivider: true },
      },
      { id: 'w_sp_txt_r', type: 'text', name: 'Right', props: { text: 'Right Label' } },
    ],
  });

  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('data-spacer-direction="vertical"'));
  assert.ok(html.includes('data-spacer-direction="horizontal"'));
  assert.ok(html.includes('"spacerDirection":"vertical"'));
  assert.ok(html.includes('flex:0 0 \'+spW+\'px'));
  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.doesNotThrow(() => new Function(scriptMatches[scriptMatches.length - 1][1]));

  // 3. Historical v2.46 changelog remains localized in EN & ID
  const v246Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.46.0');
  assert.ok(v246Entry);
  assert.ok(v246Entry.title.includes('Vertical Orientation'));
  assert.ok(v246Entry.titleId?.includes('Opsi Vertical'));
});

test('v2.47: Button supports Extra Large (XL) size across helpers, hover scale, HTML5 export & changelog', () => {
  // 1. Pure helpers handle xl preset for regular & icon-only buttons plus hover scaling
  assert.equal(getButtonSizeClasses('xl'), 'px-8 py-4 text-lg');
  assert.equal(getButtonIconOnlyPadClass('sm'), 'p-1.5');
  assert.equal(getButtonIconOnlyPadClass('md'), 'p-2.5');
  assert.equal(getButtonIconOnlyPadClass('lg'), 'p-3.5');
  assert.equal(getButtonIconOnlyPadClass('xl'), 'p-4');

  assert.equal(getButtonHoverScale('xl', 'xl'), 1.09);
  assert.ok(getButtonHoverScale('xl', 'md') < 1);

  // 2. Standalone HTML5 export emits XL padding & 18px font size (and icon-only 18px pad) without syntax errors
  const project = createDefaultProject();
  project.scenes[0].widgets.push(
    {
      id: 'w_btn_xl',
      type: 'button',
      name: 'Hero XL Button',
      props: { label: 'Start Adventure', buttonSize: 'xl', buttonVariant: 'primary' },
    },
    {
      id: 'w_btn_xl_icon',
      type: 'button',
      name: 'Icon XL Button',
      props: {
        label: 'Play',
        buttonSize: 'xl',
        buttonStockIcon: 'play',
        buttonIconOnly: true,
      },
    },
  );

  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('padding:18px 32px;font-size:18px;'));
  assert.ok(html.includes('padding:18px;'));
  assert.ok(html.includes('"buttonSize":"xl"'));
  assert.ok(html.includes('data-button-size="'));
  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.doesNotThrow(() => new Function(scriptMatches[scriptMatches.length - 1][1]));

  // 3. Historical v2.47 changelog remains localized in EN & ID
  const v247Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.47.0');
  assert.ok(v247Entry);
  assert.ok(v247Entry.title.includes('Extra Large (XL)'));
  assert.ok(v247Entry.titleId?.includes('Extra Large (XL)'));
});

test('v2.48: resolveImagePickerSelection handles empty/cleared photos, asset tokens, gallery URLs, uploaded data URLs & v2.48 changelog', () => {
  const assets = [{ id: 'ast_hana' }, { id: 'ast_ren' }];
  const gallery = ['preset:stage', 'preset:concert'];

  // Cleared or empty values resolve cleanly to None ('')
  assert.deepEqual(resolveImagePickerSelection('', assets, gallery), {
    hasImage: false,
    selectValue: '',
    isCustomOrUploaded: false,
  });
  assert.deepEqual(resolveImagePickerSelection('   ', assets, gallery), {
    hasImage: false,
    selectValue: '',
    isCustomOrUploaded: false,
  });

  // Asset tokens & gallery URLs match directly
  assert.deepEqual(resolveImagePickerSelection('asset:ast_hana', assets, gallery), {
    hasImage: true,
    selectValue: 'asset:ast_hana',
    isCustomOrUploaded: false,
  });
  assert.deepEqual(resolveImagePickerSelection('preset:concert', assets, gallery), {
    hasImage: true,
    selectValue: 'preset:concert',
    isCustomOrUploaded: false,
  });

  // Uploaded base64 data URLs resolve to '__custom__' with hasImage: true
  assert.deepEqual(
    resolveImagePickerSelection('data:image/png;base64,iVBORw0KGgo=', assets, gallery),
    {
      hasImage: true,
      selectValue: '__custom__',
      isCustomOrUploaded: true,
    },
  );

  // Historical v2.48 changelog remains localized in EN & ID
  const v248Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.48.0');
  assert.ok(v248Entry);
  assert.ok(v248Entry.title.includes('Clear Photo'));
  assert.ok(v248Entry.titleId?.includes('Hapus/Kosongkan Foto'));
});

test('v2.49: Historical v2.49 changelog retains bilingual EN & ID Upload scroll-fix notes', () => {
  const v249Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.49.0');
  assert.ok(v249Entry);
  assert.ok(v249Entry.title.includes('Scroll-Preserving File Upload'));
  assert.ok(v249Entry.titleId?.includes('Perbaikan Scroll Melompat ke Bawah'));
});

test('v2.50: Historical v2.50 changelog retains bilingual EN & ID Word Wrap notes', () => {
  const v250Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.50.0');
  assert.ok(v250Entry);
  assert.ok(v250Entry.title.includes('Universal Word Wrap Option'));
  assert.ok(v250Entry.titleId?.includes('Opsi Word Wrap Universal'));
});

test('v2.51: Historical v2.51 changelog retains bilingual EN & ID Portrait Fill scroll-fix and resolveStageViewportCssConfig parity', () => {
  const v251Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.51.0');
  assert.ok(v251Entry);
  assert.ok(v251Entry.title.includes('Scrollable Fill'));
  assert.ok(v251Entry.titleId?.includes('Perbaikan Scroll Layar Mode Fill'));

  // 1. Portrait 540x960 Fill config locks html/body to 100% overflow:hidden and bounds #stage-frame for scroll
  const portraitProject = createDefaultProject();
  portraitProject.screenOrientation = 'portrait';
  portraitProject.itchWidth = 540;
  portraitProject.itchHeight = 960;
  portraitProject.exportPolish = {
    ...(portraitProject.exportPolish ?? { splashEnabled: false, aspectRatioMode: '9:16' }),
    aspectRatioMode: '9:16',
    screenScaleMode: 'fill',
  };

  const portFillCfg = resolveGameStageConfig(portraitProject, 'fill');
  assert.equal(portFillCfg.isPortrait, true);
  assert.equal(portFillCfg.width, 540);
  assert.equal(portFillCfg.height, 960);
  assert.equal(portFillCfg.scaleMode, 'fill');

  const fillCss = resolveStageViewportCssConfig(portFillCfg);
  assert.ok(fillCss.htmlCss.includes('height: 100%'));
  assert.ok(fillCss.htmlCss.includes('overflow: hidden'));
  assert.ok(fillCss.bodyCss.includes('overflow: hidden'));
  assert.ok(fillCss.bodyCss.includes('flex-direction: column'));
  assert.ok(fillCss.frameCss.includes('height: 100%'));
  assert.ok(fillCss.frameCss.includes('max-height: 100%'));
  assert.ok(fillCss.frameCss.includes('min-height: 0'));
  assert.ok(fillCss.frameCss.includes('overflow-y: auto'));

  const fitCss = resolveStageViewportCssConfig(resolveGameStageConfig(portraitProject, 'fit'));
  assert.ok(fitCss.frameCss.includes('max-height: calc(100vh - 32px)'));
  assert.ok(fitCss.frameCss.includes('overflow-y: auto'));

  // 2. Generated standalone HTML supports dynamic switching between Fit Window & Fill (Full Screen) inside portrait iframes
  const html = generateStandaloneHtml(portraitProject);
  assert.ok(html.includes("document.documentElement.style.height = '100%';"));
  assert.ok(html.includes("root.style.maxHeight = '100%';"));
  assert.ok(html.includes("root.style.overflowY = 'auto';"));
  assert.ok(html.includes('#stage-frame { touch-action: pan-x pan-y; }'));
  assert.ok(html.includes('flex-shrink:0;display:flex;flex-direction:column;gap:16px;'));

  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(scriptMatches.length >= 1);
  assert.doesNotThrow(() => new Function(scriptMatches[scriptMatches.length - 1][1]));
});

test('v2.50: resolveTextWrapConfig & resolveTextWrapClass handle wrap, break_all, nowrap, undefined, and container mode', () => {
  const dflt = resolveTextWrapConfig(undefined);
  assert.equal(dflt.mode, 'default');
  assert.equal(dflt.isCustom, false);
  assert.equal(dflt.cssProps.whiteSpace, undefined);
  assert.equal(resolveTextWrapClass(undefined), 'truncate');
  assert.equal(resolveTextWrapClass(undefined, 'whitespace-normal'), 'whitespace-normal');

  const wrapLeaf = resolveTextWrapConfig('wrap');
  assert.equal(wrapLeaf.mode, 'wrap');
  assert.equal(wrapLeaf.isWrap, true);
  assert.equal(wrapLeaf.cssProps.whiteSpace, 'normal');
  assert.equal(wrapLeaf.cssProps.overflowWrap, 'break-word');
  assert.equal(wrapLeaf.cssProps.wordBreak, 'normal');
  assert.equal(wrapLeaf.inlineCssText, 'white-space:normal;overflow-wrap:break-word;word-break:normal;');
  assert.equal(resolveTextWrapClass('wrap'), 'whitespace-normal break-words');

  const breakAllLeaf = resolveTextWrapConfig('break_all');
  assert.equal(breakAllLeaf.mode, 'break_all');
  assert.equal(breakAllLeaf.isBreakAll, true);
  assert.equal(breakAllLeaf.cssProps.whiteSpace, 'normal');
  assert.equal(breakAllLeaf.cssProps.overflowWrap, 'anywhere');
  assert.equal(breakAllLeaf.cssProps.wordBreak, 'break-word');
  assert.equal(resolveTextWrapClass('break_all'), 'whitespace-normal break-all');

  const nowrapLeaf = resolveTextWrapConfig('nowrap');
  assert.equal(nowrapLeaf.mode, 'nowrap');
  assert.equal(nowrapLeaf.isNoWrap, true);
  assert.equal(nowrapLeaf.cssProps.whiteSpace, 'nowrap');
  assert.equal(nowrapLeaf.cssProps.overflow, 'hidden');
  assert.equal(nowrapLeaf.cssProps.textOverflow, 'ellipsis');
  assert.equal(resolveTextWrapClass('nowrap'), 'truncate whitespace-nowrap');

  const nowrapCont = resolveTextWrapConfig('nowrap', { isContainer: true });
  assert.equal(nowrapCont.cssProps.whiteSpace, 'nowrap');
  assert.equal(nowrapCont.cssProps.overflow, undefined);
  assert.equal(nowrapCont.cssProps.textOverflow, undefined);

  assert.equal(isContainerWidget('panel'), true);
  assert.equal(isContainerWidget('vbox'), true);
  assert.equal(isContainerWidget('hbox'), true);
  assert.equal(isContainerWidget('grid'), true);
  assert.equal(isContainerWidget('tabs'), true);
  assert.equal(isContainerWidget('modal'), true);
  assert.equal(isContainerWidget('scroll_box'), true);
  assert.equal(isContainerWidget('banner'), true);
  assert.equal(isContainerWidget('text'), false);
  assert.equal(isContainerWidget('button'), false);
});

test('v2.50: generateStandaloneHtml emits valid JS and wires textWrap inheritance, button/stat wrapping, and AutoFit wrap handling', () => {
  const proj = createDefaultProject();
  proj.data.arrays.items = [
    { id: 'it1', name: 'SuperLongUnbrokenItemTitleForWrapTesting', desc: 'Detailed multi-line description inside a panel' },
  ];
  const scene = proj.scenes[0];
  scene.widgets.push({
    id: 'panel_wrap_test',
    type: 'panel',
    name: 'Wrap Panel',
    props: { textWrap: 'wrap', padding: 12 },
    children: [
      { id: 'txt_inherited', type: 'text', name: 'Inherited Text', props: { text: 'Inherited wrapped text inside panel' } },
      { id: 'txt_break_all', type: 'text', name: 'Break All Text', props: { text: 'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW', textWrap: 'break_all' } },
      { id: 'btn_wrap', type: 'button', name: 'Wrap Button', props: { label: 'Very Long Wrapped Button Label Inside Panel' } },
      { id: 'stat_nowrap', type: 'stat_counter', name: 'Nowrap Stat', props: { fieldLabel: 'Score', valueExpr: '100', textWrap: 'nowrap' } },
      {
        id: 'dl_wrap',
        type: 'data_list',
        name: 'Wrapped List',
        props: { dataSource: 'arrays.items', itemTitleKey: 'name', itemSubtitleKey: 'desc', itemLayout: 'card' },
      },
      {
        id: 'dt_wrap',
        type: 'data_table',
        name: 'Wrapped Table',
        props: {
          dataSource: 'arrays.items',
          tableColumns: [
            { key: 'name', label: 'Name' },
            { key: 'desc', label: 'Description' },
          ],
        },
      },
    ],
  });

  const html = generateStandaloneHtml(proj);
  assert.ok(html.includes('function textWrapCss('));
  assert.ok(html.includes('data-text-wrap='));
  assert.ok(html.includes('data-autofit-wrapped'));
  assert.ok(html.includes('[data-text-wrap="wrap"] .sc-wrap-text'));
  assert.ok(html.includes('[data-text-wrap="break_all"] .sc-wrap-text'));
  assert.ok(html.includes('[data-text-wrap="nowrap"] .sc-wrap-text'));

  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(scriptMatches.length >= 1);
  assert.doesNotThrow(() => new Function(scriptMatches[scriptMatches.length - 1][1]));
});

test('v2.52: Variable-bound Data List Columns, separated Screen Resolution (540p-2K) vs Screen Scaling, HTML5 export parity & changelog', () => {
  const entry252 = ENGINE_CHANGELOG.find((e) => e.version === '2.52.0');
  assert.ok(entry252);
  assert.ok(entry252.title.includes('Variable Data List Columns'));
  assert.ok(entry252.titleId?.includes('Variable Column'));

  // 1. Dynamic Card Columns validation, parsing & runtime variable resolution
  assert.equal(isValidCardColumnsPreset(3), true);
  assert.equal(isValidCardColumnsPreset('4'), true);
  assert.equal(isValidCardColumnsPreset(7), true);
  assert.equal(isValidCardColumnsPreset('9'), true);
  assert.equal(isValidCardColumnsPreset(10), false);
  assert.equal(isValidCardColumnsPreset('{{variables.listCols}}'), false);

  assert.equal(isDynamicCardColumnsExpr('{{variables.listCols}}'), true);
  assert.equal(isDynamicCardColumnsExpr('variables.listCols'), true);
  assert.equal(isDynamicCardColumnsExpr('3'), false);
  assert.equal(isDynamicCardColumnsExpr('9'), false);
  assert.equal(isDynamicCardColumnsExpr(3), false);

  assert.equal(parseColumnCountValue(3), 3);
  assert.equal(parseColumnCountValue('4 Columns'), 4);
  assert.equal(parseColumnCountValue('9'), 9);
  assert.equal(parseColumnCountValue('12'), 9);
  assert.equal(parseColumnCountValue('0'), undefined);
  assert.equal(parseColumnCountValue('abc'), undefined);

  const project = createDefaultProject();
  project.data.variables.listCols = 3;
  const state = createInitialRuntimeState(project);
  assert.equal(resolveDynamicCardColumns('{{variables.listCols}}', state, project), 3);
  assert.equal(resolveDynamicCardColumns('variables.listCols', state, project), 3);
  assert.equal(resolveDynamicCardColumnsFromData('{{variables.listCols}}', project.data), 3);

  // When a Dropdown updates variables.listCols from 3 -> 1, resolveEffectiveListColumns tracks the live variable even with 'row' layout
  assert.equal(resolveEffectiveListColumns('row', '{{variables.listCols}}', undefined, undefined, 6, false, 3), 3);
  state.data.variables.listCols = '1 Column';
  const updatedDynCols = resolveDynamicCardColumns('{{variables.listCols}}', state, project);
  assert.equal(updatedDynCols, 1);
  assert.equal(resolveEffectiveListColumns('card', '{{variables.listCols}}', undefined, undefined, 6, false, updatedDynCols), 1);
  assert.equal(coerceWidgetPropOverride('itemColumns', '5'), 5);

  // Event action set_widget_prop -> itemColumns supports variable template resolution
  state.data.variables.chosenCols = 4;
  const evState = executeEventActions(
    [
      {
        id: 'act_cols',
        type: 'set_widget_prop',
        targetWidgetId: 'list_roster',
        propName: 'itemColumns',
        propValueExpr: '{{variables.chosenCols}}',
      },
    ],
    state,
    project,
    [],
  ).nextState;
  assert.equal(evState.widgetOverrides['list_roster']?.itemColumns, 4);

  // 2. Screen Resolution (Landscape + Portrait 540p, 720p, 1080p, 2K) is cleanly separated from Screen Scaling (Fit, Fill, Stretch, Exact Virtual Scale)
  assert.deepEqual(
    SCREEN_RESOLUTION_OPTIONS.map((o) => o.value),
    ['960x540', '1280x720', '1920x1080', '2560x1440', '540x960', '720x1280', '1080x1920', '1440x2560'],
  );
  assert.deepEqual(
    SCREEN_SCALE_MODE_OPTIONS.map((o) => o.value),
    ['fit', 'fill', 'stretch', 'scale'],
  );

  assert.equal(state.settings.resolution, '1280x720');
  assert.equal(state.settings.screenScaleMode, 'fit');

  const legProject = createDefaultProject();
  legProject.defaultSettings.resolution = 'fill' as never;
  legProject.exportPolish = { ...(legProject.exportPolish ?? { splashEnabled: false, aspectRatioMode: 'responsive' }), screenScaleMode: undefined };
  assert.equal(resolveBaselineResolutionPreset(legProject), '1280x720');
  assert.equal(resolveInitialScreenScaleMode(legProject), 'fill');

  // Landscape preset + separated scaleMode
  const cfg1080Fill = resolveGameStageConfig(project, '1920x1080', 'fill');
  assert.equal(cfg1080Fill.width, 1920);
  assert.equal(cfg1080Fill.height, 1080);
  assert.equal(cfg1080Fill.scaleMode, 'fill');

  const cfg2kScale = resolveGameStageConfig(project, '2560x1440', 'scale');
  assert.equal(cfg2kScale.width, 2560);
  assert.equal(cfg2kScale.height, 1440);
  assert.equal(cfg2kScale.scaleMode, 'scale');

  // Explicit portrait preset resolves portrait dimensions cleanly while preserving independent scaleMode
  const portraitProject = createDefaultProject();
  portraitProject.screenOrientation = 'portrait';
  portraitProject.itchWidth = 540;
  portraitProject.itchHeight = 960;
  const port1080Stretch = resolveGameStageConfig(portraitProject, '1080x1920', 'stretch');
  assert.equal(port1080Stretch.width, 1080);
  assert.equal(port1080Stretch.height, 1920);
  assert.equal(port1080Stretch.scaleMode, 'stretch');
  assert.equal(port1080Stretch.isPortrait, true);

  // 3. Standalone HTML5 export separates __a11y_res & __a11y_scale and supports dynamic itemColumns
  project.scenes[0].widgets.push({
    id: 'dl_dyn_cols',
    type: 'data_list',
    name: 'Dynamic Columns List',
    props: {
      dataSource: 'arrays.playerGroup',
      itemLayout: 'card',
      itemColumns: '{{variables.listCols}}',
      itemTitleKey: 'name',
    },
  });
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes("renderedSelectConfigs['__a11y_res']"));
  assert.ok(html.includes("renderedSelectConfigs['__a11y_scale']"));
  assert.ok(html.includes('data-sc-select-trigger="__a11y_scale"'));
  assert.ok(html.includes('data-a11y-scale="1"'));
  assert.ok(html.includes("['960x540','540p Landscape (960 × 540)','Landscape']"));
  assert.ok(html.includes("['540x960','540p Portrait (540 × 960)','Portrait']"));
  assert.ok(html.includes("['2560x1440','2K Landscape (2560 × 1440)','Landscape']"));
  assert.ok(html.includes("['1440x2560','2K Portrait (1440 × 2560)','Portrait']"));
  assert.ok(html.includes('function parseColCount('));
  assert.ok(html.includes('function resolveCardColumns('));
  assert.ok(html.includes('resolveListCols('));

  const htmlScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(htmlScripts.length >= 1);
  assert.doesNotThrow(() => new Function(htmlScripts[htmlScripts.length - 1][1]));
});

test('v2.53: Sticky On-Top widgets on scroll + Desktop UI & Font Zoom in Reading Controls & HTML5 export', () => {
  const v253Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.53.0');
  assert.ok(v253Entry);
  assert.ok(v253Entry.title.includes('Sticky On-Top Widgets'));
  assert.ok(v253Entry.titleId?.includes('On Top'));

  // 1. Desktop UI & Font Zoom helpers stay isolated from mobile (return 1x on mobile) & clamp cleanly
  assert.equal(resolveEffectiveDesktopUiZoom(true, '1.50'), 1);
  assert.equal(resolveEffectiveDesktopUiZoom(false, undefined), 1);
  assert.equal(resolveEffectiveDesktopUiZoom(false, '1'), 1);
  assert.equal(resolveEffectiveDesktopUiZoom(false, '1.40'), 1.4);
  assert.equal(resolveEffectiveDesktopUiZoom(false, '0.80'), 0.8);
  assert.equal(resolveEffectiveDesktopUiZoom(false, '0.2'), 0.75);
  assert.equal(resolveEffectiveDesktopUiZoom(false, '5.0'), 2.5);
  assert.equal(resolveEffectiveMobileUiZoom(1920, false, '1.65'), 1);

  const defDeskSlider = getDesktopUiScaleSliderState('1');
  assert.equal(defDeskSlider.isDefault, true);
  assert.equal(defDeskSlider.value, 1);
  assert.equal(defDeskSlider.displayLabel, '1.00× (Default)');

  const customDeskSlider = getDesktopUiScaleSliderState('1.35');
  assert.equal(customDeskSlider.isDefault, false);
  assert.equal(customDeskSlider.value, 1.35);
  assert.equal(customDeskSlider.displayLabel, '1.35×');

  // 2. Sticky widget style & offset helpers handle top, bottom, overrides, and exclude HBox / horizontal scroll
  assert.equal(normalizeStickyOffsetPx(-10), 0);
  assert.equal(normalizeStickyOffsetPx(12.6), 13);
  assert.equal(normalizeStickyOffsetPx(999), 120);

  assert.equal(resolveStickyWidgetStyle({ stickyPosition: 'none' }), undefined);
  assert.deepEqual(resolveStickyWidgetStyle({ stickyPosition: 'top', stickyOffsetPx: 8 }), {
    position: 'sticky',
    top: '8px',
    zIndex: 40,
  });
  assert.deepEqual(
    resolveStickyWidgetStyle({ stickyPosition: 'top' }, { stickyPosition: 'bottom', stickyOffsetPx: 12 }),
    { position: 'sticky', bottom: '12px', zIndex: 40 },
  );
  assert.equal(resolveStickyWidgetStyle({ stickyPosition: 'top' }, undefined, { inHbox: true }), undefined);
  assert.equal(resolveStickyWidgetStyle({ stickyPosition: 'top' }, undefined, { horizontalScroll: true }), undefined);
  assert.equal(resolveStickyWidgetCssText({ stickyPosition: 'top', stickyOffsetPx: 6 }), 'position:sticky;top:6px;z-index:40;');

  // 3. Project exportPolish desktopUiScale seeds createInitialRuntimeState & HTML5 export
  const project = createDefaultProject();
  project.exportPolish = {
    ...(project.exportPolish ?? { splashEnabled: false, aspectRatioMode: 'responsive' }),
    desktopUiScale: '1.35',
    mobileUiScale: '1.55',
    screenScaleMode: 'fit',
  };
  const initState = createInitialRuntimeState(project);
  assert.equal(initState.settings.desktopUiScale, '1.35');
  assert.equal(initState.settings.mobileUiScale, '1.55');

  project.scenes[0].widgets.unshift({
    id: 'w_sticky_hud',
    type: 'panel',
    name: 'Sticky HUD Bar',
    props: {
      surface: 'white',
      stickyPosition: 'top',
      stickyOffsetPx: 6,
    },
    children: [],
  });
  project.scenes[0].widgets.push({
    id: 'w_rc_test',
    type: 'reading_controls',
    name: 'Reading Settings',
    props: {},
  });

  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('data-a11y-deskscale="1"'));
  assert.ok(html.includes('data-a11y-mobscale="1"'));
  assert.ok(html.includes('data-a11y-deskscale-reset="1"'));
  assert.ok(html.includes('deskZoom'));
  assert.ok(html.includes('data-desktop-zoom='));
  assert.ok(html.includes('data-sticky-position="'));
  assert.ok(html.includes('position:sticky;'));
  assert.ok(html.includes('overflow:clip;'));

  const htmlScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(htmlScripts.length >= 1);
  assert.doesNotThrow(() => new Function(htmlScripts[htmlScripts.length - 1][1]));
});

test('v2.54–v2.57: Slide-Out Sidebar Drawer, topmost Dropdown popup z-index, and 9-column Card Layout Style across helpers, events, and HTML5 export', () => {
  assert.ok(ENGINE_CHANGELOG.some((e) => e.version === '2.57.0' && e.title.includes('9 Columns') && (e.titleId ?? '').includes('9 Kolom')));
  assert.ok(ENGINE_CHANGELOG.some((e) => e.version === '2.56.0' && e.title.includes('Dropdown') && (e.titleId ?? '').includes('Dropdown')));
  assert.ok(ENGINE_CHANGELOG.some((e) => e.version === '2.55.0' && e.title.includes('Sidebar') && (e.titleId ?? '').includes('Sidebar')));

  // v2.57: 7–9 columns across pure helpers, alignment layout, and widget prop overrides
  assert.equal(coerceWidgetPropOverride('itemColumns', '7'), 7);
  assert.equal(coerceWidgetPropOverride('itemColumns', '9'), 9);
  assert.equal(coerceWidgetPropOverride('itemColumns', '15'), 9);
  assert.equal(resolveEffectiveListColumns('portrait_card', 9, undefined, undefined), 9);
  assert.equal(resolveEffectiveListColumns('card', 4, undefined, '8'), 8);
  const align9 = getDataListAlignLayout(9, 12, 'left');
  assert.equal(align9.containerStyle.gridTemplateColumns, 'repeat(9, minmax(0, 1fr))');
  const align9Center = getDataListAlignLayout(9, 12, 'center');
  assert.equal(align9Center.itemStyle.maxWidth, 'calc((100% - 96px) / 9)');

  // 1. Container registration & catalog template
  assert.equal(isContainerWidget('sidebar'), true);
  const tpl = WIDGET_CATALOG.find((w) => w.type === 'sidebar');
  assert.ok(tpl);
  assert.equal(tpl.isContainer, true);
  assert.equal(tpl.category, 'Containers');
  const created = tpl.create();
  assert.equal(created.type, 'sidebar');
  assert.equal(created.props.sidebarSide, 'left');
  assert.equal(created.props.sidebarWidth, 300);
  assert.equal(created.props.sidebarShowTrigger, true);
  assert.equal(created.props.sidebarBackdrop, true);
  assert.ok((created.children ?? []).length >= 1);

  // 2. Pure Sidebar helpers (left/right, width clamping, open state)
  assert.equal(resolveSidebarSide(undefined), 'left');
  assert.equal(resolveSidebarSide('left'), 'left');
  assert.equal(resolveSidebarSide('right'), 'right');
  assert.equal(normalizeSidebarWidth(undefined), 300);
  assert.equal(normalizeSidebarWidth(100), 200);
  assert.equal(normalizeSidebarWidth(900), 600);
  assert.equal(normalizeSidebarWidth(360.4), 360);

  assert.equal(resolveSidebarOpenState('sb_1', undefined, false), false);
  assert.equal(resolveSidebarOpenState('sb_1', undefined, true), true);
  assert.equal(resolveSidebarOpenState('sb_1', { sb_1: false }, true), false);
  assert.equal(resolveSidebarOpenState('sb_1', { sb_1: true }, false), true);

  const leftCfg = resolveSidebarLayoutConfig({ sidebarSide: 'left', sidebarWidth: 280 });
  assert.equal(leftCfg.side, 'left');
  assert.equal(leftCfg.widthPx, 280);
  assert.equal(leftCfg.justifyClass, 'justify-start');
  assert.equal(leftCfg.justifyCss, 'flex-start');
  assert.equal(leftCfg.animClass, 'sc-anim-sidebar-left');
  assert.equal(leftCfg.borderEdge, 'right');

  const rightCfg = resolveSidebarLayoutConfig({
    sidebarSide: 'right',
    sidebarWidth: 420,
    sidebarShowTrigger: false,
    sidebarBackdrop: false,
  });
  assert.equal(rightCfg.side, 'right');
  assert.equal(rightCfg.widthPx, 420);
  assert.equal(rightCfg.showTrigger, false);
  assert.equal(rightCfg.showBackdrop, false);
  assert.equal(rightCfg.justifyClass, 'justify-end');
  assert.equal(rightCfg.justifyCss, 'flex-end');
  assert.equal(rightCfg.animClass, 'sc-anim-sidebar-right');
  assert.equal(rightCfg.borderEdge, 'left');

  // 3. Event Sheet execution (open_sidebar, close_sidebar, toggle_sidebar) & action trace summary
  const project = createDefaultProject();
  project.scenes[0].widgets.push(
    {
      id: 'sb_left',
      type: 'sidebar',
      name: 'Left Nav Sidebar',
      props: {
        sidebarSide: 'left',
        sidebarTitle: 'Left Menu',
        sidebarWidth: 300,
        sidebarShowTrigger: true,
        sidebarTriggerLabel: 'Open Left',
        sidebarBackdrop: true,
        openByDefault: false,
      },
      children: [
        { id: 'sb_left_txt', type: 'text', name: 'Left Item', props: { text: 'Left Drawer Content', visible: true } },
      ],
    },
    {
      id: 'sb_right',
      type: 'sidebar',
      name: 'Right Info Sidebar',
      props: {
        sidebarSide: 'right',
        sidebarTitle: 'Right Drawer',
        sidebarWidth: 340,
        sidebarShowTrigger: true,
        sidebarTriggerLabel: 'Open Right',
        sidebarBackdrop: true,
        openByDefault: true,
      },
      children: [
        { id: 'sb_right_txt', type: 'text', name: 'Right Item', props: { text: 'Right Drawer Content', visible: true } },
      ],
    },
  );

  let st = createInitialRuntimeState(project);
  assert.deepEqual(st.openSidebars, {});

  st = executeEventActions([{ id: 'e1', type: 'open_sidebar', targetWidgetId: 'sb_left' }], st, project, project.scenes[0].events).nextState;
  assert.equal(st.openSidebars?.sb_left, true);

  st = executeEventActions([{ id: 'e2', type: 'close_sidebar', targetWidgetId: 'sb_left' }], st, project, project.scenes[0].events).nextState;
  assert.equal(st.openSidebars?.sb_left, false);

  st = executeEventActions([{ id: 'e3', type: 'toggle_sidebar', targetWidgetId: 'sb_right' }], st, project, project.scenes[0].events).nextState;
  assert.equal(st.openSidebars?.sb_right, false);
  st = executeEventActions([{ id: 'e4', type: 'toggle_sidebar', targetWidgetId: 'sb_right' }], st, project, project.scenes[0].events).nextState;
  assert.equal(st.openSidebars?.sb_right, true);

  // 4. Standalone HTML5 export parity & valid JS (Sidebar anchored strictly inside #stage-frame)
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('#stage-frame { position: relative; isolation: isolate;'));
  assert.ok(html.includes('.sc-select-backdrop') && html.includes('z-index: 10020'));
  assert.ok(html.includes('.sc-sidebar-stage-anchor'));
  assert.ok(html.includes('--sc-stage-h'));
  assert.ok(html.includes('.sidebar-backdrop'));
  assert.ok(html.includes('.sidebar-panel.side-left'));
  assert.ok(html.includes('.sidebar-panel.side-right'));
  assert.ok(html.includes('sc-anim-sidebar-left'));
  assert.ok(html.includes('sc-anim-sidebar-right'));
  assert.ok(html.includes('data-toggle-sidebar='));
  assert.ok(html.includes('data-close-sidebar='));
  assert.ok(html.includes("a.type === 'open_sidebar'"));
  assert.ok(html.includes("a.type === 'close_sidebar'"));
  assert.ok(html.includes("a.type === 'toggle_sidebar'"));

  assert.ok(html.includes('resolveListCols(4, 1, 9)'));
  assert.ok(html.includes('Math.min(9, Number(cols) || 1)'));
  assert.ok(html.includes('/^[1-9]$/'));

  const htmlScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(htmlScripts.length >= 1);
  assert.doesNotThrow(() => new Function(htmlScripts[htmlScripts.length - 1][1]));
});

test('v2.58: Desktop/Landscape and Mobile/Portrait Event Sheet conditions, viewport detection, and HTML5 export parity', () => {
  // 1. Changelog entry exists in EN & ID
  const entry258 = ENGINE_CHANGELOG.find((e) => e.version === '2.58.0');
  assert.ok(entry258, 'v2.58 changelog entry should exist');
  assert.ok(entry258.title.includes('Desktop / Landscape') && entry258.title.includes('Mobile / Portrait'));
  assert.ok((entry258.titleId ?? '').includes('Desktop / Landscape') && (entry258.titleId ?? '').includes('Mobile / Portrait'));

  // 2. Pure viewport operator and mode detection helpers
  assert.equal(isViewportConditionOperator('is_desktop_landscape'), true);
  assert.equal(isViewportConditionOperator('is_mobile_portrait'), true);
  assert.equal(isViewportConditionOperator('equals'), false);

  assert.equal(resolveRuntimeViewportMode({ width: 1440, height: 900 }), 'desktop_landscape');
  assert.equal(resolveRuntimeViewportMode({ width: 1280, height: 720, previewFrame: 'itch_1280' }), 'desktop_landscape');
  assert.equal(resolveRuntimeViewportMode({ width: 844, height: 390 }), 'desktop_landscape');
  assert.equal(resolveRuntimeViewportMode({ width: 390, height: 844, isRotatedLandscape: true }), 'desktop_landscape');

  assert.equal(resolveRuntimeViewportMode({ width: 390, height: 844 }), 'mobile_portrait');
  assert.equal(resolveRuntimeViewportMode({ width: 540, height: 960 }), 'mobile_portrait');
  assert.equal(resolveRuntimeViewportMode({ width: 1440, height: 900, previewFrame: 'mobile' }), 'mobile_portrait');
  assert.equal(resolveRuntimeViewportMode({ width: 1440, height: 900, previewFrame: 'portrait' }), 'mobile_portrait');
  assert.equal(
    resolveRuntimeViewportMode({ width: 1440, height: 900, previewFrame: 'original', stageOrientation: 'portrait', scaleMode: 'fit' }),
    'mobile_portrait',
  );
  assert.equal(
    resolveRuntimeViewportMode({ width: 1440, height: 900, previewFrame: 'original', stageOrientation: 'portrait', scaleMode: 'fill' }),
    'desktop_landscape',
  );

  // 3. Condition evaluation & Event Sheet branching on Desktop/Landscape vs Mobile/Portrait
  const project = createDefaultProject();
  project.screenOrientation = 'landscape';
  project.scenes[0].events.push(
    {
      id: 'ev_desktop',
      name: 'Apply Desktop Layout',
      enabled: true,
      trigger: { type: 'on_scene_start' },
      conditions: [
        { id: 'c_desk', leftPath: 'system.viewport', operator: 'is_desktop_landscape', rightValue: '' },
      ],
      actions: [
        { id: 'a_desk_1', type: 'set_value', targetPath: 'variables.layoutMode', valueExpr: 'DESKTOP_MODE' },
        { id: 'a_desk_2', type: 'set_value', targetPath: 'variables.listCols', valueExpr: '6' },
      ],
    },
    {
      id: 'ev_mobile',
      name: 'Apply Mobile Portrait Layout',
      enabled: true,
      trigger: { type: 'on_scene_start' },
      conditions: [
        { id: 'c_mob', leftPath: 'system.viewport', operator: 'is_mobile_portrait', rightValue: '' },
      ],
      actions: [
        { id: 'a_mob_1', type: 'set_value', targetPath: 'variables.layoutMode', valueExpr: 'MOBILE_PORTRAIT_MODE' },
        { id: 'a_mob_2', type: 'set_value', targetPath: 'variables.listCols', valueExpr: '2' },
      ],
    },
  );

  const desktopState = createInitialRuntimeState(project);
  desktopState.viewportMode = 'desktop_landscape';
  assert.equal(getStateViewportMode(desktopState, project), 'desktop_landscape');
  assert.equal(resolvePathValue('system.viewport', desktopState, project), 'desktop_landscape');
  assert.equal(
    evaluateSingleCondition({ leftPath: '', operator: 'is_desktop_landscape', rightValue: '' }, desktopState, project),
    true,
  );
  assert.equal(
    evaluateSingleCondition({ leftPath: '', operator: 'is_mobile_portrait', rightValue: '' }, desktopState, project),
    false,
  );

  const deskRes = triggerAllEvents(
    project.scenes[0].events,
    project.globalEvents,
    'on_scene_start',
    {},
    desktopState,
    project,
  );
  assert.equal(deskRes.nextState.data.variables.layoutMode, 'DESKTOP_MODE');
  assert.equal(String(deskRes.nextState.data.variables.listCols), '6');

  const mobileState = createInitialRuntimeState(project);
  mobileState.viewportMode = 'mobile_portrait';
  assert.equal(getStateViewportMode(mobileState, project), 'mobile_portrait');
  assert.equal(resolvePathValue('system.viewport', mobileState, project), 'mobile_portrait');
  assert.equal(
    evaluateSingleCondition({ leftPath: '', operator: 'is_desktop_landscape', rightValue: '' }, mobileState, project),
    false,
  );
  assert.equal(
    evaluateSingleCondition({ leftPath: '', operator: 'is_mobile_portrait', rightValue: '' }, mobileState, project),
    true,
  );

  const mobRes = triggerAllEvents(
    project.scenes[0].events,
    project.globalEvents,
    'on_scene_start',
    {},
    mobileState,
    project,
  );
  assert.equal(mobRes.nextState.data.variables.layoutMode, 'MOBILE_PORTRAIT_MODE');
  assert.equal(String(mobRes.nextState.data.variables.listCols), '2');

  // 4. Standalone HTML5 export parity & valid emitted JS
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('function getRuntimeViewportMode()'));
  assert.ok(html.includes("if (c === 'system.viewport') return getRuntimeViewportMode();"));
  assert.ok(html.includes("if (c.operator === 'is_desktop_landscape') return getRuntimeViewportMode() === 'desktop_landscape';"));
  assert.ok(html.includes("if (c.operator === 'is_mobile_portrait') return getRuntimeViewportMode() === 'mobile_portrait';"));
  assert.ok(html.includes("root.setAttribute('data-viewport-mode', getRuntimeViewportMode());"));
  assert.ok(html.includes('let lastViewportMode = getRuntimeViewportMode();'));

  const htmlScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(htmlScripts.length >= 1);
  assert.doesNotThrow(() => new Function(htmlScripts[htmlScripts.length - 1][1]));
});

test('v2.59: Foldable / Collapsible Container, dynamic variable-backed Sidebar Width, and HTML5 export parity', () => {
  // 1. Changelog entry exists in EN & ID
  const entry259 = ENGINE_CHANGELOG.find((e) => e.version === '2.59.0');
  assert.ok(entry259, 'v2.59 changelog entry should exist');
  assert.ok(entry259.title.includes('Collapsible') && entry259.title.includes('Sidebar Width'));
  assert.ok((entry259.titleId ?? '').includes('Collapsible') && (entry259.titleId ?? '').includes('Sidebar'));

  // 2. Collapsible container registration & config helpers
  assert.equal(isContainerWidget('collapsible'), true);
  const foldTemplate = WIDGET_CATALOG.find((t) => t.type === 'collapsible');
  assert.ok(foldTemplate, 'WIDGET_CATALOG should include collapsible');
  assert.equal(foldTemplate.category, 'Containers');
  assert.deepEqual(
    resolveCollapsibleConfig({ collapsibleTitle: 'Inventory', collapsibleSubtitle: 'Items', collapsibleDefaultOpen: false }),
    { title: 'Inventory', subtitle: 'Items', defaultOpen: false, gap: 10, padding: 14 },
  );
  assert.deepEqual(resolveCollapsibleConfig({}, 'Fallback Title'), {
    title: 'Fallback Title',
    subtitle: '',
    defaultOpen: true,
    gap: 10,
    padding: 14,
  });
  assert.equal(resolveCollapsibleOpenState('fold_1', undefined, true), true);
  assert.equal(resolveCollapsibleOpenState('fold_1', undefined, false), false);
  assert.equal(resolveCollapsibleOpenState('fold_1', { fold_1: false }, true), false);
  assert.equal(resolveCollapsibleOpenState('fold_1', { fold_1: true }, false), true);

  // 3. Dynamic Sidebar Width helpers (px strings, variables, templates, clamp 200..600)
  assert.equal(normalizeSidebarWidth('420px', 300), 420);
  assert.equal(normalizeSidebarWidth('120px', 300), 200);
  assert.equal(normalizeSidebarWidth('999px', 300), 600);
  assert.equal(isDynamicSidebarWidthExpr(320), false);
  assert.equal(isDynamicSidebarWidthExpr('320'), false);
  assert.equal(isDynamicSidebarWidthExpr('320px'), false);
  assert.equal(isDynamicSidebarWidthExpr('{{variables.sidebarWidth}}'), true);
  assert.equal(isDynamicSidebarWidthExpr('variables.sidebarWidth'), true);

  const project = createDefaultProject();
  project.data.variables.sidebarWidth = 440;
  project.scenes[0].widgets.push(
    {
      id: 'w_sidebar_dyn',
      type: 'sidebar',
      name: 'Dynamic Sidebar',
      props: {
        sidebarSide: 'right',
        sidebarWidth: '{{variables.sidebarWidth}}',
        sidebarTitle: 'Settings',
      },
      children: [
        {
          id: 'w_fold_nested',
          type: 'collapsible',
          name: 'Nested Foldable',
          props: {
            collapsibleTitle: 'Advanced Options',
            collapsibleSubtitle: 'Click to toggle',
            collapsibleDefaultOpen: false,
          },
          children: [
            { id: 'w_fold_txt', type: 'text', name: 'Fold Text', props: { text: 'Inside folded box' } },
          ],
        },
      ],
    },
    {
      id: 'w_fold_root',
      type: 'collapsible',
      name: 'Root Foldable',
      props: {
        collapsibleTitle: 'Quest Notes',
        collapsibleDefaultOpen: true,
      },
      children: [],
    },
  );

  assert.equal(resolveDynamicSidebarWidthFromData('{{variables.sidebarWidth}}', project.data, 300), 440);
  assert.equal(resolveDynamicSidebarWidthFromData('variables.sidebarWidth', project.data, 300), 440);
  assert.equal(resolveDynamicSidebarWidthFromData('{{variables.missingWidth}}', project.data, 300), 300);

  const state = createInitialRuntimeState(project);
  assert.deepEqual(state.openCollapsibles, {});
  assert.equal(resolveDynamicSidebarWidth('{{variables.sidebarWidth}}', state, project, 300), 440);
  assert.equal(resolveSidebarLayoutConfig({ sidebarWidth: '{{variables.sidebarWidth}}' }, 440).widthPx, 440);
  assert.equal(coerceWidgetPropOverride('sidebarWidth', '520px'), 520);
  assert.equal(coerceWidgetPropOverride('sidebarWidth', '150'), 200);
  assert.equal(coerceWidgetPropOverride('sidebarWidth', '900'), 600);

  // 4. Event Sheet execution: expand/collapse/toggle collapsible (root & deeply nested) + set_widget_prop sidebarWidth
  const foldActionsRes = executeEventActions(
    [
      { id: 'a1', type: 'toggle_collapsible', targetWidgetId: 'w_fold_nested' },
      { id: 'a2', type: 'collapse_collapsible', targetWidgetId: 'w_fold_root' },
      { id: 'a3', type: 'set_widget_prop', targetWidgetId: 'w_sidebar_dyn', propName: 'sidebarWidth', propValueExpr: '510' },
    ],
    state,
    project,
    [],
  );
  assert.equal(foldActionsRes.nextState.openCollapsibles?.w_fold_nested, true);
  assert.equal(foldActionsRes.nextState.openCollapsibles?.w_fold_root, false);
  assert.equal(foldActionsRes.nextState.widgetOverrides.w_sidebar_dyn?.sidebarWidth, 510);

  const foldActionsRes2 = executeEventActions(
    [
      { id: 'a4', type: 'expand_collapsible', targetWidgetId: 'w_fold_root' },
      { id: 'a5', type: 'toggle_collapsible', targetWidgetId: 'w_fold_nested' },
    ],
    foldActionsRes.nextState,
    project,
    [],
  );
  assert.equal(foldActionsRes2.nextState.openCollapsibles?.w_fold_root, true);
  assert.equal(foldActionsRes2.nextState.openCollapsibles?.w_fold_nested, false);

  // 5. Standalone HTML5 export parity & valid emitted JS
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('.collapsible-box'));
  assert.ok(html.includes('data-toggle-collapsible='));
  assert.ok(html.includes('function resolveSidebarWidth(raw, fallback)'));
  assert.ok(html.includes("a.type === 'expand_collapsible'"));
  assert.ok(html.includes("a.type === 'collapse_collapsible'"));
  assert.ok(html.includes("a.type === 'toggle_collapsible'"));
  assert.ok(html.includes("a.propName === 'sidebarWidth'"));

  const htmlScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(htmlScripts.length >= 1);
  assert.doesNotThrow(() => new Function(htmlScripts[htmlScripts.length - 1][1]));
});

test('v2.60: Linked / Nested Variable References ({{variables.otherVar}}) with cycle safety across logic, preview & HTML5 export', () => {
  // 1. Historical v2.60 bilingual changelog entry preserved
  const v260Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.60.0');
  assert.ok(v260Entry);
  assert.ok(v260Entry.title.includes('Linked / Nested Variable'));
  assert.ok((v260Entry.titleId ?? '').includes('Variabel'));

  // 2. Project with linked variables, multi-hop chain, mixed template, dictionary link, and circular link
  const project = createDefaultProject();
  project.data.variables.columnNumber = 4;
  project.data.variables.cardlisttypeColumn = '{{variables.columnNumber}}';
  project.data.variables.chainHop2 = '{{variables.cardlisttypeColumn}}';
  project.data.variables.headerSummary = 'Grid: {{variables.cardlisttypeColumn}} cols';
  project.data.variables.baseSidebarW = 360;
  project.data.variables.linkedSidebarW = '{{variables.baseSidebarW}}';
  project.data.variables.loopA = '{{variables.loopB}}';
  project.data.variables.loopB = '{{variables.loopA}}';
  project.data.variables.selfLoop = '{{variables.selfLoop}}';
  project.data.dictionaries.uiCfg = { cols: '{{variables.columnNumber}}' };

  // 3. Studio data preview helpers
  assert.deepEqual(
    resolveLinkedVariablePreviewFromData('{{variables.columnNumber}}', project.data, 'cardlisttypeColumn'),
    { isLinked: true, isCircular: false, resolved: 4 },
  );
  assert.deepEqual(
    resolveLinkedVariablePreviewFromData('{{variables.cardlisttypeColumn}}', project.data, 'chainHop2'),
    { isLinked: true, isCircular: false, resolved: 4 },
  );
  assert.deepEqual(
    resolveLinkedVariablePreviewFromData('Grid: {{variables.cardlisttypeColumn}} cols', project.data, 'headerSummary'),
    { isLinked: true, isCircular: false, resolved: 'Grid: 4 cols' },
  );
  assert.equal(
    resolveLinkedVariablePreviewFromData('{{variables.loopB}}', project.data, 'loopA').isCircular,
    true,
  );
  assert.equal(
    resolveLinkedVariablePreviewFromData('{{variables.selfLoop}}', project.data, 'selfLoop').isCircular,
    true,
  );
  assert.equal(resolveDynamicCardColumnsFromData('{{variables.cardlisttypeColumn}}', project.data), 4);
  assert.equal(resolveDynamicSidebarWidthFromData('{{variables.linkedSidebarW}}', project.data, 300), 360);

  // 4. Runtime resolution (type-preserving + live updates + cycle-safe + conditions + template expansion)
  const state = createInitialRuntimeState(project);
  assert.equal(resolvePathValue('variables.cardlisttypeColumn', state, project), 4);
  assert.equal(resolvePathValue('variables.chainHop2', state, project), 4);
  assert.equal(resolvePathValue('dictionaries.uiCfg.cols', state, project), 4);
  assert.equal(resolveTemplateString('{{variables.headerSummary}}', state, project), 'Grid: 4 cols');
  assert.equal(resolveDynamicCardColumns('{{variables.cardlisttypeColumn}}', state, project), 4);
  assert.equal(resolveDynamicSidebarWidth('{{variables.linkedSidebarW}}', state, project, 300), 360);
  assert.equal(
    evaluateSingleCondition({ leftPath: 'variables.cardlisttypeColumn', operator: 'gte', rightValue: '4' }, state, project),
    true,
  );

  // Cycle safety: never throws or infinite-loops
  assert.equal(resolvePathValue('variables.loopA', state, project), '');
  assert.equal(resolvePathValue('variables.selfLoop', state, project), '');
  assert.equal(resolveTemplateString('Loop={{variables.loopA}}', state, project), 'Loop=');

  // Live update: changing source variable immediately updates linked variable everywhere
  state.data.variables.columnNumber = 7;
  state.data.variables.baseSidebarW = 480;
  assert.equal(resolvePathValue('variables.cardlisttypeColumn', state, project), 7);
  assert.equal(resolvePathValue('variables.chainHop2', state, project), 7);
  assert.equal(resolveTemplateString('{{variables.headerSummary}}', state, project), 'Grid: 7 cols');
  assert.equal(resolveDynamicCardColumns('{{variables.cardlisttypeColumn}}', state, project), 7);
  assert.equal(resolveDynamicSidebarWidth('{{variables.linkedSidebarW}}', state, project, 300), 480);

  // 5. Standalone HTML5 export parity & valid emitted JS
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('MAX_LINKED_VAR_DEPTH'));
  assert.ok(html.includes('function expandLinkedVal(val, ctx, depth, visited)'));
  assert.ok(html.includes('function varVisitKeys(p)'));
  const htmlScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(htmlScripts.length >= 1);
  assert.doesNotThrow(() => new Function(htmlScripts[htmlScripts.length - 1][1]));
});

test('v2.61–v2.62: 2 new Data List card designs (split_banner_row & vertical_typo_poster with horizontal subtitle above badge) across helpers, dynamic variables, HTML5 export & changelog', () => {
  // 1. Bilingual changelog entries for v2.61 & v2.62
  const v262Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.62.0');
  assert.ok(v262Entry);
  assert.ok(v262Entry.title.includes('Vertical Typography Poster'));
  assert.ok((v262Entry.titleId ?? '').includes('Subtitle Horizontal'));
  const v261Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.61.0');
  assert.ok(v261Entry);
  assert.ok(v261Entry.title.includes('Split Photo Banner Row'));
  assert.ok((v261Entry.titleId ?? '').includes('Split Photo Banner Row'));

  // 2. Preset registration, dynamic layout resolution, and smart column defaults
  assert.equal(isValidCardLayoutPreset('split_banner_row'), true);
  assert.equal(isValidCardLayoutPreset('vertical_typo_poster'), true);
  assert.equal(coerceWidgetPropOverride('itemLayout', '  SPLIT_BANNER_ROW '), 'split_banner_row');
  assert.equal(coerceWidgetPropOverride('itemLayout', 'vertical_typo_poster'), 'vertical_typo_poster');
  assert.equal(resolveEffectiveListColumns('split_banner_row', undefined, undefined, undefined), 1);
  assert.equal(resolveEffectiveListColumns('split_banner_row', 2, undefined, undefined), 2);
  assert.equal(resolveEffectiveListColumns('vertical_typo_poster', undefined, undefined, undefined), 4);
  assert.equal(resolveEffectiveListColumns('vertical_typo_poster', 1, 'vertical_typo_poster', undefined, 9), 4);
  assert.equal(resolveEffectiveListColumns('vertical_typo_poster', 6, undefined, undefined, 9), 6);

  // 3. Eyebrow builder for Split Photo Banner Row (GROUP NAME | POSITION)
  assert.equal(buildSplitBannerEyebrow('SOLARIS FIVE', 'MAIN VOCAL'), 'SOLARIS FIVE | MAIN VOCAL');
  assert.equal(buildSplitBannerEyebrow('SOLARIS FIVE', 'solaris five', 'LEADER'), 'SOLARIS FIVE | LEADER');
  assert.equal(buildSplitBannerEyebrow('', 'MAIN DANCER', ''), 'MAIN DANCER');
  assert.equal(buildSplitBannerEyebrow('', '', ''), '');

  // 4. Vertical Typography Poster adaptive sizing (only Title vertical; Subtitle matches Badge/Position font size)
  const shortTypo = computeVerticalPosterTypography('MINA', 'AESPA');
  const longTypo = computeVerticalPosterTypography('NOCTURNE COLLECTIVE STAR', 'STARLIGHT ENTERTAINMENT');
  assert.ok(shortTypo.titleCqw > longTypo.titleCqw);
  assert.ok(shortTypo.titleFontCss.includes('cqw'));
  assert.equal(shortTypo.subtitleFontCss, shortTypo.positionFontCss);
  assert.equal(longTypo.subtitleFontCss, longTypo.positionFontCss);
  assert.equal(shortTypo.subtitleCqw, shortTypo.positionCqw);

  // 5. Split Banner charcoal surface default + custom override contrast
  const defaultSplitColors = resolveCardSurfaceColors({}, '#ffffff', '#0f172a', '#333333');
  assert.equal(defaultSplitColors.cardBgColor, '#333333');
  assert.equal(defaultSplitColors.cardTextColor, '#ffffff');
  const customLightSplit = resolveCardSurfaceColors({ itemCardBgColor: '#f8fafc' }, '#111827', '#ffffff', '#333333');
  assert.equal(customLightSplit.cardBgColor, '#f8fafc');
  assert.equal(customLightSplit.cardTextColor, '#0f172a');

  // 6. Dynamic variable-bound card style switching + HTML5 export parity & syntax check
  const project = createDefaultProject();
  project.data.variables.cardStyle = 'vertical_typo_poster';
  assert.equal(resolveDynamicCardLayoutFromData('{{variables.cardStyle}}', project.data, 'row'), 'vertical_typo_poster');
  const state = createInitialRuntimeState(project);
  assert.equal(resolveDynamicCardLayout('{{variables.cardStyle}}', state, project, 'row'), 'vertical_typo_poster');
  state.data.variables.cardStyle = 'split_banner_row';
  assert.equal(resolveDynamicCardLayout('{{variables.cardStyle}}', state, project, 'row'), 'split_banner_row');

  const html = generateStandaloneHtml(project);
  assert.ok(html.includes("split_banner_row: 'split_banner_row'"));
  assert.ok(html.includes("vertical_typo_poster: 'vertical_typo_poster'"));
  assert.ok(html.includes('data-item-layout="split_banner_row"'));
  assert.ok(html.includes('data-item-layout="vertical_typo_poster"'));
  assert.ok(html.includes('writing-mode:vertical-rl;text-orientation:upright'));
  const htmlScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(htmlScripts.length >= 1);
  assert.doesNotThrow(() => new Function(htmlScripts[htmlScripts.length - 1][1]));
});

test('v2.63: Permanent Lora font on Vertical Typography Poster, borderless Gradient Fade Banner Row, and permanent removal of Tall Poster & Compact card types', () => {
  // 1. Bilingual changelog entry for v2.63
  const v263Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.63.0');
  assert.ok(v263Entry);
  assert.ok(v263Entry.title.includes('Lora'));
  assert.ok((v263Entry.titleId ?? '').includes('Lora'));

  // 2. Permanent Lora font constant for Vertical Typography Poster
  assert.ok(VERTICAL_TYPO_POSTER_FONT_FAMILY.includes('Lora'));

  // 3. Tall Poster & Compact permanently removed from presets, validation, coercion, and default project
  assert.equal(CARD_LAYOUT_STYLE_OPTIONS.length, 8);
  assert.equal(CARD_LAYOUT_STYLE_OPTIONS.some((o) => (o.value as string) === 'tall_poster_bars'), false);
  assert.equal(CARD_LAYOUT_STYLE_OPTIONS.some((o) => (o.value as string) === 'compact'), false);
  assert.equal(isValidCardLayoutPreset('tall_poster_bars'), false);
  assert.equal(isValidCardLayoutPreset('compact'), false);
  assert.equal(resolveDynamicCardLayoutFromData('tall_poster_bars', createDefaultProject().data, 'row'), 'row');
  assert.equal(resolveDynamicCardLayoutFromData('compact', createDefaultProject().data, 'row'), 'row');

  // Default starter project contains no compact or tall_poster_bars widgets
  const project = createDefaultProject();
  const allWidgetsJson = JSON.stringify(project.scenes);
  assert.equal(allWidgetsJson.includes('"tall_poster_bars"'), false);
  assert.equal(allWidgetsJson.includes('"itemLayout":"compact"'), false);

  // 4. Standalone HTML5 export emits permanent Lora font, border:none on gradient_row, and excludes tall_poster_bars/compact
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('font-family:Lora,Georgia,serif;'));
  assert.ok(html.includes('border:none;border-radius:\'+banRad'));
  assert.equal(html.includes("tall_poster_bars: 'tall_poster_bars'"), false);
  assert.equal(html.includes("compact: 'compact'"), false);
  assert.equal(html.includes('data-item-layout="compact"'), false);
  const htmlScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(htmlScripts.length >= 1);
  assert.doesNotThrow(() => new Function(htmlScripts[htmlScripts.length - 1][1]));
});

test('v2.64: Borderless Horizontal Row, Portrait Card, Square Grid, and Card Grid across standalone HTML5 export & changelog', () => {
  // 1. Bilingual changelog entry for v2.64
  const v264Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.64.0');
  assert.ok(v264Entry);
  assert.ok(v264Entry.title.includes('Horizontal Row'));
  assert.ok(v264Entry.title.includes('Portrait Card'));
  assert.ok(v264Entry.title.includes('Square Grid'));
  assert.ok(v264Entry.title.includes('Card Grid'));
  assert.ok((v264Entry.titleId ?? '').includes('Tanpa Border'));

  // 2. Standalone HTML5 export emits border: none on CSS rules and inline styles for row, portrait_card, profile_grid, and card
  const project = createDefaultProject();
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('.list-item { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 12px; border: none;'));
  assert.ok(html.includes('.item-card { position: relative; border: none;'));
  assert.ok(html.includes('.portrait-card { position: relative; overflow: hidden; border: none;'));
  assert.ok(html.includes("border:none;border-radius:'+THEME_RADIUS"));
  assert.ok(html.includes("border:none;border-radius:'+cardRad+';cursor:pointer;"));
  assert.ok(html.includes("border:none;border-radius:'+rowRad+';padding:"));
  const htmlScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(htmlScripts.length >= 1);
  assert.doesNotThrow(() => new Function(htmlScripts[htmlScripts.length - 1][1]));
});

test('v2.65: Borderless photo thumbnails on Horizontal Row, Square Grid, and Card Grid + Portrait Card slot remap & Badge-matched bottom typography', () => {
  // 1. Bilingual changelog entry for v2.65
  const v265Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.65.0');
  assert.ok(v265Entry);
  assert.ok(v265Entry.title.includes('Portrait Card'));
  assert.ok((v265Entry.titleId ?? '').includes('Thumbnail Kartu Tanpa Border'));

  // 2. Standalone HTML5 export removes profile_grid avatar border, sets border:none on card/row thumbnails, and remaps Portrait Card slots
  const project = createDefaultProject();
  const html = generateStandaloneHtml(project);
  assert.equal(html.includes('border:2px solid var(--sc-border,rgba(148,163,184,0.35))'), false);
  assert.ok(html.includes('width:56px;height:56px;border-radius:9999px;overflow:hidden;border:none;flex-shrink:0;'));
  assert.ok(html.includes("width:100%;height:'+cH+'px;border:none;border-radius:'+cRad+';overflow:hidden;"));
  assert.ok(html.includes("width:'+lW+'px;height:'+lH+'px;border:none;border-radius:'+lRad+';overflow:hidden;flex-shrink:0;"));
  assert.ok(html.includes('sc-autofit-inner" style="display:inline-block;white-space:nowrap;">\'+title+\'</span></span>'));
  assert.ok(html.includes("font-family:monospace;font-size:calc(10px * var(--sc-font-scale, 1));font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:'+THEME.accentColor+';line-height:1.35;overflow:hidden;\"><span class=\"sc-autofit-inner\" style=\"display:inline-block;white-space:nowrap;\">'+badge+'</span>"));
  const htmlScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(htmlScripts.length >= 1);
  assert.doesNotThrow(() => new Function(htmlScripts[htmlScripts.length - 1][1]));
});

test('v2.66: Portrait Card swaps font sizes between Name (Badge pill) and Subtitle across HTML5 export & changelog', () => {
  // 1. Bilingual changelog entry for v2.66
  const v266Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.66.0');
  assert.ok(v266Entry);
  assert.ok(v266Entry.title.includes('Portrait Card'));
  assert.ok((v266Entry.titleId ?? '').includes('Tukar Ukuran Font'));

  // 2. Standalone HTML5 export gives Portrait Card Name badge 15px (auto-fit) and Subtitle 10px
  const project = createDefaultProject();
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('class="portrait-card-badge sc-autofit-text sc-wrap-text"\'+twAttr+\' data-autofit-max="15" data-autofit-min="9.5" style="font-size:calc(15px * var(--sc-font-scale, 1));line-height:1.3;padding:3px 9px;'));
  assert.ok(html.includes('data-autofit-max="10" data-autofit-min="8" style="width:100%;font-size:calc(10px * var(--sc-font-scale, 1));font-weight:700;line-height:1.35;overflow:hidden;"><span class="sc-autofit-inner" style="display:inline-block;white-space:nowrap;">\'+sub+\'</span>'));
  const htmlScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(htmlScripts.length >= 1);
  assert.doesNotThrow(() => new Function(htmlScripts[htmlScripts.length - 1][1]));
});

test('v2.67: Live Search, Multi-Filter, Pagination, Mobile Columns, Dynamic Sort Direction, contains/not_contains, Save Backup Transfer, CSV Suite & HTML5 export parity', () => {
  // 1. Version bump & bilingual changelog entry preserved
  const entry267 = ENGINE_CHANGELOG.find((e) => e.version === '2.67.0');
  assert.ok(entry267);
  assert.ok(entry267.title.includes('Live Search'));
  assert.ok((entry267.titleId ?? '').includes('Pencarian Live'));

  // 2. Live Search & Multi-Filter (primary filterOperator + extraFilters + searchExpr + inlineSearchQuery + searchFields)
  const project = createDefaultProject();
  project.data.variables.selectedRole = 'Vocal';
  project.data.variables.minScore = 80;
  project.data.variables.sortDir = 'desc';
  const state = createInitialRuntimeState(project);
  const roster = [
    { id: 'm1', name: 'Karina', group: 'aespa', role: 'Main Vocal', score: 95, photo: 'data:image/png;base64,KARINA_IMAGE_DATA' },
    { id: 'm2', name: 'Winter', group: 'aespa', role: 'Lead Vocal', score: 92, photo: 'data:image/png;base64,WINTER_IMAGE_DATA' },
    { id: 'm3', name: 'Giselle', group: 'aespa', role: 'Main Rapper', score: 86, photo: 'data:image/png;base64,GISELLE_IMAGE_DATA' },
    { id: 'm4', name: 'Ningning', group: 'aespa', role: 'Main Vocal', score: 75, photo: 'data:image/png;base64,NINGNING_IMAGE_DATA' },
    { id: 'm5', name: 'Wonyoung', group: 'IVE', role: 'Center Vocal', score: 98, photo: 'data:image/png;base64,WONYOUNG_IMAGE_DATA' },
  ];

  // Filter: group equals 'aespa' AND role contains {{variables.selectedRole}} AND score gte {{variables.minScore}}
  const multiFiltered = filterDataListItemsAdvanced(
    roster,
    {
      filterKey: 'group',
      filterOperator: 'equals',
      filterEqualsExpr: 'aespa',
      extraFilters: [
        { id: 'f1', key: 'role', operator: 'contains', valueExpr: '{{variables.selectedRole}}' },
        { id: 'f2', key: 'score', operator: 'gte', valueExpr: '{{variables.minScore}}' },
      ],
    },
    state,
    project,
  );
  assert.deepEqual(multiFiltered.map((r) => r.name), ['Karina', 'Winter']);

  // Live search ignores base64 data:image strings and respects searchFields
  const imgSearchIgnored = filterDataListItemsAdvanced(
    roster,
    { inlineSearchQuery: 'KARINA_IMAGE_DATA' },
    state,
    project,
  );
  assert.equal(imgSearchIgnored.length, 0);

  const nameOnlySearch = filterDataListItemsAdvanced(
    roster,
    { inlineSearchQuery: 'won', searchFields: 'name,group' },
    state,
    project,
  );
  assert.deepEqual(nameOnlySearch.map((r) => r.name), ['Wonyoung']);

  // 3. Pagination & Load More
  const p1 = paginateItems(roster, 1, 2, 'pages');
  assert.equal(p1.totalPages, 3);
  assert.equal(p1.hasPrev, false);
  assert.equal(p1.hasNext, true);
  assert.deepEqual(p1.visibleItems.map((r) => r.id), ['m1', 'm2']);

  const p2 = paginateItems(roster, 2, 2, 'pages');
  assert.equal(p2.hasPrev, true);
  assert.equal(p2.hasNext, true);
  assert.deepEqual(p2.visibleItems.map((r) => r.id), ['m3', 'm4']);

  const lm2 = paginateItems(roster, 2, 2, 'load_more');
  assert.equal(lm2.visibleItems.length, 4);
  assert.equal(lm2.hasNext, true);
  assert.equal(lm2.remainingCount, 1);

  // 4. Dynamic (Variable-Bound) Sort Direction & Responsive Mobile Columns
  assert.equal(parseSortDirectionToken('ascending'), 'asc');
  assert.equal(parseSortDirectionToken('Z-A'), 'desc');
  assert.equal(parseSortDirectionToken('unknown'), undefined);
  assert.equal(resolveDynamicSortDirection('{{variables.sortDir}}', 'score', 'data_list', state, project), 'desc');
  assert.equal(resolveDynamicSortDirectionFromData('variables.sortDir', 'score', 'data_list', project.data), 'desc');
  const ascState = { ...state, data: { ...state.data, variables: { ...state.data.variables, sortDir: 'asc' } } };
  assert.equal(resolveDynamicSortDirection('{{variables.sortDir}}', 'score', 'data_list', ascState, project), 'asc');

  const desktopState = { ...state, viewportMode: 'desktop_landscape' as const };
  const mobileState = { ...state, viewportMode: 'mobile_portrait' as const };
  assert.equal(resolveResponsiveCardColumns(4, 2, desktopState, project), 4);
  assert.equal(resolveResponsiveCardColumns(4, 2, mobileState, project), 2);
  assert.equal(resolveResponsiveCardColumns(4, undefined, mobileState, project), 4);

  // coerceWidgetPropOverride handles new properties
  assert.equal(coerceWidgetPropOverride('itemColumnsMobile', '2'), 2);
  assert.equal(coerceWidgetPropOverride('sortByKey', ' popularity '), 'popularity');
  assert.equal(coerceWidgetPropOverride('sortDirection', 'DESC'), 'desc');

  // 5. contains & not_contains condition operators
  const condState = {
    ...state,
    data: { ...state.data, variables: { ...state.data.variables, playerTitle: 'Starlight Producer' } },
  };
  assert.equal(
    evaluateSingleCondition({ leftPath: 'variables.playerTitle', operator: 'contains', rightValue: 'starlight' }, condState, project),
    true,
  );
  assert.equal(
    evaluateSingleCondition({ leftPath: 'variables.playerTitle', operator: 'not_contains', rightValue: 'rookie' }, condState, project),
    true,
  );
  assert.equal(
    evaluateSingleCondition({ leftPath: 'variables.playerTitle', operator: 'not_contains', rightValue: 'Producer' }, condState, project),
    false,
  );

  // 6. Player Save Backup & Transfer (OTGSAVE1 code & JSON round-trip)
  const slots = [
    { slotId: 1, title: 'Slot One', subtitle: '$500', savedAtIso: '2026-01-01T00:00:00.000Z', inGameDateIso: '2026-01-01', state },
  ];
  const payload = serializeSaveBackupPayload(project.id, project.title, state, slots, null);
  const code = encodeSaveCode(payload);
  assert.ok(code.startsWith(SAVE_CODE_PREFIX));
  const decoded = decodeSaveCode(code);
  assert.ok(decoded);
  const parsedFromCode = parseAndValidateSaveBackup(code, project.id);
  assert.equal(parsedFromCode.ok, true);
  if (parsedFromCode.ok) {
    assert.equal(parsedFromCode.payload.saveSlots[0]?.title, 'Slot One');
    assert.equal(parsedFromCode.projectMismatch, false);
  }
  const parsedFromJson = parseAndValidateSaveBackup(JSON.stringify(payload), project.id);
  assert.equal(parsedFromJson.ok, true);
  if (parsedFromJson.ok) {
    assert.equal(parsedFromJson.payload.saveSlots.length, 1);
  }
  const badBackup = parseAndValidateSaveBackup('OTGSAVE1:!!!invalid!!!', project.id);
  assert.equal(badBackup.ok, false);

  // 7. Enhanced CSV Suite (Template, Merge by ID preserving photos, Append, Replace, Variables & Dictionaries)
  const tplCsv = arrayTemplateCsv(roster);
  assert.ok(tplCsv.includes('id,name,group,role,score,photo'));
  const incomingCsv = 'id,name,group,role,score,photo\nm1,Karina Updated,aespa,Main Vocal,99,\nm6,New Member,aespa,Dancer,88,';
  const merged = mergeArrayRecordsFromCsv(roster, incomingCsv, 'roster', 'merge_by_id');
  assert.equal(merged.ok, true);
  if (merged.ok) {
    assert.equal(merged.records.length, 6);
    assert.equal(merged.updatedCount, 1);
    assert.equal(merged.addedCount, 1);
    // Existing photo preserved when CSV photo cell is blank!
    assert.equal(merged.records.find((r) => r.id === 'm1')?.photo, 'data:image/png;base64,KARINA_IMAGE_DATA');
    assert.equal(merged.records.find((r) => r.id === 'm1')?.score, 99);
  }

  const appended = mergeArrayRecordsFromCsv(roster, incomingCsv, 'roster', 'append');
  assert.equal(appended.ok, true);
  if (appended.ok) {
    assert.equal(appended.records.length, 7);
  }

  const varsCsv = variablesToCsv({ money: 1200, active: true, hero: 'Alice' });
  const parsedVars = csvToVariables(varsCsv, {});
  assert.equal(parsedVars.ok, true);
  if (parsedVars.ok) {
    assert.equal(parsedVars.variables.money, 1200);
    assert.equal(parsedVars.variables.active, true);
    assert.equal(parsedVars.variables.hero, 'Alice');
  }

  const dictCsv = dictionaryToCsv({ rank: 1, title: 'CEO', verified: false });
  const parsedDict = csvToDictionary(dictCsv, {});
  assert.equal(parsedDict.ok, true);
  if (parsedDict.ok) {
    assert.equal(parsedDict.dictionary.rank, 1);
    assert.equal(parsedDict.dictionary.title, 'CEO');
    assert.equal(parsedDict.dictionary.verified, false);
  }

  // 8. Standalone HTML5 export parity & zero JS syntax errors
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes("c.operator === 'contains'"));
  assert.ok(html.includes("c.operator === 'not_contains'"));
  assert.ok(html.includes('wrapSearchAndPagerHtml'));
  assert.ok(html.includes('data-widget-search-input'));
  assert.ok(html.includes('data-widget-page-set'));
  assert.ok(html.includes('data-copy-save-code'));
  assert.ok(html.includes('OTGSAVE1:'));
  assert.ok(html.includes('on_viewport_change'));
  assert.ok(html.includes('itemColumnsMobile'));
  const htmlScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(htmlScripts.length >= 1);
  assert.doesNotThrow(() => new Function(htmlScripts[htmlScripts.length - 1][1]));
});

test('v2.68: No same-scene re-animation on Radio/Collapsible, Portrait screen resolutions in Reading/Accessibility, and responsive Mobile/Portrait Data Tables', () => {
  // 1. Historical v2.68 bilingual changelog
  const entry268 = ENGINE_CHANGELOG.find((e) => e.version === '2.68.0');
  assert.ok(entry268);
  assert.ok(entry268.title.includes('Portrait Resolutions'));
  assert.ok((entry268.titleId ?? '').includes('Resolusi Portrait'));

  // 2. Portrait & Landscape resolution presets in SCREEN_RESOLUTION_OPTIONS & resolveGameStageConfig
  const landscapeOpts = SCREEN_RESOLUTION_OPTIONS.filter((o) => o.orientation === 'landscape');
  const portraitOpts = SCREEN_RESOLUTION_OPTIONS.filter((o) => o.orientation === 'portrait');
  assert.deepEqual(
    landscapeOpts.map((o) => o.value),
    ['960x540', '1280x720', '1920x1080', '2560x1440'],
  );
  assert.deepEqual(
    portraitOpts.map((o) => o.value),
    ['540x960', '720x1280', '1080x1920', '1440x2560'],
  );

  // Switching a landscape project to a portrait resolution at runtime switches stage to Portrait
  const landProj = createDefaultProject();
  const switchedToPortrait = resolveGameStageConfig(landProj, '720x1280', 'fit');
  assert.equal(switchedToPortrait.width, 720);
  assert.equal(switchedToPortrait.height, 1280);
  assert.equal(switchedToPortrait.isPortrait, true);
  assert.equal(switchedToPortrait.aspectRatio, '720 / 1280');

  const switchedTo540Portrait = resolveGameStageConfig(landProj, '540x960', 'scale');
  assert.equal(switchedTo540Portrait.width, 540);
  assert.equal(switchedTo540Portrait.height, 960);
  assert.equal(switchedTo540Portrait.isPortrait, true);
  assert.equal(switchedTo540Portrait.scaleMode, 'scale');

  // Portrait project untouched default stays portrait, and baseline resolves to a portrait preset
  const portProj = createDefaultProject();
  portProj.screenOrientation = 'portrait';
  portProj.itchWidth = 540;
  portProj.itchHeight = 960;
  assert.equal(resolveBaselineResolutionPreset(portProj), '540x960');
  const untouchedPort = resolveGameStageConfig(portProj);
  assert.equal(untouchedPort.isPortrait, true);
  assert.equal(untouchedPort.width, 540);
  assert.equal(untouchedPort.height, 960);

  // Portrait project explicitly switching to Landscape resolution at runtime switches cleanly to Landscape
  const switchedToLand = resolveGameStageConfig(portProj, '1920x1080', 'fit');
  assert.equal(switchedToLand.isPortrait, false);
  assert.equal(switchedToLand.width, 1920);
  assert.equal(switchedToLand.height, 1080);

  // 3. Standalone HTML5 export:
  //    (a) gates scene transitions & widget animations strictly on sceneChanged / isSceneEnterRender
  //    (b) tracks already-open sidebars & modals so Radio/Collapsible clicks never replay entrance animations
  //    (c) renders Portrait + Landscape options with group labels in Reading Controls
  //    (d) wraps Data Tables in responsive .sc-table-wrap with mobile_portrait CSS containment
  const html = generateStandaloneHtml(landProj);
  assert.ok(html.includes('isSceneEnterRender = sceneChanged;'));
  assert.ok(
    html.includes(
      "const transClass = (sceneChanged && scene.transition && scene.transition !== 'none') ? 'sc-anim-' + scene.transition : '';",
    ),
  );
  assert.ok(
    html.includes(
      "const anim = (isSceneEnterRender && p.enterAnimation && p.enterAnimation !== 'none') ? ' sc-anim-' + p.enterAnimation : '';",
    ),
  );
  assert.ok(html.includes('prevOpenSidebarIds'));
  assert.ok(html.includes('prevOpenModalIds'));
  assert.ok(html.includes("['540x960','540p Portrait (540 × 960)','Portrait']"));
  assert.ok(html.includes("['720x1280','720p Portrait (720 × 1280)','Portrait']"));
  assert.ok(html.includes("['1080x1920','1080p Portrait (1080 × 1920)','Portrait']"));
  assert.ok(html.includes("['1440x2560','2K Portrait (1440 × 2560)','Portrait']"));
  assert.ok(html.includes('.sc-select-group-label'));
  assert.ok(html.includes('.sc-table-wrap { width: 100%; max-width: 100%; min-width: 0; overflow-x: auto;'));
  assert.ok(html.includes('[data-viewport-mode="mobile_portrait"] .sc-table-wrap table'));
  assert.ok(html.includes('<div class="sc-table-wrap'));

  // Exported HTML5 runtime script parses with zero JS syntax errors
  const htmlScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(htmlScripts.length >= 1);
  assert.doesNotThrow(() => new Function(htmlScripts[htmlScripts.length - 1][1]));
});

test('v2.69: Primary equals filter stays strict (0 items) when dynamic variable is unset even with Built-In Search Bar enabled', () => {
  // 1. Bilingual changelog entry for v2.69
  const v269Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.69.0');
  assert.ok(v269Entry);
  assert.ok(v269Entry.title.includes('Strict Primary Filter'));
  assert.ok((v269Entry.titleId ?? '').includes('Filter Utama Data List'));

  // 2. Direct playback of child member scene (selectedGroupId empty/unset) returns 0 items,
  //    both with empty search query AND with an inline search query typed
  const project = createDefaultProject();
  project.data.variables.selectedGroupId = '';
  project.data.variables.roleFilter = '';
  const state = createInitialRuntimeState(project);
  const members = [
    { id: 'm1', name: 'Karina', groupId: 'grp_aespa', role: 'Vocal' },
    { id: 'm2', name: 'Winter', groupId: 'grp_aespa', role: 'Vocal' },
    { id: 'm3', name: 'Wonyoung', groupId: 'grp_ive', role: 'Center' },
  ];

  // Unset variable via {{variables.selectedGroupId}} -> 0 items (matches filterDataListItems)
  const unsetTpl = filterDataListItemsAdvanced(
    members,
    {
      filterKey: 'groupId',
      filterOperator: 'equals',
      filterEqualsExpr: '{{variables.selectedGroupId}}',
      inlineSearchQuery: '',
    },
    state,
    project,
  );
  assert.equal(unsetTpl.length, 0);

  // Even if someone types a member name into the search bar while no group is selected -> still 0 items
  const unsetWithSearch = filterDataListItemsAdvanced(
    members,
    {
      filterKey: 'groupId',
      filterOperator: 'equals',
      filterEqualsExpr: '{{variables.selectedGroupId}}',
      inlineSearchQuery: 'Karina',
    },
    state,
    project,
  );
  assert.equal(unsetWithSearch.length, 0);

  // Bare variable path (variables.selectedGroupId) unset -> also 0 items
  const unsetBare = filterDataListItemsAdvanced(
    members,
    {
      filterKey: 'groupId',
      filterEqualsExpr: 'variables.selectedGroupId',
    },
    state,
    project,
  );
  assert.equal(unsetBare.length, 0);

  // Once a group IS selected, shows only that group's members; blank extraFilter still acts as Show All
  const selectedState = {
    ...state,
    data: { ...state.data, variables: { ...state.data.variables, selectedGroupId: 'grp_aespa' } },
  };
  const selectedOnly = filterDataListItemsAdvanced(
    members,
    {
      filterKey: 'groupId',
      filterOperator: 'equals',
      filterEqualsExpr: '{{variables.selectedGroupId}}',
      extraFilters: [{ id: 'ef1', key: 'role', operator: 'equals', valueExpr: '{{variables.roleFilter}}' }],
      inlineSearchQuery: '',
    },
    selectedState,
    project,
  );
  assert.deepEqual(
    selectedOnly.map((m) => m.name),
    ['Karina', 'Winter'],
  );

  // Live search within the selected group narrows only that group's members
  const selectedSearched = filterDataListItemsAdvanced(
    members,
    {
      filterKey: 'groupId',
      filterOperator: 'equals',
      filterEqualsExpr: '{{variables.selectedGroupId}}',
      inlineSearchQuery: 'win',
    },
    selectedState,
    project,
  );
  assert.deepEqual(
    selectedSearched.map((m) => m.name),
    ['Winter'],
  );

  // 3. Standalone HTML5 export parity
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('function applyFilterRule(items, field, op, valueExpr, isPrimary)'));
  assert.ok(html.includes("if (!(isPrimary && opNorm === 'equals')) return items;"));
  assert.ok(html.includes("applyFilterRule(out, p.filterKey, p.filterOperator || 'equals', p.filterEqualsExpr, true)"));
  const htmlScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(htmlScripts.length >= 1);
  assert.doesNotThrow(() => new Function(htmlScripts[htmlScripts.length - 1][1]));
});

test('v2.70: Go Back Scene, Confirm Dialogs, Advanced Array Actions, Responsive Visibility, Toggle Switch, Status Badge & Studio Quick Find', () => {
  // 1. Historical bilingual changelog for v2.70
  const v270Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.70.0');
  assert.ok(v270Entry);
  assert.ok(v270Entry.title.includes('Go Back Scene'));
  assert.ok((v270Entry.titleId ?? '').includes('Kembali ke Scene Sebelumnya'));

  const project = createDefaultProject();
  project.data.arrays.gachaPool = [
    { id: 'c1', name: 'Sora', rarity: 'SSR', power: 95 },
    { id: 'c2', name: 'Mika', rarity: 'SR', power: 70 },
    { id: 'c3', name: 'Hana', rarity: 'SSR', power: 85 },
  ];
  project.data.arrays.ownedCards = [{ id: 'c1', name: 'Sora', rarity: 'SSR', power: 95 }];
  project.data.variables.pickedName = '';
  project.data.variables.totalPower = 0;
  project.data.variables.avgSsrPower = 0;
  project.data.variables.maxPower = 0;
  project.data.variables.minPower = 0;
  project.data.variables.ssrCount = 0;
  project.data.variables.confirmedFlag = 0;

  let state = createInitialRuntimeState(project);
  const firstSceneId = project.scenes[0].id;
  const secondSceneId = project.scenes[1]?.id ?? firstSceneId;

  // 2. go_back_scene: fallback when no history exists, then history pop after navigating
  if (secondSceneId !== firstSceneId) {
    const fallbackRes = executeEventActions(
      [{ id: 'a_fb', type: 'go_back_scene', fallbackSceneId: secondSceneId }],
      state,
      project,
      [],
    );
    assert.equal(fallbackRes.nextState.currentSceneId, secondSceneId);

    const backRes = executeEventActions(
      [{ id: 'a_bk', type: 'go_back_scene', fallbackSceneId: secondSceneId }],
      fallbackRes.nextState,
      project,
      [],
    );
    assert.equal(backRes.nextState.currentSceneId, firstSceneId);
  }

  // 3. confirm_dialog pauses remaining actions until confirmed
  const confirmRes = executeEventActions(
    [
      {
        id: 'a_cf',
        type: 'confirm_dialog',
        confirmTitle: 'Reset Progress?',
        confirmMessage: 'This will set flag to 1.',
        confirmOkLabel: 'Yes',
        confirmCancelLabel: 'No',
      },
      { id: 'a_after', type: 'set_value', targetPath: 'variables.confirmedFlag', valueExpr: '1' },
    ],
    state,
    project,
    [],
  );
  assert.equal(confirmRes.nextState.data.variables.confirmedFlag, 0);
  assert.ok(confirmRes.pendingConfirm);
  assert.equal(confirmRes.pendingConfirm.title, 'Reset Progress?');
  assert.equal(confirmRes.pendingConfirm.remainingActions.length, 1);

  const afterConfirmRes = executeEventActions(
    confirmRes.pendingConfirm.remainingActions,
    confirmRes.nextState,
    project,
    [],
    confirmRes.pendingConfirm.ctx,
  );
  assert.equal(Number(afterConfirmRes.nextState.data.variables.confirmedFlag), 1);

  // 4. pick_random_from_array with filter + duplicate exclusion against ownedCards
  const pickRes = executeEventActions(
    [
      {
        id: 'a_pick',
        type: 'pick_random_from_array',
        arrayName: 'gachaPool',
        matchField: 'rarity',
        matchValueExpr: 'SSR',
        excludeArrayName: 'ownedCards',
        preventDuplicates: true,
        itemField: 'name',
        targetPath: 'variables.pickedName',
        targetArrayName: 'ownedCards',
      },
    ],
    state,
    project,
    [],
    {},
    0,
    () => 0,
  );
  // Only c3 (Hana) is SSR and not already in ownedCards
  assert.equal(pickRes.nextState.data.variables.pickedName, 'Hana');
  assert.equal(pickRes.nextState.data.arrays.ownedCards.length, 2);
  assert.equal(pickRes.nextState.data.arrays.ownedCards[1].id, 'c3');

  // Direct pure helper check
  const directPicked = pickRandomRecordFromArray(
    project.data.arrays.gachaPool,
    { matchField: 'rarity', matchValue: 'SR', rng: () => 0 },
  );
  assert.equal(directPicked?.name, 'Mika');

  // 5. compute_array_stat (sum, avg, min, max, count) with and without filter
  const statRes = executeEventActions(
    [
      { id: 's1', type: 'compute_array_stat', arrayName: 'gachaPool', statOp: 'sum', itemField: 'power', targetPath: 'variables.totalPower' },
      { id: 's2', type: 'compute_array_stat', arrayName: 'gachaPool', statOp: 'avg', itemField: 'power', matchField: 'rarity', matchValueExpr: 'SSR', targetPath: 'variables.avgSsrPower' },
      { id: 's3', type: 'compute_array_stat', arrayName: 'gachaPool', statOp: 'max', itemField: 'power', targetPath: 'variables.maxPower' },
      { id: 's4', type: 'compute_array_stat', arrayName: 'gachaPool', statOp: 'min', itemField: 'power', targetPath: 'variables.minPower' },
      { id: 's5', type: 'compute_array_stat', arrayName: 'gachaPool', statOp: 'count', matchField: 'rarity', matchValueExpr: 'SSR', targetPath: 'variables.ssrCount' },
    ],
    state,
    project,
    [],
  );
  assert.equal(statRes.nextState.data.variables.totalPower, 250);
  assert.equal(statRes.nextState.data.variables.avgSsrPower, 90);
  assert.equal(statRes.nextState.data.variables.maxPower, 95);
  assert.equal(statRes.nextState.data.variables.minPower, 70);
  assert.equal(statRes.nextState.data.variables.ssrCount, 2);
  assert.equal(computeArrayAggregateStat(project.data.arrays.gachaPool, 'sum', 'power'), 250);

  // 6. shuffle_array & clear_array
  const shuffledPure = shuffleArrayCopy(project.data.arrays.gachaPool, () => 0);
  assert.equal(shuffledPure.length, 3);
  assert.notEqual(shuffledPure[0].id, project.data.arrays.gachaPool[0].id);

  const shuffleClearRes = executeEventActions(
    [
      { id: 'sh1', type: 'shuffle_array', arrayName: 'gachaPool' },
      { id: 'cl1', type: 'clear_array', arrayName: 'ownedCards' },
    ],
    state,
    project,
    [],
    {},
    0,
    () => 0,
  );
  assert.equal(shuffleClearRes.nextState.data.arrays.gachaPool.length, 3);
  assert.equal(shuffleClearRes.nextState.data.arrays.ownedCards.length, 0);

  // 7. Quick Responsive Visibility helper
  assert.equal(isWidgetVisibleForViewport(undefined, 'desktop_landscape'), true);
  assert.equal(isWidgetVisibleForViewport('all', 'mobile_portrait'), true);
  assert.equal(isWidgetVisibleForViewport('desktop_only', 'desktop_landscape'), true);
  assert.equal(isWidgetVisibleForViewport('desktop_only', 'mobile_portrait'), false);
  assert.equal(isWidgetVisibleForViewport('mobile_only', 'mobile_portrait'), true);
  assert.equal(isWidgetVisibleForViewport('mobile_only', 'desktop_landscape'), false);

  // 8. Status Badge dynamic color & label helper
  const rules = [
    { id: 'r1', match: 'Active', bgColor: '#16a34a', label: 'Online Now' },
    { id: 'r2', match: 'Locked', bgColor: '#dc2626' },
  ];
  const activeBadge = resolveStatusBadgePresentation(
    { valueExpr: 'active', badgeRules: rules, badgeDefaultColor: '#2563eb' },
    state,
    project,
    '#2563eb',
  );
  assert.equal(activeBadge.bgColor, '#16a34a');
  assert.equal(activeBadge.text, 'Online Now');
  const fallbackBadge = resolveStatusBadgePresentation(
    { valueExpr: 'Unknown', badgeRules: rules, badgeDefaultColor: '#2563eb' },
    state,
    project,
    '#2563eb',
  );
  assert.equal(fallbackBadge.bgColor, '#2563eb');
  assert.equal(fallbackBadge.text, 'Unknown');

  // 9. Studio Quick Find indexer & multi-term filter
  const qfItems = buildStudioQuickFindItems(project);
  assert.ok(qfItems.some((it) => it.kind === 'scene'));
  assert.ok(qfItems.some((it) => it.kind === 'widget'));
  assert.ok(qfItems.some((it) => it.kind === 'array' && it.title.includes('gachaPool')));
  const filteredQf = filterStudioQuickFindItems(qfItems, 'gachaPool');
  assert.ok(filteredQf.length >= 1);
  assert.equal(filteredQf[0].kind, 'array');

  // 10. Standalone HTML5 export parity & zero JS syntax errors
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes('function isRespVisible(mode)'));
  assert.ok(html.includes('function resolveStatusBadge(rawVal, rules, fallbackColor)'));
  assert.ok(html.includes("if (a.type === 'confirm_dialog')"));
  assert.ok(html.includes("if (a.type === 'go_back_scene')"));
  assert.ok(html.includes("if (a.type === 'pick_random_from_array'"));
  assert.ok(html.includes("if (a.type === 'compute_array_stat'"));
  assert.ok(html.includes("if (a.type === 'shuffle_array'"));
  assert.ok(html.includes("if (a.type === 'clear_array'"));
  assert.ok(html.includes("if (w.type === 'toggle_switch')"));
  assert.ok(html.includes("if (w.type === 'status_badge')"));
  assert.ok(html.includes('data-testid="runtime-confirm-dialog"'));
  const htmlScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(htmlScripts.length >= 1);
  assert.doesNotThrow(() => new Function(htmlScripts[htmlScripts.length - 1][1]));
});

test('v2.71: Array Exclusion Pool (excludeArrayName & removeFromSource), Move Item Between Arrays, and List/Table/Select Exclude Filter', () => {
  const entry271 = ENGINE_CHANGELOG.find((e) => e.version === '2.71.0');
  assert.ok(entry271);
  assert.ok(entry271.title.includes('Array Exclusion Pool'));
  assert.ok((entry271.titleId ?? '').includes('Pengecualian Undian'));

  const project = createDefaultProject();
  project.data.arrays.candidates = [
    { id: 'u1', name: 'Aria', group: 'Alpha' },
    { id: 'u2', name: 'Kira', group: 'Alpha' },
    { id: 'u3', name: 'Nova', group: 'Beta' },
  ];
  project.data.arrays.blacklist = [{ id: 'u1', name: 'Aria', group: 'Alpha' }];
  project.data.arrays.winners = [];
  project.data.variables.lastWinner = '';

  let state = createInitialRuntimeState(project);

  // 1. pick_random_from_array respects explicit excludeArrayName AND removeFromSource
  const pickRes = executeEventActions(
    [
      {
        id: 'pk1',
        type: 'pick_random_from_array',
        arrayName: 'candidates',
        targetArrayName: 'winners',
        excludeArrayName: 'blacklist',
        itemField: 'name',
        targetPath: 'variables.lastWinner',
        preventDuplicates: true,
        removeFromSource: true,
      },
    ],
    state,
    project,
    [],
    {},
    0,
    () => 0,
  );
  state = pickRes.nextState;
  // u1 is in blacklist -> first eligible at rng=0 must be u2 ('Kira')
  assert.equal(state.data.variables.lastWinner, 'Kira');
  assert.deepEqual(
    state.data.arrays.winners.map((r) => r.id),
    ['u2'],
  );
  // removeFromSource removed u2 from candidates
  assert.deepEqual(
    state.data.arrays.candidates.map((r) => r.id),
    ['u1', 'u3'],
  );

  // 2. move_item_between_arrays transfers u3 from candidates -> blacklist in 1 step
  const moveRes = executeEventActions(
    [
      {
        id: 'mv1',
        type: 'move_item_between_arrays',
        arrayName: 'candidates',
        targetArrayName: 'blacklist',
        itemIdExpr: '@clickedItem.id',
        preventDuplicates: true,
      },
    ],
    state,
    project,
    [],
    { clickedItem: { id: 'u3', name: 'Nova', group: 'Beta' } },
  );
  state = moveRes.nextState;
  assert.deepEqual(
    state.data.arrays.candidates.map((r) => r.id),
    ['u1'],
  );
  assert.deepEqual(
    state.data.arrays.blacklist.map((r) => r.id),
    ['u1', 'u3'],
  );

  // Repeating move of already-present ID keeps preventDuplicates intact
  const moveDupRes = executeEventActions(
    [
      {
        id: 'mv2',
        type: 'move_item_between_arrays',
        arrayName: 'candidates',
        targetArrayName: 'blacklist',
        itemIdExpr: 'u1',
        preventDuplicates: true,
      },
    ],
    state,
    project,
    [],
  );
  assert.equal(moveDupRes.nextState.data.arrays.candidates.length, 0);
  assert.deepEqual(
    moveDupRes.nextState.data.arrays.blacklist.map((r) => r.id),
    ['u1', 'u3'],
  );

  // 3. filterDataListItemsAdvanced & resolveDynamicSelectOptions honor excludeArrayName
  const fullPool = [
    { id: 'u1', name: 'Aria', group: 'Alpha' },
    { id: 'u2', name: 'Kira', group: 'Alpha' },
    { id: 'u3', name: 'Nova', group: 'Beta' },
  ];
  const visibleItems = filterDataListItemsAdvanced(
    fullPool,
    { excludeArrayName: 'arrays.blacklist' },
    state,
    project,
  );
  // blacklist currently holds u1 and u3 -> only u2 remains visible!
  assert.deepEqual(
    visibleItems.map((r) => r.id),
    ['u2'],
  );

  project.data.arrays.fullPool = fullPool;
  state.data.arrays.fullPool = fullPool;
  const selectOpts = resolveDynamicSelectOptions(
    {
      optionsDataSource: 'arrays.fullPool',
      excludeArrayName: 'blacklist',
      optionsLabelTemplate: '{name}',
      optionsValueField: 'id',
    },
    state,
    project,
  );
  assert.deepEqual(
    selectOpts.map((o) => o.value),
    ['u2'],
  );

  // 4. Standalone HTML5 export parity & zero syntax errors
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes("if (a.type === 'move_item_between_arrays'"));
  assert.ok(html.includes('if (a.removeFromSource)'));
  assert.ok(html.includes('p.excludeArrayName'));
  const htmlScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(htmlScripts.length >= 1);
  assert.doesNotThrow(() => new Function(htmlScripts[htmlScripts.length - 1][1]));
});

test('v2.72: Lookup/Reset/Clone Array, Repeat Event N Times, Array Empty/LTE Conditions, Number Stepper, Star Rating, Copy/Paste Style & HTML5 Export', () => {
  const entry272 = ENGINE_CHANGELOG.find((e) => e.version === '2.72.0');
  assert.ok(entry272);
  assert.ok(entry272.title.includes('Repeat Event N Times'));
  assert.ok((entry272.titleId ?? '').includes('Number Stepper'));

  // 1. Copy / Paste style extractor includes visual props and excludes content/data props
  const styleExtracted = extractWidgetStyleProps({
    text: 'Do not copy content',
    bindPath: 'variables.secret',
    bgColor: '#1e293b',
    textColor: '#f8fafc',
    borderRadiusPx: 14,
    shadow: 'lg',
    padding: 16,
    opacity: 90,
    glassmorphism: true,
  });
  assert.equal(styleExtracted.bgColor, '#1e293b');
  assert.equal(styleExtracted.textColor, '#f8fafc');
  assert.equal(styleExtracted.borderRadiusPx, 14);
  assert.equal(styleExtracted.shadow, 'lg');
  assert.equal(styleExtracted.padding, 16);
  assert.equal(styleExtracted.opacity, 90);
  assert.equal(styleExtracted.glassmorphism, true);
  assert.equal('text' in styleExtracted, false);
  assert.equal('bindPath' in styleExtracted, false);

  // 2. Number Stepper clamping helper
  assert.equal(clampNumberStepperValue(1, 1, 1, 10, 2), 3);
  assert.equal(clampNumberStepperValue(9, 1, 1, 10, 2), 10);
  assert.equal(clampNumberStepperValue(1, -1, 1, 10, 2), 1);
  assert.equal(clampNumberStepperValue(0.1, 1, 0, 1, 0.2), 0.3);

  // 3. Setup test project for runtime actions, conditions & Star Rating
  const project = createDefaultProject();
  project.data.arrays.roster = [
    { id: 'm1', name: 'Hana', role: 'Vocal', rarity: 5 },
    { id: 'm2', name: 'Sora', role: 'Dance', rarity: 4 },
    { id: 'm3', name: 'Mika', role: 'Rap', rarity: 3 },
  ];
  project.data.arrays.pool = [];
  project.data.arrays.drawn = [];
  project.data.variables.lookupId = 'm2';
  project.data.variables.foundRole = '';
  project.data.variables.pullCount = 3;
  project.data.variables.loopSum = 0;
  project.data.variables.myStars = 4;

  // Custom event invoked by repeat_event
  project.globalEvents = [
    ...(project.globalEvents ?? []),
    {
      id: 'ev_repeat_step',
      name: 'Repeat Step',
      enabled: true,
      trigger: { type: 'on_custom_event', eventName: 'DoOneDraw' },
      conditions: [],
      actions: [
        {
          id: 'rs_1',
          type: 'add_number',
          targetPath: 'variables.loopSum',
          deltaExpr: '@repeatIndex',
        },
        {
          id: 'rs_2',
          type: 'pick_random_from_array',
          arrayName: 'pool',
          targetArrayName: 'drawn',
          removeFromSource: true,
          preventDuplicates: true,
        },
      ],
    },
  ];

  let state = createInitialRuntimeState(project);

  // Star rating resolver (bindPath & valueExpr override)
  assert.deepEqual(
    resolveStarRatingValue({ bindPath: 'variables.myStars', starMax: 5 }, state, project),
    { value: 4, max: 5 },
  );
  assert.deepEqual(
    resolveStarRatingValue({ valueExpr: '12', starMax: 5 }, state, project),
    { value: 5, max: 5 },
  );

  // 4. New array conditions: array_is_empty, array_not_empty, array_length_lte
  assert.equal(
    evaluateConditions(
      [
        { id: 'c1', leftPath: 'arrays.pool', operator: 'array_is_empty', rightValue: '' },
        { id: 'c2', leftPath: 'arrays.roster', operator: 'array_not_empty', rightValue: '' },
        { id: 'c3', leftPath: 'arrays.roster', operator: 'array_length_lte', rightValue: '3' },
      ],
      state,
      project,
    ),
    true,
  );
  assert.equal(
    evaluateConditions(
      [{ id: 'c4', leftPath: 'arrays.roster', operator: 'array_length_lte', rightValue: '2' }],
      state,
      project,
    ),
    false,
  );

  // 5. lookup_array_item saves both single field AND flattened dictionary record
  const lookupRes = executeEventActions(
    [
      {
        id: 'lk1',
        type: 'lookup_array_item',
        arrayName: 'roster',
        matchField: 'id',
        matchValueExpr: '{{variables.lookupId}}',
        itemField: 'role',
        targetPath: 'variables.foundRole',
        dictName: 'selectedMember',
      },
    ],
    state,
    project,
    [],
  );
  state = lookupRes.nextState;
  assert.equal(state.data.variables.foundRole, 'Dance');
  assert.equal(state.data.dictionaries.selectedMember?.name, 'Sora');
  assert.equal(state.data.dictionaries.selectedMember?.rarity, 4);

  // 6. clone_array deep-copies roster -> pool without mutating roster
  const cloneRes = executeEventActions(
    [
      {
        id: 'cl1',
        type: 'clone_array',
        arrayName: 'roster',
        targetArrayName: 'pool',
      },
    ],
    state,
    project,
    [],
  );
  state = cloneRes.nextState;
  assert.equal(state.data.arrays.pool.length, 3);
  assert.equal(
    evaluateConditions(
      [{ id: 'c5', leftPath: 'arrays.pool', operator: 'array_not_empty', rightValue: '' }],
      state,
      project,
    ),
    true,
  );

  // 7. repeat_event runs DoOneDraw 3 times using {{variables.pullCount}} & @repeatIndex (1+2+3 = 6)
  const repRes = executeEventActions(
    [
      {
        id: 'rp1',
        type: 'repeat_event',
        eventName: 'DoOneDraw',
        repeatCountExpr: '{{variables.pullCount}}',
      },
    ],
    state,
    project,
    [],
    undefined,
    0,
    () => 0,
  );
  state = repRes.nextState;
  assert.equal(state.data.variables.loopSum, 6);
  assert.equal(state.data.arrays.pool.length, 0);
  assert.equal(state.data.arrays.drawn.length, 3);
  assert.equal(state.data.arrays.roster.length, 3); // original untouched

  // 8. reset_array restores modified roster back to initial project defaults
  const mutRes = executeEventActions(
    [{ id: 'clr', type: 'clear_array', arrayName: 'roster' }],
    state,
    project,
    [],
  );
  state = mutRes.nextState;
  assert.equal(state.data.arrays.roster.length, 0);
  const resetRes = executeEventActions(
    [{ id: 'rst', type: 'reset_array', arrayName: 'roster' }],
    state,
    project,
    [],
  );
  state = resetRes.nextState;
  assert.equal(state.data.arrays.roster.length, 3);
  assert.equal(state.data.arrays.roster[0].name, 'Hana');

  // 9. Standalone HTML5 export parity & zero JS syntax errors
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes("if (a.type === 'lookup_array_item'"));
  assert.ok(html.includes("if (a.type === 'reset_array'"));
  assert.ok(html.includes("if (a.type === 'clone_array'"));
  assert.ok(html.includes("if (a.type === 'repeat_event'"));
  assert.ok(html.includes("if (c.operator === 'array_length_lte')"));
  assert.ok(html.includes("if (c.operator === 'array_is_empty')"));
  assert.ok(html.includes("if (c.operator === 'array_not_empty')"));
  assert.ok(html.includes("if (w.type === 'number_stepper')"));
  assert.ok(html.includes("if (w.type === 'star_rating')"));
  const htmlScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(htmlScripts.length >= 1);
  assert.doesNotThrow(() => new Function(htmlScripts[htmlScripts.length - 1][1]));
});

test('v2.73: Filter Array, Bulk Remove Matching Rows, Toggle Boolean, Scroll to Widget, Copy to Clipboard, Control Countdown, Text Area Widget & HTML5 Export', () => {
  const v273Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.73.0');
  assert.ok(v273Entry, 'v2.73.0 changelog entry exists');
  assert.ok(v273Entry.title.includes('Filter & Bulk Remove Array Rows'));
  assert.ok((v273Entry.titleId ?? '').includes('Text Area Multi-Baris'));

  // 1. Pure matchesArrayFieldFilter helper covers all 6 operators
  const sampleRow = { id: 'r1', name: 'Aiko Star', tier: 'SSR', score: 85 };
  assert.equal(matchesArrayFieldFilter(sampleRow, 'tier', 'equals', 'ssr'), true);
  assert.equal(matchesArrayFieldFilter(sampleRow, 'tier', 'not_equals', 'SR'), true);
  assert.equal(matchesArrayFieldFilter(sampleRow, 'name', 'contains', 'star'), true);
  assert.equal(matchesArrayFieldFilter(sampleRow, 'name', 'not_contains', 'moon'), true);
  assert.equal(matchesArrayFieldFilter(sampleRow, 'score', 'gte', '85'), true);
  assert.equal(matchesArrayFieldFilter(sampleRow, 'score', 'gte', '90'), false);
  assert.equal(matchesArrayFieldFilter(sampleRow, 'score', 'lte', '85'), true);
  assert.equal(matchesArrayFieldFilter(sampleRow, 'score', 'lte', '50'), false);

  // 2. Build project & test all 6 new event actions in executeEventActions
  const project = createDefaultProject();
  project.data.variables.isDark = false;
  project.data.variables.shareCode = 'OTG-999';
  project.data.variables.playerNotes = '';
  project.data.arrays.roster = [
    { id: 'c1', name: 'Luna', tier: 'SSR', hp: 100 },
    { id: 'c2', name: 'Kai', tier: 'SR', hp: 0 },
    { id: 'c3', name: 'Sora', tier: 'SSR', hp: 40 },
    { id: 'c4', name: 'Ren', tier: 'R', hp: -5 },
  ];
  project.data.arrays.ssrOnly = [];

  let state = createInitialRuntimeState(project);

  // 2a. toggle_boolean flips false -> true -> false
  const t1 = executeEventActions(
    [{ id: 'tb1', type: 'toggle_boolean', targetPath: 'variables.isDark' }],
    state,
    project,
    [],
  );
  assert.equal(t1.nextState.data.variables.isDark, true);
  const t2 = executeEventActions(
    [{ id: 'tb2', type: 'toggle_boolean', targetPath: 'variables.isDark' }],
    t1.nextState,
    project,
    [],
  );
  assert.equal(t2.nextState.data.variables.isDark, false);
  state = t2.nextState;

  // 2b. filter_array saves matching rows (tier === SSR) into ssrOnly without mutating roster
  const fltRes = executeEventActions(
    [
      {
        id: 'fa1',
        type: 'filter_array',
        arrayName: 'roster',
        targetArrayName: 'ssrOnly',
        matchField: 'tier',
        filterOperator: 'equals',
        matchValueExpr: 'SSR',
      },
    ],
    state,
    project,
    [],
  );
  state = fltRes.nextState;
  assert.deepEqual(
    state.data.arrays.ssrOnly.map((r) => r.id),
    ['c1', 'c3'],
  );
  assert.equal(state.data.arrays.roster.length, 4);

  // 2c. remove_matching_array_items purges all rows with hp <= 0 (c2 and c4)
  const rmRes = executeEventActions(
    [
      {
        id: 'rm1',
        type: 'remove_matching_array_items',
        arrayName: 'roster',
        matchField: 'hp',
        filterOperator: 'lte',
        matchValueExpr: '0',
      },
    ],
    state,
    project,
    [],
  );
  state = rmRes.nextState;
  assert.deepEqual(
    state.data.arrays.roster.map((r) => r.id),
    ['c1', 'c3'],
  );

  // 2d. scroll_to_widget, copy_to_clipboard, control_countdown emit typed commands & propagate cleanly
  const cmdRes = executeEventActions(
    [
      { id: 'sc1', type: 'scroll_to_widget', targetWidgetId: 'target_card' },
      { id: 'sc2', type: 'scroll_to_widget', targetWidgetId: '__top__' },
      {
        id: 'cp1',
        type: 'copy_to_clipboard',
        valueExpr: 'Code: {{variables.shareCode}}',
        messageExpr: 'Copied {{variables.shareCode}}!',
      },
      {
        id: 'cd1',
        type: 'control_countdown',
        targetWidgetId: 'timer_1',
        countdownAction: 'restart',
        durationSec: 15,
      },
    ],
    state,
    project,
    [],
  );
  assert.deepEqual(cmdRes.scrollCommands, [{ targetWidgetId: 'target_card' }, { targetWidgetId: undefined }]);
  assert.deepEqual(cmdRes.clipboardCommands, [{ text: 'Code: OTG-999', feedback: 'Copied OTG-999!' }]);
  assert.ok(cmdRes.notices.includes('Copied OTG-999!'));
  assert.deepEqual(cmdRes.countdownCommands, [{ widgetId: 'timer_1', action: 'restart', durationSec: 15 }]);

  // 3. Standalone HTML5 export parity & zero JS syntax errors
  project.scenes[0].widgets.push({
    id: 'notes_ta',
    type: 'textarea',
    name: 'Journal Notes',
    props: {
      fieldLabel: 'Journal Notes',
      placeholder: 'Write here...',
      bindPath: 'variables.playerNotes',
      textareaRows: 4,
      maxLength: 120,
      visible: true,
    },
  });
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes("if (a.type === 'toggle_boolean'"));
  assert.ok(html.includes("if (a.type === 'filter_array'"));
  assert.ok(html.includes("if (a.type === 'remove_matching_array_items'"));
  assert.ok(html.includes("if (a.type === 'scroll_to_widget')"));
  assert.ok(html.includes("if (a.type === 'copy_to_clipboard')"));
  assert.ok(html.includes("if (a.type === 'control_countdown'"));
  assert.ok(html.includes("if (w.type === 'textarea')"));
  assert.ok(html.includes('data-testid="runtime-textarea"'));
  const htmlScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(htmlScripts.length >= 1);
  assert.doesNotThrow(() => new Function(htmlScripts[htmlScripts.length - 1][1]));
});

test('v2.74: Ask Text Input Popup, Slice Array, Transform Text / Join Array, 4 New Condition Operators, on_game_start & on_achievement_unlock Triggers, Activity Feed Widget & HTML5 Export', () => {
  const v274Entry = ENGINE_CHANGELOG.find((e) => e.version === '2.74.0');
  assert.ok(v274Entry, 'v2.74 changelog entry should exist');
  assert.ok(v274Entry.title.includes('Ask Text Input Popup'));
  assert.ok((v274Entry.titleId ?? '').includes('Popup Input Teks'));

  // 1. Pure helpers: sliceArrayRecords, applyTextTransform, arrayHasMatchingField
  const items = [
    { id: '1', name: 'Luna', role: 'Leader' },
    { id: '2', name: 'Kai', role: 'Vocal' },
    { id: '3', name: 'Sora', role: 'Dancer' },
    { id: '4', name: 'Ren', role: 'Rapper' },
  ];
  assert.deepEqual(sliceArrayRecords(items, 'first', 2).map((x) => x.id), ['1', '2']);
  assert.deepEqual(sliceArrayRecords(items, 'last', 2).map((x) => x.id), ['3', '4']);
  assert.deepEqual(sliceArrayRecords(items, 'range', 2, 1).map((x) => x.id), ['2', '3']);
  assert.deepEqual(sliceArrayRecords(items, 'last', 0), []);

  assert.equal(applyTextTransform('uppercase', 'starlight'), 'STARLIGHT');
  assert.equal(applyTextTransform('lowercase', 'STARLIGHT'), 'starlight');
  assert.equal(applyTextTransform('trim', '  hello world  '), 'hello world');
  assert.equal(applyTextTransform('capitalize', 'starlight agency'), 'Starlight Agency');
  assert.equal(
    applyTextTransform('replace', 'a-b-c', { searchText: '-', replaceText: ' / ' }),
    'a / b / c',
  );
  assert.equal(
    applyTextTransform('join_array', '', { items, itemField: 'name', separator: ' · ' }),
    'Luna · Kai · Sora · Ren',
  );

  assert.equal(arrayHasMatchingField(items, 'role', 'leader'), true);
  assert.equal(arrayHasMatchingField(items, 'role', 'Manager'), false);

  // 2. Engine execution: prompt_input_dialog, slice_array, transform_text, 4 new conditions, on_game_start, on_achievement_unlock
  const project = createDefaultProject();
  project.data.variables.agencyName = '';
  project.data.variables.agencyUpper = '';
  project.data.variables.rosterNames = '';
  project.data.variables.bootCount = 0;
  project.data.variables.achBonus = 0;
  project.data.variables.lastAchTitle = '';
  project.data.dictionaries.flags = { starterPack: true };
  project.data.arrays.members = [
    { id: 'm1', name: 'Luna', role: 'Leader' },
    { id: 'm2', name: 'Kai', role: 'Vocal' },
    { id: 'm3', name: 'Sora', role: 'Dancer' },
  ];
  project.data.arrays.topTwo = [];
  project.data.arrays.newsLog = [
    { id: 'n1', title: 'Agency Founded', detail: 'Welcome!', tag: 'System', date: 'Day 1' },
  ];
  project.achievements = [
    {
      id: 'ach_debut',
      title: 'First Debut',
      description: 'Reach boot count >= 1',
      icon: 'trophy',
      category: 'achievement',
      condition: { id: 'ac1', leftPath: 'variables.bootCount', operator: 'gte', rightValue: '1' },
    },
  ];
  project.globalEvents = [
    {
      id: 'ev_game_start',
      name: 'Boot Starter',
      enabled: true,
      trigger: { type: 'on_game_start' },
      conditions: [],
      actions: [
        { id: 'a_boot', type: 'add_number', targetPath: 'variables.bootCount', deltaExpr: '1' },
      ],
    },
    {
      id: 'ev_ach_reward',
      name: 'Achievement Bonus',
      enabled: true,
      trigger: { type: 'on_achievement_unlock', achievementId: 'ach_debut' },
      conditions: [],
      actions: [
        { id: 'a_bonus', type: 'add_number', targetPath: 'variables.achBonus', deltaExpr: '250' },
        { id: 'a_title', type: 'set_value', targetPath: 'variables.lastAchTitle', valueExpr: '{{@achievementTitle}}' },
      ],
    },
  ];

  let state = createInitialRuntimeState(project);

  // 2a. Trigger on_game_start -> increments bootCount -> auto-unlocks ach_debut -> auto-chains on_achievement_unlock!
  const bootRes = triggerAllEvents(
    project.scenes[0].events,
    project.globalEvents,
    'on_game_start',
    {},
    state,
    project,
  );
  state = bootRes.nextState;
  assert.equal(state.data.variables.bootCount, 1);
  assert.ok(state.unlockedAchievements?.ach_debut, 'auto achievement unlocked');
  assert.equal(state.data.variables.achBonus, 250, 'on_achievement_unlock auto-chained bonus');
  assert.equal(state.data.variables.lastAchTitle, 'First Debut', '@achievementTitle resolved in trigger');

  // 2b. 4 new condition operators
  assert.equal(
    evaluateConditions(
      [
        { id: 'c1', leftPath: 'arrays.members', operator: 'array_contains_field', rightValue: 'role=Leader' },
        { id: 'c2', leftPath: 'arrays.members.role', operator: 'array_contains_field', rightValue: 'Vocal' },
        { id: 'c3', leftPath: 'arrays.members', operator: 'array_not_contains_field', rightValue: 'role=CEO' },
        { id: 'c4', leftPath: 'dictionaries.flags', operator: 'dict_not_has_key', rightValue: 'vipPass' },
        { id: 'c5', leftPath: 'ach_debut', operator: 'achievement_unlocked', rightValue: '' },
      ],
      state,
      project,
    ),
    true,
  );
  assert.equal(
    evaluateConditions(
      [{ id: 'c6', leftPath: 'dictionaries.flags', operator: 'dict_not_has_key', rightValue: 'starterPack' }],
      state,
      project,
    ),
    false,
  );
  assert.equal(
    evaluateConditions(
      [{ id: 'c7', leftPath: 'ach_missing', operator: 'achievement_unlocked', rightValue: '' }],
      state,
      project,
    ),
    false,
  );

  // 2c. prompt_input_dialog pauses remaining actions and exposes PendingPromptDialog metadata
  const promptRes = executeEventActions(
    [
      {
        id: 'p1',
        type: 'prompt_input_dialog',
        confirmTitle: 'Name Agency',
        confirmMessage: 'Enter name:',
        promptPlaceholder: 'Starlight',
        valueExpr: 'Default Co',
        targetPath: 'variables.agencyName',
        confirmOkLabel: 'Save',
        confirmCancelLabel: 'Skip',
      },
      {
        id: 't1',
        type: 'transform_text',
        textOp: 'uppercase',
        targetPath: 'variables.agencyUpper',
        valueExpr: '{{@inputValue}}',
      },
    ],
    state,
    project,
    [],
  );
  assert.ok(promptRes.pendingPrompt, 'prompt_input_dialog returns pendingPrompt');
  assert.equal(promptRes.pendingPrompt.title, 'Name Agency');
  assert.equal(promptRes.pendingPrompt.targetPath, 'variables.agencyName');
  assert.equal(promptRes.pendingPrompt.defaultValue, 'Default Co');
  assert.equal(promptRes.pendingPrompt.remainingActions.length, 1);

  // Continue remaining actions after simulated user typing "starlight"
  const afterPrompt = executeEventActions(
    promptRes.pendingPrompt.remainingActions,
    { ...state, data: { ...state.data, variables: { ...state.data.variables, agencyName: 'starlight' } } },
    project,
    [],
    { inputValue: 'starlight' },
  );
  state = afterPrompt.nextState;
  assert.equal(state.data.variables.agencyUpper, 'STARLIGHT');

  // 2d. slice_array & transform_text (join_array)
  const arrTextRes = executeEventActions(
    [
      {
        id: 'sl1',
        type: 'slice_array',
        arrayName: 'members',
        targetArrayName: 'topTwo',
        sliceMode: 'first',
        sliceCountExpr: '2',
      },
      {
        id: 'jn1',
        type: 'transform_text',
        textOp: 'join_array',
        arrayName: 'topTwo',
        itemField: 'name',
        separator: ' & ',
        targetPath: 'variables.rosterNames',
      },
    ],
    state,
    project,
    [],
  );
  state = arrTextRes.nextState;
  assert.deepEqual(state.data.arrays.topTwo.map((x) => x.id), ['m1', 'm2']);
  assert.equal(state.data.variables.rosterNames, 'Luna & Kai');

  // 3. Activity Feed widget + Standalone HTML5 Export parity & zero JS syntax errors
  project.scenes[0].widgets.push({
    id: 'feed_1',
    type: 'activity_log',
    name: 'Agency News Feed',
    props: {
      fieldLabel: 'Agency News Feed',
      dataSource: 'arrays.newsLog',
      itemTitleKey: 'title',
      itemSubtitleKey: 'detail',
      itemBadgeKey: 'tag',
      logTimestampKey: 'date',
      logNewestFirst: true,
      maxHeight: 240,
      maxItems: 20,
      visible: true,
    },
  });
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes("if (a.type === 'prompt_input_dialog')"));
  assert.ok(html.includes("if (a.type === 'slice_array'"));
  assert.ok(html.includes("if (a.type === 'transform_text'"));
  assert.ok(html.includes("if (c.operator === 'array_contains_field')"));
  assert.ok(html.includes("if (c.operator === 'dict_not_has_key')"));
  assert.ok(html.includes("if (c.operator === 'achievement_unlocked')"));
  assert.ok(html.includes("fireEvents(scene, 'on_game_start'"));
  assert.ok(html.includes("fireEvents(activeSc, 'on_achievement_unlock'"));
  assert.ok(html.includes("if (w.type === 'activity_log')"));
  assert.ok(html.includes('data-testid="runtime-activity-log"'));
  assert.ok(html.includes('data-testid="runtime-prompt-dialog"'));
  const htmlScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(htmlScripts.length >= 1);
  assert.doesNotThrow(() => new Function(htmlScripts[htmlScripts.length - 1][1]));
});

test('v2.75: On Variable Change Trigger, Chance Branch, Deduplicate Array, Clear Dictionary, Set Language, Delete Save Slot, Between/Starts/Ends Conditions & Divider/Callout Widgets', () => {
  assert.equal(ENGINE_VERSION, '2.75.0');
  const latestEn = getLatestEngineChangelog(3, 'en');
  const latestId = getLatestEngineChangelog(3, 'id');
  assert.equal(latestEn[0].version, '2.75.0');
  assert.ok(latestEn[0].title.includes('On Variable Change'));
  assert.ok((latestId[0].titleId ?? '').includes('Trigger Saat Variabel Berubah'));

  // 1. Pure helpers: isNumberBetweenRange, clampChancePercent, deduplicateArrayRecords
  assert.equal(isNumberBetweenRange(85, '80..100'), true);
  assert.equal(isNumberBetweenRange(80, '80..100'), true);
  assert.equal(isNumberBetweenRange(100, '80..100'), true);
  assert.equal(isNumberBetweenRange(79, '80..100'), false);
  assert.equal(isNumberBetweenRange(5, '10,0'), true);
  assert.equal(isNumberBetweenRange(-5, '-10..10'), true);
  assert.equal(isNumberBetweenRange(-15, '-10 - 10'), false);
  assert.equal(isNumberBetweenRange('notnum', '1..10'), false);

  assert.equal(clampChancePercent(45), 45);
  assert.equal(clampChancePercent(-20), 0);
  assert.equal(clampChancePercent(150), 100);
  assert.equal(clampChancePercent('abc'), 0);

  const dupItems = [
    { id: 'a1', name: 'Sword', lv: 1 },
    { id: 'a2', name: 'Shield', lv: 1 },
    { id: 'a1', name: 'Sword+', lv: 2 },
  ];
  assert.deepEqual(
    deduplicateArrayRecords(dupItems, 'id', 'first').map((r) => `${r.id}:${r.lv}`),
    ['a1:1', 'a2:1'],
  );
  assert.deepEqual(
    deduplicateArrayRecords(dupItems, 'id', 'last').map((r) => `${r.id}:${r.lv}`),
    ['a2:1', 'a1:2'],
  );

  // 2. Engine execution: on_variable_change auto-chaining, chance_branch, deduplicate_array, clear_dictionary, set_language, delete_save_slot, 3 new conditions
  const project = createDefaultProject();
  project.data.variables.hp = 100;
  project.data.variables.critRate = 75;
  project.data.variables.heroTitle = 'Captain Nova';
  project.data.variables.lastChangedInfo = '';
  project.data.variables.rollOutcome = '';
  project.data.arrays.inventory = [
    { id: 'i1', name: 'Potion', tier: 1 },
    { id: 'i2', name: 'Elixir', tier: 1 },
    { id: 'i1', name: 'Potion', tier: 2 },
  ];
  project.data.dictionaries.tempFlags = { visitedTown: true, bossAlert: true };
  project.localization = {
    defaultLang: 'en',
    languages: [
      { code: 'en', label: 'English' },
      { code: 'id', label: 'Bahasa Indonesia' },
    ],
    entries: {
      greeting: { en: 'Hello!', id: 'Halo!' },
    },
  };
  project.globalEvents = [
    {
      id: 'ev_watch_hp',
      name: 'Watch HP Drop',
      enabled: true,
      trigger: { type: 'on_variable_change', variablePath: 'variables.hp' },
      conditions: [
        { id: 'c_hp_low', leftPath: 'variables.hp', operator: 'between', rightValue: '0..20' },
      ],
      actions: [
        {
          id: 'a_log_hp',
          type: 'set_value',
          targetPath: 'variables.lastChangedInfo',
          valueExpr: '{{@changedVar}}:{{@previousValue}}->{{@newValue}}',
        },
      ],
    },
    {
      id: 'ev_crit_hit',
      name: 'Crit Success',
      enabled: true,
      trigger: { type: 'on_custom_event', eventName: 'CritHit' },
      conditions: [],
      actions: [{ id: 'a_crit', type: 'set_value', targetPath: 'variables.rollOutcome', valueExpr: 'CRIT' }],
    },
    {
      id: 'ev_crit_miss',
      name: 'Crit Fail',
      enabled: true,
      trigger: { type: 'on_custom_event', eventName: 'CritMiss' },
      conditions: [],
      actions: [{ id: 'a_miss', type: 'set_value', targetPath: 'variables.rollOutcome', valueExpr: 'MISS' }],
    },
  ];
  project.scenes[0].events.push({
    id: 'ev_take_hit',
    name: 'Take Heavy Hit',
    enabled: true,
    trigger: { type: 'on_custom_event', eventName: 'TakeHeavyHit' },
    conditions: [],
    actions: [{ id: 'a_sub_hp', type: 'add_number', targetPath: 'variables.hp', deltaExpr: '-90' }],
  });

  let state = createInitialRuntimeState(project);

  // 2a. Trigger TakeHeavyHit -> hp 100 -> 10 -> triggers on_variable_change with between 0..20!
  const hpRes = triggerAllEvents(
    project.scenes[0].events,
    project.globalEvents,
    'on_custom_event',
    { eventName: 'TakeHeavyHit' },
    state,
    project,
  );
  state = hpRes.nextState;
  assert.equal(state.data.variables.hp, 10);
  assert.equal(state.data.variables.lastChangedInfo, 'variables.hp:100->10');

  // 2b. starts_with, ends_with, between conditions
  assert.equal(
    evaluateConditions(
      [
        { id: 'sw', leftPath: 'variables.heroTitle', operator: 'starts_with', rightValue: 'captain' },
        { id: 'ew', leftPath: 'variables.heroTitle', operator: 'ends_with', rightValue: 'NOVA' },
        { id: 'bt', leftPath: 'variables.hp', operator: 'between', rightValue: '5..15' },
      ],
      state,
      project,
    ),
    true,
  );
  assert.equal(
    evaluateConditions(
      [{ id: 'sw2', leftPath: 'variables.heroTitle', operator: 'starts_with', rightValue: 'admiral' }],
      state,
      project,
    ),
    false,
  );

  // 2c. chance_branch deterministic rng (0.2 < 0.75 -> CritHit; 0.9 >= 0.75 -> CritMiss)
  const hitRes = executeEventActions(
    [{ id: 'ch1', type: 'chance_branch', chancePctExpr: '{{variables.critRate}}', eventName: 'CritHit', failEventName: 'CritMiss' }],
    state,
    project,
    project.scenes[0].events,
    undefined,
    0,
    () => 0.2,
  );
  assert.equal(hitRes.nextState.data.variables.rollOutcome, 'CRIT');

  const missRes = executeEventActions(
    [{ id: 'ch2', type: 'chance_branch', chancePctExpr: '{{variables.critRate}}', eventName: 'CritHit', failEventName: 'CritMiss' }],
    state,
    project,
    project.scenes[0].events,
    undefined,
    0,
    () => 0.9,
  );
  assert.equal(missRes.nextState.data.variables.rollOutcome, 'MISS');

  // 2d. deduplicate_array, clear_dictionary, set_language, delete_save_slot (slot & auto-save)
  const dataSysRes = executeEventActions(
    [
      { id: 'dd1', type: 'deduplicate_array', arrayName: 'inventory', matchField: 'id', dedupeKeep: 'last' },
      { id: 'cd1', type: 'clear_dictionary', dictName: 'tempFlags' },
      { id: 'sl1', type: 'set_language', languageCode: 'id' },
      { id: 'ds1', type: 'delete_save_slot', slotId: 2 },
      { id: 'ds0', type: 'delete_save_slot', slotId: 0 },
    ],
    state,
    project,
    project.scenes[0].events,
  );
  state = dataSysRes.nextState;
  assert.deepEqual(state.data.arrays.inventory.map((r) => `${r.id}:${r.tier}`), ['i2:1', 'i1:2']);
  assert.deepEqual(state.data.dictionaries.tempFlags, {});
  assert.equal(state.settings.language, 'id');
  assert.equal(resolveTemplateString('{{t:greeting}}', state, project), 'Halo!');
  assert.equal(dataSysRes.deleteSlotId, 2);
  assert.equal(dataSysRes.deleteAutoSave, true);

  // 3. Divider & Callout widgets registered in WIDGET_CATALOG + HTML5 Export parity & valid JS
  assert.ok(WIDGET_CATALOG.some((w) => w.type === 'divider'));
  assert.ok(WIDGET_CATALOG.some((w) => w.type === 'callout'));
  project.scenes[0].widgets.push(
    {
      id: 'w_div_1',
      type: 'divider',
      name: 'Chapter Break',
      props: { dividerLabel: 'Chapter {{variables.hp}}', dividerStyle: 'dashed', visible: true },
    },
    {
      id: 'w_cal_1',
      type: 'callout',
      name: 'Quest Alert',
      props: { calloutTone: 'warning', calloutTitle: 'Low HP Warning', text: 'HP is {{variables.hp}}!', visible: true },
    },
  );
  const html = generateStandaloneHtml(project);
  assert.ok(html.includes("if (c === '@changedVar')"));
  assert.ok(html.includes("if (c.operator === 'starts_with')"));
  assert.ok(html.includes("if (c.operator === 'ends_with')"));
  assert.ok(html.includes("if (c.operator === 'between')"));
  assert.ok(html.includes("if (a.type === 'chance_branch'"));
  assert.ok(html.includes("if (a.type === 'deduplicate_array'"));
  assert.ok(html.includes("if (a.type === 'clear_dictionary'"));
  assert.ok(html.includes("if (a.type === 'set_language')"));
  assert.ok(html.includes("if (a.type === 'delete_save_slot')"));
  assert.ok(html.includes("if (triggerType === 'on_variable_change')"));
  assert.ok(html.includes("if (w.type === 'divider')"));
  assert.ok(html.includes("if (w.type === 'callout')"));
  assert.ok(html.includes('data-testid="runtime-divider"'));
  assert.ok(html.includes('data-testid="runtime-callout"'));
  const htmlScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(htmlScripts.length >= 1);
  assert.doesNotThrow(() => new Function(htmlScripts[htmlScripts.length - 1][1]));
});







