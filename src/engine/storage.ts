import { createDefaultImageAssets, createDefaultProject } from './defaultProject';
import {
  DEFAULT_ACHIEVEMENTS,
  DEFAULT_DIALOGUE_SCRIPTS,
  DEFAULT_EXPORT_POLISH,
  DEFAULT_LOCALIZATION,
  DEFAULT_THEME_PRESETS,
  createInitialRuntimeState,
  formatMoney,
  getTodayIsoDate,
} from './logic';
import {
  idbDeleteProject,
  idbGetAllProjectRecords,
  idbGetMeta,
  idbGetProjectRecord,
  idbPutProject,
  idbSetMeta,
  isIndexedDbAvailable,
} from './idbStorage';
import type { GameProject, GameRuntimeState, PlaytestCheckpoint, ProjectSummary, SaveSlot } from './types';

const idbProjectMemoryCache = new Map<string, GameProject>();

const PROJECT_STORAGE_KEY = 'stagecraft_studio_project_v2';
const PROJECTS_INDEX_KEY = 'stagecraft_studio_projects_index_v1';
const PROJECT_ITEM_PREFIX = 'stagecraft_studio_proj_item_';
const ACTIVE_PROJECT_ID_KEY = 'stagecraft_studio_active_proj_id_v1';
const SAVES_STORAGE_KEY = 'stagecraft_studio_saves_v2';
const SAVES_STORAGE_PREFIX = 'stagecraft_studio_saves_v2_';
const AUTOSAVE_STORAGE_PREFIX = 'stagecraft_studio_autosave_';
const CHECKPOINTS_STORAGE_PREFIX = 'stagecraft_studio_checkpoints_';
export const MAX_SAVE_SLOTS = 6;

