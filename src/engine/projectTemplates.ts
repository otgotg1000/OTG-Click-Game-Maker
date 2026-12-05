import { STUDIO_ARTWORK } from './assets';
import {
  createBlankProject,
  createDefaultAudioTracks,
  createDefaultImageAssets,
  createDefaultProject,
} from './defaultProject';
import {
  DEFAULT_EXPORT_POLISH,
  DEFAULT_LOCALIZATION,
  DEFAULT_THEME_PRESETS,
  getTodayIsoDate,
} from './logic';
import type { GameProject, ProjectTemplateId } from './types';

export interface ProjectTemplateMeta {
  id: ProjectTemplateId;
  name: string;
  genre: string;
  description: string;
}

export const PROJECT_TEMPLATES: ProjectTemplateMeta[] = [
  {
    id: 'starter_agency',
    name: 'Starlight Agency (13-Scene Starter)',
    genre: 'Management Sim',
    description: 'Full 13-scene management sim with recruitment, rosters, dialogue, leaderboards, saves, and real dates.',
  },
  {
    id: 'visual_novel',
    name: 'Moonlit Encore (Visual Novel)',
    genre: 'Visual Novel',
    description: 'Warm editorial theme with Typewriter Dialogue, Branching Choice Menu with conditions, Countdown Timer, and Achievements.',
  },
  {
    id: 'idle_clicker',
    name: 'Neon Studio Tycoon (Idle / Clicker)',
    genre: 'Idle / Tycoon',
    description: 'Cyber Neon theme with Stat Counters, periodic income Timer, Item / Trophy Grid, and abbreviated $B/$T funds.',
  },
  {
    id: 'blank',
    name: 'Blank Universal Project',
    genre: 'Any Genre',
    description: 'Clean 1-scene canvas with VBox, HBox, Photo, Button, and starter variables ready to shape from scratch.',
  },
];

