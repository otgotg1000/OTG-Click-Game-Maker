import { computeSceneFlowGraph, flattenWidgets } from './treeUtils';
import type { EventAction, GameProject } from './types';

export type HealthSeverity = 'error' | 'warning' | 'info';

export interface ProjectHealthIssue {
  id: string;
  severity: HealthSeverity;
  category: 'Scenes' | 'Events' | 'Assets' | 'Dialogue' | 'Localization' | 'Prefabs';
  title: string;
  detail: string;
  sceneId?: string;
  widgetId?: string;
  targetTab?: 'scenes' | 'data' | 'audio' | 'systems';
  targetCenterMode?: 'layout' | 'events' | 'global_events' | 'dialogue_tree';
}

export interface ProjectHealthReport {
  checkedAtIso: string;
  errorCount: number;
  warningCount: number;
  infoCount: number;
  issues: ProjectHealthIssue[];
}

function collectLocalizationTokens(text: string | undefined, bucket: Set<string>): void {
  if (!text) return;
  const regex = /\{\{\s*t:([^}\s]+)\s*\}\}/g;
  let match: RegExpExecArray | null = regex.exec(text);
  while (match) {
    if (match[1]) bucket.add(match[1].trim());
    match = regex.exec(text);
  }
}

function collectAssetRefs(text: string | undefined, bucket: Set<string>): void {
  if (!text) return;
  const trimmed = text.trim();
  if (trimmed.startsWith('asset:')) {
    bucket.add(trimmed.slice(6).trim());
  }
  const regex = /\{\{\s*asset:([^}\s]+)\s*\}\}/g;
  let match: RegExpExecArray | null = regex.exec(text);
  while (match) {
    if (match[1]) bucket.add(match[1].trim());
    match = regex.exec(text);
  }
}

