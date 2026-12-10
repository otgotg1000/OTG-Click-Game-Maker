import type { CustomEventRecipe, GameEvent, GameProject, GameScene } from './types';
import { flattenWidgets } from './treeUtils';

export type EventRecipeId =
  | 'click_to_earn'
  | 'buy_upgrade'
  | 'unlock_celebrate'
  | 'passive_income'
  | 'scene_transition'
  | 'birthday_celebration';

export interface EventRecipeMeta {
  id: EventRecipeId;
  label: string;
  description: string;
  group: string;
}

export const EVENT_RECIPES: EventRecipeMeta[] = [
  {
    id: 'click_to_earn',
    label: 'Click to Earn + Floating Text',
    description: 'Adds money, plays a coin sound, and spawns a rising "+10" click popup.',
    group: 'Clicker',
  },
  {
    id: 'buy_upgrade',
    label: 'Buy Upgrade (If Money ≥ Cost)',
    description: 'Checks money, deducts cost, boosts stat with SFX, or shows "Not enough funds" in ELSE.',
    group: 'Economy',
  },
  {
    id: 'unlock_celebrate',
    label: 'Unlock Achievement & Celebrate',
    description: 'Unlocks an achievement, bursts confetti particles, plays fanfare SFX, and pops a toast.',
    group: 'Rewards',
  },
  {
    id: 'passive_income',
    label: 'Timed Bonus / Passive Income',
    description: 'Runs automatically every 3 seconds to add income and float a "+5" indicator.',
    group: 'Idle',
  },
  {
    id: 'scene_transition',
    label: 'Scene Navigation with SFX',
    description: 'Plays a crisp click SFX and transitions smoothly to another scene.',
    group: 'Navigation',
  },
  {
    id: 'birthday_celebration',
    label: 'Birthday Event (Calendar MM-DD)',
    description: 'Fires automatically when the calendar advances to a matching birthday (MM-DD), bursting confetti and showing a birthday toast.',
    group: 'Calendar',
  },
];