function createVisualNovelTemplate(): GameProject {
  const todayIso = getTodayIsoDate();
  return {
    id: `proj_vn_${Date.now().toString(36)}`,
    title: 'Moonlit Encore',
    author: 'Indie Creator',
    version: '1.0.0',
    description: 'Branching visual novel starter with typewriter dialogue, conditional choices, and timed decisions.',
    startSceneId: 'vn_scene_1',
    itchWidth: 1280,
    itchHeight: 720,
    imageAssets: createDefaultImageAssets(),
    customFonts: [],
    localization: JSON.parse(JSON.stringify(DEFAULT_LOCALIZATION)),
    achievements: [],
    dialogueScripts: [],
    exportPolish: { ...DEFAULT_EXPORT_POLISH },
    theme: { ...DEFAULT_THEME_PRESETS.warm },
    globalEvents: [
      {
        id: 'vn_gev_autosave',
        name: 'Auto-Save on Scene Start',
        group: 'System',
        enabled: true,
        trigger: { type: 'on_scene_start' },
        conditions: [],
        actions: [{ id: 'a1', type: 'auto_save' }],
      },
    ],
    prefabs: [],
    scenes: [
      {
        id: 'vn_scene_1',
        name: 'Chapter 1: Backstage',
        transition: 'fade',
        description: 'Opening dialogue scene with conditional choices and a timed decision.',
        bgmTrackId: 'bgm_dialogue',
        widgets: [
          {
            id: 'vn_banner',
            type: 'banner',
            name: 'Stage Backdrop',
            props: { imageUrl: STUDIO_ARTWORK.titleBackdrop, minHeight: 200, padding: 24, visible: true },
            children: [
              { id: 'vn_ch_title', type: 'text', name: 'Chapter Heading', props: { text: 'Chapter 1 · Backstage', textVariant: 'h1', fontFamily: 'Lora', visible: true } },
              { id: 'vn_trust_txt', type: 'text', name: 'Trust Counter', props: { text: 'Trust: {{variables.trust}} · Gold: {{money}}', textVariant: 'caption', visible: true } },
            ],
          },
          {
            id: 'vn_dialogue',
            type: 'dialogue_box',
            name: 'Hana Dialogue',
            props: {
              speakerExpr: 'Hana Sato',
              text: 'The curtain rises in fifteen seconds! Do we perform the acoustic encore or improvise a new finale?',
              typeSpeedMs: 20,
              fontFamily: 'Lora',
              visible: true,
            },
          },
          {
            id: 'vn_timer',
            type: 'countdown_timer',
            name: 'Curtain Call Countdown',
            props: { fieldLabel: 'Curtain Call Timer', durationSec: 15, autoStart: true, showProgressBar: true, visible: true },
          },
          {
            id: 'vn_choices',
            type: 'choice_menu',
            name: 'Story Choices',
            props: {
              fieldLabel: 'Choose Your Line',
              choiceOptions: [
                { id: 'c_acoustic', label: 'Perform the classic acoustic encore', sublabel: '+10 Trust', lockMode: 'disable' },
                {
                  id: 'c_improv',
                  label: 'Improvise a grand duet finale',
                  sublabel: 'Requires Trust >= 5',
                  conditionPath: 'variables.trust',
                  conditionOp: 'gte',
                  conditionValue: '5',
                  lockMode: 'disable',
                },
              ],
              visible: true,
            },
          },
        ],
        events: [
          {
            id: 'vn_ev_acoustic',
            name: 'Choice: Acoustic Encore',
            group: 'Dialogue Choices',
            enabled: true,
            trigger: { type: 'on_choice_click', widgetId: 'vn_choices', choiceId: 'c_acoustic' },
            conditions: [],
            actions: [
              { id: 'a1', type: 'add_number', targetPath: 'variables.trust', deltaExpr: '10' },
              { id: 'a2', type: 'show_toast', toastTitle: 'Standing Ovation!', toastSubtitle: 'Trust increased by +10.', toastIcon: 'trophy' },
              { id: 'a3', type: 'go_to_scene', targetSceneId: 'vn_scene_2' },
            ],
          },
          {
            id: 'vn_ev_improv',
            name: 'Choice: Grand Finale',
            group: 'Dialogue Choices',
            enabled: true,
            trigger: { type: 'on_choice_click', widgetId: 'vn_choices', choiceId: 'c_improv' },
            conditions: [],
            actions: [
              { id: 'a1', type: 'add_number', targetPath: 'variables.trust', deltaExpr: '25' },
              { id: 'a2', type: 'show_toast', toastTitle: 'Legendary Improv!', toastSubtitle: 'Unlocked True Encore route.', toastIcon: 'sparkles' },
              { id: 'a3', type: 'go_to_scene', targetSceneId: 'vn_scene_2' },
            ],
          },
          {
            id: 'vn_ev_timeout',
            name: 'Timer Expired → Stage Manager Steps In',
            group: 'Timers',
            enabled: true,
            trigger: { type: 'on_countdown_end', widgetId: 'vn_timer' },
            conditions: [],
            actions: [
              { id: 'a1', type: 'show_notice', messageExpr: 'Time ran out! The curtain rose automatically.' },
              { id: 'a2', type: 'go_to_scene', targetSceneId: 'vn_scene_2' },
            ],
          },
        ],
      },
      {
        id: 'vn_scene_2',
        name: 'Ending: Afterglow',
        transition: 'pop',
        description: 'Ending summary with Reset Game button.',
        widgets: [
          {
            id: 'vn_end_panel',
            type: 'panel',
            name: 'Ending Card',
            props: { padding: 24, gap: 14, surface: 'white', visible: true },
            children: [
              { id: 'vn_end_h', type: 'text', name: 'Ending Title', props: { text: 'Curtain Call Complete', textVariant: 'h1', fontFamily: 'Lora', visible: true } },
              { id: 'vn_end_sub', type: 'text', name: 'Ending Stat', props: { text: 'Final Trust Score: {{variables.trust}}', textVariant: 'body', visible: true } },
              { id: 'vn_btn_restart', type: 'button', name: 'Replay Story', props: { label: 'Play Again (Reset State)', buttonVariant: 'primary', visible: true } },
            ],
          },
        ],
        events: [
          {
            id: 'vn_ev_reset',
            name: 'Replay Story → Reset Game',
            group: 'Endings',
            enabled: true,
            trigger: { type: 'on_widget_click', widgetId: 'vn_btn_restart' },
            conditions: [],
            actions: [{ id: 'a1', type: 'reset_game', targetSceneId: 'vn_scene_1' }],
          },
        ],
      },
    ],
    data: {
      variables: { money: 2500, trust: 5 },
      arrays: { items: [] },
      dictionaries: { playerProfile: { name: 'Director', dob: '1998-06-15' } },
    },
    audioTracks: createDefaultAudioTracks(),
    monetaryConfig: { currencySymbol: '$', abbreviationThreshold: 1_000_000, decimals: 2, abbreviateEnabled: true },
    dateConfig: { mode: 'realtime', format: 'MMM D, YYYY', startDateIso: todayIso },
    defaultSettings: {
      masterVolume: 75,
      bgmVolume: 60,
      sfxVolume: 80,
      resolution: 'fit',
      fontSize: 'medium',
      fontFamily: 'Lora',
    },
  };
}

