import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Database,
  GitBranch,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  Play,
  Rocket,
  Search,
  Zap,
} from 'lucide-react';

export type GuideJumpTab = 'scenes' | 'data' | 'audio' | 'systems' | 'export';

interface StudioGuideProps {
  onNavigateTab: (tab: GuideJumpTab) => void;
}

interface GuideStep {
  heading: string;
  body: string;
  tip?: string;
}

interface GuideSection {
  id: string;
  title: string;
  subtitle: string;
  icon: typeof BookOpen;
  jumpTab?: GuideJumpTab;
  jumpLabel?: string;
  steps: GuideStep[];
}

interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string[];
  jumpTab?: GuideJumpTab;
  jumpLabel?: string;
}

const GUIDE_SECTIONS: GuideSection[] = [
  {
    id: 'quickstart',
    title: '1. Quick Start & Studio Overview',
    subtitle: 'Understand the 4 build workspaces, multi-project library, and keyboard shortcuts.',
    icon: BookOpen,
    jumpTab: 'scenes',
    jumpLabel: 'Open Scenes',
    steps: [
      {
        heading: 'Home Screen & How OTG Click Game Maker is Organized',
        body: 'Launch from the Home Screen with New Project (pick a genre template or blank canvas) or Load Project (open any offline browser project or import a .JSON backup). Click OTG Click Game Maker in the top bar anytime to return Home. Inside the Studio, work across four connected tabs: Scenes, Data & Arrays, Media & Assets, and Systems & Export.',
      },
      {
        heading: 'Studio Color Themes & Multi-Project Library',
        body: 'Switch between 6 Studio Color Themes (Midnight Slate, Clean Light, Cotton Candy, Velvet Noir & Gold, Cyberpunk Volt, and Warm Paper) from the Home Screen or Scene Editor toolbar. Use Projects to rename, duplicate, or switch saved games without overwriting existing work.',
      },
      {
        heading: 'Essential Shortcuts & Browser Storage Meter',
        body: 'Press Ctrl+K (or Cmd+K) anywhere in the Studio to open Quick Search and jump to any scene, widget, event, dialogue script, or variable. Use Ctrl+Z / Ctrl+Shift+Z for Undo and Redo, and keep an eye on the Browser Storage Meter in Media & Assets and Systems & Export so your offline saves stay well within browser storage limits.',
      },
    ],
  },
  {
    id: 'scenes',
    title: '2. Scenes, Layouts & Widgets',
    subtitle: 'Assemble responsive UIs for any genre with drag-and-drop containers and widgets.',
    icon: Layers,
    jumpTab: 'scenes',
    jumpLabel: 'Open Scenes',
    steps: [
      {
        heading: 'Containers vs. Content Widgets',
        body: 'Use VBox (vertical stack), HBox (horizontal row), Grid (2–4 columns), Panel (styled card), Tabs, Modal Popup, and Scroll Box to organize layouts. Inside containers, drop any combination of Text, Button, Image / Photo, Hero Banner, Stat Counter, Progress Bar, Data List, Data Table, Form Input, Choice Menu, Character Stage, Branching Dialogue Player, CG Gallery, Music Jukebox, Reading Controls, Image Map Hotspots, Achievements List, Radar/Bar Charts, or Countdown Timer.',
      },
      {
        heading: 'Styling, Reordering & Reusable Prefabs',
        body: 'Drag widgets directly on the canvas to reorder them or drop them inside containers. Click Edit on any widget to customize its base color, text color, font, opacity, border, corner radius, shadow, and enter animation—or click Save as Reusable Prefab to drop the same composite component onto other scenes.',
      },
      {
        heading: 'Conditional Visibility',
        body: 'Inside any widget Inspector, open Conditional Visibility (Optional) and click the { } button next to the path or value field to pick a variable, dictionary key, or array (such as variables.money or arrays.playerGroup), comparison operator, and target value—automatically showing or hiding that widget during gameplay without extra events.',
      },
      {
        heading: 'Duplicating, Reordering & Organizing Scenes',
        body: 'In the left Scenes sidebar, use the Up/Down arrow buttons to keep scenes in gameplay order, click Duplicate to clone a full scene layout and its event sheet with automatically remapped widget IDs, or click Delete (with inline confirmation) to remove unused scenes safely.',
      },
      {
        heading: 'Live Data List & Item Grid Previews',
        body: 'Data List and Item Grid widgets render live miniature previews of the first few rows directly on the Visual Layout canvas, reflecting your Image Key, orientation, custom size, rounded corners, and fit mode as you tweak them.',
      },
    ],
  },
  {
    id: 'data',
    title: '3. Data, Variables, Dictionaries & Arrays',
    subtitle: 'Drive live game stats, rosters, inventories, and dynamic text with zero code.',
    icon: Database,
    jumpTab: 'data',
    jumpLabel: 'Open Data & Arrays',
    steps: [
      {
        heading: 'When to use Variables vs. Dictionaries vs. Arrays',
        body: 'Use Variables for single values (money, score, selectedMemberId, heroPortrait). Use Dictionaries for grouped key-value objects (playerProfile.name, playerProfile.avatar, or lookup maps like memberDirectory). Use Arrays for repeatable lists and tables (scoutMembers, playerGroup, groups, inventory, quests, leaderboard).',
      },
      {
        heading: 'One-Click { } Variable & Syntax Picker Everywhere',
        body: 'Click the { } button above Text Content, Button Label, Dialogue Text, Stat Counter, Progress Bar, Conditional Visibility, and inside Event Sheet WHEN conditions and THEN/ELSE actions to drop in {{variables.score}}, {{money}}, {{date}}, {{dictionaries.playerProfile.agencyName}}, {{count(playerGroup)}}, @clickedItem.id, math functions, or localized strings like {{t:btn_new_game}} in one click.',
        tip: 'For dynamic dictionary lookups by an active ID, use {{lookup:memberDirectory:variables.selectedMemberId:name}}.',
      },
      {
        heading: 'Copy Syntax Chips, Searching, Duplicating & Removing Columns',
        body: 'In Data & Arrays, click any syntax chip (like arrays.groups, {{count(groups)}}, or {{variables.money}}) to copy its exact expression to your clipboard. Use the Search bar to filter large tables, click Duplicate on any row to clone a record with a fresh ID, remove unwanted columns via × in Current Fields (id stays protected), or Export/Import CSV.',
      },
    ],
  },
  {
    id: 'media',
    title: '4. Photos, Portraits, Audio & Fonts',
    subtitle: 'Embed all artwork, music, sound effects, and fonts offline inside your game.',
    icon: ImageIcon,
    jumpTab: 'audio',
    jumpLabel: 'Open Media & Assets',
    steps: [
      {
        heading: 'Four Ways to Add Photos',
        body: '1) Upload once in Media & Assets → Images & Sprites so any widget or data table can reuse the image via its asset ID. 2) Upload directly or pick from Media Assets inside any Image / Photo, Hero Banner, Image Map, Character Stage, or CG Gallery widget. 3) Pick a Speaker Portrait on any Dialogue node. 4) Upload or pick a Media Asset inline inside Data & Arrays across Arrays, Dictionaries, and Variables.',
        tip: 'In Arrays, naming a custom field with words like photo, image, logoImage, avatar, icon, banner, or sprite automatically gives every row a thumbnail preview, Upload button, and Media Asset picker.',
      },
      {
        heading: 'Image Orientation, Rounded Corners, Fit, Crop Focus & Custom Size',
        body: 'On any Image, Data List, or Item Grid widget, open the Inspector to choose Image Display (Portrait, Landscape, or Square), Rounded Image Corners (Sharp, Soft, Rounded, or Circle), Image Fit (Fill Cover vs. Fit All Contain so logos never clip), Crop Focus (Top / Face, Center, or Bottom so portraits keep faces framed), and optional Custom Image Size (Width/Height in px, with Reset Auto).',
      },
      {
        heading: 'Background Music, SFX & Built-In Synth',
        body: 'In Media & Assets → Audio & Synth, upload offline MP3/WAV/OGG files or add zero-file-size built-in Web Audio synth tracks and sound effects (click, coin chime, level-up fanfare). Assign a scene’s default track in Scene Settings, or trigger tracks and SFX dynamically from Event Sheets.',
      },
      {
        heading: 'Media Search, "Used In" Counts & Custom Offline Fonts',
        body: 'Search across audio tracks and images, toggle Unused only to spot unreferenced artwork and free up offline storage space, and check each asset’s "Used in X places" indicator before deleting. Upload .ttf, .woff2, .woff, or .otf font files in Custom Fonts to use them across widgets and exported itch.io builds.',
      },
    ],
  },
  {
    id: 'events',
    title: '5. Event Sheets & Global Events',
    subtitle: 'Create game mechanics visually with WHEN Trigger + IF Conditions → THEN / ELSE Actions.',
    icon: Zap,
    jumpTab: 'scenes',
    jumpLabel: 'Open Scenes',
    steps: [
      {
        heading: 'Scene Events vs. Global Events',
        body: 'Switch the Scene Editor center toggle to Event Sheet to build rules that run on the currently selected scene (for example, clicking a button or recruiting a member). Use Global Events for rules that apply on every scene, such as Auto-Save on Scene Start or global keyboard shortcuts.',
      },
      {
        heading: 'Triggers, Conditions & One-Click Syntax Insertion',
        body: 'Combine triggers (Widget Click, List Item Click, Choice Click, Scene Start, Periodic Timer, Countdown End, Key Press, Hotspot Click, or Custom Linked Event) with AND/OR conditions. Use the compact { } button beside any WHEN condition or THEN/ELSE action text box to insert variables, array paths, math helpers, or @clickedItem.* tokens without memorizing syntax.',
      },
      {
        heading: 'Collapsible Events, Copy to Scene & Juice Effects',
        body: 'Click the chevron beside #01, #02, etc. (or Collapse All / Expand All) to fold long Event Sheets into compact summary strips, filter by Active/Disabled status, and use Copy to… on any event card to copy a rule straight into another scene or Global Events. Reorder THEN/ELSE actions with Up/Down arrows and chain actions including math, weighted rolls, loops, delays, screen shake/flash, particles, achievements, and auto-save.',
      },
    ],
  },
  {
    id: 'dialogue',
    title: '6. Visual Dialogue Flow Map & Portraits',
    subtitle: 'Author branching conversations with live character previews and choice effects.',
    icon: GitBranch,
    jumpTab: 'scenes',
    jumpLabel: 'Open Scenes',
    steps: [
      {
        heading: 'Visual Flow Map & Reachability Checks',
        body: 'Inside Scenes → Dialogue, toggle between Visual Flow Map and Cards. The Visual Flow Map draws connected branching arrows from your Start node, highlights choice branches (blue), linear continuations (green), loops (amber), and flags any unreachable nodes automatically.',
      },
      {
        heading: 'Live Stage Portrait & Expression Preview',
        body: 'Select any node to see the Live Stage Preview at the top of the right Inspector, updating the character’s portrait, expression badge (neutral, happy, surprised, serious, sad), live variable-resolved text, and choice buttons as you edit.',
      },
      {
        heading: 'Playing a Script in Any Scene',
        body: 'Drop a Branching Dialogue Player widget onto a scene and select your Dialogue Script in its Inspector—players can click choices, gain/spend variables from choices, use Auto/Skip controls, and optionally transition to a new scene when a branch finishes.',
      },
    ],
  },
  {
    id: 'playtest-export',
    title: '7. Playtesting, Checkpoints & itch.io Export',
    subtitle: 'Debug live state, test alternate branches instantly, and publish standalone HTML5 builds.',
    icon: Rocket,
    jumpTab: 'systems',
    jumpLabel: 'Open Systems & Export',
    steps: [
      {
        heading: 'Live State Editor, Checkpoints & Timer Speed',
        body: 'Click Playtest Game (or Test Scene) to play live. Open State Editor to edit variables/dates/achievements on the fly, or open its Checkpoints tab to pin named mid-game snapshots (like "Before Audition Choice") and jump straight back to any checkpoint while testing branches. Use Pause / 1× / 2× in the playtest bar to control countdowns and periodic timers.',
      },
      {
        heading: 'Debugger, History Log & Accessibility',
        body: 'Open Events in Playtest to inspect the Visual Event Debugger (every trigger, condition outcome, and action trace). Open Log for the dialogue/event backlog, and Aa for player-facing Reading & Accessibility controls (Text Speed, Auto-Play Speed, High Contrast, Reduced Motion, and Font Size).',
      },
      {
        heading: '8 Game Color Themes & Exporting to itch.io (100% Offline HTML5 ZIP)',
        body: 'In Systems & Export, pick from 8 built-in Game Color Themes (Clean Light, Midnight Dark, Warm Paper, Cotton Candy, Velvet Noir & Gold, Cyberpunk Volt, Sakura Bloom, and Amber Sunset) or fine-tune every color manually. Configure Currency/Date rules, Localization, Achievements, Launch Splash Screen, and Favicon, run Project Health Check, and click Export itch.io ZIP.',
      },
    ],
  },
];

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-photos',
    category: 'Media & Photos',
    question: 'Where can I add photos and images in the engine?',
    answer: [
      'You can upload or pick photos in four places: Media & Assets → Images & Sprites (shared library), Scenes → Widget Inspector (Image / Photo, Hero Banner, Image Map, Character Stage, CG Gallery), Scenes → Dialogue (Speaker Portrait), and Data & Arrays across Arrays, Dictionaries, and Variables.',
      'In Dictionaries and Variables, choose the Image / Photo type when creating a new entry, or click the inline Photo button next to any existing text entry to upload directly.',
    ],
    jumpTab: 'audio',
    jumpLabel: 'Open Media & Assets',
  },
  {
    id: 'faq-group-logo',
    category: 'Scenes & Lists',
    question: 'How do I show a group logo image in the Recruit Group Members scene?',
    answer: [
      '1. Open Data & Arrays → Arrays, select the groups array, and add a custom field named logoImage (or icon) using Add Custom Field to All Rows. Upload or pick a logo for each group row.',
      '2. Open Scenes → 05 Recruit Group Members, click Edit on Groups Data List, and enter logoImage (or icon) in the Image Key field.',
      'For a standalone logo image on the scene itself, add an Image / Photo widget from Widgets and either upload directly or bind its URL to a variable/dictionary photo like {{dictionaries.playerProfile.logo}}.',
    ],
    jumpTab: 'data',
    jumpLabel: 'Open Data & Arrays',
  },
  {
    id: 'faq-remove-field',
    category: 'Data & Arrays',
    question: 'How do I remove a custom field I already added to an Array?',
    answer: [
      'Open Data & Arrays → Arrays, select your array, and look at the Current Fields strip inside the field management box at the top. Click the × icon on any custom field chip to remove that column from every row in the array.',
      'The id field is protected so event references stay intact. If you remove a field by mistake, press Ctrl+Z right away to undo.',
    ],
    jumpTab: 'data',
    jumpLabel: 'Open Data & Arrays',
  },
  {
    id: 'faq-image-styling',
    category: 'Media & Photos',
    question: 'How do I make circular avatars, prevent logo cropping, or set a custom image size?',
    answer: [
      'Select any Image, Data List, or Item Grid widget and open the Widget Inspector. Choose Portrait, Landscape, or Square under Image Display, pick Sharp, Soft, Rounded, or Circle under Rounded Image Corners, and optionally enter exact pixel values under Custom Image Size (px).',
      'For wide group logos, switch Image Fit to Fit All (Contain) so the entire logo stays visible without cropping. For character portraits, set Crop Focus to Top / Face so heads are never cut off.',
    ],
    jumpTab: 'scenes',
    jumpLabel: 'Open Scenes',
  },
  {
    id: 'faq-insert-var',
    category: 'Dynamic Text',
    question: 'How do I insert live variables and event syntax without typing them manually?',
    answer: [
      'Click the { } button next to Text Content, Button Label, Dialogue Text, Stat Counter, Progress Bar, Conditional Visibility, or any Event Sheet WHEN condition or THEN/ELSE action text box.',
      'Search and click any shortcut ({{money}}, {{date}}), event token ({{@clickedItem.name}}, @clickedItem.id), variable, dictionary field, array path/count, math function, or translation key to insert it immediately.',
    ],
    jumpTab: 'scenes',
    jumpLabel: 'Open Scenes',
  },
  {
    id: 'faq-transfer-array',
    category: 'Events & Gameplay',
    question: 'How do I transfer a clicked character or item into the player’s roster/inventory?',
    answer: [
      'Add a Data List widget bound to your source array (such as arrays.scoutMembers). Then switch to Event Sheet, create an event with trigger When List / Table Item Clicked targeting that Data List, add any conditions (for example, variables.money >= @clickedItem.signingFee), and add a Copy Item to Array action targeting playerGroup with source @clickedItem.',
      'You can also add Subtract / Add Number to deduct money and Show Toast to confirm the recruitment.',
    ],
    jumpTab: 'scenes',
    jumpLabel: 'Open Scenes',
  },
  {
    id: 'faq-checkpoints',
    category: 'Playtesting',
    question: 'How do I test multiple dialogue choices or endings without replaying from the beginning?',
    answer: [
      'During Playtest Game, click State Editor in the top playtest bar and switch to the Checkpoints tab. Type a checkpoint name (such as "Before Final Choice") and click Pin.',
      'After playing down one branch, click Jump to Checkpoint to restore the exact scene, variables, dialogue node, inventory, and achievements instantaneously.',
    ],
  },
  {
    id: 'faq-dialogue-branch',
    category: 'Dialogue',
    question: 'How do I make a dialogue choice change stats or jump to another scene?',
    answer: [
      'Open Scenes → Dialogue, select a node in the Visual Flow Map, and click Add Choice in the right Inspector. Set Jump to Dialogue Node to link branches, and optionally fill Add var (e.g., variables.money or variables.score) and Delta (+100 or -50).',
      'To change scenes when a conversation ends, select a target scene in Go to Scene When Finished (Optional) on the final node.',
    ],
    jumpTab: 'scenes',
    jumpLabel: 'Open Scenes',
  },
  {
    id: 'faq-gallery-unlock',
    category: 'Unlockables',
    question: 'How do I lock CG Gallery artwork or Music Jukebox tracks behind achievements?',
    answer: [
      'Add a CG Gallery or Music Jukebox widget to any scene (like the Extras scene) and click Edit. On each gallery artwork item or jukebox track, pick an Unlock Achievement or set a Variable Condition (such as variables.score >= 3000).',
      'Until the player meets that rule, the item stays locked with your custom hint text and unlocks automatically as soon as the condition is satisfied.',
    ],
    jumpTab: 'systems',
    jumpLabel: 'Open Systems & Export',
  },
  {
    id: 'faq-multi-project',
    category: 'Projects & Backup',
    question: 'Can I work on multiple games without overwriting my current project?',
    answer: [
      'Yes—click Projects in the Scene Editor toolbar to open the Multi-Project Manager. You can start a new game from any genre template, duplicate an existing game as a safe experiment, rename projects, or switch between saved projects anytime.',
      'For external backups or moving between computers, open Systems & Export to download or re-import a full .stagecraft.json project backup.',
    ],
    jumpTab: 'systems',
    jumpLabel: 'Open Systems & Export',
  },
  {
    id: 'faq-itch-export',
    category: 'Publishing',
    question: 'How do I publish my finished game on itch.io?',
    answer: [
      'Open Systems & Export, review the Project Health Check, optionally customize your Launch Splash Screen, Aspect-Ratio Fit, and Favicon under itch.io Embed Polish, and click Export itch.io ZIP.',
      'On itch.io, create a new HTML project, upload the ZIP file, check "This file will be played in the browser", set the viewport dimensions to match your project (default 1280×720), and publish. All images, audio, fonts, save slots, and logic run 100% offline with no external servers needed.',
    ],
    jumpTab: 'systems',
    jumpLabel: 'Open Systems & Export',
  },
];