function migrateLegacyAssetPaths<T>(input: T): T {
  try {
    const serialized = JSON.stringify(input);
    if (!serialized.includes('/src/assets/images/')) return input;
    return JSON.parse(serialized.replace(/\/src\/assets\/images\//g, '/assets/images/')) as T;
  } catch {
    return input;
  }
}

export function hydrateProject(raw: Partial<GameProject> | null | undefined): GameProject {
  if (!raw || !Array.isArray(raw.scenes) || !raw.data || !raw.data.variables) {
    return createDefaultProject();
  }
  const migrated = migrateLegacyAssetPaths(raw);
  const hasAgencyHome = migrated.scenes!.some((s) => s.id === 'scene_home');
  return {
    ...(migrated as GameProject),
    globalEvents: Array.isArray(migrated.globalEvents) ? migrated.globalEvents : [],
    prefabs: Array.isArray(migrated.prefabs) ? migrated.prefabs : [],
    imageAssets: Array.isArray(migrated.imageAssets) ? migrated.imageAssets : createDefaultImageAssets(),
    customFonts: Array.isArray(migrated.customFonts) ? migrated.customFonts : [],
    localization:
      migrated.localization && Array.isArray(migrated.localization.languages)
        ? migrated.localization
        : JSON.parse(JSON.stringify(DEFAULT_LOCALIZATION)),
    achievements: Array.isArray(migrated.achievements)
      ? migrated.achievements
      : hasAgencyHome
        ? JSON.parse(JSON.stringify(DEFAULT_ACHIEVEMENTS))
        : [],
    dialogueScripts: Array.isArray(migrated.dialogueScripts)
      ? migrated.dialogueScripts
      : hasAgencyHome
        ? JSON.parse(JSON.stringify(DEFAULT_DIALOGUE_SCRIPTS))
        : [],
    exportPolish: {
      ...DEFAULT_EXPORT_POLISH,
      ...(migrated.exportPolish ?? {}),
    },
    theme: migrated.theme ?? { ...DEFAULT_THEME_PRESETS.light },
    defaultSettings: {
      ...(migrated.defaultSettings ?? {
        masterVolume: 75,
        bgmVolume: 65,
        sfxVolume: 80,
        resolution: 'fit',
        fontSize: 'medium',
        fontFamily: 'DM Sans',
      }),
      language: migrated.defaultSettings?.language ?? 'en',
    },
  };
}

function readIndex(): ProjectSummary[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PROJECTS_INDEX_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ProjectSummary[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeIndex(list: ProjectSummary[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROJECTS_INDEX_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota overflow
  }
}

export function listSavedProjects(): ProjectSummary[] {
  return readIndex();
}

export const BROWSER_STORAGE_BUDGET_BYTES = 5 * 1024 * 1024;

export interface BrowserStorageStats {
  usedBytes: number;
  budgetBytes: number;
  percentUsed: number;
  projectBytes: number;
  status: 'ok' | 'warning' | 'critical';
}

export function formatStorageBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function getBrowserStorageStats(activeProject?: GameProject): BrowserStorageStats {
  let projectBytes = 0;
  if (activeProject) {
    try {
      projectBytes = JSON.stringify(activeProject).length * 2;
    } catch {
      projectBytes = 0;
    }
  }

  let usedBytes = projectBytes;
  if (typeof window !== 'undefined') {
    try {
      let total = 0;
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const key = window.localStorage.key(i);
        if (!key) continue;
        const val = window.localStorage.getItem(key) ?? '';
        total += (key.length + val.length) * 2;
      }
      usedBytes = Math.max(total, projectBytes);
    } catch {
      // Fallback to active project estimate
    }
  }

  const percentUsed = Math.min(100, Math.round((usedBytes / BROWSER_STORAGE_BUDGET_BYTES) * 100));
  const status: BrowserStorageStats['status'] =
    percentUsed >= 90 ? 'critical' : percentUsed >= 72 ? 'warning' : 'ok';

  return {
    usedBytes,
    budgetBytes: BROWSER_STORAGE_BUDGET_BYTES,
    percentUsed,
    projectBytes,
    status,
  };
}

export function persistProject(
  project: GameProject,
): { ok: boolean; quotaExceeded: boolean; storedInIndexedDb?: boolean } {
  if (typeof window === 'undefined') return { ok: true, quotaExceeded: false };
  const summary: ProjectSummary = {
    id: project.id,
    title: project.title,
    author: project.author,
    sceneCount: project.scenes.length,
    updatedAtIso: new Date().toISOString(),
  };

  idbProjectMemoryCache.set(project.id, project);

  const hasIdb = isIndexedDbAvailable();
  if (hasIdb) {
    void idbPutProject(project, summary);
    void idbSetMeta('activeProjectId', project.id);
  }

  try {
    const serialized = JSON.stringify(project);
    window.localStorage.setItem(PROJECT_STORAGE_KEY, serialized);
    window.localStorage.setItem(ACTIVE_PROJECT_ID_KEY, project.id);
    window.localStorage.setItem(`${PROJECT_ITEM_PREFIX}${project.id}`, serialized);

    const existing = readIndex().filter((p) => p.id !== project.id);
    writeIndex([summary, ...existing]);
    return { ok: true, quotaExceeded: false, storedInIndexedDb: hasIdb };
  } catch {
    // localStorage (~5 MB cap) exceeded — preserve compact index metadata and rely on IndexedDB
    try {
      window.localStorage.setItem(ACTIVE_PROJECT_ID_KEY, project.id);
      const existing = readIndex().filter((p) => p.id !== project.id);
      writeIndex([summary, ...existing]);
    } catch {
      // Ignore if even index cannot fit in localStorage
    }
    if (hasIdb) {
      return { ok: true, quotaExceeded: false, storedInIndexedDb: true };
    }
    return { ok: false, quotaExceeded: true, storedInIndexedDb: false };
  }
}

export function loadProjectById(projectId: string): GameProject | null {
  if (typeof window === 'undefined') return null;
  const cached = idbProjectMemoryCache.get(projectId);
  try {
    const raw = window.localStorage.getItem(`${PROJECT_ITEM_PREFIX}${projectId}`);
    if (raw) {
      const hydrated = hydrateProject(JSON.parse(raw) as Partial<GameProject>);
      idbProjectMemoryCache.set(projectId, hydrated);
      return hydrated;
    }
  } catch {
    // Fall back to IndexedDB memory cache
  }
  return cached ? hydrateProject(cached) : null;
}

export async function loadProjectByIdAsync(projectId: string): Promise<GameProject | null> {
  const syncProject = loadProjectById(projectId);
  if (syncProject) return syncProject;
  const record = await idbGetProjectRecord(projectId);
  if (!record?.project) return null;
  const hydrated = hydrateProject(record.project);
  idbProjectMemoryCache.set(projectId, hydrated);
  return hydrated;
}

export async function hydrateLibraryFromIndexedDB(
  currentProject: GameProject,
): Promise<{ activeProject: GameProject | null; summaries: ProjectSummary[] }> {
  if (typeof window === 'undefined' || !isIndexedDbAvailable()) {
    return { activeProject: null, summaries: listSavedProjects() };
  }
  try {
    const records = await idbGetAllProjectRecords();
    if (records.length === 0) {
      // First-time migration: copy existing localStorage projects into IndexedDB
      const existingIndex = readIndex();
      const migratedSummaries: ProjectSummary[] = [];
      for (const item of existingIndex) {
        const localProj = loadProjectById(item.id);
        if (localProj) {
          idbProjectMemoryCache.set(item.id, localProj);
          await idbPutProject(localProj, item);
          migratedSummaries.push(item);
        }
      }
      if (!migratedSummaries.some((s) => s.id === currentProject.id)) {
        const currentSummary: ProjectSummary = {
          id: currentProject.id,
          title: currentProject.title,
          author: currentProject.author,
          sceneCount: currentProject.scenes.length,
          updatedAtIso: new Date().toISOString(),
        };
        idbProjectMemoryCache.set(currentProject.id, currentProject);
        await idbPutProject(currentProject, currentSummary);
        migratedSummaries.unshift(currentSummary);
      }
      await idbSetMeta('activeProjectId', currentProject.id);
      return { activeProject: null, summaries: migratedSummaries };
    }

    // Hydrate memory cache & merge summaries from IndexedDB
    const mergedMap = new Map<string, ProjectSummary>();
    for (const s of readIndex()) {
      mergedMap.set(s.id, s);
    }
    for (const rec of records) {
      const hydrated = hydrateProject(rec.project);
      idbProjectMemoryCache.set(rec.id, hydrated);
      const prev = mergedMap.get(rec.id);
      if (!prev || rec.summary.updatedAtIso >= prev.updatedAtIso) {
        mergedMap.set(rec.id, rec.summary);
      }
    }
    const mergedSummaries = Array.from(mergedMap.values()).sort((a, b) =>
      b.updatedAtIso.localeCompare(a.updatedAtIso),
    );
    try {
      writeIndex(mergedSummaries);
    } catch {
      // ignore
    }

    const activeId =
      (await idbGetMeta('activeProjectId')) ??
      window.localStorage.getItem(ACTIVE_PROJECT_ID_KEY) ??
      currentProject.id;
    const idbActiveRecord = records.find((r) => r.id === activeId);
    const localSummary = readIndex().find((s) => s.id === activeId);
    let restoredActive: GameProject | null = null;
    if (idbActiveRecord) {
      const hasLocalCopy = Boolean(window.localStorage.getItem(`${PROJECT_ITEM_PREFIX}${activeId}`));
      if (!hasLocalCopy || !localSummary || idbActiveRecord.updatedAtIso > localSummary.updatedAtIso) {
        restoredActive = hydrateProject(idbActiveRecord.project);
      }
    }
    return { activeProject: restoredActive, summaries: mergedSummaries };
  } catch {
    return { activeProject: null, summaries: listSavedProjects() };
  }
}

export function deleteProjectFromLibrary(projectId: string): ProjectSummary[] {
  if (typeof window === 'undefined') return [];
  idbProjectMemoryCache.delete(projectId);
  if (isIndexedDbAvailable()) {
    void idbDeleteProject(projectId);
  }
  try {
    window.localStorage.removeItem(`${PROJECT_ITEM_PREFIX}${projectId}`);
    window.localStorage.removeItem(`${SAVES_STORAGE_PREFIX}${projectId}`);
    window.localStorage.removeItem(`${CHECKPOINTS_STORAGE_PREFIX}${projectId}`);
    window.localStorage.removeItem(`${AUTOSAVE_STORAGE_PREFIX}${projectId}`);
    const next = readIndex().filter((p) => p.id !== projectId);
    writeIndex(next);
    return next;
  } catch {
    return readIndex();
  }
}

export function cloneProjectWithNewId(source: GameProject, newTitle?: string): GameProject {
  const cloned = JSON.parse(JSON.stringify(source)) as GameProject;
  const suffix = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  cloned.id = `proj_${suffix}`;
  cloned.title = (newTitle ?? `${source.title} (Copy)`).trim() || `${source.title} (Copy)`;
  return cloned;
}

export function duplicateProjectInLibrary(projectId: string, fallbackSource?: GameProject): GameProject | null {
  const source = loadProjectById(projectId) ?? (fallbackSource?.id === projectId ? fallbackSource : null);
  if (!source) return null;
  const copy = cloneProjectWithNewId(source);
  persistProject(copy);
  return copy;
}

export function renameProjectInLibrary(projectId: string, newTitle: string): ProjectSummary[] {
  const trimmed = newTitle.trim();
  if (!trimmed) return readIndex();
  if (typeof window === 'undefined') return [];
  try {
    const existing = loadProjectById(projectId);
    const updatedAtIso = new Date().toISOString();
    if (existing) {
      const updated: GameProject = { ...existing, title: trimmed };
      idbProjectMemoryCache.set(projectId, updated);
      if (isIndexedDbAvailable()) {
        void idbPutProject(updated, {
          id: updated.id,
          title: updated.title,
          author: updated.author,
          sceneCount: updated.scenes.length,
          updatedAtIso,
        });
      }
      try {
        window.localStorage.setItem(`${PROJECT_ITEM_PREFIX}${projectId}`, JSON.stringify(updated));
        if (window.localStorage.getItem(ACTIVE_PROJECT_ID_KEY) === projectId) {
          window.localStorage.setItem(PROJECT_STORAGE_KEY, JSON.stringify(updated));
        }
      } catch {
        // Large project lives in IndexedDB
      }
    }
    const nextIndex = readIndex().map((p) =>
      p.id === projectId ? { ...p, title: trimmed, updatedAtIso } : p,
    );
    writeIndex(nextIndex);
    return nextIndex;
  } catch {
    return readIndex();
  }
}

export function createPlaytestCheckpoint(
  name: string,
  state: GameRuntimeState,
  project: GameProject,
): PlaytestCheckpoint {
  const scene = project.scenes.find((s) => s.id === state.currentSceneId);
  const sceneName = scene?.name ?? state.currentSceneId;
  const moneyNum = Number(state.data.variables.money ?? 0);
  const unlockedCount = Object.keys(state.unlockedAchievements ?? {}).length;
  const trimmedName = name.trim() || `${sceneName} (${state.currentDateIso})`;
  return {
    id: `chk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name: trimmedName,
    createdAtIso: new Date().toISOString(),
    sceneId: state.currentSceneId,
    sceneName,
    inGameDateIso: state.currentDateIso,
    summary: `${formatMoney(moneyNum, project.monetaryConfig)} · ${state.currentDateIso}${
      unlockedCount > 0 ? ` · ${unlockedCount} unlocked` : ''
    }`,
    state: JSON.parse(JSON.stringify(state)) as GameRuntimeState,
  };
}

export function loadPlaytestCheckpoints(projectId: string): PlaytestCheckpoint[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(`${CHECKPOINTS_STORAGE_PREFIX}${projectId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as PlaytestCheckpoint[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePlaytestCheckpoint(projectId: string, checkpoint: PlaytestCheckpoint): PlaytestCheckpoint[] {
  const existing = loadPlaytestCheckpoints(projectId);
  const next = [checkpoint, ...existing.filter((c) => c.id !== checkpoint.id)].slice(0, 24);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(`${CHECKPOINTS_STORAGE_PREFIX}${projectId}`, JSON.stringify(next));
    } catch {
      // ignore storage quota overflow
    }
  }
  return next;
}

export function deletePlaytestCheckpoint(projectId: string, checkpointId: string): PlaytestCheckpoint[] {
  const next = loadPlaytestCheckpoints(projectId).filter((c) => c.id !== checkpointId);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(`${CHECKPOINTS_STORAGE_PREFIX}${projectId}`, JSON.stringify(next));
    } catch {
      // ignore storage quota overflow
    }
  }
  return next;
}

export function loadSavedProject(): GameProject {
  if (typeof window === 'undefined') return createDefaultProject();
  try {
    const activeId = window.localStorage.getItem(ACTIVE_PROJECT_ID_KEY);
    if (activeId) {
      const fromLibrary = loadProjectById(activeId);
      if (fromLibrary) return fromLibrary;
    }
    const raw = window.localStorage.getItem(PROJECT_STORAGE_KEY);
    if (!raw) {
      const starter = createDefaultProject();
      persistProject(starter);
      return starter;
    }
    const hydrated = hydrateProject(JSON.parse(raw) as Partial<GameProject>);
    persistProject(hydrated);
    return hydrated;
  } catch {
    return createDefaultProject();
  }
}

export function createSeedSaveSlot(project: GameProject): SaveSlot {
  const state = createInitialRuntimeState(project);
  state.currentSceneId = project.scenes.find((s) => s.id === 'scene_home')?.id ?? project.startSceneId;
  state.data.variables.money = 1_480_000_000;
  state.data.dictionaries.playerProfile = {
    name: 'Jordan Reyes',
    dob: '1997-08-14',
    agencyName: 'Northstar Creative',
    groupName: 'Nova Pulse',
    role: 'Executive Producer',
    bio: '',
  };

  const sampleMembers = (state.data.arrays.scoutMembers ?? []).slice(0, 2);
  state.data.arrays.playerGroup = JSON.parse(JSON.stringify(sampleMembers));
  const dir: Record<string, Record<string, unknown>> = {};
  for (const m of sampleMembers) {
    if (m.id) dir[String(m.id)] = JSON.parse(JSON.stringify(m));
  }
  state.data.dictionaries.memberDirectory = dir;
  if (sampleMembers[0]?.id) {
    state.data.variables.selectedMemberId = String(sampleMembers[0].id);
  }

  return {
    slotId: 1,
    savedAtIso: new Date().toISOString(),
    title: 'Northstar Creative · Nova Pulse',
    subtitle: `Jordan Reyes · ${sampleMembers.length} items · ${formatMoney(1_480_000_000, project.monetaryConfig)}`,
    inGameDateIso: getTodayIsoDate(),
    state,
  };
}

function getSavesStorageKey(project: GameProject): string {
  return `${SAVES_STORAGE_PREFIX}${project.id}`;
}

function shouldSeedDemoSave(project: GameProject): boolean {
  return project.scenes.some((s) => s.id === 'scene_home') && Array.isArray(project.data.arrays.scoutMembers);
}

export function loadSaveSlots(project: GameProject): Array<SaveSlot | null> {
  const empty: Array<SaveSlot | null> = Array.from({ length: MAX_SAVE_SLOTS }, () => null);
  const seedIfApplicable = () => {
    if (shouldSeedDemoSave(project)) {
      empty[0] = createSeedSaveSlot(project);
    }
    return empty;
  };
  if (typeof window === 'undefined') {
    return seedIfApplicable();
  }

  const key = getSavesStorageKey(project);
  try {
    let raw = window.localStorage.getItem(key);
    // One-time migration from legacy unscoped save key only for the default starter project
    if (!raw && shouldSeedDemoSave(project)) {
      raw = window.localStorage.getItem(SAVES_STORAGE_KEY);
    }
    if (!raw) {
      const seeded = seedIfApplicable();
      window.localStorage.setItem(key, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as Array<SaveSlot | null>;
    if (!Array.isArray(parsed)) {
      return seedIfApplicable();
    }
    return Array.from({ length: MAX_SAVE_SLOTS }, (_, i) => parsed[i] ?? null);
  } catch {
    return seedIfApplicable();
  }
}

export function writeSaveSlot(
  slotId: number,
  state: GameRuntimeState,
  project: GameProject,
): Array<SaveSlot | null> {
  const slots = loadSaveSlots(project);
  const idx = slotId - 1;
  if (idx < 0 || idx >= MAX_SAVE_SLOTS) return slots;

  const profile = state.data.dictionaries.playerProfile ?? {};
  const titleParts = [profile.agencyName, profile.groupName].filter(Boolean);
  const title = titleParts.length > 0 ? titleParts.join(' · ') : project.title;
  const moneyNum = Number(state.data.variables.money ?? 0);
  const subtitle = `${profile.name || 'Player'} · ${formatMoney(moneyNum, project.monetaryConfig)}`;

  slots[idx] = {
    slotId,
    savedAtIso: new Date().toISOString(),
    title,
    subtitle,
    inGameDateIso: state.currentDateIso,
    state: JSON.parse(JSON.stringify(state)) as GameRuntimeState,
  };

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(getSavesStorageKey(project), JSON.stringify(slots));
    } catch {
      // ignore quota error
    }
  }
  return slots;
}

export function writeAutoSaveSlot(state: GameRuntimeState, project: GameProject): SaveSlot {
  const moneyNum = Number(state.data.variables.money ?? 0);
  const slot: SaveSlot = {
    slotId: 0,
    savedAtIso: new Date().toISOString(),
    title: `${project.title} (Auto-Save)`,
    subtitle: formatMoney(moneyNum, project.monetaryConfig),
    inGameDateIso: state.currentDateIso,
    state: JSON.parse(JSON.stringify(state)) as GameRuntimeState,
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(`${AUTOSAVE_STORAGE_PREFIX}${project.id}`, JSON.stringify(slot));
    } catch {
      // ignore
    }
  }
  return slot;
}

export function loadAutoSaveSlot(project: GameProject): SaveSlot | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(`${AUTOSAVE_STORAGE_PREFIX}${project.id}`);
    return raw ? (JSON.parse(raw) as SaveSlot) : null;
  } catch {
    return null;
  }
}