function createIdleClickerTemplate(): GameProject {
  const todayIso = getTodayIsoDate();
  return {
    id: `proj_idle_${Date.now().toString(36)}`,
    title: 'Neon Studio Tycoon',
    author: 'Indie Creator',
    version: '1.0.0',
    description: 'Idle tycoon starter with live Stat Counters, passive income Timer, Upgrades, and Trophy Grid.',
    startSceneId: 'idle_main',
    itchWidth: 1280,
    itchHeight: 720,
    imageAssets: createDefaultImageAssets(),
    customFonts: [],
    localization: JSON.parse(JSON.stringify(DEFAULT_LOCALIZATION)),
    achievements: [],
    dialogueScripts: [],
    exportPolish: { ...DEFAULT_EXPORT_POLISH },
    theme: { ...DEFAULT_THEME_PRESETS.neon },
    globalEvents: [
      {
        id: 'idle_gev_tick',
        name: 'Passive Studio Income (Every 3s)',
        group: 'Economy',
        enabled: true,
        trigger: { type: 'on_timer', intervalSec: 3 },
        conditions: [],
        actions: [{ id: 'a1', type: 'add_number', targetPath: 'variables.money', deltaExpr: '{{variables.incomePerTick}}' }],
      },
    ],
    prefabs: [],
    scenes: [
      {
        id: 'idle_main',
        name: 'Tycoon Dashboard',
        transition: 'fade',
        description: 'Main clicker & upgrade hub.',
        bgmTrackId: 'bgm_rehearsal',
        widgets: [
          {
            id: 'idle_stats',
            type: 'grid',
            name: 'Stats Grid',
            props: { columns: 3, gap: 12, visible: true },
            children: [
              { id: 'idle_st_money', type: 'stat_counter', name: 'Credits Stat', props: { fieldLabel: 'Studio Credits', valueExpr: '{{variables.money}}', statFormat: 'money', statSubtext: 'Auto-abbreviates at 1M+', visible: true } },
              { id: 'idle_st_rate', type: 'stat_counter', name: 'Passive Rate', props: { fieldLabel: 'Income / 3s', valueExpr: '{{variables.incomePerTick}}', statFormat: 'money', statSubtext: 'Global timer active', visible: true } },
              { id: 'idle_st_cost', type: 'stat_counter', name: 'Upgrade Cost', props: { fieldLabel: 'Next Upgrade', valueExpr: '{{variables.upgradeCost}}', statFormat: 'money', statSubtext: 'Doubles passive rate', visible: true } },
            ],
          },
          {
            id: 'idle_actions',
            type: 'hbox',
            name: 'Core Actions',
            props: { gap: 12, padding: 8, visible: true },
            children: [
              { id: 'idle_btn_tap', type: 'button', name: 'Produce Track Button', props: { label: 'Produce Hit Track (+$250K)', buttonVariant: 'primary', visible: true } },
              { id: 'idle_btn_upg', type: 'button', name: 'Buy Upgrade Button', props: { label: 'Buy Studio Upgrade', buttonVariant: 'secondary', visible: true } },
            ],
          },
          {
            id: 'idle_trophies',
            type: 'item_grid',
            name: 'Trophy Showcase Grid',
            props: {
              dataSource: 'arrays.trophies',
              itemColumns: 4,
              itemTitleKey: 'name',
              itemImageKey: 'photo',
              itemQtyKey: 'count',
              emptyText: 'Unlock trophies as your studio grows.',
              visible: true,
            },
          },
        ],
        events: [
          {
            id: 'idle_ev_tap',
            name: 'Click Produce Track → Add Credits',
            group: 'Economy',
            enabled: true,
            trigger: { type: 'on_widget_click', widgetId: 'idle_btn_tap' },
            conditions: [],
            actions: [{ id: 'a1', type: 'add_number', targetPath: 'variables.money', deltaExpr: '250000' }],
          },
          {
            id: 'idle_ev_upg',
            name: 'Buy Studio Upgrade (Compare Two Variables)',
            group: 'Upgrades',
            enabled: true,
            trigger: { type: 'on_widget_click', widgetId: 'idle_btn_upg' },
            conditions: [{ id: 'c1', leftPath: 'variables.money', operator: 'gte', rightValue: 'variables.upgradeCost' }],
            actions: [
              { id: 'a1', type: 'add_number', targetPath: 'variables.money', deltaExpr: '-{{variables.upgradeCost}}' },
              { id: 'a2', type: 'compute_math', targetPath: 'variables.incomePerTick', formulaExpr: '{{variables.incomePerTick}} * 2' },
              { id: 'a3', type: 'compute_math', targetPath: 'variables.upgradeCost', formulaExpr: 'round({{variables.upgradeCost}} * 1.8)' },
              { id: 'a4', type: 'show_toast', toastTitle: 'Studio Upgraded!', toastSubtitle: 'Passive income doubled!', toastIcon: 'coins' },
            ],
            elseActions: [{ id: 'ae', type: 'show_notice', messageExpr: 'Need {{money(variables.upgradeCost)}} for the next upgrade.' }],
          },
        ],
      },
    ],
    data: {
      variables: { money: 1_500_000, incomePerTick: 100_000, upgradeCost: 1_000_000 },
      arrays: {
        trophies: [
          { id: 'tr_1', name: 'Gold Vinyl', photo: STUDIO_ARTWORK.portraitHana, count: 1 },
          { id: 'tr_2', name: 'Neon Synth', photo: STUDIO_ARTWORK.portraitRen, count: 2 },
        ],
      },
      dictionaries: { playerProfile: { name: 'Producer', dob: '2000-01-01' } },
    },
    audioTracks: createDefaultAudioTracks(),
    monetaryConfig: { currencySymbol: '$', abbreviationThreshold: 1_000_000, decimals: 2, abbreviateEnabled: true },
    dateConfig: { mode: 'realtime', format: 'MMM D, YYYY', startDateIso: todayIso },
    defaultSettings: {
      masterVolume: 75,
      bgmVolume: 60,
      sfxVolume: 80,
      resolution: 'fit',
      fontSize: 'medium',
      fontFamily: 'JetBrains Mono',
    },
  };
}

export function createProjectFromTemplate(templateId: ProjectTemplateId): GameProject {
  switch (templateId) {
    case 'visual_novel':
      return createVisualNovelTemplate();
    case 'idle_clicker':
      return createIdleClickerTemplate();
    case 'blank':
      return createBlankProject();
    case 'starter_agency':
    default: {
      const p = createDefaultProject();
      return { ...p, id: `proj_agency_${Date.now().toString(36)}` };
    }
  }
}
