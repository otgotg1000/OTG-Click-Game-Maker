import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookmarkPlus,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  Folder,
  Globe,
  Keyboard,
  Link2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import {
  EVENT_RECIPES,
  createCustomRecipeFromEvent,
  createEventFromCustomRecipe,
  createEventFromRecipe,
  type EventRecipeId,
} from '../engine/eventRecipes';
import {
  ALL_PRESET_THEME_IDS,
  CARD_LAYOUT_STYLE_OPTIONS,
  THEME_PRESET_LABELS,
  duplicateEventWithNewIds,
  getArrayFieldKeys,
  getMultiArrayFieldKeys,
  isValidCardColumnsPreset,
  isViewportConditionOperator,
  moveItemInList,
} from '../engine/logic';
import { flattenWidgets, resolveSceneWidgetsWithPrefabs } from '../engine/treeUtils';
import type {
  ConditionOperator,
  CustomEventRecipe,
  DataFilterOperator,
  EventAction,
  EventActionType,
  EventCondition,
  EventTriggerType,
  GameEvent,
  GameProject,
  GameScene,
  TextTransformOp,
  WeightedChoiceDef,
} from '../engine/types';
import { InsertVariableButton } from './InsertVariableButton';

interface EventSheetEditorProps {
  project: GameProject;
  scope: 'scene' | 'global';
  scene?: GameScene;
  events: GameEvent[];
  onUpdateEvents: (updater: (events: GameEvent[]) => GameEvent[]) => void;
  onCopyEventToTarget?: (event: GameEvent, targetSceneId: string) => void;
  onSaveCustomRecipe?: (recipe: CustomEventRecipe) => void;
  onDeleteCustomRecipe?: (recipeId: string) => void;
}

const TRIGGER_LABELS: Record<EventTriggerType, string> = {
  on_widget_click: 'When Widget / Button / Photo is Clicked',
  on_item_click: 'When Data List / Item Grid / Data Table Row is Clicked',
  on_choice_click: 'When Choice Menu Option is Clicked',
  on_countdown_end: 'When Countdown Timer Reaches 0',
  on_input_change: 'When Input / Toggle / Slider / Select Changes',
  on_widget_hover: 'When Mouse Hovers Over Widget / Photo',
  on_hotspot_click: 'When Image Map Hotspot is Clicked',
  on_key_press: 'When Keyboard Key is Pressed',
  on_timer: 'Every X Seconds (Periodic Timer)',
  on_scene_start: 'When Scene Starts',
  on_game_start: 'When New Game Starts (Runs Once)',
  on_date_change: 'When Calendar Date Changes',
  on_achievement_unlock: 'When Achievement is Unlocked',
  on_viewport_change: 'When Screen / Orientation Changes (Desktop ↔ Mobile)',
  on_variable_change: 'When Variable Changes (Reactive Watcher)',
  on_custom_event: 'When Linked Custom Event is Triggered',
};

const OPERATOR_LABELS: Record<ConditionOperator, string> = {
  equals: 'equals',
  not_equals: 'does not equal',
  contains: 'contains text (case-insensitive)',
  not_contains: 'does NOT contain text',
  starts_with: 'starts with text',
  ends_with: 'ends with text',
  between: 'is between (min..max)',
  gte: '>= (at least)',
  lte: '<= (at most)',
  gt: '> (greater than)',
  lt: '< (less than)',
  not_empty: 'is not empty',
  is_empty: 'is empty',
  array_contains_id: 'array contains id',
  array_not_contains_id: 'array does NOT contain id',
  array_contains_field: 'array has item matching field = value',
  array_not_contains_field: 'array has NO item matching field = value',
  array_length_gte: 'array length >=',
  array_length_lte: 'array length <=',
  array_is_empty: 'array is empty (0 items)',
  array_not_empty: 'array is NOT empty (> 0 items)',
  dict_has_key: 'dictionary has key',
  dict_not_has_key: 'dictionary does NOT have key',
  achievement_unlocked: 'achievement is unlocked (ID)',
  is_birthday_today: 'is birthday today (DD-MM-YYYY)',
  array_has_birthday_today: 'array has birthday today (DOB field)',
  is_desktop_landscape: 'playing on Desktop / Landscape',
  is_mobile_portrait: 'playing on Mobile / Portrait',
};

const ACTION_LABELS: Record<EventActionType, string> = {
  go_to_scene: 'Go to Scene',
  go_back_scene: 'Go Back to Previous Scene (History)',
  confirm_dialog: 'Ask Confirmation Popup (Confirm / Cancel)',
  prompt_input_dialog: 'Ask Text Input Popup (Prompt & Save to Variable)',
  set_value: 'Set Variable / Dictionary Value',
  toggle_boolean: 'Toggle Boolean (True ↔ False)',
  add_number: 'Add / Subtract Number',
  compute_math: 'Math Formula (e.g. a + b * 2)',
  transform_text: 'Transform Text / Join Array into Text',
  set_random_number: 'Set Random Number (Min..Max)',
  weighted_choice: 'Weighted Random Roll / Gacha',
  chance_branch: 'Probability Chance Roll (% → Success / Fail Event)',
  for_each_array: 'For-Each Array Loop (Update All Items)',
  update_array_items: 'Update Matching Array Items (by ID or Filter)',
  filter_array: 'Filter Array → Save Matching Rows to New Array',
  remove_matching_array_items: 'Remove All Matching Rows from Array',
  slice_array: 'Slice / Trim Array (Keep First N / Last N / Range)',
  deduplicate_array: 'Deduplicate Array (Remove Duplicate Items by Field)',
  sort_array: 'Sort Array (A–Z / Highest / Lowest)',
  shuffle_array: 'Shuffle Array (Randomize Order)',
  clear_array: 'Clear Array (Empty All Items)',
  pick_random_from_array: 'Pick Random Item from Array (Gacha / Draw)',
  compute_array_stat: 'Compute Array Stat (Sum / Avg / Min / Max / Count)',
  merge_arrays: 'Merge Multiple Arrays into One (Combined Leaderboard)',
  copy_item_to_array: 'Copy / Transfer Item to Array',
  move_item_between_arrays: 'Move Item Between Arrays (Transfer + Remove from Source)',
  lookup_array_item: 'Lookup / Find Item in Array (Save Field or Full Record)',
  reset_array: 'Reset Array to Initial Default Items',
  clone_array: 'Clone / Copy Entire Array to Another Array',
  remove_item_from_array: 'Remove Item from Array',
  set_dict_entry: 'Store Entry in Dictionary',
  delete_dict_entry: 'Delete Key from Dictionary',
  clear_dictionary: 'Clear Dictionary (Empty All Keys)',
  append_record_to_array: 'Append New Record to Array',
  set_widget_prop: 'Change Widget Property (Text / Photo / Color / Card Style / Visible)',
  scroll_to_widget: 'Smooth Scroll to Widget / Top of Scene',
  control_countdown: 'Control Countdown Timer (Start / Pause / Reset / Restart)',
  open_modal: 'Open Modal / Popup Box',
  close_modal: 'Close Modal / Popup Box',
  open_sidebar: 'Open Sidebar Drawer',
  close_sidebar: 'Close Sidebar Drawer',
  toggle_sidebar: 'Toggle Sidebar Drawer',
  expand_collapsible: 'Expand Collapsible / Foldable Box',
  collapse_collapsible: 'Collapse / Fold Collapsible Box',
  toggle_collapsible: 'Toggle Collapsible / Foldable Box',
  set_active_tab: 'Switch Tab Container Tab',
  wait: 'Wait X Seconds (Delay Next Actions)',
  trigger_event: 'Link → Trigger Another Event',
  repeat_event: 'Repeat Event N Times (Loop Custom Event)',
  advance_date: 'Advance Real-Life Date',
  sync_real_date: 'Sync to Real-World Today',
  play_audio: 'Play Background Song (BGM)',
  stop_audio: 'Stop Background Song (BGM)',
  play_sfx: 'Play Sound Effect (SFX Over BGM)',
  screen_shake: 'Screen Shake Effect',
  screen_flash: 'Screen Flash Effect',
  screen_particles: 'Screen Particle Burst (Confetti / Snow / Sparkles)',
  set_character_expression: 'Character Stage: Change Expression / Active Speaker',
  unlock_achievement: 'Unlock Achievement / Complete Quest',
  start_dialogue: 'Start Branching Dialogue Script',
  save_slot: 'Save Game to Slot',
  auto_save: 'Auto-Save Game (Silent Slot)',
  load_slot: 'Load Game from Slot',
  load_auto_save: 'Load Auto-Save Game (Silent Slot)',
  delete_save_slot: 'Delete Save Slot / Clear Auto-Save',
  reset_game: 'Reset Game State (Restart)',
  show_notice: 'Show Notification Message',
  show_toast: 'Show Achievement / Reward Toast',
  floating_text: 'Spawn Floating Click Text (+10 Gold!)',
  copy_to_clipboard: 'Copy Text / Code to Clipboard',
  set_game_theme: 'Switch Game Color Theme',
  set_language: 'Switch Game Language (Localization)',
};

const COMMON_KEYS = [
  'Space',
  'Enter',
  'Escape',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'KeyH',
  'KeyM',
  'KeyI',
  'KeyP',
];

