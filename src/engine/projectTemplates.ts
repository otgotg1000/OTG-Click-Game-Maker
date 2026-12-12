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
import type { GameProject, ProjectTemplateId, ScreenOrientation } from './types';

export interface ProjectTemplateMeta {
  id: ProjectTemplateId;
  name: string;
  genre: string;
  description: string;
  preferredOrientation?: ScreenOrientation;
}

export const PROJECT_TEMPLATES: ProjectTemplateMeta[] = [
  {
    id: 'starter_agency',
    name: 'Starlight Agency (13-Scene Starter)',
    genre: 'Management Sim',
    description: 'Full 13-scene management sim with recruitment, rosters, dialogue, leaderboards, saves, and real dates.',
    preferredOrientation: 'landscape',
  },
  {
    id: 'visual_novel',
    name: 'Moonlit Encore (Visual Novel)',
    genre: 'Visual Novel',
    description: 'Warm editorial theme with Typewriter Dialogue, Branching Choice Menu with conditions, Countdown Timer, and Achievements.',
    preferredOrientation: 'landscape',
  },
  {
    id: 'idle_clicker',
    name: 'Neon Studio Tycoon (Idle / Clicker)',
    genre: 'Idle / Tycoon',
    description: 'Cyber Neon theme with Stat Counters, periodic income Timer, Item / Trophy Grid, and abbreviated $B/$T funds.',
    preferredOrientation: 'landscape',
  },
  {
    id: 'portrait_rpg_clicker',
    name: 'Pocket Dungeon Tap (Mobile RPG)',
    genre: 'Portrait RPG',
    description: '9:16 mobile portrait clicker with Floating Damage Text, 3s Skill Cooldown, Disabled Upgrade Gate, and Offline Idle Gold.',
    preferredOrientation: 'portrait',
  },
  {
    id: 'card_collector',
    name: 'Astral Deck Vault (Card Collector)',
    genre: 'Card / Gacha',
    description: 'Velvet Noir & Gold collector with Summon Pulls, Daily Claim Cooldown, Floating Popups, Confetti, and a live Card Deck Grid.',
    preferredOrientation: 'landscape',
  },
  {
    id: 'blank',
    name: 'Blank Universal Project',
    genre: 'Any Genre',
    description: 'Clean 1-scene canvas with VBox, HBox, Photo, Button, and starter variables ready to shape from scratch.',
    preferredOrientation: 'landscape',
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
    theme: { ...DEFAULT_THEME_PRESETS.cyberpunk_volt },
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

function createPortraitRpgClickerTemplate(): GameProject {
  const todayIso = getTodayIsoDate();
  return {
    id: `proj_rpg_${Date.now().toString(36)}`,
    title: 'Pocket Dungeon Tap',
    author: 'Indie Creator',
    version: '1.0.0',
    description: 'Vertical 9:16 mobile RPG tapper with boss HP bars, floating damage numbers, skill cooldowns, weapon upgrades, and offline gold.',
    startSceneId: 'rpg_battle',
    screenOrientation: 'portrait',
    itchWidth: 540,
    itchHeight: 960,
    imageAssets: createDefaultImageAssets(),
    customFonts: [],
    localization: JSON.parse(JSON.stringify(DEFAULT_LOCALIZATION)),
    achievements: [
      {
        id: 'ach_boss_slayer',
        title: 'Floor Conqueror',
        description: 'Defeat the Floor 1 Guardian to reach Floor 2.',
        category: 'achievement',
        icon: 'trophy',
        condition: { id: 'c_rpg_ach', leftPath: 'variables.floor', operator: 'gte', rightValue: '2' },
        sfxPreset: 'sfx_levelup',
      },
    ],
    dialogueScripts: [],
    exportPolish: {
      ...DEFAULT_EXPORT_POLISH,
      aspectRatioMode: '9:16',
      hapticFeedback: true,
      lockPinchZoom: true,
    },
    offlineProgress: {
      enabled: true,
      targetVariable: 'gold',
      ratePerSecondExpr: 'variables.floor * 2',
      maxOfflineHours: 8,
      minAwaySeconds: 60,
      welcomeTitle: 'Dungeon Camp Loot!',
      currencyPrefix: '',
    },
    theme: { ...DEFAULT_THEME_PRESETS.cyberpunk_volt },
    globalEvents: [],
    prefabs: [],
    scenes: [
      {
        id: 'rpg_battle',
        name: 'Battle Tap',
        description: 'Tap the Cyber Warden, unleash Volt Slash on cooldown, and earn Gold.',
        transition: 'fade',
        widgets: [
          {
            id: 'rpg_hud',
            type: 'grid',
            name: 'Top RPG HUD',
            props: { columns: 3, gap: 8, visible: true },
            children: [
              {
                id: 'rpg_stat_floor',
                type: 'stat_counter',
                name: 'Floor Counter',
                props: { fieldLabel: 'Floor', valueExpr: '{{variables.floor}}', statFormat: 'number', statSubtext: 'Dungeon Stage', visible: true },
              },
              {
                id: 'rpg_stat_gold',
                type: 'stat_counter',
                name: 'Gold Counter',
                props: { fieldLabel: 'Gold', valueExpr: '{{variables.gold}}', statFormat: 'number', statSubtext: 'Earned in battle', visible: true },
              },
              {
                id: 'rpg_stat_atk',
                type: 'stat_counter',
                name: 'Attack Power',
                props: { fieldLabel: 'ATK', valueExpr: '{{variables.atk}}', statFormat: 'number', statSubtext: 'Tap damage', visible: true },
              },
            ],
          },
          {
            id: 'rpg_boss_card',
            type: 'panel',
            name: 'Boss Arena Card',
            props: { padding: 14, gap: 10, align: 'center', visible: true },
            children: [
              {
                id: 'rpg_boss_name',
                type: 'text',
                name: 'Boss Title',
                props: { text: 'Floor {{variables.floor}} Cyber Warden', textVariant: 'h2', textAlign: 'center', visible: true },
              },
              {
                id: 'rpg_boss_hp_bar',
                type: 'progress_bar',
                name: 'Boss HP Bar',
                props: {
                  label: 'Boss HP ({{variables.bossHp}} / {{variables.bossMaxHp}})',
                  valueExpr: '{{variables.bossHp}}',
                  maxValue: 100,
                  showValueLabel: true,
                  visible: true,
                },
              },
              {
                id: 'rpg_boss_img',
                type: 'image',
                name: 'Boss Portrait',
                props: {
                  imageUrl: STUDIO_ARTWORK.portraitKai,
                  alt: 'Floor Warden',
                  imageHeight: 220,
                  aspectRatio: '1:1',
                  rounded: 'xl',
                  clickableHint: true,
                  visible: true,
                },
              },
            ],
          },
          {
            id: 'rpg_actions_box',
            type: 'vbox',
            name: 'Combat Buttons',
            props: { gap: 10, padding: 4, visible: true },
            children: [
              {
                id: 'rpg_btn_attack',
                type: 'button',
                name: 'Tap Attack Button',
                props: { label: 'Strike Boss (-{{variables.atk}} HP)', buttonVariant: 'primary', textColor: '#09090b', fullWidth: true, visible: true },
              },
              {
                id: 'rpg_btn_skill',
                type: 'button',
                name: 'Volt Slash Skill',
                props: {
                  label: 'Volt Slash (3x DMG)',
                  buttonVariant: 'secondary',
                  fullWidth: true,
                  cooldownSec: 3,
                  visible: true,
                },
              },
              {
                id: 'rpg_btn_shop',
                type: 'button',
                name: 'Open Forge Button',
                props: { label: 'Hero Upgrades & Relics →', buttonVariant: 'ghost', fullWidth: true, visible: true },
              },
            ],
          },
        ],
        events: [
          {
            id: 'rpg_ev_strike',
            name: 'Tap Strike Boss',
            group: 'Combat',
            enabled: true,
            trigger: { type: 'on_widget_click', widgetId: 'rpg_btn_attack' },
            conditions: [],
            actions: [
              { id: 'a1', type: 'add_number', targetPath: 'variables.bossHp', deltaExpr: '-{{variables.atk}}' },
              { id: 'a2', type: 'add_number', targetPath: 'variables.gold', deltaExpr: '5' },
              { id: 'a3', type: 'play_sfx', sfxPreset: 'sfx_click' },
              { id: 'a4', type: 'floating_text', floatingTextExpr: '-{{variables.atk}} HP', floatingColor: '#e4ff1a', floatingSize: 'lg' },
              { id: 'a5', type: 'trigger_event', eventName: 'Check Boss Defeat' },
            ],
          },
          {
            id: 'rpg_ev_skill',
            name: 'Volt Slash 3x Skill',
            group: 'Combat',
            enabled: true,
            trigger: { type: 'on_widget_click', widgetId: 'rpg_btn_skill' },
            conditions: [],
            actions: [
              { id: 'a1', type: 'compute_math', targetPath: 'variables.bossHp', formulaExpr: '{{variables.bossHp}} - ({{variables.atk}} * 3)' },
              { id: 'a2', type: 'play_sfx', sfxPreset: 'sfx_whoosh' },
              { id: 'a3', type: 'screen_shake', shakeIntensity: 'medium', durationMs: 280 },
              { id: 'a4', type: 'floating_text', floatingTextExpr: 'CRIT -{{variables.atk}}×3!', floatingColor: '#ff2bd6', floatingSize: 'lg' },
              { id: 'a5', type: 'trigger_event', eventName: 'Check Boss Defeat' },
            ],
          },
          {
            id: 'rpg_ev_defeat',
            name: 'Check Boss Defeat',
            group: 'Combat',
            enabled: true,
            trigger: { type: 'on_custom_event', eventName: 'Check Boss Defeat' },
            conditions: [{ id: 'c1', leftPath: 'variables.bossHp', operator: 'lte', rightValue: '0' }],
            actions: [
              { id: 'a1', type: 'add_number', targetPath: 'variables.floor', deltaExpr: '1' },
              { id: 'a2', type: 'add_number', targetPath: 'variables.gold', deltaExpr: '75' },
              { id: 'a3', type: 'set_value', targetPath: 'variables.bossHp', valueExpr: '100' },
              { id: 'a4', type: 'play_sfx', sfxPreset: 'sfx_levelup' },
              { id: 'a5', type: 'screen_particles', particleEffect: 'confetti' },
              { id: 'a6', type: 'show_toast', toastTitle: 'Boss Defeated!', toastSubtitle: '+75 Gold · Advanced to next floor!', toastIcon: 'trophy' },
            ],
          },
          {
            id: 'rpg_ev_go_shop',
            name: 'Go to Hero Upgrades',
            group: 'Navigation',
            enabled: true,
            trigger: { type: 'on_widget_click', widgetId: 'rpg_btn_shop' },
            conditions: [],
            actions: [{ id: 'a1', type: 'go_to_scene', targetSceneId: 'rpg_upgrades' }],
          },
        ],
      },
      {
        id: 'rpg_upgrades',
        name: 'Hero Upgrades',
        description: 'Spend Gold to boost ATK power and browse collected dungeon relics.',
        transition: 'slide',
        widgets: [
          {
            id: 'rpg_shop_title',
            type: 'text',
            name: 'Forge Header',
            props: { text: 'Hero Forge · {{variables.gold}} Gold', textVariant: 'h1', visible: true },
          },
          {
            id: 'rpg_btn_upgrade_atk',
            type: 'button',
            name: 'Upgrade Blade Button',
            props: {
              label: 'Upgrade Blade (+5 ATK) · Cost {{variables.upgradeCost}} G',
              buttonVariant: 'primary',
              textColor: '#09090b',
              fullWidth: true,
              disabledCondition: { leftPath: 'variables.gold', operator: 'lt', rightValue: 'variables.upgradeCost' },
              disabledHint: 'Earn more gold in Battle Tap first!',
              visible: true,
            },
          },
          {
            id: 'rpg_relics_grid',
            type: 'item_grid',
            name: 'Relics Grid',
            props: {
              dataSource: 'arrays.relics',
              itemTitleKey: 'name',
              itemImageKey: 'photo',
              itemQtyKey: 'level',
              itemColumns: 2,
              emptyText: 'No relics equipped yet.',
              visible: true,
            },
          },
          {
            id: 'rpg_btn_back',
            type: 'button',
            name: 'Back to Battle Button',
            props: { label: '← Return to Battle Tap', buttonVariant: 'secondary', fullWidth: true, visible: true },
          },
        ],
        events: [
          {
            id: 'rpg_ev_buy_atk',
            name: 'Purchase Blade Upgrade',
            group: 'Shop',
            enabled: true,
            trigger: { type: 'on_widget_click', widgetId: 'rpg_btn_upgrade_atk' },
            conditions: [{ id: 'c1', leftPath: 'variables.gold', operator: 'gte', rightValue: 'variables.upgradeCost' }],
            actions: [
              { id: 'a1', type: 'add_number', targetPath: 'variables.gold', deltaExpr: '-{{variables.upgradeCost}}' },
              { id: 'a2', type: 'add_number', targetPath: 'variables.atk', deltaExpr: '5' },
              { id: 'a3', type: 'compute_math', targetPath: 'variables.upgradeCost', formulaExpr: 'round({{variables.upgradeCost}} * 1.6)' },
              { id: 'a4', type: 'play_sfx', sfxPreset: 'sfx_coin' },
              { id: 'a5', type: 'floating_text', floatingTextExpr: '+5 ATK!', floatingColor: '#4ade80', floatingSize: 'lg' },
            ],
          },
          {
            id: 'rpg_ev_back_battle',
            name: 'Back to Battle Scene',
            group: 'Navigation',
            enabled: true,
            trigger: { type: 'on_widget_click', widgetId: 'rpg_btn_back' },
            conditions: [],
            actions: [{ id: 'a1', type: 'go_to_scene', targetSceneId: 'rpg_battle' }],
          },
        ],
      },
    ],
    data: {
      variables: {
        floor: 1,
        gold: 60,
        atk: 12,
        bossHp: 100,
        bossMaxHp: 100,
        upgradeCost: 50,
      },
      arrays: {
        relics: [
          { id: 'rel_1', name: 'Volt Edge', photo: STUDIO_ARTWORK.portraitHana, level: 1 },
          { id: 'rel_2', name: 'Neon Shield', photo: STUDIO_ARTWORK.portraitRen, level: 1 },
        ],
      },
      dictionaries: { playerProfile: { name: 'Striker', dob: '2001-01-01' } },
    },
    audioTracks: createDefaultAudioTracks(),
    monetaryConfig: { currencySymbol: '', abbreviationThreshold: 1_000_000, decimals: 1, abbreviateEnabled: true },
    dateConfig: { mode: 'realtime', format: 'MMM D, YYYY', startDateIso: todayIso },
    defaultSettings: {
      masterVolume: 75,
      bgmVolume: 55,
      sfxVolume: 85,
      resolution: 'fit',
      fontSize: 'medium',
      fontFamily: 'Plus Jakarta Sans',
    },
  };
}

function createCardCollectorTemplate(): GameProject {
  const todayIso = getTodayIsoDate();
  return {
    id: `proj_cards_${Date.now().toString(36)}`,
    title: 'Astral Deck Vault',
    author: 'Indie Creator',
    version: '1.0.0',
    description: 'Card collector starter with weighted summons, cooldown gem claims, floating rarity popups, and a visual card vault.',
    startSceneId: 'cc_altar',
    screenOrientation: 'landscape',
    itchWidth: 1280,
    itchHeight: 720,
    imageAssets: createDefaultImageAssets(),
    customFonts: [],
    localization: JSON.parse(JSON.stringify(DEFAULT_LOCALIZATION)),
    achievements: [
      {
        id: 'ach_first_pull',
        title: 'First Summon',
        description: 'Summon your very first card at the Astral Altar.',
        category: 'achievement',
        icon: 'sparkles',
        condition: { id: 'c_cc_ach', leftPath: 'variables.totalPulls', operator: 'gte', rightValue: '1' },
        sfxPreset: 'sfx_levelup',
      },
    ],
    dialogueScripts: [],
    exportPolish: { ...DEFAULT_EXPORT_POLISH },
    theme: { ...DEFAULT_THEME_PRESETS.twilight_amber },
    globalEvents: [],
    prefabs: [],
    scenes: [
      {
        id: 'cc_altar',
        name: 'Summon Altar',
        description: 'Summon weighted rarity cards with Gems and claim cooldown rewards.',
        transition: 'fade',
        widgets: [
          {
            id: 'cc_banner',
            type: 'banner',
            name: 'Astral Altar Banner',
            props: { imageUrl: STUDIO_ARTWORK.titleBackdrop, minHeight: 190, padding: 20, visible: true },
            children: [
              {
                id: 'cc_title',
                type: 'text',
                name: 'Title',
                props: { text: 'Astral Deck Vault', textVariant: 'h1', textAlign: 'center', visible: true },
              },
              {
                id: 'cc_sub',
                type: 'text',
                name: 'Subtitle',
                props: {
                  text: 'Gems: {{variables.gems}} · Total Summons: {{variables.totalPulls}} · Last Pull: {{variables.lastCard}}',
                  textVariant: 'body',
                  textAlign: 'center',
                  visible: true,
                },
              },
            ],
          },
          {
            id: 'cc_controls',
            type: 'hbox',
            name: 'Summon Actions',
            props: { gap: 12, padding: 8, wrap: true, visible: true },
            children: [
              {
                id: 'cc_btn_summon',
                type: 'button',
                name: 'Summon Card Button',
                props: {
                  label: 'Summon Astral Card (100 Gems)',
                  buttonVariant: 'primary',
                  disabledCondition: { leftPath: 'variables.gems', operator: 'lt', rightValue: '100' },
                  disabledHint: 'Claim free Gems below to summon!',
                  visible: true,
                },
              },
              {
                id: 'cc_btn_claim',
                type: 'button',
                name: 'Claim Gems Button',
                props: {
                  label: 'Claim +150 Gems',
                  buttonVariant: 'secondary',
                  cooldownSec: 5,
                  visible: true,
                },
              },
              {
                id: 'cc_btn_vault',
                type: 'button',
                name: 'Open Card Vault Button',
                props: { label: 'Open My Card Deck →', buttonVariant: 'ghost', visible: true },
              },
            ],
          },
        ],
        events: [
          {
            id: 'cc_ev_summon',
            name: 'Summon Weighted Astral Card',
            group: 'Summon',
            enabled: true,
            trigger: { type: 'on_widget_click', widgetId: 'cc_btn_summon' },
            conditions: [{ id: 'c1', leftPath: 'variables.gems', operator: 'gte', rightValue: '100' }],
            actions: [
              { id: 'a1', type: 'add_number', targetPath: 'variables.gems', deltaExpr: '-100' },
              { id: 'a2', type: 'add_number', targetPath: 'variables.totalPulls', deltaExpr: '1' },
              {
                id: 'a3',
                type: 'weighted_choice',
                targetPath: 'variables.lastCard',
                choices: [
                  { id: 'w1', label: 'SSR Starlight Hana', value: 'SSR Starlight Hana', weight: 15 },
                  { id: 'w2', label: 'SR Eclipse Ren', value: 'SR Eclipse Ren', weight: 35 },
                  { id: 'w3', label: 'R Velvet Mina', value: 'R Velvet Mina', weight: 50 },
                ],
              },
              {
                id: 'a4',
                type: 'append_record_to_array',
                arrayName: 'myDeck',
                recordTemplate: {
                  name: '{{variables.lastCard}}',
                  rarity: 'Summoned',
                  power: '120',
                  photo: '/assets/images/portrait_member_hana_1796433678982.jpg',
                },
              },
              { id: 'a5', type: 'play_sfx', sfxPreset: 'sfx_coin' },
              { id: 'a6', type: 'screen_particles', particleEffect: 'confetti' },
              { id: 'a7', type: 'floating_text', floatingTextExpr: '★ {{variables.lastCard}}!', floatingColor: '#fbbf24', floatingSize: 'lg' },
            ],
          },
          {
            id: 'cc_ev_claim',
            name: 'Claim Cooldown Gems',
            group: 'Economy',
            enabled: true,
            trigger: { type: 'on_widget_click', widgetId: 'cc_btn_claim' },
            conditions: [],
            actions: [
              { id: 'a1', type: 'add_number', targetPath: 'variables.gems', deltaExpr: '150' },
              { id: 'a2', type: 'play_sfx', sfxPreset: 'sfx_click' },
              { id: 'a3', type: 'floating_text', floatingTextExpr: '+150 Gems', floatingColor: '#60a5fa', floatingSize: 'md' },
            ],
          },
          {
            id: 'cc_ev_go_vault',
            name: 'Go to My Deck',
            group: 'Navigation',
            enabled: true,
            trigger: { type: 'on_widget_click', widgetId: 'cc_btn_vault' },
            conditions: [],
            actions: [{ id: 'a1', type: 'go_to_scene', targetSceneId: 'cc_deck' }],
          },
        ],
      },
      {
        id: 'cc_deck',
        name: 'My Deck',
        description: 'Inspect every Astral Card summoned into your vault.',
        transition: 'slide',
        widgets: [
          {
            id: 'cc_deck_header',
            type: 'hbox',
            name: 'Deck Top Bar',
            props: { gap: 12, padding: 8, wrap: true, visible: true },
            children: [
              {
                id: 'cc_deck_title',
                type: 'text',
                name: 'Deck Heading',
                props: { text: 'Collected Astral Cards ({{variables.totalPulls}} Pulls)', textVariant: 'h2', visible: true },
              },
              {
                id: 'cc_btn_back',
                type: 'button',
                name: 'Back to Altar Button',
                props: { label: '← Back to Summon Altar', buttonVariant: 'secondary', visible: true },
              },
            ],
          },
          {
            id: 'cc_deck_grid',
            type: 'item_grid',
            name: 'Collected Cards Grid',
            props: {
              dataSource: 'arrays.myDeck',
              itemTitleKey: 'name',
              itemSubtitleKey: 'rarity',
              itemImageKey: 'photo',
              itemQtyKey: 'power',
              itemColumns: 3,
              emptyText: 'Summon cards at the Astral Altar to fill your deck.',
              visible: true,
            },
          },
        ],
        events: [
          {
            id: 'cc_ev_back_altar',
            name: 'Back to Summon Altar',
            group: 'Navigation',
            enabled: true,
            trigger: { type: 'on_widget_click', widgetId: 'cc_btn_back' },
            conditions: [],
            actions: [{ id: 'a1', type: 'go_to_scene', targetSceneId: 'cc_altar' }],
          },
        ],
      },
    ],
    data: {
      variables: { gems: 300, totalPulls: 0, lastCard: 'None yet' },
      arrays: {
        myDeck: [
          { id: 'card_starter_1', name: 'Starter Knight Kai', rarity: 'Starter Card', power: 100, photo: STUDIO_ARTWORK.portraitKai },
        ],
      },
      dictionaries: { playerProfile: { name: 'Collector', dob: '2000-01-01' } },
    },
    audioTracks: createDefaultAudioTracks(),
    monetaryConfig: { currencySymbol: '', abbreviationThreshold: 1_000_000, decimals: 1, abbreviateEnabled: true },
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

export function createProjectFromTemplate(templateId: ProjectTemplateId): GameProject {
  switch (templateId) {
    case 'visual_novel':
      return createVisualNovelTemplate();
    case 'idle_clicker':
      return createIdleClickerTemplate();
    case 'portrait_rpg_clicker':
      return createPortraitRpgClickerTemplate();
    case 'card_collector':
      return createCardCollectorTemplate();
    case 'blank':
      return createBlankProject();
    case 'starter_agency':
    default: {
      const p = createDefaultProject();
      return { ...p, id: `proj_agency_${Date.now().toString(36)}` };
    }
  }
}
