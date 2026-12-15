import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Database,
  Globe,
  Layers,
  MessageSquare,
  Search,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { flattenWidgets } from '../engine/treeUtils';
import type { GameProject } from '../engine/types';

export interface QuickSearchTarget {
  kind: 'scene' | 'widget' | 'scene_event' | 'global_event' | 'dialogue' | 'data' | 'achievement';
  id: string;
  label: string;
  subtitle: string;
  sceneId?: string;
  widgetId?: string;
}

interface QuickSearchModalProps {
  project: GameProject;
  onClose: () => void;
  onJump: (target: QuickSearchTarget) => void;
}

export function QuickSearchModal({ project, onClose, onJump }: QuickSearchModalProps) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'scene' | 'widget' | 'event' | 'data'>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const allItems = useMemo<Array<QuickSearchTarget & { keywords: string }>>(() => {
    const list: Array<QuickSearchTarget & { keywords: string }> = [];

    for (const sc of project.scenes) {
      list.push({
        kind: 'scene',
        id: `sc:${sc.id}`,
        label: sc.name,
        subtitle: `Scene · ${sc.widgets.length} top widgets · ${sc.events.length} events`,
        sceneId: sc.id,
        keywords: `${sc.id} ${sc.name} scene`,
      });

      const flat = flattenWidgets(sc.widgets);
      for (const w of flat) {
        const extraTokens = [
          w.id,
          w.type,
          w.props.text,
          w.props.label,
          w.props.fieldLabel,
          w.props.bindPath,
          w.props.dataSource,
          w.props.valueExpr,
        ]
          .filter(Boolean)
          .join(' ');
        list.push({
          kind: 'widget',
          id: `w:${sc.id}:${w.id}`,
          label: w.name,
          subtitle: `Widget (${w.type}) in ${sc.name}`,
          sceneId: sc.id,
          widgetId: w.id,
          keywords: `${w.name} ${sc.name} ${extraTokens}`,
        });
      }

      for (const ev of sc.events) {
        const actionTokens = ev.actions.map((a) => `${a.type} ${a.targetPath ?? ''} ${a.arrayName ?? ''}`).join(' ');
        list.push({
          kind: 'scene_event',
          id: `ev:${sc.id}:${ev.id}`,
          label: ev.name,
          subtitle: `Event (${ev.trigger.type}) in ${sc.name}`,
          sceneId: sc.id,
          keywords: `${ev.name} ${ev.trigger.type} ${sc.name} ${actionTokens}`,
        });
      }
    }

    for (const gev of project.globalEvents ?? []) {
      const actionTokens = gev.actions.map((a) => `${a.type} ${a.targetPath ?? ''} ${a.arrayName ?? ''}`).join(' ');
      list.push({
        kind: 'global_event',
        id: `gev:${gev.id}`,
        label: gev.name,
        subtitle: `Global Event (${gev.trigger.type})`,
        keywords: `${gev.name} ${gev.trigger.type} global ${actionTokens}`,
      });
    }

    for (const dlg of project.dialogueScripts ?? []) {
      list.push({
        kind: 'dialogue',
        id: `dlg:${dlg.id}`,
        label: dlg.name,
        subtitle: `Branching Dialogue Script (${dlg.nodes.length} nodes)`,
        keywords: `${dlg.id} ${dlg.name} dialogue`,
      });
    }

    for (const [k, v] of Object.entries(project.data.variables)) {
      list.push({
        kind: 'data',
        id: `var:${k}`,
        label: `variables.${k}`,
        subtitle: `Variable · current value: ${String(v)}`,
        keywords: `${k} variables.${k} ${String(v)}`,
      });
    }

    for (const [k, arr] of Object.entries(project.data.arrays)) {
      list.push({
        kind: 'data',
        id: `arr:${k}`,
        label: `arrays.${k}`,
        subtitle: `Data Array · ${arr.length} rows`,
        keywords: `${k} arrays.${k} array table list`,
      });
    }

    for (const [k, dict] of Object.entries(project.data.dictionaries)) {
      list.push({
        kind: 'data',
        id: `dict:${k}`,
        label: `dictionaries.${k}`,
        subtitle: `Dictionary · ${Object.keys(dict).length} entries`,
        keywords: `${k} dictionaries.${k} dictionary`,
      });
    }

    for (const ach of project.achievements ?? []) {
      list.push({
        kind: 'achievement',
        id: `ach:${ach.id}`,
        label: ach.title,
        subtitle: `${ach.category === 'quest' ? 'Quest' : 'Achievement'} · ${ach.description}`,
        keywords: `${ach.id} ${ach.title} ${ach.description} achievement quest`,
      });
    }

    return list;
  }, [project]);

  const filtered = useMemo(() => {
    const byCategory = allItems.filter((item) => {
      if (categoryFilter === 'all') return true;
      if (categoryFilter === 'scene') return item.kind === 'scene';
      if (categoryFilter === 'widget') return item.kind === 'widget';
      if (categoryFilter === 'event') return item.kind === 'scene_event' || item.kind === 'global_event';
      if (categoryFilter === 'data') return item.kind === 'data';
      return true;
    });
    const q = query.trim().toLowerCase();
    if (!q) return byCategory.slice(0, 32);
    const terms = q.split(/\s+/).filter(Boolean);
    return byCategory
      .filter((item) => {
        const hay = `${item.label} ${item.subtitle} ${item.keywords}`.toLowerCase();
        return terms.every((t) => hay.includes(t));
      })
      .slice(0, 40);
  }, [allItems, query, categoryFilter]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, categoryFilter]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0,
      );
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      onJump(filtered[activeIndex]);
    }
  };

  const renderIcon = (kind: QuickSearchTarget['kind']) => {
    switch (kind) {
      case 'scene':
        return <Layers className="h-4 w-4 text-blue-600" aria-hidden="true" />;
      case 'widget':
        return <Box className="h-4 w-4 text-slate-600 dark:text-slate-400" aria-hidden="true" />;
      case 'scene_event':
        return <Zap className="h-4 w-4 text-amber-600" aria-hidden="true" />;
      case 'global_event':
        return <Globe className="h-4 w-4 text-indigo-600" aria-hidden="true" />;
      case 'dialogue':
        return <MessageSquare className="h-4 w-4 text-emerald-600" aria-hidden="true" />;
      case 'data':
        return <Database className="h-4 w-4 text-violet-600" aria-hidden="true" />;
      case 'achievement':
        return <Trophy className="h-4 w-4 text-amber-500" aria-hidden="true" />;
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick Search Studio"
      data-testid="studio-quick-find-modal"
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-start justify-center pt-[10vh] px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
          <Search className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            data-testid="studio-quick-find-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to any scene, widget, event, dialogue script, variable, or array..."
            className="flex-1 text-sm bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          <span className="text-[10px] font-mono text-slate-400 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-800">
            ESC
          </span>
          <button
            type="button"
            aria-label="Close Quick Search"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex items-center gap-1.5 overflow-x-auto">
          {(
            [
              ['all', 'All'],
              ['scene', 'Scenes'],
              ['widget', 'Widgets'],
              ['event', 'Events'],
              ['data', 'Data'],
            ] as const
          ).map(([catId, catLabel]) => {
            const active = categoryFilter === catId;
            return (
              <button
                key={catId}
                type="button"
                data-testid={`quick-find-filter-${catId}`}
                onClick={() => setCategoryFilter(catId)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer shrink-0 ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                {catLabel}
              </button>
            );
          })}
        </div>

        <div className="max-h-[400px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
              No matching scenes, widgets, events, or variables for “{query}”.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`quick-find-item-${idx}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => onJump(item)}
                  className={`w-full px-4 py-2.5 flex items-center gap-3 text-left transition-colors cursor-pointer ${
                    selected ? 'bg-blue-50 dark:bg-blue-950/60 text-slate-900 dark:text-slate-100' : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="shrink-0">{renderIcon(item.kind)}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold truncate">{item.label}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{item.subtitle}</div>
                  </div>
                  {selected && (
                    <span className="text-[10px] font-mono text-blue-600 shrink-0">Enter ↵</span>
                  )}
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>Use ↑↓ arrows and Enter to jump directly</span>
          <span className="font-mono tabular-nums">{filtered.length} / {allItems.length} items</span>
        </div>
      </div>
    </div>
  );
}