export function validateGameProject(project: GameProject): ProjectHealthReport {
  const issues: ProjectHealthIssue[] = [];
  let seq = 1;
  const push = (
    severity: HealthSeverity,
    category: ProjectHealthIssue['category'],
    title: string,
    detail: string,
    sceneId?: string,
    extra?: {
      widgetId?: string;
      targetTab?: ProjectHealthIssue['targetTab'];
      targetCenterMode?: ProjectHealthIssue['targetCenterMode'];
    },
  ) => {
    issues.push({
      id: `chk_${seq++}`,
      severity,
      category,
      title,
      detail,
      sceneId,
      widgetId: extra?.widgetId,
      targetTab: extra?.targetTab ?? (sceneId ? 'scenes' : undefined),
      targetCenterMode: extra?.targetCenterMode,
    });
  };

  const sceneIds = new Set(project.scenes.map((s) => s.id));
  const trackIds = new Set(project.audioTracks.map((t) => t.id));
  const assetIds = new Set((project.imageAssets ?? []).map((a) => a.id));
  const prefabIds = new Set((project.prefabs ?? []).map((p) => p.id));
  const scriptMap = new Map((project.dialogueScripts ?? []).map((s) => [s.id, s]));
  const achievementIds = new Set((project.achievements ?? []).map((a) => a.id));

  // 1. Start Scene check
  if (!sceneIds.has(project.startSceneId)) {
    push(
      'error',
      'Scenes',
      'Start scene is missing',
      `Configured startSceneId "${project.startSceneId}" does not match any existing scene.`,
    );
  }

  // 2. Scene Flow / Reachability check
  const flow = computeSceneFlowGraph(project);
  for (const node of flow.nodes) {
    if (node.unreachable) {
      push(
        'warning',
        'Scenes',
        `Unreachable scene: "${node.name}"`,
        'No button, event, or dialogue script transitions to this scene from the Start Scene.',
        node.sceneId,
      );
    }
  }

  // 3. Per-scene widgets, BGM, assets, prefabs, localization tokens
  const usedLocKeys = new Set<string>();

  const checkActions = (actions: EventAction[] | undefined, ownerLabel: string, sceneId?: string) => {
    const mode = sceneId ? 'events' : 'global_events';
    for (const act of actions ?? []) {
      if (
        act.type === 'go_to_scene' &&
        act.targetSceneId &&
        act.targetSceneId !== '__prev_scene__' &&
        act.targetSceneId !== '__next_scene__' &&
        !sceneIds.has(act.targetSceneId)
      ) {
        push(
          'error',
          'Events',
          'Broken scene transition link',
          `${ownerLabel} jumps to missing scene "${act.targetSceneId}".`,
          sceneId,
          { targetTab: 'scenes', targetCenterMode: mode },
        );
      }
      if (act.type === 'play_audio' && act.trackId && !trackIds.has(act.trackId)) {
        push(
          'warning',
          'Assets',
          'Missing audio track reference',
          `${ownerLabel} plays missing audio track "${act.trackId}".`,
          sceneId,
          { targetTab: 'scenes', targetCenterMode: mode },
        );
      }
      if (act.type === 'play_sfx' && act.sfxTrackId && !trackIds.has(act.sfxTrackId)) {
        push(
          'warning',
          'Assets',
          'Missing SFX track reference',
          `${ownerLabel} references missing SFX track "${act.sfxTrackId}".`,
          sceneId,
          { targetTab: 'scenes', targetCenterMode: mode },
        );
      }
      if (act.type === 'unlock_achievement' && act.achievementId && !achievementIds.has(act.achievementId)) {
        push(
          'warning',
          'Events',
          'Missing achievement reference',
          `${ownerLabel} tries to unlock unknown achievement "${act.achievementId}".`,
          sceneId,
          { targetTab: 'scenes', targetCenterMode: mode },
        );
      }
      if (act.type === 'start_dialogue' && act.scriptId && !scriptMap.has(act.scriptId)) {
        push(
          'error',
          'Dialogue',
          'Missing dialogue script reference',
          `${ownerLabel} starts unknown dialogue script "${act.scriptId}".`,
          sceneId,
          { targetTab: 'scenes', targetCenterMode: mode },
        );
      }
      collectLocalizationTokens(act.messageExpr, usedLocKeys);
      collectLocalizationTokens(act.toastTitle, usedLocKeys);
      collectLocalizationTokens(act.toastSubtitle, usedLocKeys);
      collectLocalizationTokens(act.floatingTextExpr, usedLocKeys);
    }
  };

  for (const scene of project.scenes) {
    if (scene.widgets.length === 0) {
      push(
        'info',
        'Scenes',
        `Empty scene: "${scene.name}"`,
        'This scene currently has no widgets placed on the canvas.',
        scene.id,
      );
    }
    if (scene.bgmTrackId && !trackIds.has(scene.bgmTrackId)) {
      push(
        'warning',
        'Assets',
        `Missing scene BGM in "${scene.name}"`,
        `Scene background song "${scene.bgmTrackId}" was deleted from Media & Assets.`,
        scene.id,
      );
    }

    const flat = flattenWidgets(scene.widgets);
    for (const w of flat) {
      if (w.type === 'prefab_instance' && (!w.props.prefabId || !prefabIds.has(w.props.prefabId))) {
        push(
          'error',
          'Prefabs',
          `Broken prefab instance in "${scene.name}"`,
          `Widget "${w.name}" points to missing prefab "${w.props.prefabId || '(none)'}".`,
          scene.id,
          { widgetId: w.id, targetTab: 'scenes', targetCenterMode: 'layout' },
        );
      }
      if (w.type === 'dialogue_runner' && (!w.props.scriptId || !scriptMap.has(w.props.scriptId))) {
        push(
          'error',
          'Dialogue',
          `Missing Dialogue Script on "${w.name}"`,
          `Dialogue Runner in "${scene.name}" references missing script "${w.props.scriptId || '(none)'}".`,
          scene.id,
          { widgetId: w.id, targetTab: 'scenes', targetCenterMode: 'layout' },
        );
      }

      const refAssets = new Set<string>();
      collectAssetRefs(w.props.imageUrl, refAssets);
      collectAssetRefs(w.props.stageBgUrl, refAssets);
      for (const slot of w.props.stageSlots ?? []) {
        for (const exprUrl of Object.values(slot.expressions ?? {})) {
          collectAssetRefs(exprUrl, refAssets);
        }
      }
      for (const aid of refAssets) {
        if (!assetIds.has(aid)) {
          push(
            'warning',
            'Assets',
            `Missing image asset "asset:${aid}"`,
            `Referenced by "${w.name}" in scene "${scene.name}".`,
            scene.id,
            { widgetId: w.id, targetTab: 'scenes', targetCenterMode: 'layout' },
          );
        }
      }

      collectLocalizationTokens(w.props.text, usedLocKeys);
      collectLocalizationTokens(w.props.label, usedLocKeys);
      collectLocalizationTokens(w.props.fieldLabel, usedLocKeys);
      collectLocalizationTokens(w.props.chartTitle, usedLocKeys);
      for (const opt of w.props.choiceOptions ?? []) {
        collectLocalizationTokens(opt.label, usedLocKeys);
      }
    }

    for (const ev of scene.events) {
      checkActions(ev.actions, `Scene "${scene.name}" → Event "${ev.name}"`, scene.id);
      checkActions(ev.elseActions, `Scene "${scene.name}" → Event "${ev.name}" (ELSE)`, scene.id);
    }
  }

  for (const gev of project.globalEvents ?? []) {
    checkActions(gev.actions, `Global Event "${gev.name}"`);
    checkActions(gev.elseActions, `Global Event "${gev.name}" (ELSE)`);
  }

  // 4. Dialogue Scripts internal integrity
  for (const script of project.dialogueScripts ?? []) {
    const nodeIds = new Set(script.nodes.map((n) => n.id));
    if (script.nodes.length === 0) {
      push('warning', 'Dialogue', `Empty dialogue script "${script.name}"`, 'Add at least one dialogue node.', undefined, {
        targetTab: 'scenes',
        targetCenterMode: 'dialogue_tree',
      });
      continue;
    }
    if (!nodeIds.has(script.startNodeId)) {
      push(
        'error',
        'Dialogue',
        `Broken start node in "${script.name}"`,
        `Start node "${script.startNodeId}" does not exist in this script.`,
        undefined,
        { targetTab: 'scenes', targetCenterMode: 'dialogue_tree' },
      );
    }
    for (const node of script.nodes) {
      collectLocalizationTokens(node.text, usedLocKeys);
      if (node.nextNodeId && !nodeIds.has(node.nextNodeId)) {
        push(
          'error',
          'Dialogue',
          `Broken next-node link in "${script.name}"`,
          `Node "${node.id}" points to missing node "${node.nextNodeId}".`,
          undefined,
          { targetTab: 'scenes', targetCenterMode: 'dialogue_tree' },
        );
      }
      if (node.endSceneId && !sceneIds.has(node.endSceneId)) {
        push(
          'error',
          'Dialogue',
          `Broken end-scene link in "${script.name}"`,
          `Node "${node.id}" jumps to missing scene "${node.endSceneId}".`,
          undefined,
          { targetTab: 'scenes', targetCenterMode: 'dialogue_tree' },
        );
      }
      for (const ch of node.choices ?? []) {
        collectLocalizationTokens(ch.label, usedLocKeys);
        if (ch.nextNodeId && !nodeIds.has(ch.nextNodeId)) {
          push(
            'error',
            'Dialogue',
            `Broken choice link in "${script.name}"`,
            `Choice "${ch.label}" points to missing node "${ch.nextNodeId}".`,
            undefined,
            { targetTab: 'scenes', targetCenterMode: 'dialogue_tree' },
          );
        }
      }
    }
  }

  // 5. Localization missing keys or untranslated cells
  const loc = project.localization;
  const entries = loc?.entries ?? {};
  const languages = loc?.languages ?? [];
  for (const key of usedLocKeys) {
    if (!entries[key]) {
      push(
        'warning',
        'Localization',
        `Undefined translation key "{{t:${key}}}"`,
        'This token is used in a scene or event, but has no row in the Localization Table.',
      );
    } else {
      for (const lang of languages) {
        if (!entries[key][lang.code] || entries[key][lang.code].trim() === '') {
          push(
            'info',
            'Localization',
            `Missing ${lang.label} translation for "${key}"`,
            `Players using ${lang.label} will fall back to the default language.`,
          );
        }
      }
    }
  }

  return {
    checkedAtIso: new Date().toISOString(),
    errorCount: issues.filter((i) => i.severity === 'error').length,
    warningCount: issues.filter((i) => i.severity === 'warning').length,
    infoCount: issues.filter((i) => i.severity === 'info').length,
    issues,
  };
}