function recipeUid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function createEventFromRecipe(
  recipeId: EventRecipeId,
  project: GameProject,
  scene?: GameScene,
): GameEvent {
  const flat = scene ? flattenWidgets(scene.widgets) : [];
  const firstButtonId =
    flat.find((w) => w.type === 'button')?.id ?? flat[0]?.id ?? '';
  const targetSceneId =
    project.scenes.find((s) => s.id !== scene?.id)?.id ?? project.scenes[0]?.id ?? '';
  const firstAchievementId = project.achievements?.[0]?.id ?? '';
  const moneyVar =
    'money' in project.data.variables
      ? 'variables.money'
      : `variables.${Object.keys(project.data.variables)[0] ?? 'money'}`;

  switch (recipeId) {
    case 'click_to_earn':
      return {
        id: recipeUid('ev'),
        name: 'Click to Earn',
        group: 'Clicker',
        enabled: true,
        trigger: { type: 'on_widget_click', widgetId: firstButtonId },
        conditions: [],
        actions: [
          {
            id: recipeUid('act'),
            type: 'add_number',
            targetPath: moneyVar,
            deltaExpr: '10',
          },
          {
            id: recipeUid('act'),
            type: 'play_sfx',
            sfxPreset: 'sfx_coin',
          },
          {
            id: recipeUid('act'),
            type: 'floating_text',
            floatingTextExpr: '+10',
            floatingColor: '#22c55e',
            floatingSize: 'lg',
          },
        ],
        elseActions: [],
      };

    case 'buy_upgrade':
      return {
        id: recipeUid('ev'),
        name: 'Buy Upgrade',
        group: 'Economy',
        enabled: true,
        conditionLogic: 'all',
        trigger: { type: 'on_widget_click', widgetId: firstButtonId },
        conditions: [
          {
            id: recipeUid('cond'),
            leftPath: moneyVar,
            operator: 'gte',
            rightValue: '50',
          },
        ],
        actions: [
          {
            id: recipeUid('act'),
            type: 'add_number',
            targetPath: moneyVar,
            deltaExpr: '-50',
          },
          {
            id: recipeUid('act'),
            type: 'add_number',
            targetPath: 'variables.upgradeLevel',
            deltaExpr: '1',
          },
          {
            id: recipeUid('act'),
            type: 'play_sfx',
            sfxPreset: 'sfx_levelup',
          },
          {
            id: recipeUid('act'),
            type: 'floating_text',
            floatingTextExpr: 'Upgrade +1!',
            floatingColor: '#eab308',
            floatingSize: 'md',
          },
        ],
        elseActions: [
          {
            id: recipeUid('act'),
            type: 'play_sfx',
            sfxPreset: 'sfx_alert',
          },
          {
            id: recipeUid('act'),
            type: 'show_toast',
            toastTitle: 'Not Enough Funds',
            toastSubtitle: 'You need at least 50 to purchase this upgrade.',
            toastIcon: 'coins',
          },
        ],
      };

    case 'unlock_celebrate':
      return {
        id: recipeUid('ev'),
        name: 'Unlock Achievement & Celebrate',
        group: 'Rewards',
        enabled: true,
        trigger: { type: 'on_widget_click', widgetId: firstButtonId },
        conditions: [],
        actions: [
          ...(firstAchievementId
            ? [
                {
                  id: recipeUid('act'),
                  type: 'unlock_achievement' as const,
                  achievementId: firstAchievementId,
                },
              ]
            : []),
          {
            id: recipeUid('act'),
            type: 'screen_particles',
            particleEffect: 'confetti',
            durationMs: 2200,
          },
          {
            id: recipeUid('act'),
            type: 'play_sfx',
            sfxPreset: 'sfx_levelup',
          },
          {
            id: recipeUid('act'),
            type: 'show_toast',
            toastTitle: 'Milestone Reached!',
            toastSubtitle: 'Reward unlocked.',
            toastIcon: 'trophy',
          },
        ],
        elseActions: [],
      };

    case 'passive_income':
      return {
        id: recipeUid('ev'),
        name: 'Passive Income Tick',
        group: 'Idle',
        enabled: true,
        trigger: { type: 'on_timer', intervalSec: 3 },
        conditions: [],
        actions: [
          {
            id: recipeUid('act'),
            type: 'add_number',
            targetPath: moneyVar,
            deltaExpr: '5',
          },
          {
            id: recipeUid('act'),
            type: 'floating_text',
            floatingTextExpr: '+5',
            floatingColor: '#38bdf8',
            floatingSize: 'sm',
          },
        ],
        elseActions: [],
      };

    case 'birthday_celebration': {
      const dobArrayEntry = Object.entries(project.data.arrays ?? {}).find(([, rows]) =>
        Array.isArray(rows) && rows.some((row) => row && typeof row === 'object' && 'dob' in row),
      );
      if (dobArrayEntry) {
        const arrName = dobArrayEntry[0];
        return {
          id: recipeUid('ev'),
          name: `Birthday Celebration (${arrName})`,
          group: 'Calendar',
          enabled: true,
          conditionLogic: 'all',
          trigger: { type: 'on_date_change' },
          conditions: [
            {
              id: recipeUid('cond'),
              leftPath: `arrays.${arrName}`,
              operator: 'array_has_birthday_today',
              rightValue: 'dob',
            },
          ],
          actions: [
            {
              id: recipeUid('act'),
              type: 'screen_particles',
              particleEffect: 'confetti',
              durationMs: 2600,
            },
            {
              id: recipeUid('act'),
              type: 'play_sfx',
              sfxPreset: 'sfx_levelup',
            },
            {
              id: recipeUid('act'),
              type: 'show_toast',
              toastTitle: `Happy Birthday, {{birthdayNames(${arrName})}}!`,
              toastSubtitle: 'Celebrating on {{date}}!',
              toastIcon: 'sparkles',
            },
          ],
          elseActions: [],
        };
      }
      return {
        id: recipeUid('ev'),
        name: 'Player Birthday Celebration',
        group: 'Calendar',
        enabled: true,
        conditionLogic: 'all',
        trigger: { type: 'on_date_change' },
        conditions: [
          {
            id: recipeUid('cond'),
            leftPath: 'dictionaries.playerProfile.dob',
            operator: 'is_birthday_today',
            rightValue: '',
          },
        ],
        actions: [
          {
            id: recipeUid('act'),
            type: 'screen_particles',
            particleEffect: 'confetti',
            durationMs: 2600,
          },
          {
            id: recipeUid('act'),
            type: 'play_sfx',
            sfxPreset: 'sfx_levelup',
          },
          {
            id: recipeUid('act'),
            type: 'show_toast',
            toastTitle: 'Happy Birthday, {{dictionaries.playerProfile.name}}!',
            toastSubtitle: 'You turned {{playerAge}} on {{date}}!',
            toastIcon: 'sparkles',
          },
        ],
        elseActions: [],
      };
    }

    case 'scene_transition':
    default:
      return {
        id: recipeUid('ev'),
        name: 'Go to Scene',
        group: 'Navigation',
        enabled: true,
        trigger: { type: 'on_widget_click', widgetId: firstButtonId },
        conditions: [],
        actions: [
          {
            id: recipeUid('act'),
            type: 'play_sfx',
            sfxPreset: 'sfx_click',
          },
          {
            id: recipeUid('act'),
            type: 'go_to_scene',
            targetSceneId,
          },
        ],
        elseActions: [],
      };
  }
}