function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function EventSheetEditor({
  project,
  scope,
  scene,
  events,
  onUpdateEvents,
  onCopyEventToTarget,
  onSaveCustomRecipe,
  onDeleteCustomRecipe,
}: EventSheetEditorProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [folderFilter, setFolderFilter] = useState<string>('__all__');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'disabled'>('all');
  const [collapsedFolders, setCollapsedFolders] = useState<Record<string, boolean>>({});
  const [collapsedEvents, setCollapsedEvents] = useState<Record<string, boolean>>({});
  const [confirmDeleteEventId, setConfirmDeleteEventId] = useState<string | null>(null);
  const [recipesOpen, setRecipesOpen] = useState(false);
  const [savingRecipeEventId, setSavingRecipeEventId] = useState<string | null>(null);
  const [recipeFormLabel, setRecipeFormLabel] = useState('');
  const [recipeFormGroup, setRecipeFormGroup] = useState('');
  const [recipeFormDesc, setRecipeFormDesc] = useState('');
  const [recipeSavedFlash, setRecipeSavedFlash] = useState<string | null>(null);
  const [creatingCustomRecipe, setCreatingCustomRecipe] = useState(false);
  const [newRecipeLabel, setNewRecipeLabel] = useState('');
  const [newRecipeGroup, setNewRecipeGroup] = useState('Custom');
  const [newRecipeDesc, setNewRecipeDesc] = useState('');
  const [newRecipeTrigger, setNewRecipeTrigger] = useState<EventTriggerType>('on_widget_click');
  const [newRecipeSourceEventId, setNewRecipeSourceEventId] = useState<string>('');

  const customRecipes = project.customEventRecipes ?? [];

  const openSaveRecipeForEvent = (ev: GameEvent) => {
    setSavingRecipeEventId(ev.id);
    setRecipeFormLabel(ev.name || 'Custom Recipe');
    setRecipeFormGroup(ev.group || 'Custom');
    setRecipeFormDesc(
      `${ev.conditions.length > 0 ? `${ev.conditions.length} condition${ev.conditions.length === 1 ? '' : 's'} · ` : ''}${ev.actions.length} action${ev.actions.length === 1 ? '' : 's'}`,
    );
  };

  const handleConfirmSaveEventRecipe = (ev: GameEvent) => {
    if (!onSaveCustomRecipe) return;
    const recipe = createCustomRecipeFromEvent(ev, {
      label: recipeFormLabel,
      group: recipeFormGroup,
      description: recipeFormDesc,
    });
    onSaveCustomRecipe(recipe);
    setSavingRecipeEventId(null);
    setRecipeSavedFlash(recipe.label);
    window.setTimeout(() => {
      setRecipeSavedFlash((cur) => (cur === recipe.label ? null : cur));
    }, 2600);
  };

  const handleCreateCustomRecipeFromMenu = () => {
    if (!onSaveCustomRecipe) return;
    const trimmedLabel = newRecipeLabel.trim();
    if (!trimmedLabel) return;
    const sourceEv = newRecipeSourceEventId
      ? events.find((e) => e.id === newRecipeSourceEventId)
      : undefined;
    const baseEvent: GameEvent = sourceEv
      ? sourceEv
      : {
          id: uid('ev'),
          name: trimmedLabel,
          group: newRecipeGroup.trim() || 'Custom',
          enabled: true,
          trigger:
            newRecipeTrigger === 'on_timer'
              ? { type: 'on_timer', intervalSec: 5 }
              : newRecipeTrigger === 'on_key_press'
                ? { type: 'on_key_press', key: 'Space' }
                : newRecipeTrigger === 'on_custom_event'
                  ? { type: 'on_custom_event', eventName: trimmedLabel.replace(/\s+/g, '') || 'CustomEvent' }
                  : { type: newRecipeTrigger },
          conditions: [],
          actions: [
            {
              id: uid('act'),
              type: 'show_notice',
              messageExpr: `${trimmedLabel} triggered!`,
            },
          ],
          elseActions: [],
        };
    const recipe = createCustomRecipeFromEvent(baseEvent, {
      label: trimmedLabel,
      group: newRecipeGroup.trim() || 'Custom',
      description: newRecipeDesc.trim() || undefined,
    });
    onSaveCustomRecipe(recipe);
    setNewRecipeLabel('');
    setNewRecipeDesc('');
    setNewRecipeSourceEventId('');
    setCreatingCustomRecipe(false);
    setRecipeSavedFlash(recipe.label);
    window.setTimeout(() => {
      setRecipeSavedFlash((cur) => (cur === recipe.label ? null : cur));
    }, 2600);
  };

  const allWidgets = scene
    ? flattenWidgets(resolveSceneWidgetsWithPrefabs(scene.widgets, project.prefabs))
    : project.scenes.flatMap((s) => flattenWidgets(resolveSceneWidgetsWithPrefabs(s.widgets, project.prefabs)));

  const modalWidgets = allWidgets.filter((w) => w.type === 'modal');
  const sidebarWidgets = allWidgets.filter((w) => w.type === 'sidebar');
  const collapsibleWidgets = allWidgets.filter((w) => w.type === 'collapsible');
  const tabWidgets = allWidgets.filter((w) => w.type === 'tabs');
  const mapWidgets = allWidgets.filter((w) => w.type === 'image_map');
  const choiceWidgets = allWidgets.filter((w) => w.type === 'choice_menu');
  const countdownWidgets = allWidgets.filter((w) => w.type === 'countdown_timer');

  const arrayNames = Object.keys(project.data.arrays);
  const dictNames = Object.keys(project.data.dictionaries);
  const customEventNames = Array.from(
    new Set(
      [...events, ...(project.globalEvents ?? [])]
        .filter((e) => e.trigger.type === 'on_custom_event' && e.trigger.eventName)
        .map((e) => e.trigger.eventName as string),
    ),
  );
  const folderNames = Array.from(
    new Set(events.map((e) => (e.group ?? '').trim()).filter(Boolean)),
  );

  const addEvent = (presetTrigger?: EventTriggerType) => {
    const firstWidget = allWidgets.find((w) => w.type === 'button' || w.type === 'image') ?? allWidgets[0];
    const trigType = presetTrigger ?? (scope === 'global' ? 'on_key_press' : 'on_widget_click');
    let name = `When ${firstWidget?.name ?? 'Widget'} Clicked`;
    let trigger: GameEvent['trigger'] = { type: trigType, widgetId: firstWidget?.id };

    if (trigType === 'on_custom_event') {
      name = 'Linked Event: MyActionChain';
      trigger = { type: 'on_custom_event', eventName: 'MyActionChain' };
    } else if (trigType === 'on_timer') {
      name = 'Periodic Timer (Every 5s)';
      trigger = { type: 'on_timer', intervalSec: 5 };
    } else if (trigType === 'on_key_press') {
      name = 'Keyboard Shortcut (Space)';
      trigger = { type: 'on_key_press', key: 'Space' };
    } else if (trigType === 'on_hotspot_click') {
      const firstMap = mapWidgets[0];
      name = 'When Map Hotspot Clicked';
      trigger = {
        type: 'on_hotspot_click',
        widgetId: firstMap?.id,
        hotspotId: firstMap?.props.hotspots?.[0]?.id ?? '',
      };
    }

    const newEv: GameEvent = {
      id: uid('ev'),
      name,
      enabled: true,
      trigger,
      conditions: [],
      actions: [
        {
          id: uid('act'),
          type: 'show_notice',
          messageExpr: 'Action executed!',
        },
      ],
    };
    onUpdateEvents((list) => [...list, newEv]);
  };

  const updateEvent = (eventId: string, updater: (ev: GameEvent) => GameEvent) => {
    onUpdateEvents((list) => list.map((ev) => (ev.id === eventId ? updater(ev) : ev)));
  };

  const deleteEvent = (eventId: string) => {
    setConfirmDeleteEventId(null);
    onUpdateEvents((list) => list.filter((ev) => ev.id !== eventId));
  };

  const duplicateEvent = (eventId: string) => {
    onUpdateEvents((list) => {
      const idx = list.findIndex((ev) => ev.id === eventId);
      if (idx === -1) return list;
      const cloned = duplicateEventWithNewIds(list[idx], uid);
      const next = [...list];
      next.splice(idx + 1, 0, cloned);
      return next;
    });
  };

  const moveEvent = (eventId: string, direction: 'up' | 'down') => {
    onUpdateEvents((list) => {
      const idx = list.findIndex((ev) => ev.id === eventId);
      if (idx === -1) return list;
      return moveItemInList(list, idx, direction);
    });
  };

  const renderActionEditor = (
    eventId: string,
    actions: EventAction[],
    branch: 'actions' | 'elseActions',
  ) => {
    const setBranch = (next: EventAction[]) => {
      updateEvent(eventId, (ev) => ({ ...ev, [branch]: next }));
    };

    const addAction = () => {
      setBranch([
        ...actions,
        { id: uid('act'), type: 'show_notice', messageExpr: 'Something happened!' },
      ]);
    };

    const updateAction = (actId: string, patch: Partial<EventAction>) => {
      setBranch(actions.map((a) => (a.id === actId ? { ...a, ...patch } : a)));
    };

    const removeAction = (actId: string) => {
      setBranch(actions.filter((a) => a.id !== actId));
    };

    const moveAction = (index: number, direction: 'up' | 'down') => {
      setBranch(moveItemInList(actions, index, direction));
    };

    return (
      <div className="space-y-2">
        {actions.map((act, idx) => (
          <div key={act.id} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <span className="font-mono text-[11px] text-slate-400 shrink-0 tabular-nums">{idx + 1}.</span>
                <select
                  aria-label={`Action type ${idx + 1}`}
                  value={act.type}
                  onChange={(e) => {
                    const nextType = e.target.value as EventActionType;
                    const defaults: Partial<EventAction> = { type: nextType };
                    if (nextType === 'set_random_number') {
                      defaults.targetPath = act.targetPath || 'variables.roll';
                      defaults.minVal = act.minVal ?? 1;
                      defaults.maxVal = act.maxVal ?? 100;
                    } else if (nextType === 'compute_math') {
                      defaults.targetPath = act.targetPath || 'variables.score';
                      defaults.formulaExpr = act.formulaExpr || '{{variables.score}} + 100';
                    } else if (nextType === 'weighted_choice') {
                      defaults.targetPath = act.targetPath || 'variables.rollResult';
                      defaults.choices = act.choices ?? [
                        { id: uid('ch'), label: 'Common Bonus', value: 'Common', weight: 70 },
                        { id: uid('ch'), label: 'Rare Jackpot', value: 'Rare', weight: 30 },
                      ];
                      defaults.messageExpr = act.messageExpr || 'Rolled: {{@choiceLabel}}!';
                    } else if (nextType === 'for_each_array') {
                      defaults.arrayName = act.arrayName || arrayNames[0] || '';
                      defaults.itemField = act.itemField || 'stamina';
                      defaults.loopOp = act.loopOp || 'add';
                      defaults.valueExpr = act.valueExpr || '2';
                    } else if (nextType === 'update_array_items') {
                      defaults.arrayName = act.arrayName || arrayNames[0] || '';
                      defaults.matchField = act.matchField ?? 'id';
                      defaults.matchValueExpr = act.matchValueExpr ?? '@clickedItem.id';
                      defaults.itemField = act.itemField || 'groupId';
                      defaults.loopOp = act.loopOp || 'set';
                      defaults.valueExpr = act.valueExpr ?? 'my_group';
                    } else if (nextType === 'go_back_scene') {
                      defaults.fallbackSceneId = act.fallbackSceneId || '';
                    } else if (nextType === 'confirm_dialog') {
                      defaults.confirmTitle = act.confirmTitle || 'Confirm Action';
                      defaults.confirmMessage = act.confirmMessage || 'Are you sure you want to continue?';
                      defaults.confirmOkLabel = act.confirmOkLabel || 'Confirm';
                      defaults.confirmCancelLabel = act.confirmCancelLabel || 'Cancel';
                    } else if (nextType === 'sort_array') {
                      defaults.arrayName = act.arrayName || arrayNames[0] || '';
                      defaults.itemField = act.itemField || 'name';
                      defaults.sortDirection = act.sortDirection || 'asc';
                    } else if (nextType === 'shuffle_array' || nextType === 'clear_array') {
                      defaults.arrayName = act.arrayName || arrayNames[0] || '';
                    } else if (nextType === 'pick_random_from_array') {
                      defaults.arrayName = act.arrayName || arrayNames[0] || '';
                      defaults.itemField = act.itemField || 'id';
                      defaults.targetPath = act.targetPath || 'variables.pickedId';
                      defaults.preventDuplicates = act.preventDuplicates ?? true;
                    } else if (nextType === 'compute_array_stat') {
                      defaults.arrayName = act.arrayName || arrayNames[0] || '';
                      defaults.statOp = act.statOp || 'sum';
                      defaults.itemField = act.itemField || 'score';
                      defaults.targetPath = act.targetPath || 'variables.totalScore';
                    } else if (nextType === 'merge_arrays') {
                      defaults.sourceArrays =
                        act.sourceArrays && act.sourceArrays.length > 0
                          ? act.sourceArrays
                          : arrayNames.slice(0, 2);
                      defaults.targetArrayName = act.targetArrayName || 'combined_leaderboard';
                      defaults.itemField = act.itemField || '';
                      defaults.sortDirection = act.sortDirection || 'desc';
                      defaults.preventDuplicates = act.preventDuplicates ?? true;
                    } else if (nextType === 'move_item_between_arrays') {
                      defaults.arrayName = act.arrayName || arrayNames[0] || '';
                      defaults.targetArrayName = act.targetArrayName || arrayNames[1] || arrayNames[0] || '';
                      defaults.itemIdExpr = act.itemIdExpr || '@clickedItem.id';
                      defaults.preventDuplicates = act.preventDuplicates ?? true;
                    } else if (nextType === 'lookup_array_item') {
                      defaults.arrayName = act.arrayName || arrayNames[0] || '';
                      defaults.matchField = act.matchField || 'id';
                      defaults.matchValueExpr = act.matchValueExpr || '{{variables.selectedId}}';
                      defaults.itemField = act.itemField ?? 'name';
                      defaults.targetPath = act.targetPath ?? 'variables.foundName';
                      defaults.dictName = act.dictName ?? '';
                    } else if (nextType === 'reset_array') {
                      defaults.arrayName = act.arrayName || arrayNames[0] || '';
                    } else if (nextType === 'clone_array') {
                      defaults.arrayName = act.arrayName || arrayNames[0] || '';
                      defaults.targetArrayName = act.targetArrayName || arrayNames[1] || 'roundPool';
                    } else if (nextType === 'repeat_event') {
                      defaults.eventName = act.eventName || customEventNames[0] || '';
                      defaults.repeatCountExpr = act.repeatCountExpr || '10';
                    } else if (nextType === 'wait') {
                      defaults.delaySec = act.delaySec ?? 1;
                    } else if (nextType === 'open_modal' || nextType === 'close_modal') {
                      defaults.targetWidgetId = act.targetWidgetId || modalWidgets[0]?.id || '';
                    } else if (
                      nextType === 'open_sidebar' ||
                      nextType === 'close_sidebar' ||
                      nextType === 'toggle_sidebar'
                    ) {
                      defaults.targetWidgetId = act.targetWidgetId || sidebarWidgets[0]?.id || '';
                    } else if (
                      nextType === 'expand_collapsible' ||
                      nextType === 'collapse_collapsible' ||
                      nextType === 'toggle_collapsible'
                    ) {
                      defaults.targetWidgetId =
                        act.targetWidgetId || collapsibleWidgets[0]?.id || '';
                    } else if (nextType === 'set_active_tab') {
                      defaults.targetWidgetId = act.targetWidgetId || tabWidgets[0]?.id || '';
                      defaults.tabIndex = act.tabIndex ?? 0;
                    } else if (nextType === 'show_toast') {
                      defaults.toastTitle = act.toastTitle || 'Achievement Unlocked';
                      defaults.toastSubtitle = act.toastSubtitle || 'You reached a new milestone!';
                      defaults.toastIcon = act.toastIcon || 'trophy';
                    } else if (nextType === 'floating_text') {
                      defaults.floatingTextExpr = act.floatingTextExpr || '+10';
                      defaults.floatingColor = act.floatingColor || '#22c55e';
                      defaults.floatingSize = act.floatingSize || 'md';
                    } else if (nextType === 'set_game_theme') {
                      defaults.themeId = act.themeId || project.gameThemes?.[0]?.id || 'dark';
                    } else if (nextType === 'toggle_boolean') {
                      defaults.targetPath = act.targetPath || 'variables.isEnabled';
                    } else if (nextType === 'filter_array') {
                      defaults.arrayName = act.arrayName || arrayNames[0] || '';
                      defaults.targetArrayName = act.targetArrayName || 'filteredItems';
                      defaults.matchField = act.matchField || 'status';
                      defaults.filterOperator = act.filterOperator || 'equals';
                      defaults.matchValueExpr = act.matchValueExpr ?? 'active';
                    } else if (nextType === 'remove_matching_array_items') {
                      defaults.arrayName = act.arrayName || arrayNames[0] || '';
                      defaults.matchField = act.matchField || 'status';
                      defaults.filterOperator = act.filterOperator || 'equals';
                      defaults.matchValueExpr = act.matchValueExpr ?? 'eliminated';
                    } else if (nextType === 'scroll_to_widget') {
                      defaults.targetWidgetId = act.targetWidgetId || '__top__';
                    } else if (nextType === 'copy_to_clipboard') {
                      defaults.valueExpr = act.valueExpr || '{{variables.shareCode}}';
                      defaults.messageExpr = act.messageExpr ?? 'Copied to clipboard!';
                    } else if (nextType === 'control_countdown') {
                      defaults.targetWidgetId = act.targetWidgetId || countdownWidgets[0]?.id || '';
                      defaults.countdownAction = act.countdownAction || 'start';
                    } else if (nextType === 'save_slot' || nextType === 'load_slot') {
                      defaults.slotId = act.slotId ?? 1;
                    } else if (nextType === 'prompt_input_dialog') {
                      defaults.confirmTitle = act.confirmTitle || 'Enter Name';
                      defaults.confirmMessage = act.confirmMessage || 'Type your answer below:';
                      defaults.promptPlaceholder = act.promptPlaceholder || 'Type here...';
                      defaults.confirmOkLabel = act.confirmOkLabel || 'Submit';
                      defaults.confirmCancelLabel = act.confirmCancelLabel || 'Cancel';
                      defaults.targetPath = act.targetPath || 'variables.playerInput';
                    } else if (nextType === 'slice_array') {
                      defaults.arrayName = act.arrayName || arrayNames[0] || '';
                      defaults.sliceMode = act.sliceMode || 'first';
                      defaults.sliceCountExpr = act.sliceCountExpr || '5';
                      defaults.sliceStartExpr = act.sliceStartExpr || '0';
                    } else if (nextType === 'transform_text') {
                      defaults.targetPath = act.targetPath || 'variables.formattedText';
                      defaults.textOp = act.textOp || 'uppercase';
                      defaults.valueExpr = act.valueExpr || '{{variables.playerName}}';
                      defaults.separator = act.separator ?? ', ';
                      defaults.arrayName = act.arrayName || arrayNames[0] || '';
                      defaults.itemField = act.itemField || 'name';
                    } else if (nextType === 'chance_branch') {
                      defaults.chancePctExpr = act.chancePctExpr || '50';
                      defaults.eventName = act.eventName || customEventNames[0] || '';
                      defaults.failEventName = act.failEventName || '';
                    } else if (nextType === 'deduplicate_array') {
                      defaults.arrayName = act.arrayName || arrayNames[0] || '';
                      defaults.matchField = act.matchField || 'id';
                      defaults.dedupeKeep = act.dedupeKeep || 'first';
                    } else if (nextType === 'clear_dictionary') {
                      defaults.dictName = act.dictName || dictNames[0] || '';
                    } else if (nextType === 'set_language') {
                      defaults.languageCode = act.languageCode || project.localization?.languages?.[0]?.code || 'en';
                    } else if (nextType === 'delete_save_slot') {
                      defaults.slotId = act.slotId ?? 1;
                    }
                    updateAction(act.id, defaults);
                  }}
                  className="flex-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-900 dark:text-slate-100"
                >
                  {(Object.keys(ACTION_LABELS) as EventActionType[]).map((k) => (
                    <option key={k} value={k}>
                      {ACTION_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  data-testid="action-move-up"
                  aria-label={`Move action ${idx + 1} up`}
                  title="Move action up"
                  disabled={idx === 0}
                  onClick={() => moveAction(idx, 'up')}
                  className="p-1 text-slate-400 hover:text-blue-600 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  data-testid="action-move-down"
                  aria-label={`Move action ${idx + 1} down`}
                  title="Move action down"
                  disabled={idx === actions.length - 1}
                  onClick={() => moveAction(idx, 'down')}
                  className="p-1 text-slate-400 hover:text-blue-600 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Delete action ${idx + 1}`}
                  title="Delete action"
                  onClick={() => removeAction(act.id)}
                  className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {act.type === 'go_to_scene' && (
              <select
                aria-label="Target scene"
                data-testid="action-go-to-scene-select"
                value={act.targetSceneId ?? ''}
                onChange={(e) => updateAction(act.id, { targetSceneId: e.target.value })}
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
              >
                <optgroup label="Navigation History">
                  <option value="__prev_scene__">← Previous Scene (Go Back)</option>
                  <option value="__next_scene__">→ Next Scene (Go Forward)</option>
                </optgroup>
                <optgroup label="Specific Scene">
                  {project.scenes.map((sc) => (
                    <option key={sc.id} value={sc.id}>
                      Scene: {sc.name}
                    </option>
                  ))}
                </optgroup>
              </select>
            )}

            {act.type === 'go_back_scene' && (
              <div className="space-y-1.5" data-testid="action-go-back-editor">
                <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Fallback Scene (if no previous scene in history)
                </label>
                <select
                  aria-label="Fallback scene"
                  value={act.fallbackSceneId ?? ''}
                  onChange={(e) => updateAction(act.id, { fallbackSceneId: e.target.value || undefined })}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                >
                  <option value="">Stay on current scene (no fallback)</option>
                  {project.scenes.map((sc) => (
                    <option key={sc.id} value={sc.id}>
                      Fallback: {sc.name}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Returns automatically to whichever scene the player came from before opening this scene.
                </p>
              </div>
            )}

            {act.type === 'confirm_dialog' && (
              <div className="space-y-2" data-testid="action-confirm-dialog-editor">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="flex items-center gap-1 min-w-0">
                    <input
                      type="text"
                      aria-label="Confirmation title"
                      data-testid="action-confirm-title-input"
                      value={act.confirmTitle ?? ''}
                      onChange={(e) => updateAction(act.id, { confirmTitle: e.target.value })}
                      placeholder="Title (e.g. Confirm Purchase)"
                      className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                    />
                    <InsertVariableButton
                      project={project}
                      compact
                      mode="template"
                      includeEventSyntax
                      ariaLabel="Insert variable into Confirmation Title"
                      testId="action-insert-confirm-title"
                      onInsert={(tok) =>
                        updateAction(act.id, { confirmTitle: `${act.confirmTitle ?? ''}${tok}` })
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      aria-label="Confirm button label"
                      value={act.confirmOkLabel ?? ''}
                      onChange={(e) => updateAction(act.id, { confirmOkLabel: e.target.value })}
                      placeholder="Confirm"
                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      aria-label="Cancel button label"
                      value={act.confirmCancelLabel ?? ''}
                      onChange={(e) => updateAction(act.id, { confirmCancelLabel: e.target.value })}
                      placeholder="Cancel"
                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Popup Message
                    </label>
                    <InsertVariableButton
                      project={project}
                      compact
                      label="Insert Variable"
                      mode="template"
                      includeEventSyntax
                      ariaLabel="Insert variable into Confirmation Message"
                      testId="action-insert-confirm-message"
                      onInsert={(tok) =>
                        updateAction(act.id, { confirmMessage: `${act.confirmMessage ?? ''}${tok}` })
                      }
                    />
                  </div>
                  <textarea
                    rows={2}
                    aria-label="Confirmation message"
                    data-testid="action-confirm-message-input"
                    value={act.confirmMessage ?? ''}
                    onChange={(e) => updateAction(act.id, { confirmMessage: e.target.value })}
                    placeholder="Message (supports {{variables...}}, e.g. Spend $500 to recruit?)"
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Pauses all remaining actions below until the player clicks Confirm. Clicking Cancel stops cleanly.
                </p>
              </div>
            )}

            {act.type === 'prompt_input_dialog' && (
              <div className="space-y-2" data-testid="prompt-dialog-editor">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Popup Title
                    </label>
                    <div className="flex items-center gap-1 min-w-0">
                      <input
                        type="text"
                        aria-label="Prompt dialog title"
                        data-testid="action-prompt-title-input"
                        value={act.confirmTitle ?? ''}
                        onChange={(e) => updateAction(act.id, { confirmTitle: e.target.value })}
                        placeholder="Title (e.g. Name Your Agency)"
                        className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                      />
                      <InsertVariableButton
                        project={project}
                        compact
                        mode="template"
                        includeEventSyntax
                        ariaLabel="Insert variable into Prompt Title"
                        testId="action-insert-prompt-title"
                        onInsert={(tok) =>
                          updateAction(act.id, { confirmTitle: `${act.confirmTitle ?? ''}${tok}` })
                        }
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Save Answer To Variable Path
                    </label>
                    <div className="flex items-center gap-1 min-w-0">
                      <input
                        type="text"
                        aria-label="Prompt target variable path"
                        data-testid="action-prompt-target-path"
                        value={act.targetPath ?? ''}
                        onChange={(e) => updateAction(act.id, { targetPath: e.target.value })}
                        placeholder="variables.agencyName"
                        className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                      />
                      <InsertVariableButton
                        project={project}
                        compact
                        mode="path"
                        includeEventSyntax
                        ariaLabel="Pick target variable for Prompt answer"
                        testId="action-insert-prompt-target"
                        onInsert={(tok) => updateAction(act.id, { targetPath: tok })}
                      />
                    </div>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Prompt Question / Instructions
                    </label>
                    <InsertVariableButton
                      project={project}
                      compact
                      label="Insert Variable"
                      mode="template"
                      includeEventSyntax
                      ariaLabel="Insert variable into Prompt Message"
                      testId="action-insert-prompt-message"
                      onInsert={(tok) =>
                        updateAction(act.id, { confirmMessage: `${act.confirmMessage ?? ''}${tok}` })
                      }
                    />
                  </div>
                  <textarea
                    rows={2}
                    aria-label="Prompt dialog message"
                    data-testid="action-prompt-message-input"
                    value={act.confirmMessage ?? ''}
                    onChange={(e) => updateAction(act.id, { confirmMessage: e.target.value })}
                    placeholder="Enter a name or redeem code..."
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    aria-label="Prompt input placeholder"
                    value={act.promptPlaceholder ?? ''}
                    onChange={(e) => updateAction(act.id, { promptPlaceholder: e.target.value })}
                    placeholder="Input placeholder (e.g. Starlight Studio)"
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                  />
                  <div className="flex items-center gap-1 min-w-0">
                    <input
                      type="text"
                      aria-label="Prompt default value"
                      value={act.valueExpr ?? ''}
                      onChange={(e) => updateAction(act.id, { valueExpr: e.target.value })}
                      placeholder="Default value (optional, supports {{...}})"
                      className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                    />
                    <InsertVariableButton
                      project={project}
                      compact
                      mode="template"
                      includeEventSyntax
                      ariaLabel="Insert variable into Prompt Default Value"
                      testId="action-insert-prompt-default"
                      onInsert={(tok) =>
                        updateAction(act.id, { valueExpr: `${act.valueExpr ?? ''}${tok}` })
                      }
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    aria-label="Prompt submit button label"
                    value={act.confirmOkLabel ?? ''}
                    onChange={(e) => updateAction(act.id, { confirmOkLabel: e.target.value })}
                    placeholder="Submit"
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    aria-label="Prompt cancel button label"
                    value={act.confirmCancelLabel ?? ''}
                    onChange={(e) => updateAction(act.id, { confirmCancelLabel: e.target.value })}
                    placeholder="Cancel"
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    aria-label="Optional cancel custom event"
                    value={act.cancelEventName ?? ''}
                    onChange={(e) => updateAction(act.id, { cancelEventName: e.target.value })}
                    placeholder="On Cancel Event (optional)"
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                  />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Shows a themed input popup, saves the typed answer to the variable path (and <code className="font-mono">@inputValue</code>), then runs all actions below.
                </p>
              </div>
            )}

            {act.type === 'set_value' && (
              <div className="space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="flex items-center gap-1 min-w-0">
                    <input
                      type="text"
                      value={act.targetPath ?? ''}
                      onChange={(e) => updateAction(act.id, { targetPath: e.target.value })}
                      placeholder="Path (e.g. variables.score or dictionaries.stats.vocal)"
                      className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                    />
                    <InsertVariableButton
                      project={project}
                      compact
                      mode="path"
                      includeEventSyntax
                      ariaLabel="Insert path into Set Value target"
                      testId="action-insert-target-path"
                      onInsert={(tok) => updateAction(act.id, { targetPath: tok })}
                    />
                  </div>
                  <div className="flex items-center gap-1 min-w-0">
                    <input
                      type="text"
                      value={act.valueExpr ?? ''}
                      onChange={(e) => updateAction(act.id, { valueExpr: e.target.value })}
                      placeholder="Value or @clickedItem.id"
                      className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                    />
                    <InsertVariableButton
                      project={project}
                      compact
                      mode="template"
                      includeEventSyntax
                      ariaLabel="Insert variable or syntax into Set Value"
                      testId="action-insert-value-expr"
                      onInsert={(tok) => updateAction(act.id, { valueExpr: `${act.valueExpr ?? ''}${tok}` })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center gap-1.5">
                    <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 shrink-0">
                      Min Limit
                    </label>
                    <input
                      type="number"
                      data-testid="action-min-limit"
                      aria-label="Minimum point limit (optional)"
                      placeholder="No min"
                      value={act.minVal ?? ''}
                      onChange={(e) => {
                        const raw = e.target.value.trim();
                        updateAction(act.id, { minVal: raw === '' ? undefined : Number(raw) });
                      }}
                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 shrink-0">
                      Max Limit
                    </label>
                    <input
                      type="number"
                      data-testid="action-max-limit"
                      aria-label="Maximum point limit (optional)"
                      placeholder="No max (e.g. 100)"
                      value={act.maxVal ?? ''}
                      onChange={(e) => {
                        const raw = e.target.value.trim();
                        updateAction(act.id, { maxVal: raw === '' ? undefined : Number(raw) });
                      }}
                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
            )}

            {act.type === 'add_number' && (
              <div className="space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="flex items-center gap-1 min-w-0">
                    <input
                      type="text"
                      value={act.targetPath ?? 'variables.money'}
                      onChange={(e) => updateAction(act.id, { targetPath: e.target.value })}
                      placeholder="Number path (e.g. variables.money or dictionaries.stats.vocal)"
                      className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                    />
                    <InsertVariableButton
                      project={project}
                      compact
                      mode="path"
                      ariaLabel="Insert variable path into Add Number target"
                      testId="action-insert-target-path"
                      onInsert={(tok) => updateAction(act.id, { targetPath: tok })}
                    />
                  </div>
                  <div className="flex items-center gap-1 min-w-0">
                    <input
                      type="text"
                      value={act.deltaExpr ?? '100'}
                      onChange={(e) => updateAction(act.id, { deltaExpr: e.target.value })}
                      placeholder="Delta (e.g. 500 or -{{@clickedItem.cost}})"
                      className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                    />
                    <InsertVariableButton
                      project={project}
                      compact
                      mode="template"
                      includeEventSyntax
                      ariaLabel="Insert variable or syntax into Add Number delta"
                      testId="action-insert-delta-expr"
                      onInsert={(tok) => updateAction(act.id, { deltaExpr: `${act.deltaExpr ?? ''}${tok}` })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center gap-1.5">
                    <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 shrink-0">
                      Min Limit
                    </label>
                    <input
                      type="number"
                      data-testid="action-min-limit"
                      aria-label="Minimum point limit (optional)"
                      placeholder="Default: 0"
                      value={act.minVal ?? ''}
                      onChange={(e) => {
                        const raw = e.target.value.trim();
                        updateAction(act.id, { minVal: raw === '' ? undefined : Number(raw) });
                      }}
                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 shrink-0">
                      Max Limit
                    </label>
                    <input
                      type="number"
                      data-testid="action-max-limit"
                      aria-label="Maximum point limit (optional)"
                      placeholder="No max (e.g. 100)"
                      value={act.maxVal ?? ''}
                      onChange={(e) => {
                        const raw = e.target.value.trim();
                        updateAction(act.id, { maxVal: raw === '' ? undefined : Number(raw) });
                      }}
                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
            )}

            {act.type === 'compute_math' && (
              <div className="space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="flex items-center gap-1 min-w-0">
                    <input
                      type="text"
                      value={act.targetPath ?? 'variables.score'}
                      onChange={(e) => updateAction(act.id, { targetPath: e.target.value })}
                      placeholder="Store result in (e.g. variables.score)"
                      className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                    />
                    <InsertVariableButton
                      project={project}
                      compact
                      mode="path"
                      ariaLabel="Insert target path into Compute Math"
                      testId="action-insert-target-path"
                      onInsert={(tok) => updateAction(act.id, { targetPath: tok })}
                    />
                  </div>
                  <div className="flex items-center gap-1 min-w-0">
                    <input
                      type="text"
                      value={act.formulaExpr ?? ''}
                      onChange={(e) => updateAction(act.id, { formulaExpr: e.target.value })}
                      placeholder="Formula: ({{variables.score}} + 50) * 2"
                      className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                    />
                    <InsertVariableButton
                      project={project}
                      compact
                      mode="template"
                      includeEventSyntax
                      ariaLabel="Insert variable or math syntax into Formula"
                      testId="action-insert-formula-expr"
                      onInsert={(tok) => updateAction(act.id, { formulaExpr: `${act.formulaExpr ?? ''}${tok}` })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center gap-1.5">
                    <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 shrink-0">
                      Min Limit
                    </label>
                    <input
                      type="number"
                      data-testid="action-min-limit"
                      aria-label="Minimum point limit (optional)"
                      placeholder="No min"
                      value={act.minVal ?? ''}
                      onChange={(e) => {
                        const raw = e.target.value.trim();
                        updateAction(act.id, { minVal: raw === '' ? undefined : Number(raw) });
                      }}
                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 shrink-0">
                      Max Limit
                    </label>
                    <input
                      type="number"
                      data-testid="action-max-limit"
                      aria-label="Maximum point limit (optional)"
                      placeholder="No max (e.g. 100)"
                      value={act.maxVal ?? ''}
                      onChange={(e) => {
                        const raw = e.target.value.trim();
                        updateAction(act.id, { maxVal: raw === '' ? undefined : Number(raw) });
                      }}
                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
            )}

            {act.type === 'set_random_number' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="flex items-center gap-1 min-w-0">
                  <input
                    type="text"
                    value={act.targetPath ?? 'variables.roll'}
                    onChange={(e) => updateAction(act.id, { targetPath: e.target.value })}
                    placeholder="variables.roll"
                    className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                  />
                  <InsertVariableButton
                    project={project}
                    compact
                    mode="path"
                    ariaLabel="Insert target path into Random Number"
                    testId="action-insert-target-path"
                    onInsert={(tok) => updateAction(act.id, { targetPath: tok })}
                  />
                </div>
                <input
                  type="number"
                  aria-label="Minimum random value"
                  value={act.minVal ?? 1}
                  onChange={(e) => updateAction(act.id, { minVal: Number(e.target.value) })}
                  placeholder="Min"
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                />
                <input
                  type="number"
                  aria-label="Maximum random value"
                  value={act.maxVal ?? 100}
                  onChange={(e) => updateAction(act.id, { maxVal: Number(e.target.value) })}
                  placeholder="Max"
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                />
              </div>
            )}

            {act.type === 'weighted_choice' && (
              <div className="space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="flex items-center gap-1 min-w-0">
                    <input
                      type="text"
                      value={act.targetPath ?? 'variables.rollResult'}
                      onChange={(e) => updateAction(act.id, { targetPath: e.target.value })}
                      placeholder="Store choice in path"
                      className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                    />
                    <InsertVariableButton
                      project={project}
                      compact
                      mode="path"
                      ariaLabel="Insert target path into Weighted Choice"
                      testId="action-insert-target-path"
                      onInsert={(tok) => updateAction(act.id, { targetPath: tok })}
                    />
                  </div>
                  <div className="flex items-center gap-1 min-w-0">
                    <input
                      type="text"
                      value={act.messageExpr ?? ''}
                      onChange={(e) => updateAction(act.id, { messageExpr: e.target.value })}
                      placeholder="Notice (e.g. Rolled {{@choiceLabel}}!)"
                      className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                    />
                    <InsertVariableButton
                      project={project}
                      compact
                      mode="template"
                      includeEventSyntax
                      ariaLabel="Insert variable or syntax into Weighted Choice notice"
                      testId="action-insert-message-expr"
                      onInsert={(tok) => updateAction(act.id, { messageExpr: `${act.messageExpr ?? ''}${tok}` })}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  {(act.choices ?? []).map((ch, ci) => (
                    <div key={ch.id} className="grid grid-cols-12 gap-1.5 items-center">
                      <input
                        type="text"
                        value={ch.label}
                        onChange={(e) => {
                          const next = [...(act.choices ?? [])];
                          next[ci] = { ...ch, label: e.target.value };
                          updateAction(act.id, { choices: next });
                        }}
                        placeholder="Label"
                        className="col-span-5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs"
                      />
                      <input
                        type="text"
                        value={ch.value}
                        onChange={(e) => {
                          const next = [...(act.choices ?? [])];
                          next[ci] = { ...ch, value: e.target.value };
                          updateAction(act.id, { choices: next });
                        }}
                        placeholder="Value"
                        className="col-span-4 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono"
                      />
                      <input
                        type="number"
                        min={1}
                        value={ch.weight}
                        onChange={(e) => {
                          const next = [...(act.choices ?? [])];
                          next[ci] = { ...ch, weight: Math.max(1, Number(e.target.value) || 1) };
                          updateAction(act.id, { choices: next });
                        }}
                        placeholder="Wt"
                        className="col-span-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs tabular-nums"
                      />
                      <button
                        type="button"
                        aria-label={`Remove choice ${ci + 1}`}
                        onClick={() => {
                          const next = (act.choices ?? []).filter((_, idx2) => idx2 !== ci);
                          updateAction(act.id, { choices: next });
                        }}
                        className="col-span-1 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      const next: WeightedChoiceDef[] = [
                        ...(act.choices ?? []),
                        { id: uid('ch'), label: 'New Outcome', value: 'Outcome', weight: 25 },
                      ];
                      updateAction(act.id, { choices: next });
                    }}
                    className="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer"
                  >
                    + Add Weighted Outcome
                  </button>
                </div>
              </div>
            )}

            {act.type === 'for_each_array' && (
              <div className="space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <select
                    aria-label="Array to loop over"
                    value={act.arrayName ?? arrayNames[0] ?? ''}
                    onChange={(e) => updateAction(act.id, { arrayName: e.target.value })}
                    className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                  >
                    {arrayNames.map((name) => (
                      <option key={name} value={name}>
                        arrays.{name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={act.itemField ?? ''}
                    onChange={(e) => updateAction(act.id, { itemField: e.target.value })}
                    placeholder="Field (e.g. stamina)"
                    className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                  />
                  <select
                    aria-label="Loop operation"
                    value={act.loopOp ?? 'add'}
                    onChange={(e) => updateAction(act.id, { loopOp: e.target.value as 'add' | 'set' | 'multiply' })}
                    className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                  >
                    <option value="add">Add (+)</option>
                    <option value="set">Set (=)</option>
                    <option value="multiply">Multiply (×)</option>
                  </select>
                  <div className="flex items-center gap-1 min-w-0">
                    <input
                      type="text"
                      value={act.valueExpr ?? '2'}
                      onChange={(e) => updateAction(act.id, { valueExpr: e.target.value })}
                      placeholder="Value (e.g. 5)"
                      className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                    />
                    <InsertVariableButton
                      project={project}
                      compact
                      mode="template"
                      includeEventSyntax
                      ariaLabel="Insert variable or syntax into Loop value"
                      testId="action-insert-value-expr"
                      onInsert={(tok) => updateAction(act.id, { valueExpr: `${act.valueExpr ?? ''}${tok}` })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center gap-1.5">
                    <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 shrink-0">
                      Min Limit
                    </label>
                    <input
                      type="number"
                      data-testid="action-min-limit"
                      aria-label="Minimum point limit (optional)"
                      placeholder="No min (e.g. 0)"
                      value={act.minVal ?? ''}
                      onChange={(e) => {
                        const raw = e.target.value.trim();
                        updateAction(act.id, { minVal: raw === '' ? undefined : Number(raw) });
                      }}
                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 shrink-0">
                      Max Limit
                    </label>
                    <input
                      type="number"
                      data-testid="action-max-limit"
                      aria-label="Maximum point limit (optional)"
                      placeholder="No max (e.g. 100)"
                      value={act.maxVal ?? ''}
                      onChange={(e) => {
                        const raw = e.target.value.trim();
                        updateAction(act.id, { maxVal: raw === '' ? undefined : Number(raw) });
                      }}
                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
            )}

            {act.type === 'update_array_items' && (() => {
              const chosenArr = act.arrayName || arrayNames[0] || '';
              const fieldKeys = chosenArr ? getArrayFieldKeys(project.data.arrays, chosenArr) : [];
              const fieldListId = `update-arr-fields-${act.id}`;
              return (
                <div className="space-y-2" data-testid="update-array-items-editor">
                  <datalist id={fieldListId}>
                    {fieldKeys.map((fk) => (
                      <option key={fk} value={fk} />
                    ))}
                  </datalist>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Target Array
                      </label>
                      <select
                        aria-label="Target array to update"
                        value={chosenArr}
                        onChange={(e) => updateAction(act.id, { arrayName: e.target.value })}
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                      >
                        {arrayNames.map((name) => (
                          <option key={name} value={name}>
                            arrays.{name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Match Field (Where)
                      </label>
                      <input
                        type="text"
                        list={fieldListId}
                        aria-label="Match field"
                        value={act.matchField ?? ''}
                        onChange={(e) => updateAction(act.id, { matchField: e.target.value })}
                        placeholder="id or groupId (blank = all)"
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Equals Value
                      </label>
                      <div className="flex items-center gap-1 min-w-0">
                        <input
                          type="text"
                          aria-label="Match equals value"
                          value={act.matchValueExpr ?? ''}
                          onChange={(e) => updateAction(act.id, { matchValueExpr: e.target.value })}
                          placeholder="@clickedItem.id or my_group"
                          className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                        />
                        <InsertVariableButton
                          project={project}
                          compact
                          mode="template"
                          includeEventSyntax
                          ariaLabel="Insert variable or syntax into Match Equals value"
                          testId="action-insert-match-value-expr"
                          onInsert={(tok) =>
                            updateAction(act.id, { matchValueExpr: `${act.matchValueExpr ?? ''}${tok}` })
                          }
                        />
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Field to Update
                      </label>
                      <input
                        type="text"
                        list={fieldListId}
                        aria-label="Field to update"
                        value={act.itemField ?? ''}
                        onChange={(e) => updateAction(act.id, { itemField: e.target.value })}
                        placeholder="e.g. groupId, vocal, popularity"
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Operation
                      </label>
                      <select
                        aria-label="Update operation"
                        value={act.loopOp ?? 'set'}
                        onChange={(e) =>
                          updateAction(act.id, { loopOp: e.target.value as 'add' | 'set' | 'multiply' })
                        }
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                      >
                        <option value="set">Set (=)</option>
                        <option value="add">Add (+)</option>
                        <option value="multiply">Multiply (×)</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        New Value / Amount
                      </label>
                      <div className="flex items-center gap-1 min-w-0">
                        <input
                          type="text"
                          aria-label="New value or amount"
                          value={act.valueExpr ?? ''}
                          onChange={(e) => updateAction(act.id, { valueExpr: e.target.value })}
                          placeholder="e.g. my_group or 2"
                          className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                        />
                        <InsertVariableButton
                          project={project}
                          compact
                          mode="template"
                          includeEventSyntax
                          ariaLabel="Insert variable or syntax into Update value"
                          testId="action-insert-update-value-expr"
                          onInsert={(tok) =>
                            updateAction(act.id, { valueExpr: `${act.valueExpr ?? ''}${tok}` })
                          }
                        />
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center gap-1.5">
                      <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 shrink-0">
                        Min Limit
                      </label>
                      <input
                        type="number"
                        data-testid="action-min-limit"
                        aria-label="Minimum point limit (optional)"
                        placeholder="No min (e.g. 0)"
                        value={act.minVal ?? ''}
                        onChange={(e) => {
                          const raw = e.target.value.trim();
                          updateAction(act.id, { minVal: raw === '' ? undefined : Number(raw) });
                        }}
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono"
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 shrink-0">
                        Max Limit
                      </label>
                      <input
                        type="number"
                        data-testid="action-max-limit"
                        aria-label="Maximum point limit (optional)"
                        placeholder="No max (e.g. 100)"
                        value={act.maxVal ?? ''}
                        onChange={(e) => {
                          const raw = e.target.value.trim();
                          updateAction(act.id, { maxVal: raw === '' ? undefined : Number(raw) });
                        }}
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono"
                      />
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Tip: Recruit a member by setting <code className="font-mono">id = @clickedItem.id</code> →{' '}
                    <code className="font-mono">Set groupId = my_group</code>, or train only your group with{' '}
                    <code className="font-mono">groupId = my_group</code> →{' '}
                    <code className="font-mono">Add vocal + 2</code> (set Min/Max Limit to cap points automatically).
                  </p>
                </div>
              );
            })()}

            {act.type === 'sort_array' && (() => {
              const chosenArr = act.arrayName || arrayNames[0] || '';
              const fieldKeys = chosenArr ? getArrayFieldKeys(project.data.arrays, chosenArr) : [];
              const sortFieldListId = `sort-arr-fields-${act.id}`;
              return (
                <div className="space-y-2" data-testid="sort-array-editor">
                  <datalist id={sortFieldListId}>
                    {fieldKeys.map((fk) => (
                      <option key={fk} value={fk} />
                    ))}
                  </datalist>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Target Array
                      </label>
                      <select
                        aria-label="Array to sort"
                        value={chosenArr}
                        onChange={(e) => updateAction(act.id, { arrayName: e.target.value })}
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                      >
                        {arrayNames.map((name) => (
                          <option key={name} value={name}>
                            arrays.{name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Sort By Field
                      </label>
                      <input
                        type="text"
                        list={sortFieldListId}
                        aria-label="Sort by field"
                        value={act.itemField ?? 'name'}
                        onChange={(e) => updateAction(act.id, { itemField: e.target.value })}
                        placeholder="e.g. name, vocal, popularity"
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Sort Order
                      </label>
                      <select
                        aria-label="Sort direction"
                        value={act.sortDirection ?? 'asc'}
                        onChange={(e) =>
                          updateAction(act.id, { sortDirection: e.target.value as 'asc' | 'desc' })
                        }
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                      >
                        <option value="asc">Ascending (A → Z / Low → High)</option>
                        <option value="desc">Descending (Z → A / High → Low)</option>
                      </select>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Tip: Attach this to a Button (e.g. &quot;Sort A–Z&quot; or &quot;Top Vocal&quot;) to reorder any Data List or Item Grid bound to <code className="font-mono">arrays.{chosenArr || 'members'}</code>.
                  </p>
                </div>
              );
            })()}

            {(act.type === 'shuffle_array' || act.type === 'clear_array') && (
              <div className="space-y-1.5" data-testid={`${act.type}-editor`}>
                <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Target Array
                </label>
                <select
                  aria-label="Target array"
                  value={act.arrayName || arrayNames[0] || ''}
                  onChange={(e) => updateAction(act.id, { arrayName: e.target.value })}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                >
                  {arrayNames.map((name) => (
                    <option key={name} value={name}>
                      arrays.{name}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {act.type === 'shuffle_array'
                    ? 'Randomizes the order of all rows in this array (great for quizzes, decks, or playlists).'
                    : 'Removes every item from this array immediately (great for season resets or clearing queues).'}
                </p>
              </div>
            )}

            {act.type === 'pick_random_from_array' && (() => {
              const chosenArr = act.arrayName || arrayNames[0] || '';
              const fieldKeys = chosenArr ? getArrayFieldKeys(project.data.arrays, chosenArr) : [];
              const pickFieldsId = `pick-rand-fields-${act.id}`;
              return (
                <div className="space-y-2" data-testid="pick-random-array-editor">
                  <datalist id={pickFieldsId}>
                    {fieldKeys.map((fk) => (
                      <option key={fk} value={fk} />
                    ))}
                  </datalist>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Source Array
                      </label>
                      <select
                        aria-label="Source array for random pick"
                        value={chosenArr}
                        onChange={(e) => updateAction(act.id, { arrayName: e.target.value })}
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                      >
                        {arrayNames.map((name) => (
                          <option key={name} value={name}>
                            arrays.{name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Save Field to Variable
                      </label>
                      <input
                        type="text"
                        list={pickFieldsId}
                        value={act.itemField ?? 'id'}
                        onChange={(e) => updateAction(act.id, { itemField: e.target.value })}
                        placeholder="id or name"
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Target Variable Path
                      </label>
                      <input
                        type="text"
                        value={act.targetPath ?? ''}
                        onChange={(e) => updateAction(act.id, { targetPath: e.target.value })}
                        placeholder="variables.pickedId"
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Also Copy Record To (Optional)
                      </label>
                      <select
                        aria-label="Destination array for picked record"
                        value={act.targetArrayName ?? ''}
                        onChange={(e) => updateAction(act.id, { targetArrayName: e.target.value || undefined })}
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                      >
                        <option value="">Do not copy to another array</option>
                        {arrayNames.map((name) => (
                          <option key={name} value={name}>
                            arrays.{name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Exclude Items Already in Array (Optional)
                      </label>
                      <select
                        aria-label="Exclusion array for random pick"
                        data-testid="pick-random-exclude-array"
                        value={act.excludeArrayName ?? ''}
                        onChange={(e) => updateAction(act.id, { excludeArrayName: e.target.value || undefined })}
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                      >
                        <option value="">None (only dedup destination if checked)</option>
                        {arrayNames.map((name) => (
                          <option key={name} value={name}>
                            arrays.{name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Filter Field (Optional)
                      </label>
                      <input
                        type="text"
                        list={pickFieldsId}
                        value={act.matchField ?? ''}
                        onChange={(e) => updateAction(act.id, { matchField: e.target.value || undefined })}
                        placeholder="e.g. rarity"
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Filter Value (Optional)
                      </label>
                      <input
                        type="text"
                        value={act.matchValueExpr ?? ''}
                        onChange={(e) => updateAction(act.id, { matchValueExpr: e.target.value || undefined })}
                        placeholder="e.g. SSR or {{variables.tier}}"
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 pt-0.5">
                    <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(act.preventDuplicates)}
                        onChange={(e) => updateAction(act.id, { preventDuplicates: e.target.checked })}
                      />
                      Prevent duplicates already present in destination array
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        data-testid="pick-random-remove-source"
                        checked={Boolean(act.removeFromSource)}
                        onChange={(e) => updateAction(act.id, { removeFromSource: e.target.checked })}
                      />
                      Remove picked item from Source Array (Move out of pool)
                    </label>
                  </div>
                </div>
              );
            })()}

            {act.type === 'compute_array_stat' && (() => {
              const chosenArr = act.arrayName || arrayNames[0] || '';
              const fieldKeys = chosenArr ? getArrayFieldKeys(project.data.arrays, chosenArr) : [];
              const statFieldsId = `stat-arr-fields-${act.id}`;
              return (
                <div className="space-y-2" data-testid="compute-array-stat-editor">
                  <datalist id={statFieldsId}>
                    {fieldKeys.map((fk) => (
                      <option key={fk} value={fk} />
                    ))}
                  </datalist>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Source Array
                      </label>
                      <select
                        aria-label="Source array for stat"
                        value={chosenArr}
                        onChange={(e) => updateAction(act.id, { arrayName: e.target.value })}
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                      >
                        {arrayNames.map((name) => (
                          <option key={name} value={name}>
                            arrays.{name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Operation
                      </label>
                      <select
                        aria-label="Aggregate operation"
                        value={act.statOp ?? 'sum'}
                        onChange={(e) =>
                          updateAction(act.id, {
                            statOp: e.target.value as 'sum' | 'avg' | 'min' | 'max' | 'count',
                          })
                        }
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                      >
                        <option value="sum">Sum (Total)</option>
                        <option value="avg">Average (Mean)</option>
                        <option value="min">Minimum</option>
                        <option value="max">Maximum</option>
                        <option value="count">Count Matching Rows</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Numeric Field
                      </label>
                      <input
                        type="text"
                        list={statFieldsId}
                        disabled={act.statOp === 'count'}
                        value={act.itemField ?? ''}
                        onChange={(e) => updateAction(act.id, { itemField: e.target.value })}
                        placeholder="e.g. fans, vocal"
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono disabled:opacity-45"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Save Result To
                      </label>
                      <input
                        type="text"
                        value={act.targetPath ?? ''}
                        onChange={(e) => updateAction(act.id, { targetPath: e.target.value })}
                        placeholder="variables.totalFans"
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      list={statFieldsId}
                      value={act.matchField ?? ''}
                      onChange={(e) => updateAction(act.id, { matchField: e.target.value || undefined })}
                      placeholder="Optional filter field (e.g. status)"
                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                    />
                    <input
                      type="text"
                      value={act.matchValueExpr ?? ''}
                      onChange={(e) => updateAction(act.id, { matchValueExpr: e.target.value || undefined })}
                      placeholder="Optional filter value (e.g. Active or {{variables.group}})"
                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                    />
                  </div>
                </div>
              );
            })()}

            {act.type === 'merge_arrays' && (() => {
              const selectedSources = (act.sourceArrays ?? []).map((s) => s.replace(/^arrays\./, ''));
              const mergedFieldKeys =
                selectedSources.length > 0
                  ? getMultiArrayFieldKeys(project.data.arrays, selectedSources[0], selectedSources.slice(1))
                  : [];
              const mergeFieldListId = `merge-arr-fields-${act.id}`;
              const mergeTargetListId = `merge-arr-targets-${act.id}`;
              const toggleSource = (name: string) => {
                const exists = selectedSources.includes(name);
                const next = exists
                  ? selectedSources.filter((s) => s !== name)
                  : [...selectedSources, name];
                updateAction(act.id, { sourceArrays: next });
              };
              return (
                <div className="space-y-2.5" data-testid="merge-arrays-editor">
                  <datalist id={mergeFieldListId}>
                    {mergedFieldKeys.map((fk) => (
                      <option key={fk} value={fk} />
                    ))}
                  </datalist>
                  <datalist id={mergeTargetListId}>
                    {arrayNames.map((name) => (
                      <option key={name} value={name} />
                    ))}
                  </datalist>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Source Arrays to Combine
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {arrayNames.map((name) => {
                        const checked = selectedSources.includes(name);
                        return (
                          <label
                            key={name}
                            className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-mono cursor-pointer transition ${
                              checked
                                ? 'border-blue-500 bg-blue-50 text-blue-700 dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-200 font-semibold'
                                : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleSource(name)}
                              className="h-3.5 w-3.5 accent-blue-600"
                            />
                            <span>arrays.{name}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Destination Array Name
                      </label>
                      <input
                        type="text"
                        list={mergeTargetListId}
                        aria-label="Destination array name"
                        value={act.targetArrayName ?? ''}
                        onChange={(e) => updateAction(act.id, { targetArrayName: e.target.value })}
                        placeholder="e.g. leaderboard"
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Sort Combined By (Optional)
                      </label>
                      <input
                        type="text"
                        list={mergeFieldListId}
                        aria-label="Merge sort field"
                        value={act.itemField ?? ''}
                        onChange={(e) => updateAction(act.id, { itemField: e.target.value })}
                        placeholder="e.g. fans, popularity"
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Sort Order
                      </label>
                      <select
                        aria-label="Merge sort direction"
                        value={act.sortDirection ?? 'desc'}
                        onChange={(e) =>
                          updateAction(act.id, { sortDirection: e.target.value as 'asc' | 'desc' })
                        }
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                      >
                        <option value="desc">Descending (High → Low / Z → A)</option>
                        <option value="asc">Ascending (Low → High / A → Z)</option>
                      </select>
                    </div>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(act.preventDuplicates)}
                      onChange={(e) => updateAction(act.id, { preventDuplicates: e.target.checked })}
                      className="h-3.5 w-3.5 accent-blue-600"
                    />
                    <span>Skip duplicate IDs when merging</span>
                  </label>
                </div>
              );
            })()}

            {act.type === 'copy_item_to_array' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  aria-label="Target array"
                  value={act.arrayName ?? arrayNames[0] ?? ''}
                  onChange={(e) => updateAction(act.id, { arrayName: e.target.value })}
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                >
                  {arrayNames.map((name) => (
                    <option key={name} value={name}>
                      Target Array: {name}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-1 min-w-0">
                  <input
                    type="text"
                    value={act.sourceExpr ?? '@clickedItem'}
                    onChange={(e) => updateAction(act.id, { sourceExpr: e.target.value })}
                    placeholder="Source (@clickedItem)"
                    className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                  />
                  <InsertVariableButton
                    project={project}
                    compact
                    mode="path"
                    includeEventSyntax
                    ariaLabel="Insert source syntax into Copy Item"
                    testId="action-insert-source-expr"
                    onInsert={(tok) => updateAction(act.id, { sourceExpr: tok })}
                  />
                </div>
              </div>
            )}

            {act.type === 'move_item_between_arrays' && (
              <div className="space-y-2" data-testid="move-item-between-arrays-editor">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Source Array (Remove From)
                    </label>
                    <select
                      aria-label="Source array to move from"
                      data-testid="move-array-source"
                      value={act.arrayName ?? arrayNames[0] ?? ''}
                      onChange={(e) => updateAction(act.id, { arrayName: e.target.value })}
                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                    >
                      {arrayNames.map((name) => (
                        <option key={name} value={name}>
                          arrays.{name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Destination / Exclusion Array
                    </label>
                    <select
                      aria-label="Destination array to move into"
                      data-testid="move-array-dest"
                      value={act.targetArrayName ?? ''}
                      onChange={(e) => updateAction(act.id, { targetArrayName: e.target.value || undefined })}
                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                    >
                      <option value="">None (Remove from source only)</option>
                      {arrayNames.map((name) => (
                        <option key={name} value={name}>
                          arrays.{name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Item ID to Move
                    </label>
                    <div className="flex items-center gap-1 min-w-0">
                      <input
                        type="text"
                        data-testid="move-array-item-id"
                        value={act.itemIdExpr ?? '@clickedItem.id'}
                        onChange={(e) => updateAction(act.id, { itemIdExpr: e.target.value })}
                        placeholder="@clickedItem.id"
                        className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                      />
                      <InsertVariableButton
                        project={project}
                        compact
                        mode="path"
                        includeEventSyntax
                        ariaLabel="Insert item ID syntax into Move Item"
                        onInsert={(tok) => updateAction(act.id, { itemIdExpr: tok })}
                      />
                    </div>
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={act.preventDuplicates !== false}
                    onChange={(e) => updateAction(act.id, { preventDuplicates: e.target.checked })}
                  />
                  Prevent duplicate IDs in destination array
                </label>
              </div>
            )}

            {act.type === 'lookup_array_item' && (() => {
              const chosenArr = act.arrayName || arrayNames[0] || '';
              const fieldKeys = chosenArr ? getArrayFieldKeys(project.data.arrays, chosenArr) : [];
              const lookupFieldListId = `lookup-arr-fields-${act.id}`;
              return (
                <div className="space-y-2" data-testid="lookup-array-item-editor">
                  <datalist id={lookupFieldListId}>
                    {fieldKeys.map((fk) => (
                      <option key={fk} value={fk} />
                    ))}
                  </datalist>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Search Array
                      </label>
                      <select
                        aria-label="Array to search"
                        data-testid="lookup-array-source"
                        value={act.arrayName ?? arrayNames[0] ?? ''}
                        onChange={(e) => updateAction(act.id, { arrayName: e.target.value })}
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                      >
                        {arrayNames.map((name) => (
                          <option key={name} value={name}>
                            arrays.{name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Match Field
                      </label>
                      <input
                        type="text"
                        list={lookupFieldListId}
                        data-testid="lookup-match-field"
                        value={act.matchField ?? 'id'}
                        onChange={(e) => updateAction(act.id, { matchField: e.target.value })}
                        placeholder="id"
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Equals Value
                      </label>
                      <div className="flex items-center gap-1 min-w-0">
                        <input
                          type="text"
                          data-testid="lookup-match-value"
                          value={act.matchValueExpr ?? ''}
                          onChange={(e) => updateAction(act.id, { matchValueExpr: e.target.value })}
                          placeholder="{{variables.selectedId}}"
                          className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                        />
                        <InsertVariableButton
                          project={project}
                          compact
                          mode="template"
                          includeEventSyntax
                          ariaLabel="Insert variable into Lookup Match Value"
                          onInsert={(tok) =>
                            updateAction(act.id, { matchValueExpr: `${act.matchValueExpr ?? ''}${tok}` })
                          }
                        />
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Extract Field (optional)
                      </label>
                      <input
                        type="text"
                        list={lookupFieldListId}
                        value={act.itemField ?? ''}
                        onChange={(e) => updateAction(act.id, { itemField: e.target.value })}
                        placeholder="e.g. name, photo, score"
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Save Field to Variable / Path (optional)
                      </label>
                      <div className="flex items-center gap-1 min-w-0">
                        <input
                          type="text"
                          value={act.targetPath ?? ''}
                          onChange={(e) => updateAction(act.id, { targetPath: e.target.value })}
                          placeholder="variables.foundName"
                          className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                        />
                        <InsertVariableButton
                          project={project}
                          compact
                          mode="path"
                          ariaLabel="Insert variable path into Lookup Target"
                          onInsert={(tok) => updateAction(act.id, { targetPath: tok })}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Save Full Record to Dictionary (optional)
                      </label>
                      <input
                        type="text"
                        list={`lookup-dicts-${act.id}`}
                        value={act.dictName ?? ''}
                        onChange={(e) => updateAction(act.id, { dictName: e.target.value })}
                        placeholder="e.g. selectedMember (blank = skip)"
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                      />
                      <datalist id={`lookup-dicts-${act.id}`}>
                        {dictNames.map((d) => (
                          <option key={d} value={d} />
                        ))}
                      </datalist>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Dictionary Sub-Key (blank = direct fields)
                      </label>
                      <div className="flex items-center gap-1 min-w-0">
                        <input
                          type="text"
                          value={act.dictKeyExpr ?? ''}
                          onChange={(e) => updateAction(act.id, { dictKeyExpr: e.target.value })}
                          placeholder="Blank → dictionaries.name.field"
                          className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                        />
                        <InsertVariableButton
                          project={project}
                          compact
                          mode="path"
                          includeEventSyntax
                          ariaLabel="Insert key expression into Lookup Dictionary Sub-Key"
                          onInsert={(tok) => updateAction(act.id, { dictKeyExpr: tok })}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {act.type === 'reset_array' && (
              <div className="space-y-1.5" data-testid="reset-array-editor">
                <select
                  aria-label="Array to reset to default"
                  data-testid="reset-array-source"
                  value={act.arrayName ?? arrayNames[0] ?? ''}
                  onChange={(e) => updateAction(act.id, { arrayName: e.target.value })}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                >
                  {arrayNames.map((name) => (
                    <option key={name} value={name}>
                      arrays.{name}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Restores this array back to its initial default rows from Data &amp; Arrays—ideal for starting a new draft, round, or gacha season.
                </p>
              </div>
            )}

            {act.type === 'clone_array' && (
              <div className="space-y-1.5" data-testid="clone-array-editor">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Source Array (Copy From)
                    </label>
                    <select
                      aria-label="Source array to clone from"
                      data-testid="clone-array-source"
                      value={act.arrayName ?? arrayNames[0] ?? ''}
                      onChange={(e) => updateAction(act.id, { arrayName: e.target.value })}
                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                    >
                      {arrayNames.map((name) => (
                        <option key={name} value={name}>
                          arrays.{name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Destination Array (Overwrites)
                    </label>
                    <input
                      type="text"
                      list={`clone-dest-arrays-${act.id}`}
                      data-testid="clone-array-dest"
                      value={act.targetArrayName ?? ''}
                      onChange={(e) => updateAction(act.id, { targetArrayName: e.target.value })}
                      placeholder="e.g. activePool"
                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                    />
                    <datalist id={`clone-dest-arrays-${act.id}`}>
                      {arrayNames.map((name) => (
                        <option key={name} value={name} />
                      ))}
                    </datalist>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Deep-copies every item into the destination array so your original master roster stays untouched.
                </p>
              </div>
            )}

            {act.type === 'remove_item_from_array' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  aria-label="Array to remove from"
                  value={act.arrayName ?? arrayNames[0] ?? ''}
                  onChange={(e) => updateAction(act.id, { arrayName: e.target.value })}
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                >
                  {arrayNames.map((name) => (
                    <option key={name} value={name}>
                      Array: {name}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-1 min-w-0">
                  <input
                    type="text"
                    value={act.itemIdExpr ?? '@clickedItem.id'}
                    onChange={(e) => updateAction(act.id, { itemIdExpr: e.target.value })}
                    placeholder="Item ID (@clickedItem.id)"
                    className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                  />
                  <InsertVariableButton
                    project={project}
                    compact
                    mode="path"
                    includeEventSyntax
                    ariaLabel="Insert item ID syntax into Remove Item"
                    testId="action-insert-item-id-expr"
                    onInsert={(tok) => updateAction(act.id, { itemIdExpr: tok })}
                  />
                </div>
              </div>
            )}

            {(act.type === 'set_dict_entry' || act.type === 'delete_dict_entry') && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  aria-label="Target dictionary"
                  value={act.dictName ?? dictNames[0] ?? ''}
                  onChange={(e) => updateAction(act.id, { dictName: e.target.value })}
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                >
                  {dictNames.map((name) => (
                    <option key={name} value={name}>
                      Dictionary: {name}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-1 min-w-0">
                  <input
                    type="text"
                    value={act.dictKeyExpr ?? '@clickedItem.id'}
                    onChange={(e) => updateAction(act.id, { dictKeyExpr: e.target.value })}
                    placeholder="Key (@clickedItem.id)"
                    className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                  />
                  <InsertVariableButton
                    project={project}
                    compact
                    mode="path"
                    includeEventSyntax
                    ariaLabel="Insert key syntax into Dictionary Entry"
                    testId="action-insert-dict-key-expr"
                    onInsert={(tok) => updateAction(act.id, { dictKeyExpr: tok })}
                  />
                </div>
              </div>
            )}

            {act.type === 'append_record_to_array' && (
              <div className="space-y-1.5">
                <select
                  aria-label="Target array for new record"
                  value={act.arrayName ?? arrayNames[0] ?? ''}
                  onChange={(e) => updateAction(act.id, { arrayName: e.target.value })}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                >
                  {arrayNames.map((name) => (
                    <option key={name} value={name}>
                      Append to Array: {name}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-1 min-w-0">
                  <input
                    type="text"
                    value={act.recordTemplate?.description ?? ''}
                    onChange={(e) =>
                      updateAction(act.id, {
                        recordTemplate: {
                          ...(act.recordTemplate ?? { date: '{{date}}', actor: 'Player', category: 'Event' }),
                          description: e.target.value,
                        },
                      })
                    }
                    placeholder="Record description (supports {{date}}, {{money}}, {{@clickedItem.name}})"
                    className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                  />
                  <InsertVariableButton
                    project={project}
                    compact
                    mode="template"
                    includeEventSyntax
                    ariaLabel="Insert variable or syntax into Record Description"
                    testId="action-insert-record-desc"
                    onInsert={(tok) =>
                      updateAction(act.id, {
                        recordTemplate: {
                          ...(act.recordTemplate ?? { date: '{{date}}', actor: 'Player', category: 'Event' }),
                          description: `${act.recordTemplate?.description ?? ''}${tok}`,
                        },
                      })
                    }
                  />
                </div>
              </div>
            )}

            {act.type === 'set_widget_prop' && (() => {
              const targetWidget = allWidgets.find((w) => w.id === act.targetWidgetId);
              const boundImageFieldKeys =
                act.propName === 'itemImageKey' && targetWidget?.props.dataSource
                  ? getArrayFieldKeys(project.data.arrays, targetWidget.props.dataSource).filter(
                      (k) => k !== 'id',
                    )
                  : [];
              return (
                <div className="space-y-1.5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <select
                      aria-label="Target widget"
                      value={act.targetWidgetId ?? ''}
                      onChange={(e) => updateAction(act.id, { targetWidgetId: e.target.value })}
                      className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                    >
                      <option value="">Pick widget...</option>
                      {allWidgets.map((w) => (
                        <option key={w.id} value={w.id}>
                          {w.name}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Property to change"
                      value={act.propName ?? 'text'}
                      onChange={(e) => {
                        const nextProp = e.target.value as NonNullable<EventAction['propName']>;
                        const patch: Partial<EventAction> = { propName: nextProp };
                        if (
                          nextProp === 'itemLayout' &&
                          !CARD_LAYOUT_STYLE_OPTIONS.some((o) => o.value === act.propValueExpr)
                        ) {
                          patch.propValueExpr = 'portrait_card';
                        } else if (
                          (nextProp === 'itemColumns' || nextProp === 'itemColumnsMobile') &&
                          !isValidCardColumnsPreset(act.propValueExpr)
                        ) {
                          patch.propValueExpr = nextProp === 'itemColumnsMobile' ? '1' : '4';
                        } else if (nextProp === 'sortDirection' && !act.propValueExpr) {
                          patch.propValueExpr = 'desc';
                        } else if (nextProp === 'sortByKey' && !act.propValueExpr) {
                          patch.propValueExpr = 'name';
                        } else if (nextProp === 'itemImageKey' && !act.propValueExpr) {
                          const tw = allWidgets.find((w) => w.id === act.targetWidgetId);
                          const keys = tw?.props.dataSource
                            ? getArrayFieldKeys(project.data.arrays, tw.props.dataSource).filter(
                                (k) => k !== 'id',
                              )
                            : [];
                          const imgCandidate = keys.find((k) =>
                            /photo|image|avatar|poster|portrait|banner|thumb|cover|img|pic/i.test(k),
                          );
                          patch.propValueExpr = imgCandidate || tw?.props.itemImageKey || 'photo';
                        } else if (nextProp === 'sidebarWidth' && !act.propValueExpr) {
                          patch.propValueExpr = '320';
                        }
                        updateAction(act.id, patch);
                      }}
                      className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                    >
                      <option value="text">text</option>
                      <option value="label">button label</option>
                      <option value="imageUrl">imageUrl (photo)</option>
                      <option value="itemLayout">Card Layout Style (Data List / Grid)</option>
                      <option value="itemColumns">Card Grid Columns (1–9)</option>
                      <option value="itemColumnsMobile">Mobile / Portrait Columns (1–9)</option>
                      <option value="itemImageKey">Card Image Field (Image Key)</option>
                      <option value="sortByKey">Sort By Field (List / Grid / Table)</option>
                      <option value="sortDirection">Sort Direction (asc / desc)</option>
                      <option value="sidebarWidth">Sidebar Width (200–600px)</option>
                      <option value="visible">visible (true/false)</option>
                      <option value="bgColor">base color (#hex)</option>
                      <option value="textColor">text color (#hex)</option>
                    </select>
                    {act.propName === 'itemLayout' ? (
                      (() => {
                        const curExpr = act.propValueExpr ?? '';
                        const isPresetLayout = CARD_LAYOUT_STYLE_OPTIONS.some(
                          (o) => o.value === curExpr,
                        );
                        return isPresetLayout ? (
                          <div className="flex items-center gap-1 min-w-0">
                            <select
                              aria-label="Card layout style value"
                              data-testid="set-prop-layout-select"
                              value={curExpr || 'portrait_card'}
                              onChange={(e) => {
                                if (e.target.value === '__custom_var__') {
                                  updateAction(act.id, { propValueExpr: '{{variables.cardStyle}}' });
                                } else {
                                  updateAction(act.id, { propValueExpr: e.target.value });
                                }
                              }}
                              className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                            >
                              {CARD_LAYOUT_STYLE_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                              <option value="__custom_var__">Use Variable / Expression…</option>
                            </select>
                            <InsertVariableButton
                              project={project}
                              compact
                              mode="template"
                              includeEventSyntax
                              label="Var"
                              ariaLabel="Insert variable for Card Layout Style"
                              testId="set-prop-layout-var-btn"
                              onInsert={(tok) => updateAction(act.id, { propValueExpr: tok })}
                            />
                          </div>
                        ) : (
                          <div className="sm:col-span-3 flex items-center gap-1.5 min-w-0">
                            <input
                              type="text"
                              data-testid="set-prop-layout-input"
                              aria-label="Card layout style variable or value"
                              value={curExpr}
                              onChange={(e) => updateAction(act.id, { propValueExpr: e.target.value })}
                              placeholder="e.g. {{variables.cardStyle}} or {{inputValue}}"
                              className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                            />
                            <InsertVariableButton
                              project={project}
                              compact
                              mode="template"
                              includeEventSyntax
                              ariaLabel="Insert variable into Card Layout Style"
                              testId="set-prop-layout-var-btn"
                              onInsert={(tok) => updateAction(act.id, { propValueExpr: tok })}
                            />
                            <button
                              type="button"
                              data-testid="set-prop-layout-preset-btn"
                              onClick={() => updateAction(act.id, { propValueExpr: 'portrait_card' })}
                              className="shrink-0 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-1.5 py-1 text-[10px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                            >
                              Preset
                            </button>
                          </div>
                        );
                      })()
                    ) : act.propName === 'itemColumns' || act.propName === 'itemColumnsMobile' ? (
                      (() => {
                        const curColExpr = String(act.propValueExpr ?? '');
                        const isPresetCol = ['1', '2', '3', '4', '5', '6', '7', '8', '9'].includes(curColExpr);
                        return isPresetCol ? (
                          <div className="flex items-center gap-1 min-w-0">
                            <select
                              aria-label="Card grid columns value"
                              data-testid="set-prop-columns-select"
                              value={curColExpr || '4'}
                              onChange={(e) => {
                                if (e.target.value === '__custom_var__') {
                                  updateAction(act.id, { propValueExpr: '{{variables.listColumns}}' });
                                } else {
                                  updateAction(act.id, { propValueExpr: e.target.value });
                                }
                              }}
                              className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                            >
                              <option value="1">1 Column</option>
                              <option value="2">2 Columns</option>
                              <option value="3">3 Columns</option>
                              <option value="4">4 Columns</option>
                              <option value="5">5 Columns</option>
                              <option value="6">6 Columns</option>
                              <option value="7">7 Columns</option>
                              <option value="8">8 Columns</option>
                              <option value="9">9 Columns</option>
                              <option value="__custom_var__">Use Variable / Expression…</option>
                            </select>
                            <InsertVariableButton
                              project={project}
                              compact
                              mode="template"
                              includeEventSyntax
                              label="Var"
                              ariaLabel="Insert variable for Columns"
                              testId="set-prop-columns-var-btn"
                              onInsert={(tok) => updateAction(act.id, { propValueExpr: tok })}
                            />
                          </div>
                        ) : (
                          <div className="sm:col-span-3 flex items-center gap-1.5 min-w-0">
                            <input
                              type="text"
                              data-testid="set-prop-columns-input"
                              aria-label="Card grid columns variable or value"
                              value={curColExpr}
                              onChange={(e) => updateAction(act.id, { propValueExpr: e.target.value })}
                              placeholder="e.g. {{variables.listColumns}} or {{@inputValue}}"
                              className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                            />
                            <InsertVariableButton
                              project={project}
                              compact
                              mode="template"
                              includeEventSyntax
                              ariaLabel="Insert variable into Card Columns"
                              testId="set-prop-columns-var-btn"
                              onInsert={(tok) => updateAction(act.id, { propValueExpr: tok })}
                            />
                            <button
                              type="button"
                              data-testid="set-prop-columns-preset-btn"
                              onClick={() => updateAction(act.id, { propValueExpr: '4' })}
                              className="shrink-0 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-1.5 py-1 text-[10px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                            >
                              Preset
                            </button>
                          </div>
                        );
                      })()
                    ) : (
                      <div className="flex items-center gap-1 min-w-0">
                        <input
                          type="text"
                          data-testid={
                            act.propName === 'itemImageKey' ? 'set-prop-image-key-input' : undefined
                          }
                          aria-label={
                            act.propName === 'itemImageKey'
                              ? 'Card image field key value'
                              : 'Widget property value'
                          }
                          value={act.propValueExpr ?? ''}
                          onChange={(e) => updateAction(act.id, { propValueExpr: e.target.value })}
                          placeholder={
                            act.propName === 'itemImageKey'
                              ? 'e.g. photo_stage or {{variables.photoField}}'
                              : act.propName === 'sidebarWidth'
                                ? 'e.g. 360 or {{variables.sidebarWidth}} or {{@inputValue}}'
                                : act.propName === 'sortByKey'
                                  ? 'e.g. name, popularity, or {{variables.sortField}}'
                                  : act.propName === 'sortDirection'
                                    ? 'asc, desc, or {{variables.sortDir}}'
                                    : 'New value'
                          }
                          className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                        />
                        <InsertVariableButton
                          project={project}
                          compact
                          mode="template"
                          includeEventSyntax
                          ariaLabel="Insert variable or syntax into Widget Property value"
                          testId="action-insert-prop-value"
                          onInsert={(tok) =>
                            updateAction(act.id, { propValueExpr: `${act.propValueExpr ?? ''}${tok}` })
                          }
                        />
                      </div>
                    )}
                  </div>
                  {act.propName === 'itemImageKey' && boundImageFieldKeys.length > 0 && (
                    <div
                      data-testid="set-prop-image-key-chips"
                      className="flex flex-wrap items-center gap-1"
                    >
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 mr-0.5">
                        Array Fields:
                      </span>
                      {boundImageFieldKeys.map((fk) => {
                        const active = (act.propValueExpr ?? '').trim() === fk;
                        return (
                          <button
                            key={fk}
                            type="button"
                            data-testid={`pick-event-image-key-${fk}`}
                            onClick={() => updateAction(act.id, { propValueExpr: fk })}
                            className={`px-1.5 py-0.5 rounded border text-[10px] font-mono transition-colors cursor-pointer ${
                              active
                                ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-200 font-semibold'
                                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-blue-400'
                            }`}
                          >
                            {fk}
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {(act.propName === 'itemLayout' || act.propName === 'itemColumns') && (
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      Pick your Data List or Item Grid widget above so players can switch its Card
                      Layout Style or column count live via presets or a variable like{' '}
                      <code className="font-mono">{'{{variables.cardStyle}}'}</code> or{' '}
                      <code className="font-mono">{'{{inputValue}}'}</code>.
                    </p>
                  )}
                  {act.propName === 'itemImageKey' && (
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      Switch which Array photo field this Data List or Item Grid shows on every card
                      (e.g. photo_casual, photo_stage, or a variable like {'{{variables.photoField}}'}).
                    </p>
                  )}
                  {act.propName === 'sidebarWidth' && (
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      Resize a Sidebar Drawer live (200–600px) using a number, a variable like{' '}
                      <code className="font-mono">{'{{variables.sidebarWidth}}'}</code>, or an input&apos;s{' '}
                      <code className="font-mono">{'{{@inputValue}}'}</code>.
                    </p>
                  )}
                </div>
              );
            })()}

            {(act.type === 'open_modal' || act.type === 'close_modal') && (
              <select
                aria-label="Target modal widget"
                value={act.targetWidgetId ?? ''}
                onChange={(e) => updateAction(act.id, { targetWidgetId: e.target.value })}
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
              >
                <option value="">Choose Modal / Popup Box...</option>
                {(modalWidgets.length > 0 ? modalWidgets : allWidgets).map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.type})
                  </option>
                ))}
              </select>
            )}

            {(act.type === 'open_sidebar' || act.type === 'close_sidebar' || act.type === 'toggle_sidebar') && (
              <select
                aria-label="Target sidebar widget"
                value={act.targetWidgetId ?? ''}
                onChange={(e) => updateAction(act.id, { targetWidgetId: e.target.value })}
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
              >
                <option value="">Choose Sidebar Drawer...</option>
                {(sidebarWidgets.length > 0 ? sidebarWidgets : allWidgets).map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.props.sidebarSide === 'right' ? 'Right' : 'Left'})
                  </option>
                ))}
              </select>
            )}

            {(act.type === 'expand_collapsible' ||
              act.type === 'collapse_collapsible' ||
              act.type === 'toggle_collapsible') && (
              <select
                aria-label="Target collapsible container"
                data-testid="action-collapsible-target"
                value={act.targetWidgetId ?? ''}
                onChange={(e) => updateAction(act.id, { targetWidgetId: e.target.value })}
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
              >
                <option value="">Choose Collapsible / Foldable Box...</option>
                {(collapsibleWidgets.length > 0 ? collapsibleWidgets : allWidgets).map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.props.collapsibleTitle || w.type})
                  </option>
                ))}
              </select>
            )}

            {act.type === 'set_active_tab' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  aria-label="Target Tab Container"
                  value={act.targetWidgetId ?? ''}
                  onChange={(e) => updateAction(act.id, { targetWidgetId: e.target.value })}
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                >
                  <option value="">Choose Tab Container...</option>
                  {(tabWidgets.length > 0 ? tabWidgets : allWidgets).map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} ({w.type})
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={0}
                  aria-label="Tab index"
                  value={act.tabIndex ?? 0}
                  onChange={(e) => updateAction(act.id, { tabIndex: Math.max(0, Number(e.target.value) || 0) })}
                  placeholder="Tab Index (0 = 1st tab)"
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                />
              </div>
            )}

            {act.type === 'wait' && (
              <div className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-blue-600 shrink-0" aria-hidden="true" />
                <input
                  type="number"
                  min={0.1}
                  step={0.5}
                  aria-label="Delay in seconds"
                  value={act.delaySec ?? 1}
                  onChange={(e) => updateAction(act.id, { delaySec: Math.max(0.1, Number(e.target.value) || 0.5) })}
                  className="w-28 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                />
                <span className="text-slate-600 dark:text-slate-400">seconds before running the remaining actions</span>
              </div>
            )}

            {act.type === 'trigger_event' && (
              <div className="flex items-center gap-2">
                <Link2 className="h-3.5 w-3.5 text-blue-600 shrink-0" aria-hidden="true" />
                <input
                  type="text"
                  list={`custom-events-${scope}-${scene?.id ?? 'global'}`}
                  value={act.eventName ?? ''}
                  onChange={(e) => updateAction(act.id, { eventName: e.target.value })}
                  placeholder="Custom event name to trigger (e.g. LogMemberTransfer)"
                  className="flex-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                />
                <datalist id={`custom-events-${scope}-${scene?.id ?? 'global'}`}>
                  {customEventNames.map((n) => (
                    <option key={n} value={n} />
                  ))}
                </datalist>
              </div>
            )}

            {act.type === 'repeat_event' && (
              <div className="space-y-2" data-testid="repeat-event-editor">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Custom Event Name to Repeat
                    </label>
                    <input
                      type="text"
                      data-testid="repeat-event-name"
                      list={`custom-events-${scope}-${scene?.id ?? 'global'}`}
                      value={act.eventName ?? ''}
                      onChange={(e) => updateAction(act.id, { eventName: e.target.value })}
                      placeholder="e.g. DrawOneGacha"
                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Repeat Count (1–100)
                    </label>
                    <div className="flex items-center gap-1 min-w-0">
                      <input
                        type="text"
                        data-testid="repeat-event-count"
                        value={act.repeatCountExpr ?? '10'}
                        onChange={(e) => updateAction(act.id, { repeatCountExpr: e.target.value })}
                        placeholder="10 or {{variables.pullCount}}"
                        className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono"
                      />
                      <InsertVariableButton
                        project={project}
                        compact
                        mode="template"
                        includeEventSyntax
                        ariaLabel="Insert variable into Repeat Count"
                        onInsert={(tok) =>
                          updateAction(act.id, { repeatCountExpr: `${act.repeatCountExpr ?? ''}${tok}` })
                        }
                      />
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Runs the linked custom event N times (capped at 100 for safety). Use <code className="font-mono">@repeatIndex</code> inside the event for the current loop number (1..N).
                </p>
              </div>
            )}

            {act.type === 'advance_date' && (
              <input
                type="number"
                min={1}
                value={act.days ?? 1}
                onChange={(e) => updateAction(act.id, { days: Number(e.target.value) || 1 })}
                className="w-32 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
              />
            )}

            {act.type === 'play_audio' && (
              <select
                aria-label="Audio track"
                value={act.trackId ?? ''}
                onChange={(e) => updateAction(act.id, { trackId: e.target.value })}
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
              >
                {project.audioTracks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            )}

            {act.type === 'play_sfx' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  aria-label="SFX preset or track"
                  value={act.sfxTrackId ? `track:${act.sfxTrackId}` : `preset:${act.sfxPreset ?? 'sfx_coin'}`}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (v.startsWith('track:')) {
                      updateAction(act.id, { sfxTrackId: v.slice(6), sfxPreset: undefined });
                    } else {
                      updateAction(act.id, {
                        sfxTrackId: undefined,
                        sfxPreset: v.slice(7) as
                          | 'sfx_click'
                          | 'sfx_coin'
                          | 'sfx_levelup'
                          | 'sfx_alert'
                          | 'sfx_whoosh',
                      });
                    }
                  }}
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                >
                  <optgroup label="Built-In One-Shot SFX">
                    <option value="preset:sfx_click">UI Click</option>
                    <option value="preset:sfx_coin">Cash / Reward Chime</option>
                    <option value="preset:sfx_levelup">Level-Up Fanfare</option>
                    <option value="preset:sfx_whoosh">Scene Whoosh</option>
                    <option value="preset:sfx_alert">Alert Buzzer</option>
                  </optgroup>
                  <optgroup label="Project Audio Library">
                    {project.audioTracks.map((t) => (
                      <option key={t.id} value={`track:${t.id}`}>
                        {t.name} ({t.channel === 'sfx' ? 'SFX' : 'Audio'})
                      </option>
                    ))}
                  </optgroup>
                </select>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 self-center">
                  Plays over looping BGM using the player’s SFX volume slider.
                </span>
              </div>
            )}

            {act.type === 'screen_shake' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  aria-label="Shake intensity"
                  value={act.shakeIntensity ?? 'medium'}
                  onChange={(e) =>
                    updateAction(act.id, {
                      shakeIntensity: e.target.value as 'light' | 'medium' | 'heavy',
                    })
                  }
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                >
                  <option value="light">Light Shake (Subtle impact)</option>
                  <option value="medium">Medium Shake (Standard)</option>
                  <option value="heavy">Heavy Shake (Dramatic hit)</option>
                </select>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-600 dark:text-slate-400 shrink-0">Duration (ms):</span>
                  <input
                    type="number"
                    min={120}
                    max={2000}
                    step={40}
                    value={act.durationMs ?? 360}
                    onChange={(e) => updateAction(act.id, { durationMs: Number(e.target.value) || 360 })}
                    className="w-24 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs tabular-nums"
                  />
                </div>
              </div>
            )}

            {act.type === 'screen_flash' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    aria-label="Flash color"
                    value={act.flashColor ?? '#ffffff'}
                    onChange={(e) => updateAction(act.id, { flashColor: e.target.value })}
                    className="h-8 w-8 rounded border border-slate-300 dark:border-slate-700 cursor-pointer bg-white dark:bg-slate-900 p-0.5 shrink-0"
                  />
                  <input
                    type="text"
                    aria-label="Flash color hex"
                    value={act.flashColor ?? '#ffffff'}
                    onChange={(e) => updateAction(act.id, { flashColor: e.target.value })}
                    className="flex-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-600 dark:text-slate-400 shrink-0">Duration (ms):</span>
                  <input
                    type="number"
                    min={100}
                    max={1500}
                    step={40}
                    value={act.durationMs ?? 320}
                    onChange={(e) => updateAction(act.id, { durationMs: Number(e.target.value) || 320 })}
                    className="w-24 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs tabular-nums"
                  />
                </div>
              </div>
            )}

            {act.type === 'screen_particles' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  aria-label="Particle effect"
                  value={act.particleEffect ?? 'confetti'}
                  onChange={(e) =>
                    updateAction(act.id, {
                      particleEffect: e.target.value as 'confetti' | 'rain' | 'snow' | 'sparkles' | 'petals',
                    })
                  }
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                >
                  <option value="confetti">Celebration Confetti Burst</option>
                  <option value="sparkles">Golden Sparkles</option>
                  <option value="petals">Falling Cherry Petals</option>
                  <option value="snow">Gentle Snowflakes</option>
                  <option value="rain">Rainfall</option>
                </select>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-600 dark:text-slate-400 shrink-0">Duration (ms):</span>
                  <input
                    type="number"
                    min={600}
                    max={8000}
                    step={200}
                    value={act.durationMs ?? 2400}
                    onChange={(e) => updateAction(act.id, { durationMs: Number(e.target.value) || 2400 })}
                    className="w-24 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs tabular-nums"
                  />
                </div>
              </div>
            )}

            {act.type === 'set_character_expression' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={act.targetWidgetId ?? ''}
                  onChange={(e) => updateAction(act.id, { targetWidgetId: e.target.value })}
                  placeholder="Stage widget ID"
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                />
                <input
                  type="text"
                  value={act.slotIdStr ?? 'slot_left'}
                  onChange={(e) => updateAction(act.id, { slotIdStr: e.target.value })}
                  placeholder="Slot ID (e.g. slot_left)"
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                />
                <select
                  value={act.expressionName ?? 'happy'}
                  onChange={(e) => updateAction(act.id, { expressionName: e.target.value })}
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                >
                  <option value="neutral">Expression: neutral</option>
                  <option value="happy">Expression: happy</option>
                  <option value="surprised">Expression: surprised</option>
                  <option value="serious">Expression: serious</option>
                  <option value="sad">Expression: sad</option>
                </select>
              </div>
            )}

            {act.type === 'unlock_achievement' && (
              <select
                value={act.achievementId ?? ''}
                onChange={(e) => updateAction(act.id, { achievementId: e.target.value })}
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
              >
                <option value="">Select achievement or quest…</option>
                {(project.achievements ?? []).map((a) => (
                  <option key={a.id} value={a.id}>
                    [{a.category}] {a.title}
                  </option>
                ))}
              </select>
            )}

            {act.type === 'start_dialogue' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={act.targetWidgetId ?? ''}
                  onChange={(e) => updateAction(act.id, { targetWidgetId: e.target.value })}
                  placeholder="Dialogue Runner widget ID"
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                />
                <select
                  value={act.scriptId ?? ''}
                  onChange={(e) => updateAction(act.id, { scriptId: e.target.value })}
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                >
                  <option value="">Select Dialogue Script…</option>
                  {(project.dialogueScripts ?? []).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {act.type === 'save_slot' && (
              <input
                type="number"
                min={1}
                max={6}
                value={act.slotId ?? 1}
                onChange={(e) => updateAction(act.id, { slotId: Math.max(1, Math.min(6, Number(e.target.value))) })}
                className="w-28 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
              />
            )}

            {act.type === 'load_slot' && (
              <div className="flex flex-wrap items-center gap-2">
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  Slot (1–6):
                </label>
                <input
                  type="number"
                  min={1}
                  max={6}
                  aria-label="Save slot number to load"
                  data-testid="action-load-slot-id"
                  value={act.slotId ?? 1}
                  onChange={(e) => updateAction(act.id, { slotId: Math.max(1, Math.min(6, Number(e.target.value))) })}
                  className="w-20 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                />
                <select
                  aria-label="Scene to open after loading slot"
                  data-testid="action-load-slot-scene"
                  value={act.targetSceneId ?? ''}
                  onChange={(e) => updateAction(act.id, { targetSceneId: e.target.value || undefined })}
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                >
                  <option value="">Keep Saved Scene (Default)</option>
                  {project.scenes.map((s) => (
                    <option key={s.id} value={s.id}>
                      After Load → {s.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {act.type === 'show_notice' && (
              <div className="flex items-center gap-1 min-w-0">
                <input
                  type="text"
                  value={act.messageExpr ?? ''}
                  onChange={(e) => updateAction(act.id, { messageExpr: e.target.value })}
                  placeholder="Message (supports {{money}}, {{date}}, {{@clickedItem.name}}, {{@hotspotLabel}})"
                  className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                />
                <InsertVariableButton
                  project={project}
                  compact
                  mode="template"
                  includeEventSyntax
                  ariaLabel="Insert variable or syntax into Notice message"
                  testId="action-insert-notice-msg"
                  onInsert={(tok) => updateAction(act.id, { messageExpr: `${act.messageExpr ?? ''}${tok}` })}
                />
              </div>
            )}

            {act.type === 'show_toast' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="flex items-center gap-1 min-w-0">
                  <input
                    type="text"
                    value={act.toastTitle ?? ''}
                    onChange={(e) => updateAction(act.id, { toastTitle: e.target.value })}
                    placeholder="Toast Title (e.g. Milestone!)"
                    className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-semibold"
                  />
                  <InsertVariableButton
                    project={project}
                    compact
                    mode="template"
                    includeEventSyntax
                    ariaLabel="Insert variable or syntax into Toast title"
                    testId="action-insert-toast-title"
                    onInsert={(tok) => updateAction(act.id, { toastTitle: `${act.toastTitle ?? ''}${tok}` })}
                  />
                </div>
                <div className="flex items-center gap-1 min-w-0">
                  <input
                    type="text"
                    value={act.toastSubtitle ?? ''}
                    onChange={(e) => updateAction(act.id, { toastSubtitle: e.target.value })}
                    placeholder="Subtitle (supports {{money}})"
                    className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                  />
                  <InsertVariableButton
                    project={project}
                    compact
                    mode="template"
                    includeEventSyntax
                    ariaLabel="Insert variable or syntax into Toast subtitle"
                    testId="action-insert-toast-subtitle"
                    onInsert={(tok) => updateAction(act.id, { toastSubtitle: `${act.toastSubtitle ?? ''}${tok}` })}
                  />
                </div>
                <select
                  aria-label="Toast icon"
                  value={act.toastIcon ?? 'trophy'}
                  onChange={(e) =>
                    updateAction(act.id, {
                      toastIcon: e.target.value as 'trophy' | 'star' | 'sparkles' | 'coins' | 'check',
                    })
                  }
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                >
                  <option value="trophy">Trophy</option>
                  <option value="star">Star</option>
                  <option value="sparkles">Sparkles</option>
                  <option value="coins">Coins</option>
                  <option value="check">Checkmark</option>
                </select>
              </div>
            )}

            {act.type === 'floating_text' && (
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center">
                <div className="sm:col-span-2 flex items-center gap-1 min-w-0">
                  <input
                    type="text"
                    aria-label="Floating click popup text"
                    value={act.floatingTextExpr ?? ''}
                    onChange={(e) => updateAction(act.id, { floatingTextExpr: e.target.value })}
                    placeholder="e.g. +10 Gold! or +{{variables.clickPower}}"
                    className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100"
                  />
                  <InsertVariableButton
                    project={project}
                    compact
                    mode="template"
                    includeEventSyntax
                    ariaLabel="Insert variable or syntax into Floating Click Text"
                    testId="action-insert-floating-text"
                    onInsert={(tok) =>
                      updateAction(act.id, { floatingTextExpr: `${act.floatingTextExpr ?? ''}${tok}` })
                    }
                  />
                </div>
                <label className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs text-slate-700 dark:text-slate-200">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">Color</span>
                  <input
                    type="color"
                    aria-label="Floating text color"
                    value={act.floatingColor || '#22c55e'}
                    onChange={(e) => updateAction(act.id, { floatingColor: e.target.value })}
                    className="h-5 w-7 rounded border-0 bg-transparent cursor-pointer"
                  />
                </label>
                <select
                  aria-label="Floating text size"
                  value={act.floatingSize ?? 'md'}
                  onChange={(e) =>
                    updateAction(act.id, {
                      floatingSize: e.target.value as 'sm' | 'md' | 'lg',
                    })
                  }
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs text-slate-900 dark:text-slate-100"
                >
                  <option value="sm">Small</option>
                  <option value="md">Medium</option>
                  <option value="lg">Large (Punchy)</option>
                </select>
              </div>
            )}

            {act.type === 'set_game_theme' && (
              <div className="flex flex-wrap items-center gap-2">
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Target Theme:
                </label>
                <select
                  aria-label="Target Game Color Theme"
                  value={act.themeId ?? ''}
                  onChange={(e) => updateAction(act.id, { themeId: e.target.value })}
                  className="flex-1 min-w-[200px] rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
                >
                  <option value="">Project Default Theme</option>
                  {(project.gameThemes ?? []).length > 0 && (
                    <optgroup label="Project Saved Themes">
                      {(project.gameThemes ?? []).map((gt) => (
                        <option key={gt.id} value={gt.id}>
                          {gt.name}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  <optgroup label="Built-In Theme Presets">
                    {ALL_PRESET_THEME_IDS.map((presetId) => (
                      <option key={presetId} value={presetId}>
                        {THEME_PRESET_LABELS[presetId]}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>
            )}

            {act.type === 'toggle_boolean' && (
              <div className="space-y-1.5" data-testid="toggle-boolean-editor">
                <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Boolean Variable / Dictionary Path to Flip
                </label>
                <div className="flex items-center gap-1 min-w-0">
                  <input
                    type="text"
                    aria-label="Boolean path to toggle"
                    value={act.targetPath ?? ''}
                    onChange={(e) => updateAction(act.id, { targetPath: e.target.value })}
                    placeholder="variables.isDarkMode or dictionaries.flags.seenIntro"
                    className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-slate-900 dark:text-slate-100"
                  />
                  <InsertVariableButton
                    project={project}
                    compact
                    mode="path"
                    ariaLabel="Insert path into Toggle Boolean"
                    testId="action-insert-toggle-boolean-path"
                    onInsert={(path) => updateAction(act.id, { targetPath: path })}
                  />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Flips <code className="font-mono">true → false</code> and <code className="font-mono">false → true</code> in one click—no need for separate IF/ELSE branches.
                </p>
              </div>
            )}

            {act.type === 'filter_array' && (() => {
              const chosenArr = act.arrayName || arrayNames[0] || '';
              const fieldKeys = chosenArr ? getArrayFieldKeys(project.data.arrays, chosenArr) : [];
              const fieldListId = `filter-arr-fields-${act.id}`;
              const destListId = `filter-arr-dest-${act.id}`;
              return (
                <div className="space-y-2" data-testid="filter-array-editor">
                  <datalist id={fieldListId}>
                    {fieldKeys.map((fk) => (
                      <option key={fk} value={fk} />
                    ))}
                  </datalist>
                  <datalist id={destListId}>
                    {arrayNames.map((name) => (
                      <option key={name} value={name} />
                    ))}
                  </datalist>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Source Array
                      </label>
                      <select
                        aria-label="Filter source array"
                        value={chosenArr}
                        onChange={(e) => updateAction(act.id, { arrayName: e.target.value })}
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                      >
                        {arrayNames.map((name) => (
                          <option key={name} value={name}>
                            arrays.{name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Save Matching Rows to Array
                      </label>
                      <input
                        type="text"
                        list={destListId}
                        aria-label="Filter destination array"
                        value={act.targetArrayName ?? ''}
                        onChange={(e) => updateAction(act.id, { targetArrayName: e.target.value })}
                        placeholder="e.g. ssrPool or activeQuests"
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Where Field
                      </label>
                      <input
                        type="text"
                        list={fieldListId}
                        aria-label="Filter match field"
                        value={act.matchField ?? ''}
                        onChange={(e) => updateAction(act.id, { matchField: e.target.value })}
                        placeholder="e.g. rarity, status, score"
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Operator
                      </label>
                      <select
                        aria-label="Filter operator"
                        value={act.filterOperator ?? 'equals'}
                        onChange={(e) =>
                          updateAction(act.id, { filterOperator: e.target.value as DataFilterOperator })
                        }
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                      >
                        <option value="equals">Equals (=)</option>
                        <option value="not_equals">Not Equals (≠)</option>
                        <option value="contains">Contains</option>
                        <option value="not_contains">Does Not Contain</option>
                        <option value="gte">Greater or Equal (≥)</option>
                        <option value="lte">Less or Equal (≤)</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Match Value
                      </label>
                      <div className="flex items-center gap-1 min-w-0">
                        <input
                          type="text"
                          aria-label="Filter match value"
                          value={act.matchValueExpr ?? ''}
                          onChange={(e) => updateAction(act.id, { matchValueExpr: e.target.value })}
                          placeholder="e.g. SSR or {{variables.tier}}"
                          className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                        />
                        <InsertVariableButton
                          project={project}
                          compact
                          mode="template"
                          includeEventSyntax
                          ariaLabel="Insert variable into Filter Match Value"
                          testId="action-insert-filter-match-value"
                          onInsert={(tok) =>
                            updateAction(act.id, { matchValueExpr: `${act.matchValueExpr ?? ''}${tok}` })
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {act.type === 'remove_matching_array_items' && (() => {
              const chosenArr = act.arrayName || arrayNames[0] || '';
              const fieldKeys = chosenArr ? getArrayFieldKeys(project.data.arrays, chosenArr) : [];
              const fieldListId = `remove-match-fields-${act.id}`;
              return (
                <div className="space-y-2" data-testid="remove-matching-editor">
                  <datalist id={fieldListId}>
                    {fieldKeys.map((fk) => (
                      <option key={fk} value={fk} />
                    ))}
                  </datalist>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Target Array
                      </label>
                      <select
                        aria-label="Remove matching target array"
                        value={chosenArr}
                        onChange={(e) => updateAction(act.id, { arrayName: e.target.value })}
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                      >
                        {arrayNames.map((name) => (
                          <option key={name} value={name}>
                            arrays.{name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Where Field
                      </label>
                      <input
                        type="text"
                        list={fieldListId}
                        aria-label="Remove matching field"
                        value={act.matchField ?? ''}
                        onChange={(e) => updateAction(act.id, { matchField: e.target.value })}
                        placeholder="e.g. hp, status"
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Operator
                      </label>
                      <select
                        aria-label="Remove matching operator"
                        value={act.filterOperator ?? 'equals'}
                        onChange={(e) =>
                          updateAction(act.id, { filterOperator: e.target.value as DataFilterOperator })
                        }
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                      >
                        <option value="equals">Equals (=)</option>
                        <option value="not_equals">Not Equals (≠)</option>
                        <option value="contains">Contains</option>
                        <option value="not_contains">Does Not Contain</option>
                        <option value="gte">Greater or Equal (≥)</option>
                        <option value="lte">Less or Equal (≤)</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Match Value
                      </label>
                      <div className="flex items-center gap-1 min-w-0">
                        <input
                          type="text"
                          aria-label="Remove matching value"
                          value={act.matchValueExpr ?? ''}
                          onChange={(e) => updateAction(act.id, { matchValueExpr: e.target.value })}
                          placeholder="e.g. 0 or eliminated"
                          className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                        />
                        <InsertVariableButton
                          project={project}
                          compact
                          mode="template"
                          includeEventSyntax
                          ariaLabel="Insert variable into Remove Matching value"
                          testId="action-insert-remove-match-value"
                          onInsert={(tok) =>
                            updateAction(act.id, { matchValueExpr: `${act.matchValueExpr ?? ''}${tok}` })
                          }
                        />
                      </div>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Removes every row matching this rule (e.g., <code className="font-mono">hp ≤ 0</code> or <code className="font-mono">status = eliminated</code>).
                  </p>
                </div>
              );
            })()}

            {act.type === 'slice_array' && (() => {
              const chosenArr = act.arrayName || arrayNames[0] || '';
              const sliceMode = act.sliceMode ?? 'first';
              const targetArrListId = `slice-target-arr-${act.id}`;
              return (
                <div className="space-y-2" data-testid="slice-array-editor">
                  <datalist id={targetArrListId}>
                    {arrayNames.map((n) => (
                      <option key={n} value={n} />
                    ))}
                  </datalist>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Source Array
                      </label>
                      <select
                        aria-label="Slice source array"
                        value={chosenArr}
                        onChange={(e) => updateAction(act.id, { arrayName: e.target.value })}
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                      >
                        {arrayNames.map((name) => (
                          <option key={name} value={name}>
                            arrays.{name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Destination Array (blank = update in place)
                      </label>
                      <input
                        type="text"
                        list={targetArrListId}
                        aria-label="Slice destination array"
                        value={act.targetArrayName ?? ''}
                        onChange={(e) => updateAction(act.id, { targetArrayName: e.target.value })}
                        placeholder="e.g. top5Leaderboard (optional)"
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Slice Mode
                      </label>
                      <select
                        aria-label="Slice mode"
                        value={sliceMode}
                        onChange={(e) =>
                          updateAction(act.id, {
                            sliceMode: e.target.value as 'first' | 'last' | 'range',
                          })
                        }
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                      >
                        <option value="first">Keep First N Items (Top N)</option>
                        <option value="last">Keep Last N Items (Latest N)</option>
                        <option value="range">Range (Start Index + Count)</option>
                      </select>
                    </div>
                    {sliceMode === 'range' && (
                      <div className="space-y-1">
                        <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                          Start Index (0-based)
                        </label>
                        <div className="flex items-center gap-1 min-w-0">
                          <input
                            type="text"
                            aria-label="Slice start index"
                            value={act.sliceStartExpr ?? '0'}
                            onChange={(e) => updateAction(act.id, { sliceStartExpr: e.target.value })}
                            placeholder="0"
                            className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                          />
                          <InsertVariableButton
                            project={project}
                            compact
                            mode="template"
                            includeEventSyntax
                            ariaLabel="Insert variable into Slice Start Index"
                            onInsert={(tok) =>
                              updateAction(act.id, { sliceStartExpr: `${act.sliceStartExpr ?? ''}${tok}` })
                            }
                          />
                        </div>
                      </div>
                    )}
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Count (N items)
                      </label>
                      <div className="flex items-center gap-1 min-w-0">
                        <input
                          type="text"
                          aria-label="Slice item count"
                          value={act.sliceCountExpr ?? '5'}
                          onChange={(e) => updateAction(act.id, { sliceCountExpr: e.target.value })}
                          placeholder="5"
                          className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                        />
                        <InsertVariableButton
                          project={project}
                          compact
                          mode="template"
                          includeEventSyntax
                          ariaLabel="Insert variable into Slice Count"
                          onInsert={(tok) =>
                            updateAction(act.id, { sliceCountExpr: `${act.sliceCountExpr ?? ''}${tok}` })
                          }
                        />
                      </div>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Great for keeping Top 5 leaderboards, capping activity logs to the latest 20 entries, or paginating rosters.
                  </p>
                </div>
              );
            })()}

            {act.type === 'transform_text' && (() => {
              const op = act.textOp ?? 'uppercase';
              const chosenArr = act.arrayName || arrayNames[0] || '';
              const fieldKeys = chosenArr ? getArrayFieldKeys(project.data.arrays, chosenArr) : [];
              const fieldListId = `join-arr-fields-${act.id}`;
              return (
                <div className="space-y-2" data-testid="transform-text-editor">
                  <datalist id={fieldListId}>
                    {fieldKeys.map((fk) => (
                      <option key={fk} value={fk} />
                    ))}
                  </datalist>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Operation
                      </label>
                      <select
                        aria-label="Text transform operation"
                        value={op}
                        onChange={(e) =>
                          updateAction(act.id, { textOp: e.target.value as TextTransformOp })
                        }
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                      >
                        <option value="uppercase">UPPERCASE (ABC)</option>
                        <option value="lowercase">lowercase (abc)</option>
                        <option value="capitalize">Title Case / Capitalize Words</option>
                        <option value="trim">Trim Leading &amp; Trailing Spaces</option>
                        <option value="replace">Find &amp; Replace Text</option>
                        <option value="join_array">Join Array Items into Text (e.g. A, B, C)</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Save Result To Path
                      </label>
                      <div className="flex items-center gap-1 min-w-0">
                        <input
                          type="text"
                          aria-label="Transform text target path"
                          value={act.targetPath ?? ''}
                          onChange={(e) => updateAction(act.id, { targetPath: e.target.value })}
                          placeholder="variables.formattedText"
                          className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                        />
                        <InsertVariableButton
                          project={project}
                          compact
                          mode="path"
                          includeEventSyntax
                          ariaLabel="Pick target path for Transform Text"
                          onInsert={(tok) => updateAction(act.id, { targetPath: tok })}
                        />
                      </div>
                    </div>
                  </div>
                  {op === 'join_array' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div className="space-y-1">
                        <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                          Source Array
                        </label>
                        <select
                          aria-label="Join source array"
                          value={chosenArr}
                          onChange={(e) => updateAction(act.id, { arrayName: e.target.value })}
                          className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                        >
                          {arrayNames.map((name) => (
                            <option key={name} value={name}>
                              arrays.{name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                          Item Field
                        </label>
                        <input
                          type="text"
                          list={fieldListId}
                          aria-label="Join array item field"
                          value={act.itemField ?? 'name'}
                          onChange={(e) => updateAction(act.id, { itemField: e.target.value })}
                          placeholder="name"
                          className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                          Separator
                        </label>
                        <input
                          type="text"
                          aria-label="Join array separator"
                          value={act.separator ?? ', '}
                          onChange={(e) => updateAction(act.id, { separator: e.target.value })}
                          placeholder=", "
                          className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="space-y-1">
                        <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                          Input Text (supports {'{{variables...}}'})
                        </label>
                        <div className="flex items-center gap-1 min-w-0">
                          <input
                            type="text"
                            aria-label="Transform text input"
                            value={act.valueExpr ?? ''}
                            onChange={(e) => updateAction(act.id, { valueExpr: e.target.value })}
                            placeholder="{{variables.playerInput}}"
                            className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                          />
                          <InsertVariableButton
                            project={project}
                            compact
                            mode="template"
                            includeEventSyntax
                            ariaLabel="Insert variable into Transform Text input"
                            onInsert={(tok) =>
                              updateAction(act.id, { valueExpr: `${act.valueExpr ?? ''}${tok}` })
                            }
                          />
                        </div>
                      </div>
                      {op === 'replace' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            aria-label="Find text"
                            value={act.searchText ?? ''}
                            onChange={(e) => updateAction(act.id, { searchText: e.target.value })}
                            placeholder="Find text (e.g. -)"
                            className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                          />
                          <input
                            type="text"
                            aria-label="Replace with text"
                            value={act.replaceText ?? ''}
                            onChange={(e) => updateAction(act.id, { replaceText: e.target.value })}
                            placeholder="Replace with (e.g. space)"
                            className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}

            {act.type === 'scroll_to_widget' && (
              <div className="flex flex-wrap items-center gap-2" data-testid="scroll-to-widget-editor">
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Scroll Target:
                </label>
                <select
                  aria-label="Scroll target widget"
                  value={act.targetWidgetId ?? '__top__'}
                  onChange={(e) => updateAction(act.id, { targetWidgetId: e.target.value })}
                  className="flex-1 min-w-[220px] rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
                >
                  <option value="__top__">↑ Top of Scene (Scroll to Top)</option>
                  {allWidgets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} ({w.type})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {act.type === 'copy_to_clipboard' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" data-testid="copy-clipboard-editor">
                <div className="space-y-1">
                  <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Text / Code to Copy
                  </label>
                  <div className="flex items-center gap-1 min-w-0">
                    <input
                      type="text"
                      aria-label="Text to copy to clipboard"
                      value={act.valueExpr ?? ''}
                      onChange={(e) => updateAction(act.id, { valueExpr: e.target.value })}
                      placeholder="e.g. Score: {{variables.score}} | Code: {{variables.seed}}"
                      className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                    />
                    <InsertVariableButton
                      project={project}
                      compact
                      mode="template"
                      includeEventSyntax
                      ariaLabel="Insert variable into Copy to Clipboard text"
                      testId="action-insert-clipboard-text"
                      onInsert={(tok) =>
                        updateAction(act.id, { valueExpr: `${act.valueExpr ?? ''}${tok}` })
                      }
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Optional Notice Feedback
                  </label>
                  <div className="flex items-center gap-1 min-w-0">
                    <input
                      type="text"
                      aria-label="Clipboard copied feedback message"
                      value={act.messageExpr ?? ''}
                      onChange={(e) => updateAction(act.id, { messageExpr: e.target.value })}
                      placeholder="Copied to clipboard! (optional)"
                      className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                    />
                    <InsertVariableButton
                      project={project}
                      compact
                      mode="template"
                      includeEventSyntax
                      ariaLabel="Insert variable into Clipboard feedback message"
                      testId="action-insert-clipboard-feedback"
                      onInsert={(tok) =>
                        updateAction(act.id, { messageExpr: `${act.messageExpr ?? ''}${tok}` })
                      }
                    />
                  </div>
                </div>
              </div>
            )}

            {act.type === 'control_countdown' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2" data-testid="control-countdown-editor">
                <div className="space-y-1">
                  <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Countdown Timer Widget
                  </label>
                  <select
                    aria-label="Target countdown timer widget"
                    value={act.targetWidgetId ?? ''}
                    onChange={(e) => updateAction(act.id, { targetWidgetId: e.target.value })}
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                  >
                    <option value="">-- Select Countdown Timer --</option>
                    {(countdownWidgets.length > 0 ? countdownWidgets : allWidgets).map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name} ({w.type})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Action
                  </label>
                  <select
                    aria-label="Countdown control action"
                    value={act.countdownAction ?? 'start'}
                    onChange={(e) =>
                      updateAction(act.id, {
                        countdownAction: e.target.value as 'start' | 'pause' | 'reset' | 'restart',
                      })
                    }
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                  >
                    <option value="start">Start / Resume</option>
                    <option value="pause">Pause</option>
                    <option value="reset">Reset (and Pause)</option>
                    <option value="restart">Restart (Reset & Start Now)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Override Duration (sec, opt)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={86400}
                    aria-label="Optional override duration in seconds"
                    value={act.durationSec ?? ''}
                    onChange={(e) => {
                      const raw = e.target.value.trim();
                      const num = raw === '' ? undefined : Math.max(1, Number(raw) || 1);
                      updateAction(act.id, { durationSec: num });
                    }}
                    placeholder="Keep widget default"
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                  />
                </div>
              </div>
            )}

            {act.type === 'auto_save' && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Silently saves the current game state to the dedicated offline Auto-Save slot.
              </p>
            )}

            {act.type === 'load_auto_save' && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Loads progress from the dedicated offline Auto-Save slot:
                </span>
                <select
                  aria-label="Scene to open after loading auto-save"
                  data-testid="action-load-autosave-scene"
                  value={act.targetSceneId ?? ''}
                  onChange={(e) => updateAction(act.id, { targetSceneId: e.target.value || undefined })}
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                >
                  <option value="">Keep Saved Scene (Default)</option>
                  {project.scenes.map((s) => (
                    <option key={s.id} value={s.id}>
                      After Load → {s.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {act.type === 'delete_save_slot' && (
              <div data-testid="delete-save-slot-editor" className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  Target Slot to Erase:
                </span>
                <select
                  aria-label="Save slot to delete"
                  data-testid="action-delete-save-slot"
                  value={act.slotId ?? 1}
                  onChange={(e) => updateAction(act.id, { slotId: Number(e.target.value) })}
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                >
                  <option value={0}>Auto-Save Slot (0)</option>
                  {Array.from({ length: 12 }, (_, idx) => idx + 1).map((n) => (
                    <option key={n} value={n}>
                      Save Slot {n}
                    </option>
                  ))}
                </select>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Great for roguelike permadeath or clearing an old checkpoint.
                </span>
              </div>
            )}

            {act.type === 'chance_branch' && (
              <div data-testid="chance-branch-editor" className="space-y-2 rounded-lg border border-violet-200 dark:border-violet-800/70 bg-violet-50/40 dark:bg-violet-950/30 p-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                      Success Chance (%)
                    </label>
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        aria-label="Success probability percentage"
                        data-testid="chance-pct-input"
                        value={act.chancePctExpr ?? '50'}
                        onChange={(e) => updateAction(act.id, { chancePctExpr: e.target.value })}
                        placeholder="50 or {{variables.luck}}"
                        className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                      />
                      <InsertVariableButton
                        project={project}
                        compact
                        includeEventSyntax
                        ariaLabel="Insert variable into chance percentage"
                        onInsert={(tok) =>
                          updateAction(act.id, { chancePctExpr: `${act.chancePctExpr ?? ''}${tok}` })
                        }
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                      On Success Event
                    </label>
                    <input
                      type="text"
                      list={`chance-ev-list-${act.id}`}
                      aria-label="Custom event on success"
                      data-testid="chance-success-event"
                      value={act.eventName ?? ''}
                      onChange={(e) => updateAction(act.id, { eventName: e.target.value })}
                      placeholder="e.g. CriticalHit"
                      className="w-full rounded-md border border-emerald-300 dark:border-emerald-800 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-semibold uppercase tracking-wide text-rose-700 dark:text-rose-300">
                      On Fail Event (Optional)
                    </label>
                    <input
                      type="text"
                      list={`chance-ev-list-${act.id}`}
                      aria-label="Custom event on fail"
                      data-testid="chance-fail-event"
                      value={act.failEventName ?? ''}
                      onChange={(e) => updateAction(act.id, { failEventName: e.target.value })}
                      placeholder="e.g. AttackMissed"
                      className="w-full rounded-md border border-rose-300 dark:border-rose-800 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                    />
                  </div>
                </div>
                <datalist id={`chance-ev-list-${act.id}`}>
                  {customEventNames.map((evName) => (
                    <option key={evName} value={evName} />
                  ))}
                </datalist>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Rolls 0–100%. Supports dynamic odds like <code className="font-mono">{'{{variables.critRate}}'}</code>. Triggers linked custom events on Success or Fail.
                </p>
              </div>
            )}

            {act.type === 'deduplicate_array' && (
              <div data-testid="deduplicate-array-editor" className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Target Array
                  </label>
                  <select
                    aria-label="Array to deduplicate"
                    data-testid="dedupe-array-select"
                    value={act.arrayName ?? ''}
                    onChange={(e) => updateAction(act.id, { arrayName: e.target.value })}
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                  >
                    <option value="">Select array...</option>
                    {arrayNames.map((name) => (
                      <option key={name} value={name}>
                        arrays.{name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Unique Key Field
                  </label>
                  <input
                    type="text"
                    aria-label="Unique field name for deduplication"
                    data-testid="dedupe-field-input"
                    value={act.matchField ?? 'id'}
                    onChange={(e) => updateAction(act.id, { matchField: e.target.value })}
                    placeholder="id (or name, code...)"
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Duplicate Strategy
                  </label>
                  <select
                    aria-label="Keep first or last duplicate"
                    data-testid="dedupe-keep-select"
                    value={act.dedupeKeep ?? 'first'}
                    onChange={(e) =>
                      updateAction(act.id, { dedupeKeep: e.target.value === 'last' ? 'last' : 'first' })
                    }
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                  >
                    <option value="first">Keep First Occurrence</option>
                    <option value="last">Keep Latest (Last) Occurrence</option>
                  </select>
                </div>
              </div>
            )}

            {act.type === 'clear_dictionary' && (
              <div data-testid="clear-dict-editor" className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  Dictionary to Clear:
                </span>
                <select
                  aria-label="Dictionary to clear"
                  data-testid="clear-dict-select"
                  value={act.dictName ?? ''}
                  onChange={(e) => updateAction(act.id, { dictName: e.target.value })}
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                >
                  <option value="">Select dictionary...</option>
                  {dictNames.map((d) => (
                    <option key={d} value={d}>
                      dictionaries.{d}
                    </option>
                  ))}
                </select>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Removes all keys from this dictionary in one step.
                </span>
              </div>
            )}

            {act.type === 'set_language' && (
              <div data-testid="set-language-editor" className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    Switch Active Language To:
                  </span>
                  <select
                    aria-label="Select project language"
                    data-testid="set-language-select"
                    value={
                      (project.localization?.languages ?? []).some((l) => l.code === (act.languageCode ?? ''))
                        ? (act.languageCode ?? '')
                        : '__custom__'
                    }
                    onChange={(e) => {
                      if (e.target.value !== '__custom__') {
                        updateAction(act.id, { languageCode: e.target.value });
                      }
                    }}
                    className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                  >
                    {(project.localization?.languages ?? [{ code: 'en', label: 'English' }]).map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.label} ({lang.code})
                      </option>
                    ))}
                    <option value="__custom__">Custom / Dynamic Code...</option>
                  </select>
                  <input
                    type="text"
                    aria-label="Language code expression"
                    data-testid="set-language-input"
                    value={act.languageCode ?? 'en'}
                    onChange={(e) => updateAction(act.id, { languageCode: e.target.value })}
                    placeholder="en, id, ja, or {{variables.lang}}"
                    className="w-40 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono"
                  />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Updates all <code className="font-mono">{'{{t:key}}'}</code> translated texts immediately without leaving the scene.
                </p>
              </div>
            )}

            {act.type === 'reset_game' && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Resets all variables, arrays, dictionaries, and date back to initial values and returns to the start scene.
              </p>
            )}
          </div>
        ))}

        <button
          type="button"
          onClick={addAction}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          {branch === 'actions' ? 'Add Action' : 'Add Else Action'}
        </button>
      </div>
    );
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-5xl mx-auto space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              {scope === 'global' && <Globe className="h-5 w-5 text-blue-600" aria-hidden="true" />}
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {scope === 'global'
                  ? 'Global Events (Shared Across All Scenes)'
                  : `Event Sheet — ${scene?.name ?? 'Scene'}`}
              </h2>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {scope === 'global'
                ? 'Rules defined here stay active on every scene—ideal for keyboard shortcuts, periodic income timers, autosaves, and shared linked events.'
                : 'Connect clicks, photo clicks, hovers, image map hotspots, keys, and timers to chained actions, math formulas, random rolls, loops, and linked events.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => addEvent(scope === 'global' ? 'on_key_press' : 'on_widget_click')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Event Rule
            </button>
            <div className="relative">
              <button
                type="button"
                data-testid="event-recipes-btn"
                aria-expanded={recipesOpen}
                onClick={() => setRecipesOpen((open) => !open)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-blue-300 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-semibold hover:bg-blue-100 dark:hover:bg-blue-900/50 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Quick Recipes
                {customRecipes.length > 0 && (
                  <span className="px-1.5 py-0.2 rounded bg-blue-600/15 text-[10px] font-bold tabular-nums">
                    +{customRecipes.length}
                  </span>
                )}
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              {recipesOpen && (
                <div
                  data-testid="event-recipes-menu"
                  className="absolute right-0 mt-1.5 w-88 max-h-[75vh] overflow-y-auto z-30 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl p-2 space-y-1.5"
                >
                  {/* Custom User Recipes */}
                  <div className="flex items-center justify-between gap-2 px-2 py-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      My Custom Recipes ({customRecipes.length})
                    </span>
                    {onSaveCustomRecipe && (
                      <button
                        type="button"
                        data-testid="event-recipes-new-custom-btn"
                        onClick={() => setCreatingCustomRecipe((v) => !v)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-600 text-white text-[10px] font-semibold hover:bg-blue-700 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                        {creatingCustomRecipe ? 'Cancel' : 'New Recipe'}
                      </button>
                    )}
                  </div>

                  {creatingCustomRecipe && onSaveCustomRecipe && (
                    <div
                      data-testid="event-recipes-create-form"
                      className="rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/30 p-2.5 space-y-2"
                    >
                      <input
                        type="text"
                        data-testid="custom-recipe-name-input"
                        placeholder="Recipe name (e.g. Open Profile + SFX)"
                        value={newRecipeLabel}
                        onChange={(e) => setNewRecipeLabel(e.target.value)}
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                      />
                      <div className="grid grid-cols-2 gap-1.5">
                        <input
                          type="text"
                          data-testid="custom-recipe-group-input"
                          placeholder="Category (Custom)"
                          value={newRecipeGroup}
                          onChange={(e) => setNewRecipeGroup(e.target.value)}
                          className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px]"
                        />
                        {events.length > 0 ? (
                          <select
                            data-testid="custom-recipe-source-select"
                            aria-label="Copy logic from existing event or start blank"
                            value={newRecipeSourceEventId}
                            onChange={(e) => setNewRecipeSourceEventId(e.target.value)}
                            className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px]"
                          >
                            <option value="">Blank template</option>
                            {events.map((e) => (
                              <option key={e.id} value={e.id}>
                                From: {e.name}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <select
                            data-testid="custom-recipe-trigger-select"
                            aria-label="Default trigger"
                            value={newRecipeTrigger}
                            onChange={(e) => setNewRecipeTrigger(e.target.value as EventTriggerType)}
                            className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px]"
                          >
                            <option value="on_widget_click">On Widget Click</option>
                            <option value="on_scene_start">On Scene Start</option>
                            <option value="on_timer">Periodic Timer</option>
                            <option value="on_key_press">On Key Press</option>
                            <option value="on_custom_event">Linked Event</option>
                          </select>
                        )}
                      </div>
                      <input
                        type="text"
                        data-testid="custom-recipe-desc-input"
                        placeholder="Short description (optional)"
                        value={newRecipeDesc}
                        onChange={(e) => setNewRecipeDesc(e.target.value)}
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px]"
                      />
                      <div className="flex justify-end">
                        <button
                          type="button"
                          data-testid="custom-recipe-save-submit"
                          disabled={!newRecipeLabel.trim()}
                          onClick={handleCreateCustomRecipeFromMenu}
                          className="px-3 py-1 rounded-md bg-blue-600 text-white text-[11px] font-semibold hover:bg-blue-700 disabled:opacity-40 cursor-pointer"
                        >
                          Save Custom Recipe
                        </button>
                      </div>
                    </div>
                  )}

                  {customRecipes.length === 0 && !creatingCustomRecipe ? (
                    <div className="px-2.5 py-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                      No custom recipes yet. Click <strong>New Recipe</strong> above or click the bookmark icon on any event card to save it here.
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {customRecipes.map((recipe) => (
                        <div
                          key={recipe.id}
                          data-testid={`custom-recipe-item-${recipe.id}`}
                          className="flex items-start gap-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors pr-1"
                        >
                          <button
                            type="button"
                            data-testid={`apply-custom-recipe-${recipe.id}`}
                            onClick={() => {
                              const created = createEventFromCustomRecipe(recipe, scene);
                              onUpdateEvents((prev) => [...prev, created]);
                              setRecipesOpen(false);
                            }}
                            className="flex-1 min-w-0 text-left px-2.5 py-2 cursor-pointer"
                          >
                            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                              <span className="truncate">{recipe.label}</span>
                              <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400 shrink-0">
                                {recipe.group}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                              {recipe.description}
                            </p>
                          </button>
                          {onDeleteCustomRecipe && (
                            <button
                              type="button"
                              data-testid={`delete-custom-recipe-${recipe.id}`}
                              aria-label={`Delete custom recipe ${recipe.label}`}
                              title="Delete custom recipe"
                              onClick={() => onDeleteCustomRecipe(recipe.id)}
                              className="mt-2 p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 cursor-pointer shrink-0"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="border-t border-slate-200 dark:border-slate-800 my-1" />
                  <div className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    One-Click Starter Event Recipes
                  </div>
                  {EVENT_RECIPES.map((recipe) => (
                    <button
                      key={recipe.id}
                      type="button"
                      data-testid={`event-recipe-${recipe.id}`}
                      onClick={() => {
                        const created = createEventFromRecipe(recipe.id as EventRecipeId, project, scene);
                        onUpdateEvents((prev) => [...prev, created]);
                        setRecipesOpen(false);
                      }}
                      className="w-full text-left rounded-lg px-2.5 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                        <span>{recipe.label}</span>
                        <span className="text-[10px] font-medium text-blue-600 dark:text-blue-400 shrink-0">
                          {recipe.group}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        {recipe.description}
                      </p>
                    </button>
                  ))}
                </div>
              )}
              {recipeSavedFlash && (
                <div
                  role="status"
                  data-testid="custom-recipe-saved-toast"
                  className="fixed bottom-5 right-5 z-50 rounded-lg border border-emerald-500/40 bg-emerald-950/95 text-emerald-100 px-3.5 py-2 text-xs font-semibold shadow-lg"
                >
                  Saved “{recipeSavedFlash}” to Quick Recipes!
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => addEvent('on_timer')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Clock className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
              Add Timer
            </button>
            <button
              type="button"
              onClick={() => addEvent('on_key_press')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Keyboard className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
              Add Key Event
            </button>
            <button
              type="button"
              onClick={() => addEvent('on_custom_event')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Link2 className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
              Add Linked Event
            </button>
          </div>
        </div>

        {/* Search, Filter & Collapse All Bar */}
        {events.length > 0 && (() => {
          const allCollapsed = events.every((ev) => Boolean(collapsedEvents[ev.id]));
          const toggleAllEvents = () => {
            if (allCollapsed) {
              setCollapsedEvents({});
            } else {
              const next: Record<string, boolean> = {};
              for (const ev of events) next[ev.id] = true;
              setCollapsedEvents(next);
            }
          };
          return (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="text"
                  aria-label="Search event sheet"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search events by title, folder, trigger, or action..."
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-blue-500"
                />
              </div>
              <select
                aria-label="Filter by folder"
                value={folderFilter}
                onChange={(e) => setFolderFilter(e.target.value)}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                <option value="__all__">All Folders ({events.length})</option>
                {folderNames.map((fn) => (
                  <option key={fn} value={fn}>
                    Folder: {fn}
                  </option>
                ))}
                {folderNames.length > 0 && <option value="__ungrouped__">Ungrouped</option>}
              </select>
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'disabled')}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                <option value="all">All Status</option>
                <option value="active">Active Only</option>
                <option value="disabled">Disabled Only</option>
              </select>
              <button
                type="button"
                data-testid="events-collapse-all"
                onClick={toggleAllEvents}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {allCollapsed ? (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    Expand All
                  </>
                ) : (
                  <>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    Collapse All
                  </>
                )}
              </button>
              {(searchQuery || folderFilter !== '__all__' || statusFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setFolderFilter('__all__');
                    setStatusFilter('all');
                  }}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline px-2 cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
          );
        })()}

        {events.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center space-y-2">
            <Zap className="h-7 w-7 text-slate-400 mx-auto" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {scope === 'global' ? 'No global events yet' : 'No events on this scene yet'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click “Add Event Rule”, “Add Timer”, or “Add Key Event” to build visual no-code logic.
            </p>
          </div>
        ) : (
          (() => {
            const q = searchQuery.trim().toLowerCase();
            const filtered = events
              .map((ev, origIndex) => ({ ev, origIndex }))
              .filter(({ ev }) => {
                if (statusFilter === 'active' && !ev.enabled) return false;
                if (statusFilter === 'disabled' && ev.enabled) return false;
                const grp = (ev.group ?? '').trim();
                if (folderFilter === '__ungrouped__' && grp !== '') return false;
                if (folderFilter !== '__all__' && folderFilter !== '__ungrouped__' && grp !== folderFilter) {
                  return false;
                }
                if (!q) return true;
                const hay = [
                  ev.name,
                  grp,
                  TRIGGER_LABELS[ev.trigger.type],
                  ev.trigger.eventName ?? '',
                  ev.trigger.key ?? '',
                  ...ev.actions.map((a) => `${ACTION_LABELS[a.type]} ${a.targetPath ?? ''} ${a.messageExpr ?? ''} ${a.toastTitle ?? ''}`),
                ]
                  .join(' ')
                  .toLowerCase();
                return hay.includes(q);
              });

            if (filtered.length === 0) {
              return (
                <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  No events match “{searchQuery}”.
                </div>
              );
            }

            const renderEventCard = (ev: GameEvent, index: number) => {
              const selectedMapWidget = allWidgets.find((w) => w.id === ev.trigger.widgetId);
              const condLogic = ev.conditionLogic ?? 'all';
              const isEventCollapsed = Boolean(collapsedEvents[ev.id]);
              const triggerSummary =
                ev.trigger.type === 'on_custom_event'
                  ? `Linked: ${ev.trigger.eventName || 'Event'}`
                  : ev.trigger.type === 'on_key_press'
                    ? `Key: ${ev.trigger.key || 'Space'}`
                    : ev.trigger.type === 'on_timer'
                      ? `Every ${ev.trigger.intervalSec ?? 5}s`
                      : selectedMapWidget
                        ? `${TRIGGER_LABELS[ev.trigger.type].replace(/^When /, '')} (${selectedMapWidget.name})`
                        : TRIGGER_LABELS[ev.trigger.type].replace(/^When /, '');

              return (
                <div
                  key={ev.id}
                  data-testid={`event-card-${index + 1}`}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
                >
                  {/* Event Header */}
                  <div
                    className={`px-4 py-2.5 bg-slate-50 dark:bg-slate-950 flex flex-wrap items-center justify-between gap-2.5 ${
                      isEventCollapsed ? '' : 'border-b border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                      <button
                        type="button"
                        data-testid={`event-collapse-btn-${index + 1}`}
                        aria-expanded={!isEventCollapsed}
                        aria-label={`${isEventCollapsed ? 'Expand' : 'Collapse'} event ${ev.name}`}
                        title={isEventCollapsed ? 'Expand event' : 'Collapse event'}
                        onClick={() =>
                          setCollapsedEvents((prev) => ({ ...prev, [ev.id]: !prev[ev.id] }))
                        }
                        className="p-1 -ml-1 rounded text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                      >
                        {isEventCollapsed ? (
                          <ChevronRight className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                        #{String(index + 1).padStart(2, '0')}
                      </span>
                      <input
                        type="text"
                        aria-label={`Event title ${index + 1}`}
                        value={ev.name}
                        onChange={(e) => updateEvent(ev.id, (cur) => ({ ...cur, name: e.target.value }))}
                        className="flex-1 min-w-[140px] bg-transparent font-semibold text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:ring-1 focus:ring-blue-500/70 focus:px-2 py-0.5 rounded transition-colors"
                      />
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <div className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-0.5">
                        <Folder className="h-3 w-3 text-slate-400 shrink-0" aria-hidden="true" />
                        <input
                          type="text"
                          aria-label={`Folder for ${ev.name}`}
                          value={ev.group ?? ''}
                          onChange={(e) =>
                            updateEvent(ev.id, (cur) => ({ ...cur, group: e.target.value || undefined }))
                          }
                          placeholder="Folder..."
                          className="w-24 bg-transparent text-[11px] text-slate-700 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
                        />
                      </div>
                      <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={ev.enabled}
                          onChange={(e) => updateEvent(ev.id, (cur) => ({ ...cur, enabled: e.target.checked }))}
                          className="accent-blue-600"
                        />
                        Active
                      </label>
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          data-testid="event-move-up"
                          aria-label={`Move event ${ev.name} up`}
                          title="Move event up"
                          disabled={index === 0}
                          onClick={() => moveEvent(ev.id, 'up')}
                          className="p-1 text-slate-400 hover:text-blue-600 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          data-testid="event-move-down"
                          aria-label={`Move event ${ev.name} down`}
                          title="Move event down"
                          disabled={index === events.length - 1}
                          onClick={() => moveEvent(ev.id, 'down')}
                          className="p-1 text-slate-400 hover:text-blue-600 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          data-testid="event-duplicate"
                          aria-label={`Duplicate event ${ev.name}`}
                          title="Duplicate event"
                          onClick={() => duplicateEvent(ev.id)}
                          className="p-1 text-slate-400 hover:text-blue-600 cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        {onSaveCustomRecipe && (
                          <button
                            type="button"
                            data-testid={`event-save-recipe-btn-${index + 1}`}
                            aria-label={`Save ${ev.name} as Quick Recipe`}
                            title="Save this event as a reusable Quick Recipe"
                            onClick={() =>
                              savingRecipeEventId === ev.id
                                ? setSavingRecipeEventId(null)
                                : openSaveRecipeForEvent(ev)
                            }
                            className={`p-1 cursor-pointer ${
                              savingRecipeEventId === ev.id
                                ? 'text-blue-600 dark:text-blue-400'
                                : 'text-slate-400 hover:text-blue-600'
                            }`}
                          >
                            <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                        {onCopyEventToTarget && (
                          <select
                            data-testid={`event-copy-target-${index + 1}`}
                            aria-label={`Copy event ${ev.name} to another scene`}
                            title="Copy event to another scene or Global Events"
                            value=""
                            onChange={(e) => {
                              const dest = e.target.value;
                              if (dest) onCopyEventToTarget(ev, dest);
                            }}
                            className="max-w-[116px] rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:border-blue-400 focus:outline-none focus:border-blue-500 cursor-pointer"
                          >
                            <option value="">Copy to…</option>
                            {scope !== 'global' && (
                              <option value="__global__">Global Events</option>
                            )}
                            {project.scenes
                              .filter((s) => !(scope === 'scene' && s.id === scene?.id))
                              .map((s) => (
                                <option key={s.id} value={s.id}>
                                  Scene: {s.name}
                                </option>
                              ))}
                          </select>
                        )}
                        <button
                          type="button"
                          data-testid={`event-delete-${index + 1}`}
                          aria-label={`Delete event ${ev.name}`}
                          title="Delete event"
                          onClick={() =>
                            setConfirmDeleteEventId((cur) => (cur === ev.id ? null : ev.id))
                          }
                          className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {savingRecipeEventId === ev.id && onSaveCustomRecipe && (
                    <div
                      data-testid={`event-save-recipe-form-${index + 1}`}
                      className="px-4 py-2.5 bg-blue-50/70 dark:bg-blue-950/40 border-b border-blue-200 dark:border-blue-800 flex flex-wrap items-center gap-2"
                    >
                      <span className="text-[11px] font-bold text-blue-800 dark:text-blue-200 shrink-0">
                        Save as Quick Recipe:
                      </span>
                      <input
                        type="text"
                        data-testid="save-event-recipe-label"
                        value={recipeFormLabel}
                        onChange={(e) => setRecipeFormLabel(e.target.value)}
                        placeholder="Recipe title..."
                        className="flex-1 min-w-[150px] rounded-md border border-blue-300 dark:border-blue-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs"
                      />
                      <input
                        type="text"
                        data-testid="save-event-recipe-group"
                        value={recipeFormGroup}
                        onChange={(e) => setRecipeFormGroup(e.target.value)}
                        placeholder="Category"
                        className="w-28 rounded-md border border-blue-300 dark:border-blue-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs"
                      />
                      <input
                        type="text"
                        data-testid="save-event-recipe-desc"
                        value={recipeFormDesc}
                        onChange={(e) => setRecipeFormDesc(e.target.value)}
                        placeholder="Short description..."
                        className="flex-1 min-w-[160px] rounded-md border border-blue-300 dark:border-blue-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs"
                      />
                      <button
                        type="button"
                        data-testid="save-event-recipe-confirm"
                        disabled={!recipeFormLabel.trim()}
                        onClick={() => handleConfirmSaveEventRecipe(ev)}
                        className="px-3 py-1 rounded-md bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-40 cursor-pointer"
                      >
                        Save Recipe
                      </button>
                      <button
                        type="button"
                        aria-label="Cancel saving recipe"
                        onClick={() => setSavingRecipeEventId(null)}
                        className="p-1 rounded text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  {confirmDeleteEventId === ev.id && (
                    <div
                      data-testid="event-delete-confirm"
                      className="px-4 py-2 bg-red-50/90 dark:bg-red-950/40 border-b border-red-200 dark:border-red-900/60 flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-semibold text-red-700 dark:text-red-300">
                        Delete event &ldquo;{ev.name}&rdquo;?
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => deleteEvent(ev.id)}
                          className="px-2.5 py-1 rounded bg-red-600 text-white font-semibold hover:bg-red-700 cursor-pointer"
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteEventId(null)}
                          className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Compact Collapsed Summary Strip */}
                  {isEventCollapsed ? (
                    <button
                      type="button"
                      onClick={() =>
                        setCollapsedEvents((prev) => ({ ...prev, [ev.id]: false }))
                      }
                      className="w-full px-4 py-2 text-left bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer"
                    >
                      <span className="truncate">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">WHEN:</span>{' '}
                        {triggerSummary}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                        {ev.conditions.length} condition{ev.conditions.length === 1 ? '' : 's'} ·{' '}
                        {ev.actions.length} action{ev.actions.length === 1 ? '' : 's'}
                        {(ev.elseActions?.length ?? 0) > 0 ? ` · ${ev.elseActions?.length} else` : ''}
                      </span>
                    </button>
                  ) : (
                    /* GDevelop Two-Column Row */
                    <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
                      {/* Left: WHEN + IF CONDITIONS */}
                      <div className="lg:col-span-5 p-4 space-y-3">
                        <div className="text-xs font-bold text-slate-700 dark:text-slate-300">WHEN (Trigger & Conditions)</div>

                      <div className="space-y-2 text-xs">
                        <select
                          aria-label={`Trigger type for ${ev.name}`}
                          value={ev.trigger.type}
                          onChange={(e) =>
                            updateEvent(ev.id, (cur) => ({
                              ...cur,
                              trigger: { ...cur.trigger, type: e.target.value as EventTriggerType },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs font-medium text-slate-900 dark:text-slate-100"
                        >
                          {(Object.keys(TRIGGER_LABELS) as EventTriggerType[]).map((k) => (
                            <option key={k} value={k}>
                              {TRIGGER_LABELS[k]}
                            </option>
                          ))}
                        </select>

                        {(ev.trigger.type === 'on_widget_click' ||
                          ev.trigger.type === 'on_item_click' ||
                          ev.trigger.type === 'on_choice_click' ||
                          ev.trigger.type === 'on_countdown_end' ||
                          ev.trigger.type === 'on_input_change' ||
                          ev.trigger.type === 'on_widget_hover' ||
                          ev.trigger.type === 'on_hotspot_click') && (
                          <select
                            aria-label={`Target widget for ${ev.name}`}
                            value={ev.trigger.widgetId ?? ''}
                            onChange={(e) =>
                              updateEvent(ev.id, (cur) => ({
                                ...cur,
                                trigger: { ...cur.trigger, widgetId: e.target.value },
                              }))
                            }
                            className="w-full rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-950/40 px-2.5 py-2 text-xs font-medium text-slate-900 dark:text-slate-100"
                          >
                            <option value="">Choose widget...</option>
                            {(ev.trigger.type === 'on_hotspot_click' && mapWidgets.length > 0
                              ? mapWidgets
                              : ev.trigger.type === 'on_choice_click' && choiceWidgets.length > 0
                                ? choiceWidgets
                                : ev.trigger.type === 'on_countdown_end' && countdownWidgets.length > 0
                                  ? countdownWidgets
                                  : allWidgets
                            ).map((w) => (
                              <option key={w.id} value={w.id}>
                                {w.name} ({w.type})
                              </option>
                            ))}
                          </select>
                        )}

                        {ev.trigger.type === 'on_choice_click' && (
                          <select
                            aria-label={`Target choice for ${ev.name}`}
                            value={ev.trigger.choiceId ?? ''}
                            onChange={(e) =>
                              updateEvent(ev.id, (cur) => ({
                                ...cur,
                                trigger: { ...cur.trigger, choiceId: e.target.value || undefined },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs"
                          >
                            <option value="">Any Option on this Choice Menu</option>
                            {(selectedMapWidget?.props.choiceOptions ?? []).map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                Option: {opt.label} ({opt.id})
                              </option>
                            ))}
                          </select>
                        )}

                        {ev.trigger.type === 'on_hotspot_click' && (
                          <select
                            aria-label={`Target hotspot for ${ev.name}`}
                            value={ev.trigger.hotspotId ?? ''}
                            onChange={(e) =>
                              updateEvent(ev.id, (cur) => ({
                                ...cur,
                                trigger: { ...cur.trigger, hotspotId: e.target.value },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs"
                          >
                            <option value="">Any Hotspot on this Image Map</option>
                            {(selectedMapWidget?.props.hotspots ?? []).map((hs) => (
                              <option key={hs.id} value={hs.id}>
                                Hotspot: {hs.label} ({hs.id})
                              </option>
                            ))}
                          </select>
                        )}

                        {ev.trigger.type === 'on_key_press' && (
                          <div className="flex items-center gap-2">
                            <select
                              aria-label={`Key for ${ev.name}`}
                              value={COMMON_KEYS.includes(ev.trigger.key ?? '') ? ev.trigger.key : '__custom__'}
                              onChange={(e) => {
                                if (e.target.value !== '__custom__') {
                                  updateEvent(ev.id, (cur) => ({
                                    ...cur,
                                    trigger: { ...cur.trigger, key: e.target.value },
                                  }));
                                }
                              }}
                              className="flex-1 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-950/40 px-2.5 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
                            >
                              {COMMON_KEYS.map((k) => (
                                <option key={k} value={k}>
                                  Key: {k}
                                </option>
                              ))}
                              <option value="__custom__">Custom Key...</option>
                            </select>
                            <input
                              type="text"
                              aria-label="Key code"
                              value={ev.trigger.key ?? 'Space'}
                              onChange={(e) =>
                                updateEvent(ev.id, (cur) => ({
                                  ...cur,
                                  trigger: { ...cur.trigger, key: e.target.value },
                                }))
                              }
                              className="w-28 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-2 text-xs font-mono"
                            />
                          </div>
                        )}

                        {ev.trigger.type === 'on_timer' && (
                          <div className="flex items-center gap-2">
                            <span className="text-slate-600 dark:text-slate-400">Run every</span>
                            <input
                              type="number"
                              min={0.5}
                              step={0.5}
                              aria-label="Interval seconds"
                              value={ev.trigger.intervalSec ?? 5}
                              onChange={(e) =>
                                updateEvent(ev.id, (cur) => ({
                                  ...cur,
                                  trigger: {
                                    ...cur.trigger,
                                    intervalSec: Math.max(0.5, Number(e.target.value) || 1),
                                  },
                                }))
                              }
                              className="w-24 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-950/40 px-2.5 py-1.5 text-xs font-mono tabular-nums text-slate-900 dark:text-slate-100"
                            />
                            <span className="text-slate-600 dark:text-slate-400">seconds</span>
                          </div>
                        )}

                        {ev.trigger.type === 'on_game_start' && (
                          <div className="rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/40 px-2.5 py-2 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                            Runs <strong className="font-semibold">once</strong> when a fresh game starts or after <strong className="font-semibold">Reset Game</strong> (never re-fires when loading a save slot or returning to the first scene). Ideal for starter packs, welcome popups, or seeding daily news.
                          </div>
                        )}

                        {ev.trigger.type === 'on_date_change' && (
                          <div className="rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-950/40 px-2.5 py-2 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                            Runs automatically whenever <strong className="font-semibold">Advance Real-Life Date</strong>, <strong className="font-semibold">Sync to Real-World Today</strong>, or the Playtest calendar changes the day. Pair with <code className="font-mono">is birthday today (MM-DD)</code> or <code className="font-mono">array has birthday today</code>.
                          </div>
                        )}

                        {ev.trigger.type === 'on_achievement_unlock' && (
                          <div className="space-y-1.5">
                            <select
                              aria-label={`Achievement trigger filter for ${ev.name}`}
                              data-testid="trigger-achievement-select"
                              value={ev.trigger.achievementId ?? ''}
                              onChange={(e) =>
                                updateEvent(ev.id, (cur) => ({
                                  ...cur,
                                  trigger: { ...cur.trigger, achievementId: e.target.value || undefined },
                                }))
                              }
                              className="w-full rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50/40 dark:bg-amber-950/40 px-2.5 py-2 text-xs font-medium text-slate-900 dark:text-slate-100"
                            >
                              <option value="">Any Achievement Unlocked</option>
                              {(project.achievements ?? []).map((ach) => (
                                <option key={ach.id} value={ach.id}>
                                  {ach.title} ({ach.id})
                                </option>
                              ))}
                            </select>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              Use <code className="font-mono">{'{{@achievementId}}'}</code> or <code className="font-mono">{'{{@achievementTitle}}'}</code> inside actions to grant bonus rewards, confetti, or news log entries.
                            </p>
                          </div>
                        )}

                        {ev.trigger.type === 'on_viewport_change' && (
                          <div className="rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-950/40 px-2.5 py-2 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                            Runs automatically whenever the player switches between <strong className="font-semibold">Desktop / Landscape</strong> and <strong className="font-semibold">Mobile / Portrait</strong> (e.g. rotating a phone, resizing the window, or changing Playtest device frame). Pair with a <code className="font-mono">Desktop / Landscape</code> or <code className="font-mono">Mobile / Portrait</code> condition + an <strong className="font-semibold">ELSE</strong> branch!
                          </div>
                        )}

                        {ev.trigger.type === 'on_variable_change' && (
                          <div className="space-y-1.5">
                            <select
                              aria-label={`Variable watcher filter for ${ev.name}`}
                              data-testid="trigger-variable-select"
                              value={ev.trigger.variablePath ?? ''}
                              onChange={(e) =>
                                updateEvent(ev.id, (cur) => ({
                                  ...cur,
                                  trigger: { ...cur.trigger, variablePath: e.target.value || undefined },
                                }))
                              }
                              className="w-full rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50/40 dark:bg-indigo-950/40 px-2.5 py-2 text-xs font-medium text-slate-900 dark:text-slate-100"
                            >
                              <option value="">Any Variable Changes</option>
                              {Object.keys(project.data.variables ?? {}).map((varKey) => (
                                <option key={varKey} value={`variables.${varKey}`}>
                                  variables.{varKey}
                                </option>
                              ))}
                            </select>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              Runs reactively whenever a variable changes value (e.g. HP reaches 0 or XP levels up). Use <code className="font-mono">{'{{@changedVar}}'}</code>, <code className="font-mono">{'{{@previousValue}}'}</code>, and <code className="font-mono">{'{{@newValue}}'}</code> in actions!
                            </p>
                          </div>
                        )}

                        {ev.trigger.type === 'on_custom_event' && (
                          <input
                            type="text"
                            aria-label="Custom linked event name"
                            value={ev.trigger.eventName ?? ''}
                            onChange={(e) =>
                              updateEvent(ev.id, (cur) => ({
                                ...cur,
                                trigger: { ...cur.trigger, eventName: e.target.value },
                              }))
                            }
                            placeholder="Event name (e.g. LogMemberTransfer)"
                            className="w-full rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-950/40 px-2.5 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
                          />
                        )}
                      </div>

                      {/* Conditions List + AND/OR Selector */}
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                        {ev.conditions.length > 0 && (
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Condition Logic</span>
                            <select
                              aria-label={`Condition logic for ${ev.name}`}
                              value={condLogic}
                              onChange={(e) =>
                                updateEvent(ev.id, (cur) => ({
                                  ...cur,
                                  conditionLogic: e.target.value as 'all' | 'any',
                                }))
                              }
                              className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                            >
                              <option value="all">Match ALL (AND)</option>
                              <option value="any">Match ANY (OR)</option>
                            </select>
                          </div>
                        )}

                        {ev.conditions.map((cond, ci) => {
                          const isViewportCond = isViewportConditionOperator(cond.operator);
                          const isAchCond = cond.operator === 'achievement_unlocked';
                          const isUnaryCond =
                            isViewportCond ||
                            isAchCond ||
                            cond.operator === 'is_birthday_today' ||
                            cond.operator === 'not_empty' ||
                            cond.operator === 'is_empty' ||
                            cond.operator === 'array_is_empty' ||
                            cond.operator === 'array_not_empty';
                          return (
                          <div key={cond.id} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 space-y-1.5 text-xs">
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-slate-600 dark:text-slate-400">
                                {condLogic === 'any' ? 'OR' : 'AND'} Condition {ci + 1}
                              </span>
                              <button
                                type="button"
                                aria-label={`Remove condition ${ci + 1}`}
                                onClick={() =>
                                  updateEvent(ev.id, (cur) => ({
                                    ...cur,
                                    conditions: cur.conditions.filter((c) => c.id !== cond.id),
                                  }))
                                }
                                className="text-slate-400 hover:text-red-600 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                            <div className="flex items-center gap-1 min-w-0">
                              {isAchCond && (project.achievements ?? []).length > 0 ? (
                                <select
                                  aria-label={`Condition ${ci + 1} achievement`}
                                  value={cond.leftPath}
                                  onChange={(e) =>
                                    updateEvent(ev.id, (cur) => ({
                                      ...cur,
                                      conditions: cur.conditions.map((c) =>
                                        c.id === cond.id ? { ...c, leftPath: e.target.value } : c,
                                      ),
                                    }))
                                  }
                                  className="flex-1 min-w-0 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono"
                                >
                                  <option value="">Choose achievement ID...</option>
                                  {(project.achievements ?? []).map((ach) => (
                                    <option key={ach.id} value={ach.id}>
                                      {ach.title} ({ach.id})
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <input
                                  type="text"
                                  aria-label={`Condition ${ci + 1} left path`}
                                  disabled={isViewportCond}
                                  value={isViewportCond ? 'system.viewport' : cond.leftPath}
                                  onChange={(e) =>
                                    updateEvent(ev.id, (cur) => ({
                                      ...cur,
                                      conditions: cur.conditions.map((c) =>
                                        c.id === cond.id ? { ...c, leftPath: e.target.value } : c,
                                      ),
                                    }))
                                  }
                                  placeholder={
                                    isAchCond
                                      ? 'Achievement ID (e.g. ach_first_gold)'
                                      : 'variables.money or arrays.playerGroup'
                                  }
                                  className="flex-1 min-w-0 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono disabled:opacity-60 disabled:cursor-not-allowed"
                                />
                              )}
                              {!isViewportCond && !isAchCond && (
                                <InsertVariableButton
                                  project={project}
                                  compact
                                  mode="path"
                                  includeEventSyntax
                                  ariaLabel={`Pick variable or syntax for condition ${ci + 1} path`}
                                  testId="cond-insert-left"
                                  onInsert={(tok) =>
                                    updateEvent(ev.id, (cur) => ({
                                      ...cur,
                                      conditions: cur.conditions.map((c) =>
                                        c.id === cond.id ? { ...c, leftPath: tok } : c,
                                      ),
                                    }))
                                  }
                                />
                              )}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                              <select
                                aria-label={`Condition ${ci + 1} operator`}
                                value={cond.operator}
                                onChange={(e) => {
                                  const nextOp = e.target.value as ConditionOperator;
                                  updateEvent(ev.id, (cur) => ({
                                    ...cur,
                                    conditions: cur.conditions.map((c) => {
                                      if (c.id !== cond.id) return c;
                                      let nextLeft = c.leftPath;
                                      let nextRight = c.rightValue;
                                      if (isViewportConditionOperator(nextOp)) {
                                        nextLeft = 'system.viewport';
                                        nextRight = '';
                                      } else if (nextOp === 'achievement_unlocked') {
                                        nextLeft = (project.achievements ?? [])[0]?.id ?? '';
                                        nextRight = '';
                                      } else {
                                        if (c.leftPath === 'system.viewport') {
                                          nextLeft = 'variables.money';
                                        }
                                        if (nextOp === 'is_birthday_today') {
                                          nextRight = '';
                                        } else if (
                                          nextOp === 'array_has_birthday_today' &&
                                          (!c.rightValue.trim() || /^\d+$/.test(c.rightValue.trim()))
                                        ) {
                                          nextRight = 'dob';
                                        }
                                      }
                                      return { ...c, leftPath: nextLeft, operator: nextOp, rightValue: nextRight };
                                    }),
                                  }));
                                }}
                                className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs"
                              >
                                {(Object.keys(OPERATOR_LABELS) as ConditionOperator[]).map((op) => (
                                  <option key={op} value={op}>
                                    {OPERATOR_LABELS[op]}
                                  </option>
                                ))}
                              </select>
                              <div className="flex items-center gap-1 min-w-0">
                                <input
                                  type="text"
                                  aria-label={`Condition ${ci + 1} comparison value`}
                                  disabled={isUnaryCond}
                                  value={
                                    isViewportCond || cond.operator === 'is_birthday_today' || isAchCond
                                      ? ''
                                      : cond.rightValue
                                  }
                                  onChange={(e) =>
                                    updateEvent(ev.id, (cur) => ({
                                      ...cur,
                                      conditions: cur.conditions.map((c) =>
                                        c.id === cond.id ? { ...c, rightValue: e.target.value } : c,
                                      ),
                                    }))
                                  }
                                  placeholder={
                                    cond.operator === 'is_desktop_landscape'
                                      ? 'Auto-detects Desktop / Landscape screen'
                                      : cond.operator === 'is_mobile_portrait'
                                        ? 'Auto-detects Mobile / Portrait screen'
                                        : cond.operator === 'is_birthday_today'
                                          ? "Auto-matches today's day & month (DD-MM-YYYY)"
                                          : cond.operator === 'achievement_unlocked'
                                            ? 'Checks if achievement above is unlocked'
                                            : cond.operator === 'array_has_birthday_today'
                                              ? 'DOB field name (default: dob)'
                                              : cond.operator === 'array_contains_field' ||
                                                  cond.operator === 'array_not_contains_field'
                                                ? 'field=value (e.g. role=Leader)'
                                                : cond.operator === 'between'
                                                  ? 'Min..Max (e.g. 80..100)'
                                                  : cond.operator === 'starts_with' ||
                                                      cond.operator === 'ends_with'
                                                    ? 'Text prefix or suffix'
                                                    : cond.operator === 'dict_has_key' ||
                                                        cond.operator === 'dict_not_has_key'
                                                      ? 'Dictionary key name'
                                                      : 'Value or @clickedItem.id'
                                  }
                                  className="flex-1 min-w-0 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono disabled:opacity-55 disabled:cursor-not-allowed"
                                />
                                {!isUnaryCond && (
                                  <InsertVariableButton
                                    project={project}
                                    compact
                                    mode="path"
                                    includeEventSyntax
                                    ariaLabel={`Pick variable or syntax for condition ${ci + 1} value`}
                                    testId="cond-insert-right"
                                    onInsert={(tok) =>
                                      updateEvent(ev.id, (cur) => ({
                                        ...cur,
                                        conditions: cur.conditions.map((c) =>
                                          c.id === cond.id ? { ...c, rightValue: tok } : c,
                                        ),
                                      }))
                                    }
                                  />
                                )}
                              </div>
                            </div>
                          </div>
                          );
                        })}

                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              const newCond: EventCondition = {
                                id: uid('cond'),
                                leftPath: 'variables.money',
                                operator: 'gte',
                                rightValue: '100',
                              };
                              updateEvent(ev.id, (cur) => ({ ...cur, conditions: [...cur.conditions, newCond] }));
                            }}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-blue-600 cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            Add Condition
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const newCond: EventCondition = {
                                id: uid('cond'),
                                leftPath: 'system.viewport',
                                operator: 'is_desktop_landscape',
                                rightValue: '',
                              };
                              updateEvent(ev.id, (cur) => ({ ...cur, conditions: [...cur.conditions, newCond] }));
                            }}
                            className="inline-flex items-center gap-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:border-blue-400 hover:text-blue-600 cursor-pointer"
                          >
                            <Plus className="h-3 w-3" aria-hidden="true" />
                            Desktop / Landscape
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const newCond: EventCondition = {
                                id: uid('cond'),
                                leftPath: 'system.viewport',
                                operator: 'is_mobile_portrait',
                                rightValue: '',
                              };
                              updateEvent(ev.id, (cur) => ({ ...cur, conditions: [...cur.conditions, newCond] }));
                            }}
                            className="inline-flex items-center gap-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:border-blue-400 hover:text-blue-600 cursor-pointer"
                          >
                            <Plus className="h-3 w-3" aria-hidden="true" />
                            Mobile / Portrait
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Right: THEN ACTIONS (+ Optional ELSE) */}
                    <div className="lg:col-span-7 p-4 space-y-4">
                      <div className="space-y-2">
                        <div className="text-xs font-bold text-slate-700 dark:text-slate-300">THEN (Run Actions in Order)</div>
                        {renderActionEditor(ev.id, ev.actions, 'actions')}
                      </div>

                      {(ev.conditions.length > 0 || (ev.elseActions && ev.elseActions.length > 0)) ? (
                        <div
                          data-testid={`event-else-branch-${ev.id}`}
                          className="pt-3 border-t border-amber-200/80 dark:border-amber-800/60 space-y-2 rounded-lg bg-amber-50/40 dark:bg-amber-950/20 p-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-amber-800 dark:text-amber-300">
                              ELSE (Run When Conditions Are NOT Met)
                            </span>
                            <span className="text-[10px] font-medium text-amber-700/80 dark:text-amber-400/80">
                              Optional fallback branch
                            </span>
                          </div>
                          {renderActionEditor(ev.id, ev.elseActions ?? [], 'elseActions')}
                        </div>
                      ) : (
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                          <p className="text-[11px] text-slate-400 dark:text-slate-500">
                            Tip: Add a Condition on the left to unlock the <strong className="font-semibold text-slate-600 dark:text-slate-300">ELSE (Otherwise)</strong> action branch automatically.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                  )}
                </div>
              );
            };

            const hasAnyFolders = folderNames.length > 0;
            if (!hasAnyFolders) {
              return <div className="space-y-4">{filtered.map(({ ev, origIndex }) => renderEventCard(ev, origIndex))}</div>;
            }

            // Group by folder name
            const grouped = new Map<string, Array<{ ev: GameEvent; origIndex: number }>>();
            for (const item of filtered) {
              const key = (item.ev.group ?? '').trim() || 'Ungrouped';
              const list = grouped.get(key) ?? [];
              list.push(item);
              grouped.set(key, list);
            }

            return (
              <div className="space-y-4">
                {Array.from(grouped.entries()).map(([groupName, groupItems]) => {
                  const isCollapsed = Boolean(collapsedFolders[groupName]);
                  return (
                    <div key={groupName} className="space-y-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setCollapsedFolders((prev) => ({ ...prev, [groupName]: !prev[groupName] }))
                        }
                        className="w-full flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/90 dark:bg-slate-800/80 px-3.5 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2">
                          {isCollapsed ? (
                            <ChevronRight className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                          )}
                          <Folder className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                          {groupName}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {groupItems.length} event{groupItems.length === 1 ? '' : 's'}
                        </span>
                      </button>
                      {!isCollapsed && (
                        <div className="space-y-3 pl-1">
                          {groupItems.map(({ ev, origIndex }) => renderEventCard(ev, origIndex))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })()
        )}
      </div>
    </div>
  );
}
