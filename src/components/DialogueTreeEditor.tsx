import {
  AlertTriangle,
  ArrowRight,
  Copy,
  Eye,
  GitBranch,
  LayoutGrid,
  MessageSquare,
  Network,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  computeDialogueGraph,
  createInitialRuntimeState,
  duplicateDialogueScriptWithNewIds,
  resolveTemplateString,
} from '../engine/logic';
import type { DialogueChoiceNode, DialogueNode, DialogueScript, GameProject } from '../engine/types';
import { InsertVariableButton } from './InsertVariableButton';

interface DialogueTreeEditorProps {
  project: GameProject;
  onUpdateProject: (updater: (prev: GameProject) => GameProject) => void;
}

function getExpressionAccent(expression?: string): {
  badgeClass: string;
  glowClass: string;
  label: string;
} {
  switch (expression) {
    case 'happy':
      return {
        badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        glowClass: 'ring-emerald-400/50',
        label: 'Happy',
      };
    case 'surprised':
      return {
        badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        glowClass: 'ring-amber-400/50',
        label: 'Surprised',
      };
    case 'serious':
      return {
        badgeClass: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
        glowClass: 'ring-blue-400/50',
        label: 'Serious',
      };
    case 'sad':
      return {
        badgeClass: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
        glowClass: 'ring-indigo-400/50',
        label: 'Sad',
      };
    default:
      return {
        badgeClass: 'bg-slate-500/25 text-slate-200 border-slate-500/40',
        glowClass: 'ring-slate-400/40',
        label: expression || 'Neutral',
      };
  }
}

