import type { StudioThemeId } from './types';

export interface StudioThemeOption {
  id: StudioThemeId;
  label: string;
  mode: 'dark' | 'light';
  swatchBg: string;
  swatchAccent: string;
}

export const STUDIO_THEMES: StudioThemeOption[] = [
  {
    id: 'dark',
    label: 'Midnight Slate',
    mode: 'dark',
    swatchBg: '#0f172a',
    swatchAccent: '#2563eb',
  },
  {
    id: 'light',
    label: 'Clean Light',
    mode: 'light',
    swatchBg: '#f8fafc',
    swatchAccent: '#2563eb',
  },
  {
    id: 'cotton_candy',
    label: 'Cotton Candy',
    mode: 'light',
    swatchBg: '#f472b6',
    swatchAccent: '#38bdf8',
  },
  {
    id: 'velvet_gold',
    label: 'Velvet Noir & Gold',
    mode: 'dark',
    swatchBg: '#141210',
    swatchAccent: '#eab308',
  },
  {
    id: 'cyberpunk_volt',
    label: 'Cyberpunk Volt',
    mode: 'dark',
    swatchBg: '#101223',
    swatchAccent: '#d9ff00',
  },
  {
    id: 'paper',
    label: 'Warm Paper',
    mode: 'light',
    swatchBg: '#f7f3eb',
    swatchAccent: '#b45309',
  },
];

export const DEFAULT_STUDIO_THEME_ID: StudioThemeId = 'cyberpunk_volt';

export const STUDIO_THEME_IDS: StudioThemeId[] = STUDIO_THEMES.map((t) => t.id);

export function getStudioThemeOption(id: StudioThemeId): StudioThemeOption {
  return (
    STUDIO_THEMES.find((t) => t.id === id) ??
    STUDIO_THEMES.find((t) => t.id === DEFAULT_STUDIO_THEME_ID) ??
    STUDIO_THEMES[0]
  );
}

export function isValidStudioThemeId(val: unknown): val is StudioThemeId {
  return typeof val === 'string' && STUDIO_THEME_IDS.includes(val as StudioThemeId);
}