export function deleteSaveSlot(slotId: number, project: GameProject): Array<SaveSlot | null> {
  const slots = loadSaveSlots(project);
  const idx = slotId - 1;
  if (idx >= 0 && idx < MAX_SAVE_SLOTS) {
    slots[idx] = null;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(getSavesStorageKey(project), JSON.stringify(slots));
      } catch {
        // ignore
      }
    }
  }
  return slots;
}

export function clearAutoSaveSlot(project: GameProject): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(`${AUTOSAVE_STORAGE_PREFIX}${project.id}`);
    } catch {
      // ignore
    }
  }
}

export function exportSaveSlotsJson(slots: Array<SaveSlot | null>, project: GameProject): string {
  return JSON.stringify(
    {
      format: 'stagecraft_saves_v1',
      projectId: project.id,
      projectTitle: project.title,
      exportedAtIso: new Date().toISOString(),
      slots,
    },
    null,
    2,
  );
}

export function importSaveSlotsJson(
  rawText: string,
  project: GameProject,
): { ok: true; slots: Array<SaveSlot | null> } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawText) as { slots?: Array<SaveSlot | null> } | Array<SaveSlot | null>;
    const arr = Array.isArray(parsed) ? parsed : parsed?.slots;
    if (!Array.isArray(arr)) {
      return { ok: false, error: 'Invalid save backup file. Expected an OTG Click Game Maker save JSON.' };
    }
    const normalized = Array.from({ length: MAX_SAVE_SLOTS }, (_, i) => {
      const s = arr[i];
      if (!s || typeof s !== 'object' || !s.state) return null;
      return { ...s, slotId: i + 1 } as SaveSlot;
    });
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(getSavesStorageKey(project), JSON.stringify(normalized));
      } catch {
        // ignore quota error
      }
    }
    return { ok: true, slots: normalized };
  } catch {
    return { ok: false, error: 'Could not read save backup JSON. Make sure the file is valid JSON.' };
  }
}

export function exportProjectJson(project: GameProject): string {
  return JSON.stringify(
    {
      format: 'stagecraft_project_v1',
      exportedAtIso: new Date().toISOString(),
      project,
    },
    null,
    2,
  );
}

export function parseImportedProjectJson(
  rawText: string,
): { ok: true; project: GameProject } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawText) as { project?: Partial<GameProject> } & Partial<GameProject>;
    const candidate = parsed?.project && Array.isArray(parsed.project.scenes) ? parsed.project : parsed;
    if (!candidate || !Array.isArray(candidate.scenes) || candidate.scenes.length === 0 || !candidate.data) {
      return { ok: false, error: 'Invalid project file. Expected an OTG Click Game Maker project .json backup.' };
    }
    const hydrated = hydrateProject({
      ...candidate,
      id: candidate.id || `proj_${Date.now().toString(36)}`,
    });
    return { ok: true, project: hydrated };
  } catch {
    return { ok: false, error: 'Could not parse JSON file. Ensure it is a valid OTG Click Game Maker project export.' };
  }
}