export function createCustomRecipeFromEvent(
  event: GameEvent,
  options?: { label?: string; description?: string; group?: string },
): CustomEventRecipe {
  const cleanLabel = (options?.label ?? event.name ?? '').trim() || 'Custom Recipe';
  const cleanGroup = (options?.group ?? event.group ?? '').trim() || 'Custom';
  const actionCount = event.actions?.length ?? 0;
  const condCount = event.conditions?.length ?? 0;
  const fallbackDesc = `${condCount > 0 ? `${condCount} condition${condCount === 1 ? '' : 's'} · ` : ''}${actionCount} action${actionCount === 1 ? '' : 's'}`;
  const cleanDescription = (options?.description ?? '').trim() || fallbackDesc;

  const cloned: GameEvent = JSON.parse(JSON.stringify(event));
  return {
    id: recipeUid('crecipe'),
    label: cleanLabel,
    description: cleanDescription,
    group: cleanGroup,
    trigger: cloned.trigger,
    conditionLogic: cloned.conditionLogic,
    conditions: cloned.conditions ?? [],
    actions: cloned.actions ?? [],
    elseActions: cloned.elseActions ?? [],
  };
}

export function createEventFromCustomRecipe(
  recipe: CustomEventRecipe,
  scene?: GameScene,
): GameEvent {
  const flat = scene ? flattenWidgets(scene.widgets) : [];
  const firstButtonId = flat.find((w) => w.type === 'button')?.id ?? flat[0]?.id ?? '';
  const clonedTrigger = JSON.parse(JSON.stringify(recipe.trigger));
  if (
    clonedTrigger &&
    (clonedTrigger.type === 'on_widget_click' || clonedTrigger.type === 'on_widget_hover') &&
    clonedTrigger.widgetId &&
    scene &&
    !flat.some((w) => w.id === clonedTrigger.widgetId)
  ) {
    // Keep recipe usable immediately in a different scene if original widget isn't present
    clonedTrigger.widgetId = firstButtonId;
  }

  return {
    id: recipeUid('ev'),
    name: recipe.label || 'Custom Event',
    group: recipe.group || undefined,
    enabled: true,
    conditionLogic: recipe.conditionLogic,
    trigger: clonedTrigger,
    conditions: (recipe.conditions ?? []).map((c) => ({
      ...JSON.parse(JSON.stringify(c)),
      id: recipeUid('cond'),
    })),
    actions: (recipe.actions ?? []).map((a) => ({
      ...JSON.parse(JSON.stringify(a)),
      id: recipeUid('act'),
    })),
    elseActions: (recipe.elseActions ?? []).map((a) => ({
      ...JSON.parse(JSON.stringify(a)),
      id: recipeUid('act'),
    })),
  };
}