export function DialogueTreeEditor({ project, onUpdateProject }: DialogueTreeEditorProps) {
  const scripts = project.dialogueScripts ?? [];
  const [selectedScriptId, setSelectedScriptId] = useState<string>(scripts[0]?.id ?? '');
  const [viewMode, setViewMode] = useState<'flow' | 'cards'>('flow');
  const [confirmDeleteScript, setConfirmDeleteScript] = useState(false);
  const activeScript = useMemo(
    () => scripts.find((s) => s.id === selectedScriptId) ?? scripts[0] ?? null,
    [scripts, selectedScriptId],
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string>(activeScript?.startNodeId ?? '');
  const activeNode = useMemo(
    () =>
      activeScript?.nodes.find((n) => n.id === selectedNodeId) ??
      activeScript?.nodes[0] ??
      null,
    [activeScript, selectedNodeId],
  );

  const previewRuntimeState = useMemo(() => createInitialRuntimeState(project), [project]);
  const graph = useMemo(() => computeDialogueGraph(activeScript), [activeScript]);
  const graphNodeById = useMemo(
    () => new Map(graph.nodes.map((gn) => [gn.node.id, gn])),
    [graph.nodes],
  );

  const updateScript = (scriptId: string, updater: (s: DialogueScript) => DialogueScript) => {
    onUpdateProject((prev) => ({
      ...prev,
      dialogueScripts: (prev.dialogueScripts ?? []).map((s) => (s.id === scriptId ? updater(s) : s)),
    }));
  };

  const handleCreateScript = () => {
    const newId = `dlg_${Date.now().toString(36)}`;
    const firstNodeId = `n_${Date.now().toString(36)}_1`;
    const nextScript: DialogueScript = {
      id: newId,
      name: `Conversation ${(scripts.length || 0) + 1}`,
      startNodeId: firstNodeId,
      nodes: [
        {
          id: firstNodeId,
          speaker: 'Character',
          portraitUrl: project.imageAssets?.[0]?.id ? `asset:${project.imageAssets[0].id}` : '',
          expression: 'neutral',
          text: 'Hello! Write your dialogue line here and add branching choices below.',
          choices: [],
        },
      ],
    };
    onUpdateProject((prev) => ({
      ...prev,
      dialogueScripts: [...(prev.dialogueScripts ?? []), nextScript],
    }));
    setSelectedScriptId(newId);
    setSelectedNodeId(firstNodeId);
  };

  const handleDuplicateScript = () => {
    if (!activeScript) return;
    let seq = 1;
    const makeId = (prefix: string) =>
      `${prefix}_${Date.now().toString(36)}_${seq++}_${Math.random().toString(36).slice(2, 5)}`;
    const cloned = duplicateDialogueScriptWithNewIds(
      activeScript,
      scripts.map((s) => s.id),
      makeId,
    );
    onUpdateProject((prev) => ({
      ...prev,
      dialogueScripts: [...(prev.dialogueScripts ?? []), cloned],
    }));
    setSelectedScriptId(cloned.id);
    setSelectedNodeId(cloned.startNodeId);
    setConfirmDeleteScript(false);
  };

  const handleDeleteScript = (scriptId: string) => {
    const remaining = scripts.filter((s) => s.id !== scriptId);
    onUpdateProject((prev) => ({
      ...prev,
      dialogueScripts: remaining,
    }));
    setConfirmDeleteScript(false);
    if (selectedScriptId === scriptId) {
      setSelectedScriptId(remaining[0]?.id ?? '');
      setSelectedNodeId(remaining[0]?.startNodeId ?? '');
    }
  };

  const handleAddNode = () => {
    if (!activeScript) return;
    const nid = `n_${Date.now().toString(36)}_${activeScript.nodes.length + 1}`;
    const newNode: DialogueNode = {
      id: nid,
      speaker: activeNode?.speaker || 'Speaker',
      portraitUrl: activeNode?.portraitUrl || '',
      expression: 'neutral',
      text: 'Next line of dialogue...',
      choices: [],
    };
    updateScript(activeScript.id, (s) => ({
      ...s,
      startNodeId: s.startNodeId || nid,
      nodes: [...s.nodes, newNode],
    }));
    setSelectedNodeId(nid);
  };

  const handleUpdateNode = (nodeId: string, patch: Partial<DialogueNode>) => {
    if (!activeScript) return;
    updateScript(activeScript.id, (s) => ({
      ...s,
      nodes: s.nodes.map((n) => (n.id === nodeId ? { ...n, ...patch } : n)),
    }));
  };

  const handleDeleteNode = (nodeId: string) => {
    if (!activeScript || activeScript.nodes.length <= 1) return;
    const remaining = activeScript.nodes.filter((n) => n.id !== nodeId);
    updateScript(activeScript.id, (s) => ({
      ...s,
      startNodeId: s.startNodeId === nodeId ? remaining[0]?.id ?? '' : s.startNodeId,
      nodes: remaining.map((n) => ({
        ...n,
        nextNodeId: n.nextNodeId === nodeId ? undefined : n.nextNodeId,
        choices: (n.choices ?? []).map((c) => (c.nextNodeId === nodeId ? { ...c, nextNodeId: undefined } : c)),
      })),
    }));
    if (selectedNodeId === nodeId) {
      setSelectedNodeId(remaining[0]?.id ?? '');
    }
  };

  const handleAddChoice = () => {
    if (!activeScript || !activeNode) return;
    const newChoice: DialogueChoiceNode = {
      id: `ch_${Date.now().toString(36)}`,
      label: 'New player response...',
      nextNodeId: activeScript.nodes.find((n) => n.id !== activeNode.id)?.id ?? '',
    };
    handleUpdateNode(activeNode.id, {
      choices: [...(activeNode.choices ?? []), newChoice],
    });
  };

  const handleUpdateChoice = (choiceId: string, patch: Partial<DialogueChoiceNode>) => {
    if (!activeNode) return;
    handleUpdateNode(activeNode.id, {
      choices: (activeNode.choices ?? []).map((c) => (c.id === choiceId ? { ...c, ...patch } : c)),
    });
  };

  const handleDeleteChoice = (choiceId: string) => {
    if (!activeNode) return;
    handleUpdateNode(activeNode.id, {
      choices: (activeNode.choices ?? []).filter((c) => c.id !== choiceId),
    });
  };

  const resolveThumbUrl = (url?: string): string => {
    if (!url) return '';
    if (url.startsWith('asset:')) {
      const aid = url.slice(6).trim();
      return (project.imageAssets ?? []).find((a) => a.id === aid)?.dataUrl ?? '';
    }
    return url;
  };

  const activePreviewThumb = activeNode ? resolveThumbUrl(activeNode.portraitUrl) : '';
  const activeExprStyle = getExpressionAccent(activeNode?.expression);
  const resolvedPreviewText = activeNode
    ? resolveTemplateString(activeNode.text || '(Empty dialogue line)', previewRuntimeState, project)
    : '';

  return (
    <div className="flex-1 min-h-0 flex flex-col lg:flex-row bg-slate-50 dark:bg-slate-950 overflow-hidden">
      {/* Left: Scripts List + Visual Flow Map / Cards */}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden border-r border-slate-200 dark:border-slate-800">
        {/* Top Script Selector Bar */}
        <div className="px-4 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <GitBranch className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <span className="text-xs font-bold text-slate-900 dark:text-slate-100">Dialogue Script:</span>
            <select
              aria-label="Select dialogue script"
              value={activeScript?.id ?? ''}
              onChange={(e) => {
                const next = scripts.find((s) => s.id === e.target.value);
                setSelectedScriptId(e.target.value);
                setSelectedNodeId(next?.startNodeId ?? next?.nodes[0]?.id ?? '');
              }}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              {scripts.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.nodes.length} nodes)
                </option>
              ))}
            </select>
            {activeScript && (
              <input
                type="text"
                aria-label="Rename dialogue script"
                value={activeScript.name}
                onChange={(e) => updateScript(activeScript.id, (s) => ({ ...s, name: e.target.value }))}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 w-44"
              />
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* View Toggle: Visual Flow Map vs Cards */}
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5">
              <button
                type="button"
                data-testid="dialogue-view-flow"
                onClick={() => setViewMode('flow')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === 'flow'
                    ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Network className="h-3.5 w-3.5" aria-hidden="true" />
                Visual Flow Map
              </button>
              <button
                type="button"
                data-testid="dialogue-view-cards"
                onClick={() => setViewMode('cards')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === 'cards'
                    ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                Cards
              </button>
            </div>

            <button
              type="button"
              onClick={handleCreateScript}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              New Script
            </button>
            {activeScript && (
              <button
                type="button"
                data-testid="dialogue-duplicate-script"
                onClick={handleDuplicateScript}
                title="Duplicate this dialogue script"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Duplicate
              </button>
            )}
            {activeScript && (
              <button
                type="button"
                onClick={handleAddNode}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Node
              </button>
            )}
            {activeScript && scripts.length > 1 && (
              confirmDeleteScript ? (
                <div
                  data-testid="dialogue-delete-confirm"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/60 px-2 py-1 text-[11px]"
                >
                  <span className="font-semibold text-red-700 dark:text-red-300">Delete script?</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteScript(activeScript.id)}
                    className="px-2 py-0.5 rounded bg-red-600 text-white font-semibold hover:bg-red-700 cursor-pointer"
                  >
                    Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteScript(false)}
                    className="px-2 py-0.5 rounded border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  data-testid="dialogue-delete-script"
                  aria-label={`Delete script ${activeScript.name}`}
                  onClick={() => setConfirmDeleteScript(true)}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-red-600 hover:border-red-200 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )
            )}
          </div>
        </div>

        {/* Main Left Area: Visual Flow Map OR Card Grid */}
        <div className="flex-1 overflow-auto p-5 space-y-3">
          {!activeScript ? (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center space-y-2">
              <MessageSquare className="h-8 w-8 text-slate-400 mx-auto" aria-hidden="true" />
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">No Dialogue Scripts Yet</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Create a branching conversation script, then drop a <strong>Branching Dialogue Player</strong> widget into any scene.
              </p>
            </div>
          ) : viewMode === 'flow' ? (
            <div className="space-y-3">
              {/* Flow Legend & Reachability Banner */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2 text-[11px] text-slate-600 dark:text-slate-300">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                    Choice Branch
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    Linear Next
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                    Loop / Back-Link
                  </span>
                </div>
                {graph.unreachableCount > 0 ? (
                  <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300 font-semibold">
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    {graph.unreachableCount} unreachable {graph.unreachableCount === 1 ? 'node' : 'nodes'}
                  </span>
                ) : (
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                    All {graph.nodes.length} nodes connected from Start
                  </span>
                )}
              </div>

              {/* Interactive SVG + Node Canvas */}
              <div
                data-testid="dialogue-flow-map"
                className="relative overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900/70"
                style={{
                  backgroundImage:
                    'radial-gradient(circle, rgba(148,163,184,0.22) 1px, transparent 1px)',
                  backgroundSize: '20px 20px',
                }}
              >
                <div
                  className="relative"
                  style={{ width: `${graph.width}px`, height: `${graph.height}px` }}
                >
                  {/* SVG Edges */}
                  <svg
                    width={graph.width}
                    height={graph.height}
                    className="absolute inset-0 pointer-events-none"
                    aria-hidden="true"
                  >
                    <defs>
                      <marker
                        id="dlg-arrow-choice"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="6"
                        markerHeight="6"
                        orient="auto-start-reverse"
                      >
                        <path d="M 0 1 L 10 5 L 0 9 z" fill="#3b82f6" />
                      </marker>
                      <marker
                        id="dlg-arrow-next"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="6"
                        markerHeight="6"
                        orient="auto-start-reverse"
                      >
                        <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
                      </marker>
                      <marker
                        id="dlg-arrow-loop"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="6"
                        markerHeight="6"
                        orient="auto-start-reverse"
                      >
                        <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
                      </marker>
                    </defs>

                    {graph.edges.map((edge, idx) => {
                      const from = graphNodeById.get(edge.fromId);
                      const to = graphNodeById.get(edge.toId);
                      if (!from || !to) return null;

                      const isSelectedEdge =
                        activeNode?.id === edge.fromId || activeNode?.id === edge.toId;
                      const stroke = edge.isBackEdge
                        ? '#f59e0b'
                        : edge.kind === 'choice'
                          ? '#3b82f6'
                          : '#10b981';
                      const marker = edge.isBackEdge
                        ? 'url(#dlg-arrow-loop)'
                        : edge.kind === 'choice'
                          ? 'url(#dlg-arrow-choice)'
                          : 'url(#dlg-arrow-next)';

                      // Slight vertical fan offset when multiple choices leave the same node
                      const siblingEdges = graph.edges.filter((e) => e.fromId === edge.fromId);
                      const sibIdx = siblingEdges.findIndex((e) => e.id === edge.id);
                      const offsetY =
                        siblingEdges.length > 1
                          ? (sibIdx - (siblingEdges.length - 1) / 2) * 16
                          : 0;

                      const x1 = from.x + from.width;
                      const y1 = from.y + from.height / 2 + offsetY;
                      const x2 = to.x;
                      const y2 = to.y + to.height / 2;

                      let pathD: string;
                      let labelX: number;
                      let labelY: number;

                      if (edge.isBackEdge) {
                        const arcLift = 42 + (idx % 3) * 16;
                        const topY = Math.min(from.y, to.y) - arcLift;
                        pathD = `M ${from.x + from.width / 2} ${from.y} C ${from.x + from.width / 2} ${topY}, ${to.x + to.width / 2} ${topY}, ${to.x + to.width / 2} ${to.y}`;
                        labelX = (from.x + to.x + from.width) / 2;
                        labelY = topY + 10;
                      } else {
                        const dx = Math.max(44, (x2 - x1) * 0.48);
                        pathD = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
                        labelX = (x1 + x2) / 2;
                        labelY = (y1 + y2) / 2 - 6;
                      }

                      const shortLabel =
                        edge.label.length > 16 ? `${edge.label.slice(0, 15)}…` : edge.label;
                      const pillWidth = Math.min(120, Math.max(44, shortLabel.length * 6.2 + 16));

                      return (
                        <g key={edge.id} opacity={isSelectedEdge ? 1 : 0.78}>
                          <path
                            d={pathD}
                            fill="none"
                            stroke={stroke}
                            strokeWidth={isSelectedEdge ? 2.5 : 1.75}
                            strokeDasharray={edge.isBackEdge ? '5 4' : undefined}
                            markerEnd={marker}
                          />
                          <rect
                            x={labelX - pillWidth / 2}
                            y={labelY - 10}
                            width={pillWidth}
                            height={18}
                            rx={5}
                            fill="#0f172a"
                            fillOpacity={0.94}
                            stroke={stroke}
                            strokeWidth={0.9}
                          />
                          <text
                            x={labelX}
                            y={labelY + 2}
                            textAnchor="middle"
                            fontSize="9.5"
                            fontWeight="600"
                            fill="#f8fafc"
                          >
                            {shortLabel}
                          </text>
                        </g>
                      );
                    })}
                  </svg>

                  {/* Interactive Positioned Node Cards */}
                  {graph.nodes.map((gn) => {
                    const { node } = gn;
                    const isSelected = activeNode?.id === node.id;
                    const thumb = resolveThumbUrl(node.portraitUrl);
                    const targetScene = node.endSceneId
                      ? project.scenes.find((s) => s.id === node.endSceneId)
                      : null;

                    return (
                      <div
                        key={node.id}
                        role="button"
                        tabIndex={0}
                        data-testid={`flow-node-${node.id}`}
                        onClick={() => setSelectedNodeId(node.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') setSelectedNodeId(node.id);
                        }}
                        style={{
                          left: `${gn.x}px`,
                          top: `${gn.y}px`,
                          width: `${gn.width}px`,
                          height: `${gn.height}px`,
                        }}
                        className={`absolute rounded-xl border p-3 bg-white dark:bg-slate-900 shadow-sm transition-all cursor-pointer flex flex-col justify-between overflow-hidden ${
                          isSelected
                            ? 'border-blue-500 ring-2 ring-blue-500/40 shadow-md z-10'
                            : !gn.reachable
                              ? 'border-amber-500/80 dark:border-amber-500/70 hover:border-amber-400'
                              : 'border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            {thumb ? (
                              <img
                                src={thumb}
                                alt={node.speaker}
                                className="h-8 w-8 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                              />
                            ) : (
                              <div className="h-8 w-8 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[11px] font-bold text-slate-500 dark:text-slate-400 shrink-0">
                                {(node.speaker || 'N').slice(0, 1).toUpperCase()}
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="flex items-center gap-1 flex-wrap">
                                <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate max-w-[100px]">
                                  {node.speaker || 'Narrator'}
                                </span>
                                {gn.isStart && (
                                  <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-blue-600 text-white">
                                    Start
                                  </span>
                                )}
                                {!gn.reachable && (
                                  <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/40">
                                    Unreachable
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] font-mono text-slate-400 truncate">
                                {node.expression || 'neutral'} · {node.id}
                              </div>
                            </div>
                          </div>
                        </div>

                        <p className="text-[11px] text-slate-700 dark:text-slate-300 line-clamp-2 leading-snug">
                          {node.text || '(Empty dialogue line)'}
                        </p>

                        <div className="flex items-center justify-between gap-1 text-[10px] font-medium pt-1 border-t border-slate-100 dark:border-slate-800">
                          {(node.choices ?? []).length > 0 ? (
                            <span className="text-blue-600 dark:text-blue-400 font-semibold">
                              {(node.choices ?? []).length} branching{' '}
                              {(node.choices ?? []).length === 1 ? 'choice' : 'choices'}
                            </span>
                          ) : targetScene ? (
                            <span className="text-emerald-600 dark:text-emerald-400 truncate">
                              → Scene: {targetScene.name}
                            </span>
                          ) : node.nextNodeId ? (
                            <span className="text-emerald-600 dark:text-emerald-400">
                              → Auto-continue
                            </span>
                          ) : (
                            <span className="text-slate-400">End node</span>
                          )}
                          <span className="font-mono text-[9px] text-slate-400 tabular-nums">
                            L{gn.level + 1}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/50 px-3.5 py-2.5 text-xs text-blue-900 dark:text-blue-100">
                Drop a <strong>Branching Dialogue Player</strong> widget onto any scene and pick{' '}
                <code className="font-mono font-semibold">{activeScript.name}</code> to play this conversation tree automatically—zero manual event wiring needed.
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {activeScript.nodes.map((node, index) => {
                  const isStart = activeScript.startNodeId === node.id;
                  const isSelected = activeNode?.id === node.id;
                  const thumb = resolveThumbUrl(node.portraitUrl);
                  return (
                    <div
                      key={node.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedNodeId(node.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') setSelectedNodeId(node.id);
                      }}
                      className={`rounded-xl border p-4 bg-white dark:bg-slate-900 transition-all cursor-pointer space-y-2.5 ${
                        isSelected
                          ? 'border-blue-600 ring-2 ring-blue-500/30 shadow-sm'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {thumb ? (
                            <img
                              src={thumb}
                              alt={node.speaker}
                              className="h-9 w-9 rounded-lg object-cover border border-slate-200 dark:border-slate-800 shrink-0"
                            />
                          ) : (
                            <div className="h-9 w-9 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-xs font-bold text-slate-500 dark:text-slate-400 shrink-0">
                              {index + 1}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                                {node.speaker || 'Narrator'}
                              </span>
                              {node.expression && (
                                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                                  ({node.expression})
                                </span>
                              )}
                              {isStart && (
                                <span className="text-[10px] font-bold uppercase tracking-wide text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 rounded px-1.5 py-0.5">
                                  Start
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] font-mono text-slate-400">{node.id}</div>
                          </div>
                        </div>
                        {activeScript.nodes.length > 1 && (
                          <button
                            type="button"
                            aria-label={`Delete dialogue node ${node.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteNode(node.id);
                            }}
                            className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>

                      <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-3 leading-relaxed">
                        {node.text || '(Empty dialogue line)'}
                      </p>

                      {/* Branching summary */}
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1 text-[11px]">
                        {(node.choices ?? []).length > 0 ? (
                          (node.choices ?? []).map((ch) => {
                            const target = activeScript.nodes.find((x) => x.id === ch.nextNodeId);
                            return (
                              <div key={ch.id} className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-400">
                                <span className="truncate font-medium">• {ch.label}</span>
                                <span className="inline-flex items-center gap-1 text-[10px] font-mono text-blue-700 dark:text-blue-300 shrink-0">
                                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                                  {target ? target.speaker : ch.nextNodeId ? ch.nextNodeId : 'End'}
                                </span>
                              </div>
                            );
                          })
                        ) : node.nextNodeId ? (
                          <div className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-300 font-medium">
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                            Next: {activeScript.nodes.find((x) => x.id === node.nextNodeId)?.id ?? node.nextNodeId}
                          </div>
                        ) : node.endSceneId ? (
                          <div className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-medium">
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                            End &amp; Go to Scene:{' '}
                            {project.scenes.find((s) => s.id === node.endSceneId)?.name ?? node.endSceneId}
                          </div>
                        ) : (
                          <div className="text-slate-400">End of conversation</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Right: Live Portrait Preview + Node Inspector */}
      <aside className="w-full lg:w-[376px] shrink-0 bg-white dark:bg-slate-900 overflow-y-auto p-4 space-y-4">
        {!activeScript || !activeNode ? (
          <div className="text-xs text-slate-500 dark:text-slate-400 p-4 text-center">
            Select a dialogue node to edit its speaker, portrait, text, and branching choices.
          </div>
        ) : (
          <>
            {/* Live Portrait & Expression Preview Card */}
            <div
              data-testid="dialogue-live-preview"
              className="rounded-xl border border-slate-700/80 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 p-3.5 text-slate-100 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <Eye className="h-3 w-3 text-blue-400" aria-hidden="true" />
                  Live Stage Preview
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-semibold ${activeExprStyle.badgeClass}`}
                >
                  <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                  {activeExprStyle.label}
                </span>
              </div>

              <div className="flex items-start gap-3">
                {activePreviewThumb ? (
                  <img
                    src={activePreviewThumb}
                    alt={activeNode.speaker || 'Speaker portrait'}
                    className={`h-16 w-16 rounded-xl object-cover ring-2 shrink-0 bg-slate-800 ${activeExprStyle.glowClass}`}
                  />
                ) : (
                  <div
                    className={`h-16 w-16 rounded-xl bg-slate-800 ring-2 flex items-center justify-center text-lg font-bold text-slate-400 shrink-0 ${activeExprStyle.glowClass}`}
                  >
                    {(activeNode.speaker || 'N').slice(0, 1).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="text-xs font-bold text-blue-300 truncate">
                    {activeNode.speaker || 'Narrator'}
                  </div>
                  <p className="text-[11px] leading-relaxed text-slate-200 line-clamp-4">
                    {resolvedPreviewText}
                  </p>
                </div>
              </div>

              {(activeNode.choices ?? []).length > 0 && (
                <div className="space-y-1 pt-2 border-t border-slate-800">
                  {(activeNode.choices ?? []).slice(0, 3).map((ch) => (
                    <div
                      key={ch.id}
                      className="rounded-lg border border-blue-500/35 bg-blue-950/50 px-2.5 py-1 text-[10px] font-medium text-blue-200 truncate"
                    >
                      ▸ {ch.label}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
              <div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">Edit Dialogue Node</h3>
                <div className="text-[11px] font-mono text-slate-400">{activeNode.id}</div>
              </div>
              {activeScript.startNodeId !== activeNode.id && (
                <button
                  type="button"
                  onClick={() => updateScript(activeScript.id, (s) => ({ ...s, startNodeId: activeNode.id }))}
                  className="px-2.5 py-1 rounded-md border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 text-[11px] font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 cursor-pointer"
                >
                  Set as Start
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Speaker Name</label>
                <input
                  type="text"
                  value={activeNode.speaker}
                  onChange={(e) => handleUpdateNode(activeNode.id, { speaker: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Expression Tag</label>
                <select
                  aria-label="Expression Tag"
                  value={activeNode.expression ?? 'neutral'}
                  onChange={(e) => handleUpdateNode(activeNode.id, { expression: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-2.5 py-1.5"
                >
                  <option value="neutral">neutral</option>
                  <option value="happy">happy</option>
                  <option value="surprised">surprised</option>
                  <option value="serious">serious</option>
                  <option value="sad">sad</option>
                </select>
              </div>
            </div>

            <div className="text-xs space-y-1.5">
              <label className="block font-semibold text-slate-700 dark:text-slate-300">Speaker Portrait Image</label>
              <select
                value={activeNode.portraitUrl?.startsWith('asset:') ? activeNode.portraitUrl : ''}
                onChange={(e) => {
                  if (e.target.value) handleUpdateNode(activeNode.id, { portraitUrl: e.target.value });
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-2.5 py-1.5"
              >
                <option value="">Pick from Media Assets…</option>
                {(project.imageAssets ?? []).map((a) => (
                  <option key={a.id} value={`asset:${a.id}`}>
                    {a.name} ({a.category})
                  </option>
                ))}
              </select>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={activeNode.portraitUrl ?? ''}
                  onChange={(e) => handleUpdateNode(activeNode.id, { portraitUrl: e.target.value })}
                  placeholder="asset:ast_hana or image URL"
                  className="flex-1 min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-2.5 py-1.5 font-mono text-[11px]"
                />
                {activeNode.portraitUrl?.trim() && (
                  <button
                    type="button"
                    data-testid="dialogue-portrait-clear"
                    aria-label="Clear speaker portrait"
                    title="Clear speaker portrait"
                    onClick={() => handleUpdateNode(activeNode.id, { portraitUrl: '' })}
                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/50 text-[11px] font-semibold cursor-pointer shrink-0"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div className="text-xs">
              <div className="flex items-center justify-between gap-2 mb-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Dialogue Text</label>
                <InsertVariableButton
                  project={project}
                  onInsert={(token) =>
                    handleUpdateNode(activeNode.id, {
                      text: `${activeNode.text ?? ''}${activeNode.text && !activeNode.text.endsWith(' ') ? ' ' : ''}${token}`,
                    })
                  }
                />
              </div>
              <textarea
                rows={4}
                value={activeNode.text}
                onChange={(e) => handleUpdateNode(activeNode.id, { text: e.target.value })}
                placeholder="Write line... supports {{variables.name}} and {{t:key}}"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-2.5 py-2 leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 gap-2.5 text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Auto-Continue Next Node (when no choices)
                </label>
                <select
                  value={activeNode.nextNodeId ?? ''}
                  onChange={(e) => handleUpdateNode(activeNode.id, { nextNodeId: e.target.value || undefined })}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-2.5 py-1.5"
                >
                  <option value="">None (End Conversation)</option>
                  {activeScript.nodes
                    .filter((n) => n.id !== activeNode.id)
                    .map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.id} — {n.speaker}: {n.text.slice(0, 28)}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Go to Scene When Finished (Optional)
                </label>
                <select
                  value={activeNode.endSceneId ?? ''}
                  onChange={(e) => handleUpdateNode(activeNode.id, { endSceneId: e.target.value || undefined })}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-2.5 py-1.5"
                >
                  <option value="">Stay on Current Scene</option>
                  {project.scenes.map((sc) => (
                    <option key={sc.id} value={sc.id}>
                      {sc.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Branching Choices */}
            <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Branching Choices ({(activeNode.choices ?? []).length})
                </span>
                <button
                  type="button"
                  onClick={handleAddChoice}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-600 text-white text-[11px] font-semibold hover:bg-blue-500 cursor-pointer"
                >
                  <Plus className="h-3 w-3" aria-hidden="true" />
                  Add Choice
                </button>
              </div>

              {(activeNode.choices ?? []).map((ch) => (
                <div
                  key={ch.id}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 p-2.5 space-y-2 text-xs"
                >
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={ch.label}
                      onChange={(e) => handleUpdateChoice(ch.id, { label: e.target.value })}
                      placeholder="Choice button label"
                      className="flex-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-2 py-1 text-xs"
                    />
                    <button
                      type="button"
                      aria-label={`Delete choice ${ch.label}`}
                      onClick={() => handleDeleteChoice(ch.id)}
                      className="p-1 text-slate-400 hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                      Jump to Dialogue Node
                    </label>
                    <select
                      value={ch.nextNodeId ?? ''}
                      onChange={(e) => handleUpdateChoice(ch.id, { nextNodeId: e.target.value || undefined })}
                      className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-2 py-1 text-[11px]"
                    >
                      <option value="">End Conversation</option>
                      {activeScript.nodes.map((n) => (
                        <option key={n.id} value={n.id}>
                          {n.id} — {n.speaker}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      value={ch.addPath ?? ''}
                      onChange={(e) => handleUpdateChoice(ch.id, { addPath: e.target.value || undefined })}
                      placeholder="Add var (e.g. variables.money)"
                      className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-2 py-1 font-mono text-[10px]"
                    />
                    <input
                      type="number"
                      value={ch.addDelta ?? ''}
                      onChange={(e) =>
                        handleUpdateChoice(ch.id, {
                          addDelta: e.target.value === '' ? undefined : Number(e.target.value),
                        })
                      }
                      placeholder="Delta (+100)"
                      className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-2 py-1 font-mono text-[10px]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
