import { isContainerWidget } from './types';
import type { GameProject, SceneWidget, WidgetPrefab } from './types';

export function flattenWidgets(widgets: SceneWidget[]): SceneWidget[] {
  const result: SceneWidget[] = [];
  const walk = (list: SceneWidget[]) => {
    for (const w of list) {
      result.push(w);
      if (w.children && w.children.length > 0) {
        walk(w.children);
      }
    }
  };
  walk(widgets);
  return result;
}

export function resolvePrefabWidget(
  widget: SceneWidget,
  prefabs: WidgetPrefab[] = [],
  depth = 0,
): SceneWidget {
  if (depth > 4) return widget;
  if (widget.type === 'prefab_instance' && widget.props.prefabId) {
    const found = prefabs.find((p) => p.id === widget.props.prefabId);
    if (found) {
      const cloned = JSON.parse(JSON.stringify(found.rootWidget)) as SceneWidget;
      cloned.props = {
        ...cloned.props,
        prefabId: widget.props.prefabId,
      };
      (cloned as SceneWidget & { prefabInstanceId?: string }).prefabInstanceId = widget.id;
      const resolved = resolvePrefabWidget(cloned, prefabs, depth + 1);
      (resolved as SceneWidget & { prefabInstanceId?: string }).prefabInstanceId = widget.id;
      return resolved;
    }
  }
  if (widget.children && widget.children.length > 0) {
    return {
      ...widget,
      children: widget.children.map((c) => resolvePrefabWidget(c, prefabs, depth + 1)),
    };
  }
  return widget;
}

export function resolveSceneWidgetsWithPrefabs(
  widgets: SceneWidget[],
  prefabs: WidgetPrefab[] = [],
): SceneWidget[] {
  return widgets.map((w) => resolvePrefabWidget(w, prefabs, 0));
}

export function getMatchingWidgetIdsForNode(
  widget: SceneWidget,
  prefabs: WidgetPrefab[] = [],
): string[] {
  const ids = new Set<string>([widget.id]);
  const instId = (widget as SceneWidget & { prefabInstanceId?: string }).prefabInstanceId;
  if (instId) ids.add(instId);
  if (widget.type === 'prefab_instance' && widget.props.prefabId) {
    const resolved = resolvePrefabWidget(widget, prefabs, 0);
    for (const fw of flattenWidgets([resolved])) {
      ids.add(fw.id);
    }
  }
  return Array.from(ids);
}

export function findWidgetById(widgets: SceneWidget[], id: string): SceneWidget | null {
  for (const w of widgets) {
    if (w.id === id) return w;
    if (w.children) {
      const found = findWidgetById(w.children, id);
      if (found) return found;
    }
  }
  return null;
}

export function isDescendantWidget(
  widgets: SceneWidget[],
  ancestorId: string,
  targetId: string,
): boolean {
  const ancestor = findWidgetById(widgets, ancestorId);
  if (!ancestor || !ancestor.children) return false;
  return findWidgetById(ancestor.children, targetId) !== null;
}

export function insertWidgetIntoTree(
  widgets: SceneWidget[],
  newWidget: SceneWidget,
  parentId?: string | null,
): SceneWidget[] {
  if (!parentId) {
    return [...widgets, newWidget];
  }
  return widgets.map((w) => {
    if (w.id === parentId && isContainerWidget(w.type)) {
      return {
        ...w,
        children: [...(w.children ?? []), newWidget],
      };
    }
    if (w.children) {
      return {
        ...w,
        children: insertWidgetIntoTree(w.children, newWidget, parentId),
      };
    }
    return w;
  });
}

export function updateWidgetInTree(
  widgets: SceneWidget[],
  widgetId: string,
  updater: (widget: SceneWidget) => SceneWidget,
): SceneWidget[] {
  return widgets.map((w) => {
    if (w.id === widgetId) {
      return updater(w);
    }
    if (w.children) {
      return {
        ...w,
        children: updateWidgetInTree(w.children, widgetId, updater),
      };
    }
    return w;
  });
}

export function removeWidgetFromTree(widgets: SceneWidget[], widgetId: string): SceneWidget[] {
  return widgets
    .filter((w) => w.id !== widgetId)
    .map((w) => (w.children ? { ...w, children: removeWidgetFromTree(w.children, widgetId) } : w));
}

export function moveWidgetInTree(
  widgets: SceneWidget[],
  widgetId: string,
  direction: -1 | 1,
): SceneWidget[] {
  const idx = widgets.findIndex((w) => w.id === widgetId);
  if (idx !== -1) {
    const nextIdx = idx + direction;
    if (nextIdx < 0 || nextIdx >= widgets.length) return widgets;
    const copy = [...widgets];
    const [item] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, item);
    return copy;
  }

  return widgets.map((w) =>
    w.children ? { ...w, children: moveWidgetInTree(w.children, widgetId, direction) } : w,
  );
}

/**
 * Pure Drag-and-Drop tree repositioning:
 * - mode 'inside': drops draggedId as the last child of targetId (must be a container)
 * - mode 'before' | 'after': inserts draggedId immediately before/after targetId at targetId's level
 * Guards against dropping an item onto itself or into its own descendants.
 */