export function StudioGuide({ onNavigateTab }: StudioGuideProps) {
  const [view, setView] = useState<'all' | 'guide' | 'qa'>('all');
  const [query, setQuery] = useState('');
  const [activeSectionId, setActiveSectionId] = useState<string>(GUIDE_SECTIONS[0].id);
  const [openFaqIds, setOpenFaqIds] = useState<Record<string, boolean>>({
    'faq-photos': true,
    'faq-group-logo': true,
    'faq-remove-field': true,
  });

  const normalizedQuery = query.trim().toLowerCase();

  const filteredSections = useMemo(() => {
    if (!normalizedQuery) return GUIDE_SECTIONS;
    return GUIDE_SECTIONS.map((sec) => {
      const sectionMatches =
        sec.title.toLowerCase().includes(normalizedQuery) ||
        sec.subtitle.toLowerCase().includes(normalizedQuery);
      const matchingSteps = sectionMatches
        ? sec.steps
        : sec.steps.filter(
            (st) =>
              st.heading.toLowerCase().includes(normalizedQuery) ||
              st.body.toLowerCase().includes(normalizedQuery) ||
              (st.tip && st.tip.toLowerCase().includes(normalizedQuery)),
          );
      if (matchingSteps.length === 0) return null;
      return { ...sec, steps: matchingSteps };
    }).filter((s): s is GuideSection => s !== null);
  }, [normalizedQuery]);

  const filteredFaqs = useMemo(() => {
    if (!normalizedQuery) return FAQ_ITEMS;
    return FAQ_ITEMS.filter(
      (f) =>
        f.question.toLowerCase().includes(normalizedQuery) ||
        f.category.toLowerCase().includes(normalizedQuery) ||
        f.answer.some((a) => a.toLowerCase().includes(normalizedQuery)),
    );
  }, [normalizedQuery]);

  const toggleFaq = (id: string) => {
    setOpenFaqIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const scrollToSection = (id: string) => {
    setActiveSectionId(id);
    const el = document.getElementById(`guide-section-${id}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      data-testid="studio-guide-view"
      className="flex-1 min-h-0 flex flex-col overflow-hidden bg-slate-50 dark:bg-slate-950"
    >
      {/* Workspace Header */}
      <div className="shrink-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
              OTG Click Game Maker Guide &amp; Q&amp;A
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Complete handbook and practical answers for building scenes, data stores, events, dialogue trees, and itch.io exports.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search input */}
            <div className="relative w-64">
              <Search
                className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                data-testid="guide-search-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search guide & Q&A..."
                aria-label="Search guide and Q&A"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
            </div>

            {/* Section View Switcher */}
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs">
              {(
                [
                  ['all', 'All'],
                  ['guide', 'Complete Guide'],
                  ['qa', `Q&A (${filteredFaqs.length})`],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  data-testid={`guide-filter-${id}`}
                  onClick={() => setView(id)}
                  className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                    view === id
                      ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-h-0 overflow-y-auto p-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Sticky Table of Contents */}
          <aside className="lg:col-span-3 lg:sticky lg:top-0 space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Table of Contents
              </div>
              <nav className="space-y-1" aria-label="Guide sections">
                {GUIDE_SECTIONS.map((sec) => {
                  const Icon = sec.icon;
                  const isActive = activeSectionId === sec.id && view !== 'qa';
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => {
                        if (view === 'qa') setView('all');
                        window.setTimeout(() => scrollToSection(sec.id), 30);
                      }}
                      className={`w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-semibold'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 border border-transparent'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{sec.title}</span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    if (view === 'guide') setView('all');
                    setActiveSectionId('qa');
                    window.setTimeout(() => {
                      document.getElementById('guide-section-qa')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }, 30);
                  }}
                  className={`w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                    activeSectionId === 'qa' || view === 'qa'
                      ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 border border-transparent'
                  }`}
                >
                  <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">Q&amp;A (Frequently Asked)</span>
                </button>
              </nav>
            </div>

            {/* Quick Token Cheat Sheet */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Syntax Quick Reference
              </div>
              <div className="space-y-1.5 text-[11px]">
                {[
                  ['{{money}}', 'Formatted currency'],
                  ['{{date}}', 'Current in-game date'],
                  ['{{variables.score}}', 'Variable value'],
                  ['{{dictionaries.playerProfile.name}}', 'Dictionary field'],
                  ['{{count(playerGroup)}}', 'Array row count'],
                  ['{{t:btn_new_game}}', 'Localized text key'],
                  ['@clickedItem.id', 'Clicked row field'],
                ].map(([token, desc]) => (
                  <div
                    key={token}
                    className="rounded-md bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 px-2.5 py-1.5"
                  >
                    <code className="block font-mono text-[10px] font-semibold text-blue-700 dark:text-blue-300 break-all">
                      {token}
                    </code>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">{desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          {/* Right Main Guide & Q&A Column */}
          <div className="lg:col-span-9 space-y-6">
            {/* Complete Guide Sections */}
            {view !== 'qa' && (
              <div className="space-y-5">
                {filteredSections.length === 0 && (
                  <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                    No guide sections match &ldquo;{query}&rdquo;. Try searching for photos, arrays, dialogue, events, or itch.io.
                  </div>
                )}

                {filteredSections.map((section) => {
                  const Icon = section.icon;
                  return (
                    <section
                      key={section.id}
                      id={`guide-section-${section.id}`}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
                    >
                      <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-lg bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                            <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                          </div>
                          <div>
                            <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                              {section.title}
                            </h2>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{section.subtitle}</p>
                          </div>
                        </div>

                        {section.jumpTab && section.jumpLabel && (
                          <button
                            type="button"
                            onClick={() => onNavigateTab(section.jumpTab!)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-300 transition-colors cursor-pointer shrink-0"
                          >
                            <span>{section.jumpLabel}</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>

                      <div className="p-5 space-y-4">
                        {section.steps.map((step, idx) => (
                          <div
                            key={step.heading}
                            className={
                              idx > 0 ? 'pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5' : 'space-y-1.5'
                            }
                          >
                            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                              {step.heading}
                            </h3>
                            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                              {step.body}
                            </p>
                            {step.tip && (
                              <div className="mt-2 rounded-lg border border-blue-200 dark:border-blue-800/80 bg-blue-50/70 dark:bg-blue-950/40 px-3 py-2 text-xs text-blue-900 dark:text-blue-200">
                                <strong>Tip:</strong> {step.tip}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            )}

            {/* Interactive Q&A (FAQ) Section */}
            {view !== 'guide' && (
              <section
                id="guide-section-qa"
                data-testid="guide-qa-section"
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
              >
                <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <HelpCircle className="h-4.5 w-4.5" aria-hidden="true" />
                    </div>
                    <div>
                      <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                        Questions &amp; Answers (Q&amp;A)
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Practical recipes for the most common OTG Click Game Maker workflows.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenFaqIds(Object.fromEntries(FAQ_ITEMS.map((f) => [f.id, true])))
                      }
                      className="text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer"
                    >
                      Expand All
                    </button>
                    <span className="text-slate-400">·</span>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIds({})}
                      className="text-slate-500 dark:text-slate-400 font-semibold hover:underline cursor-pointer"
                    >
                      Collapse All
                    </button>
                  </div>
                </div>

                {filteredFaqs.length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                    No Q&amp;A items match &ldquo;{query}&rdquo;.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredFaqs.map((faq) => {
                      const isOpen = Boolean(openFaqIds[faq.id]) || Boolean(normalizedQuery);
                      return (
                        <div key={faq.id} data-testid={`faq-item-${faq.id}`}>
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => toggleFaq(faq.id)}
                            className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                          >
                            <div className="min-w-0">
                              <div className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                                {faq.category}
                              </div>
                              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                                {faq.question}
                              </div>
                            </div>
                            {isOpen ? (
                              <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
                            ) : (
                              <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
                            )}
                          </button>

                          {isOpen && (
                            <div className="px-5 pb-4 pt-1 space-y-2.5 bg-slate-50/60 dark:bg-slate-800/40">
                              {faq.answer.map((para, i) => (
                                <p
                                  key={i}
                                  className="text-xs leading-relaxed text-slate-700 dark:text-slate-300"
                                >
                                  {para}
                                </p>
                              ))}
                              {faq.jumpTab && faq.jumpLabel && (
                                <div className="pt-1">
                                  <button
                                    type="button"
                                    onClick={() => onNavigateTab(faq.jumpTab!)}
                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                                  >
                                    <Play className="h-3 w-3" aria-hidden="true" />
                                    {faq.jumpLabel}
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
