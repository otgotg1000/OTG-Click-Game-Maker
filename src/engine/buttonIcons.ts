export interface StockButtonIconDef {
  id: string;
  label: string;
  category: 'Navigation' | 'Menu' | 'Actions' | 'Media & Game';
  svgInner: string;
}

export const STOCK_BUTTON_ICONS: StockButtonIconDef[] = [
  // Navigation
  {
    id: 'back',
    label: 'Back Arrow',
    category: 'Navigation',
    svgInner: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
  },
  {
    id: 'forward',
    label: 'Forward Arrow',
    category: 'Navigation',
    svgInner: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  },
  {
    id: 'chevron_left',
    label: 'Chevron Left',
    category: 'Navigation',
    svgInner: '<path d="m15 18-6-6 6-6"/>',
  },
  {
    id: 'chevron_right',
    label: 'Chevron Right',
    category: 'Navigation',
    svgInner: '<path d="m9 18 6-6-6-6"/>',
  },
  {
    id: 'up',
    label: 'Arrow Up',
    category: 'Navigation',
    svgInner: '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',
  },
  {
    id: 'down',
    label: 'Arrow Down',
    category: 'Navigation',
    svgInner: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
  },
  {
    id: 'home',
    label: 'Home',
    category: 'Navigation',
    svgInner:
      '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9 21v-6h6v6"/>',
  },
  {
    id: 'close',
    label: 'Close (X)',
    category: 'Navigation',
    svgInner: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  },

  // Menu & UI
  {
    id: 'menu',
    label: 'Hamburger Menu',
    category: 'Menu',
    svgInner: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
  },
  {
    id: 'more_horiz',
    label: 'Three Dots (Horizontal)',
    category: 'Menu',
    svgInner:
      '<circle cx="5" cy="12" r="1.75" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.75" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.75" fill="currentColor" stroke="none"/>',
  },
  {
    id: 'more_vert',
    label: 'Three Dots (Vertical)',
    category: 'Menu',
    svgInner:
      '<circle cx="12" cy="5" r="1.75" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.75" fill="currentColor" stroke="none"/><circle cx="12" cy="19" r="1.75" fill="currentColor" stroke="none"/>',
  },
  {
    id: 'settings',
    label: 'Settings',
    category: 'Menu',
    svgInner:
      '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 .92-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51.92H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  },
  {
    id: 'search',
    label: 'Search',
    category: 'Menu',
    svgInner: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.35-4.35"/>',
  },
  {
    id: 'fullscreen',
    label: 'Fullscreen',
    category: 'Menu',
    svgInner:
      '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',
  },
  {
    id: 'info',
    label: 'Info',
    category: 'Menu',
    svgInner: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  },

  // Actions
  {
    id: 'plus',
    label: 'Plus / Add',
    category: 'Actions',
    svgInner: '<path d="M12 5v14"/><path d="M5 12h14"/>',
  },
  {
    id: 'minus',
    label: 'Minus',
    category: 'Actions',
    svgInner: '<path d="M5 12h14"/>',
  },
  {
    id: 'check',
    label: 'Check / Confirm',
    category: 'Actions',
    svgInner: '<path d="M20 6 9 17l-5-5"/>',
  },
  {
    id: 'edit',
    label: 'Edit / Pencil',
    category: 'Actions',
    svgInner:
      '<path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  },
  {
    id: 'trash',
    label: 'Delete / Trash',
    category: 'Actions',
    svgInner:
      '<path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>',
  },
  {
    id: 'save',
    label: 'Save',
    category: 'Actions',
    svgInner:
      '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8"/><path d="M7 3v5h8"/>',
  },
  {
    id: 'refresh',
    label: 'Refresh / Reset',
    category: 'Actions',
    svgInner:
      '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  },
  {
    id: 'share',
    label: 'Share',
    category: 'Actions',
    svgInner:
      '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98"/><path d="m15.41 6.51-6.82 3.98"/>',
  },

  // Media & Game
  {
    id: 'play',
    label: 'Play',
    category: 'Media & Game',
    svgInner: '<polygon points="6 4 20 12 6 20 6 4"/>',
  },
  {
    id: 'pause',
    label: 'Pause',
    category: 'Media & Game',
    svgInner: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  },
  {
    id: 'volume',
    label: 'Sound On',
    category: 'Media & Game',
    svgInner:
      '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
  },
  {
    id: 'mute',
    label: 'Sound Mute',
    category: 'Media & Game',
    svgInner:
      '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/>',
  },
  {
    id: 'star',
    label: 'Star',
    category: 'Media & Game',
    svgInner:
      '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  },
  {
    id: 'heart',
    label: 'Heart',
    category: 'Media & Game',
    svgInner:
      '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
  },
  {
    id: 'user',
    label: 'User / Profile',
    category: 'Media & Game',
    svgInner:
      '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  },
  {
    id: 'lock',
    label: 'Lock',
    category: 'Media & Game',
    svgInner:
      '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  },
];

export const STOCK_BUTTON_ICON_MAP: Record<string, string> = Object.fromEntries(
  STOCK_BUTTON_ICONS.map((icon) => [icon.id, icon.svgInner]),
);

export function getStockButtonIcon(id?: string): StockButtonIconDef | undefined {
  if (!id) return undefined;
  return STOCK_BUTTON_ICONS.find((icon) => icon.id === id);
}

export function renderStockButtonIconSvg(
  id: string,
  sizePx = 18,
  color?: string,
  extraClass = '',
): string {
  const inner = STOCK_BUTTON_ICON_MAP[id];
  if (!inner) return '';
  const px = Math.max(10, Math.min(72, Math.round(sizePx || 18)));
  const safeColor = color && /^[#a-zA-Z0-9(),.\s%-]+$/.test(color) ? color : 'currentColor';
  const clsAttr = extraClass ? ` class="${extraClass}"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 24 24" fill="none" stroke="${safeColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="width:${px}px;height:${px}px;color:${safeColor};flex-shrink:0;display:block"${clsAttr}>${inner}</svg>`;
}