export function moveWidgetByDrag(
  widgets: SceneWidget[],
  draggedId: string,
  targetId: string,
  mode: 'before' | 'after' | 'inside',
): SceneWidget[] {
  if (!draggedId || !targetId || draggedId === targetId) return widgets;
  if (isDescendantWidget(widgets, draggedId, targetId)) return widgets;

  const draggedNode = findWidgetById(widgets, draggedId);
  if (!draggedNode) return widgets;

  const targetNode = findWidgetById(widgets, targetId);
  if (!targetNode) return widgets;
  if (mode === 'inside' && !isContainerWidget(targetNode.type)) {
    mode = 'after';
  }

  const stripped = removeWidgetFromTree(widgets, draggedId);

  if (mode === 'inside') {
    return insertWidgetIntoTree(stripped, draggedNode, targetId);
  }

  const insertRelative = (list: SceneWidget[]): SceneWidget[] => {
    const idx = list.findIndex((w) => w.id === targetId);
    if (idx !== -1) {
      const copy = [...list];
      const pos = mode === 'before' ? idx : idx + 1;
      copy.splice(pos, 0, draggedNode);
      return copy;
    }
    return list.map((w) => (w.children ? { ...w, children: insertRelative(w.children) } : w));
  };

  return insertRelative(stripped);
}

export function cloneWidgetTreeWithNewIds(node: SceneWidget, appendCopySuffix = false): SceneWidget {
  const cloneInner = (item: SceneWidget, isRoot: boolean): SceneWidget => ({
    ...JSON.parse(JSON.stringify(item)),
    id: `w_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name: isRoot && appendCopySuffix ? `${item.name} Copy` : item.name,
    children: item.children ? item.children.map((c) => cloneInner(c, false)) : undefined,
  });
  return cloneInner(node, true);
}

export function duplicateWidgetInTree(widgets: SceneWidget[], widgetId: string): SceneWidget[] {
  const idx = widgets.findIndex((w) => w.id === widgetId);
  if (idx !== -1) {
    const copy = [...widgets];
    copy.splice(idx + 1, 0, cloneWidgetTreeWithNewIds(widgets[idx], true));
    return copy;
  }

  return widgets.map((w) =>
    w.children ? { ...w, children: duplicateWidgetInTree(w.children, widgetId) } : w,
  );
}

// ============================================================
// Interactive Scene Flow Graph Analyzer (Pure)
// ============================================================

export interface SceneFlowEdge {
  fromSceneId: string;
  toSceneId: string;
  label: string;
  isGlobal?: boolean;
}

export interface SceneFlowNode {
  sceneId: string;
  name: string;
  isStart: boolean;
  incomingCount: number;
  outgoingCount: number;
  unreachable: boolean;
  deadEnd: boolean;
  eventCount: number;
  widgetCount: number;
}

export function computeSceneFlowGraph(project: GameProject): {
  nodes: SceneFlowNode[];
  edges: SceneFlowEdge[];
} {
  const sceneIds = new Set(project.scenes.map((s) => s.id));
  const edges: SceneFlowEdge[] = [];
  const edgeKeys = new Set<string>();

  const addEdge = (fromSceneId: string, toSceneId: string, label: string, isGlobal = false) => {
    if (!sceneIds.has(toSceneId)) return;
    const key = `${fromSceneId}->${toSceneId}:${isGlobal ? 'g' : 's'}`;
    if (edgeKeys.has(key)) return;
    edgeKeys.add(key);
    edges.push({ fromSceneId, toSceneId, label, isGlobal });
  };

  for (const scene of project.scenes) {
    for (const ev of scene.events) {
      const allActions = [...ev.actions, ...(ev.elseActions ?? [])];
      for (const act of allActions) {
        if ((act.type === 'go_to_scene' || act.type === 'reset_game' || act.type === 'load_slot' || act.type === 'load_auto_save') && act.targetSceneId) {
          addEdge(scene.id, act.targetSceneId, ev.name);
        }
      }
    }
    const flat = flattenWidgets(scene.widgets);
    for (const w of flat) {
      if (w.type === 'save_slots' && w.props.afterLoadSceneId) {
        addEdge(scene.id, w.props.afterLoadSceneId, 'Load Save Slot');
      }
      if ((w.type === 'data_list' || w.type === 'item_grid') && w.props.clickNavigateSceneId) {
        addEdge(scene.id, w.props.clickNavigateSceneId, `${w.name} Click`);
      }
    }
  }

  // Global event navigation links
  const globalTargets = new Set<string>();
  for (const ev of project.globalEvents ?? []) {
    if (!ev.enabled) continue;
    for (const act of [...ev.actions, ...(ev.elseActions ?? [])]) {
      if ((act.type === 'go_to_scene' || act.type === 'reset_game') && act.targetSceneId) {
        globalTargets.add(act.targetSceneId);
      }
    }
  }

  // BFS from startSceneId to detect unreachable scenes
  const reachable = new Set<string>();
  const queue: string[] = [];
  if (sceneIds.has(project.startSceneId)) {
    reachable.add(project.startSceneId);
    queue.push(project.startSceneId);
  }
  for (const gt of globalTargets) {
    if (sceneIds.has(gt) && !reachable.has(gt)) {
      reachable.add(gt);
      queue.push(gt);
    }
  }
  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const e of edges) {
      if (e.fromSceneId === cur && !reachable.has(e.toSceneId)) {
        reachable.add(e.toSceneId);
        queue.push(e.toSceneId);
      }
    }
  }

  const nodes: SceneFlowNode[] = project.scenes.map((scene) => {
    const incomingCount =
      edges.filter((e) => e.toSceneId === scene.id).length + (globalTargets.has(scene.id) ? 1 : 0);
    const outgoingCount = edges.filter((e) => e.fromSceneId === scene.id).length;
    const isStart = scene.id === project.startSceneId;
    return {
      sceneId: scene.id,
      name: scene.name,
      isStart,
      incomingCount,
      outgoingCount,
      unreachable: !isStart && !reachable.has(scene.id),
      deadEnd: outgoingCount === 0 && globalTargets.size === 0,
      eventCount: scene.events.length,
      widgetCount: flattenWidgets(scene.widgets).length,
    };
  });

  return { nodes, edges };
}
