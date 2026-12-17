import { Braces, ChevronDown, Search } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { GameProject } from '../engine/types';

interface InsertVariableButtonProps {
  project: GameProject;
  onInsert: (token: string) => void;
  label?: string;
  mode?: 'template' | 'path';
  includeEventSyntax?: boolean;
  compact?: boolean;
  ariaLabel?: string;
  testId?: string;
}

interface VariableOption {
  group:
    | 'Shortcuts'
    | 'Calendar & Birthday'
    | 'Event Syntax'
    | 'Variables'
    | 'Dictionaries'
    | 'Array Counts'
    | 'Math & Functions'
    | 'Localization';
  label: string;
  token: string;
  preview?: string;
}

interface PopoverPos {
  left: number;
  top?: number;
  bottom?: number;
}

const POPOVER_WIDTH = 304;
const POPOVER_EST_HEIGHT = 320;

export function InsertVariableButton({
  project,
  onInsert,
  label = 'Insert Variable',
  mode = 'template',
  includeEventSyntax = false,
  compact = false,
  ariaLabel,
  testId = 'insert-variable-btn',
}: InsertVariableButtonProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [pos, setPos] = useState<PopoverPos | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const updatePosition = useCallback(() => {
    const btn = buttonRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const left = Math.max(12, Math.min(rect.right - POPOVER_WIDTH, vw - POPOVER_WIDTH - 12));
    const spaceBelow = vh - rect.bottom;
    const spaceAbove = rect.top;
    if (spaceBelow >= POPOVER_EST_HEIGHT || spaceBelow >= spaceAbove) {
      setPos({ left, top: Math.min(vh - 80, rect.bottom + 6) });
    } else {
      setPos({ left, bottom: Math.max(12, vh - rect.top + 6) });
    }
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      const inTrigger = rootRef.current?.contains(target);
      const inPopover = popoverRef.current?.contains(target);
      if (!inTrigger && !inPopover) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onScrollOrResize = () => updatePosition();
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScrollOrResize, true);
    window.addEventListener('resize', onScrollOrResize);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScrollOrResize, true);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [open, updatePosition]);

  const options = useMemo<VariableOption[]>(() => {
    const wrap = (rawPath: string) => (mode === 'path' ? rawPath : `{{${rawPath}}}`);
    const list: VariableOption[] = [];

    const firstDobArr =
      Object.entries(project.data.arrays ?? {}).find(([, rows]) =>
        Array.isArray(rows) && rows.some((r) => r && typeof r === 'object' && 'dob' in r),
      )?.[0] || Object.keys(project.data.arrays ?? {})[0] || 'members';

    if (mode === 'template') {
      list.push(
        { group: 'Shortcuts', label: 'Formatted Money', token: '{{money}}', preview: 'Currency' },
        { group: 'Shortcuts', label: 'In-Game Date', token: '{{date}}', preview: 'Calendar' },
        { group: 'Shortcuts', label: 'Calendar Month-Day (MM-DD)', token: '{{monthDay}}', preview: 'MM-DD' },
        { group: 'Shortcuts', label: 'Current Time', token: '{{time}}', preview: 'Clock' },
        { group: 'Shortcuts', label: 'Player Age (from DOB)', token: '{{playerAge}}', preview: 'Age' },
        { group: 'Shortcuts', label: `Today's Birthday Names (${firstDobArr})`, token: `{{birthdayNames(${firstDobArr})}}`, preview: 'Birthday' },
        { group: 'Shortcuts', label: `Today's Birthday Count (${firstDobArr})`, token: `{{birthdayCount(${firstDobArr})}}`, preview: 'Count' },
        { group: 'Shortcuts', label: 'Age from Any DOB Path', token: '{{age(dictionaries.playerProfile.dob)}}', preview: 'Age' },
      );
    } else {
      list.push(
        { group: 'Calendar & Birthday', label: 'Calendar Month-Day (MM-DD)', token: 'monthDay', preview: '04-18' },
        { group: 'Calendar & Birthday', label: 'Calendar Full ISO Date', token: 'isoDate', preview: 'YYYY-MM-DD' },
        { group: 'Calendar & Birthday', label: 'Calendar Month (1–12)', token: 'currentMonth', preview: 'Month' },
        { group: 'Calendar & Birthday', label: 'Calendar Day (1–31)', token: 'currentDay', preview: 'Day' },
        { group: 'Calendar & Birthday', label: 'Calendar Year', token: 'currentYear', preview: 'Year' },
        { group: 'Calendar & Birthday', label: `Birthday Count Today (${firstDobArr})`, token: `birthdayCount(${firstDobArr})`, preview: 'Count' },
      );
    }

    if (includeEventSyntax) {
      if (mode === 'path') {
        list.push(
          { group: 'Event Syntax', label: 'Clicked List Item (Whole Object)', token: '@clickedItem', preview: 'Object' },
          { group: 'Event Syntax', label: 'Clicked Item ID', token: '@clickedItem.id', preview: 'ID' },
          { group: 'Event Syntax', label: 'Clicked Item Name', token: '@clickedItem.name', preview: 'Text' },
          { group: 'Event Syntax', label: 'Input Field Value', token: '@inputValue', preview: 'Input' },
          { group: 'Event Syntax', label: 'Selected Choice Value', token: '@choiceValue', preview: 'Choice' },
          { group: 'Event Syntax', label: 'Selected Choice Label', token: '@choiceLabel', preview: 'Choice' },
          { group: 'Event Syntax', label: 'Clicked Hotspot ID', token: '@hotspotId', preview: 'Map' },
          { group: 'Event Syntax', label: 'Unlocked Achievement ID', token: '@achievementId', preview: 'Achievement' },
          { group: 'Event Syntax', label: 'Unlocked Achievement Title', token: '@achievementTitle', preview: 'Achievement' },
          { group: 'Event Syntax', label: 'Changed Variable Path', token: '@changedVar', preview: 'Var change' },
          { group: 'Event Syntax', label: 'Variable Previous Value', token: '@previousValue', preview: 'Var change' },
          { group: 'Event Syntax', label: 'Variable New Value', token: '@newValue', preview: 'Var change' },
          { group: 'Event Syntax', label: 'Loop Current Item', token: '@item', preview: 'Loop' },
        );
      } else {
        const firstDict = Object.keys(project.data.dictionaries ?? {})[0] || 'memberDirectory';
        list.push(
          { group: 'Event Syntax', label: 'Clicked Item Name', token: '{{@clickedItem.name}}', preview: 'List click' },
          { group: 'Event Syntax', label: 'Clicked Item ID', token: '{{@clickedItem.id}}', preview: 'List click' },
          { group: 'Event Syntax', label: 'Clicked Item Raw Ref', token: '@clickedItem.id', preview: 'Direct ref' },
          { group: 'Event Syntax', label: 'Clicked Item Object', token: '@clickedItem', preview: 'Copy item' },
          { group: 'Event Syntax', label: 'Input Value', token: '{{@inputValue}}', preview: 'Input change' },
          { group: 'Event Syntax', label: 'Choice Label', token: '{{@choiceLabel}}', preview: 'Choice click' },
          { group: 'Event Syntax', label: 'Choice Value', token: '{{@choiceValue}}', preview: 'Choice click' },
          { group: 'Event Syntax', label: 'Hotspot Label', token: '{{@hotspotLabel}}', preview: 'Image map' },
          { group: 'Event Syntax', label: 'Unlocked Achievement ID', token: '{{@achievementId}}', preview: 'Achievement' },
          { group: 'Event Syntax', label: 'Unlocked Achievement Title', token: '{{@achievementTitle}}', preview: 'Achievement' },
          { group: 'Event Syntax', label: 'Changed Variable Path', token: '{{@changedVar}}', preview: 'Var change' },
          { group: 'Event Syntax', label: 'Variable Previous Value', token: '{{@previousValue}}', preview: 'Var change' },
          { group: 'Event Syntax', label: 'Variable New Value', token: '{{@newValue}}', preview: 'Var change' },
          {
            group: 'Event Syntax',
            label: 'Dynamic Dictionary Lookup',
            token: `{{lookup:${firstDict}:variables.selectedMemberId:name}}`,
            preview: 'Lookup',
          },
        );
      }
    }

    for (const [k, v] of Object.entries(project.data.variables ?? {})) {
      list.push({
        group: 'Variables',
        label: k,
        token: wrap(`variables.${k}`),
        preview: String(v ?? '').slice(0, 24),
      });
    }

    for (const [dictName, dictObj] of Object.entries(project.data.dictionaries ?? {})) {
      if (!dictObj || typeof dictObj !== 'object') continue;
      for (const [entryKey, entryVal] of Object.entries(dictObj)) {
        if (entryVal && typeof entryVal === 'object' && !Array.isArray(entryVal)) {
          const sampleFields = Object.keys(entryVal as Record<string, unknown>).slice(0, 4);
          for (const field of sampleFields) {
            list.push({
              group: 'Dictionaries',
              label: `${dictName}.${entryKey}.${field}`,
              token: wrap(`dictionaries.${dictName}.${entryKey}.${field}`),
              preview: String((entryVal as Record<string, unknown>)[field] ?? '').slice(0, 20),
            });
          }
        } else {
          list.push({
            group: 'Dictionaries',
            label: `${dictName}.${entryKey}`,
            token: wrap(`dictionaries.${dictName}.${entryKey}`),
            preview: String(entryVal ?? '').slice(0, 20),
          });
        }
      }
    }

    if (mode === 'path') {
      for (const [arrName, arr] of Object.entries(project.data.arrays ?? {})) {
        list.push({
          group: 'Array Counts',
          label: `Array: ${arrName}`,
          token: `arrays.${arrName}`,
          preview: `${Array.isArray(arr) ? arr.length : 0} rows`,
        });
      }
    }

    if (mode === 'template') {
      for (const [arrName, arr] of Object.entries(project.data.arrays ?? {})) {
        list.push({
          group: 'Array Counts',
          label: `${arrName} count`,
          token: `{{count(${arrName})}}`,
          preview: `${Array.isArray(arr) ? arr.length : 0} items`,
        });
      }

      if (includeEventSyntax) {
        list.push(
          { group: 'Math & Functions', label: 'Round Number', token: 'round({{variables.score}})', preview: 'Math' },
          { group: 'Math & Functions', label: 'Minimum Value', token: 'min(100, {{variables.score}})', preview: 'Math' },
          { group: 'Math & Functions', label: 'Maximum Value', token: 'max(0, {{variables.money}})', preview: 'Math' },
          { group: 'Math & Functions', label: 'Absolute Value', token: 'abs({{variables.score}})', preview: 'Math' },
        );
      }

      const locEntries = project.localization?.entries ?? {};
      const defaultLang = project.localization?.defaultLang ?? 'en';
      for (const [locKey, translations] of Object.entries(locEntries)) {
        list.push({
          group: 'Localization',
          label: locKey,
          token: `{{t:${locKey}}}`,
          preview: String(translations?.[defaultLang] ?? '').slice(0, 24),
        });
      }
    }

    return list;
  }, [project, mode, includeEventSyntax]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        o.token.toLowerCase().includes(q) ||
        o.group.toLowerCase().includes(q),
    );
  }, [options, query]);

  const groups = useMemo(() => {
    const order: VariableOption['group'][] = [
      'Event Syntax',
      'Shortcuts',
      'Calendar & Birthday',
      'Variables',
      'Dictionaries',
      'Array Counts',
      'Math & Functions',
      'Localization',
    ];
    return order
      .map((g) => ({ group: g, items: filtered.filter((o) => o.group === g) }))
      .filter((g) => g.items.length > 0);
  }, [filtered]);

  return (
    <div ref={rootRef} className="relative inline-block shrink-0">
      <button
        ref={buttonRef}
        type="button"
        data-testid={testId}
        aria-label={ariaLabel || label}
        aria-expanded={open}
        onClick={() => {
          setOpen((v) => !v);
          setQuery('');
        }}
        className={
          compact
            ? 'inline-flex items-center justify-center gap-0.5 rounded-md border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/70 px-1.5 py-1.5 text-[11px] font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/70 transition-colors cursor-pointer'
            : 'inline-flex items-center gap-1 rounded-md border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/70 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/70 transition-colors cursor-pointer'
        }
        title={
          mode === 'path'
            ? 'Pick a variable path, dictionary key, or event reference'
            : 'Insert a variable, dictionary field, array count, or event syntax'
        }
      >
        <Braces className="h-3.5 w-3.5" aria-hidden="true" />
        {!compact && <span>{label}</span>}
        <ChevronDown className="h-3 w-3 opacity-75" aria-hidden="true" />
      </button>

      {open &&
        pos &&
        createPortal(
          <div
            ref={popoverRef}
            data-testid="insert-variable-popover"
            style={{
              position: 'fixed',
              left: `${pos.left}px`,
              top: pos.top !== undefined ? `${pos.top}px` : undefined,
              bottom: pos.bottom !== undefined ? `${pos.bottom}px` : undefined,
              width: `${POPOVER_WIDTH}px`,
            }}
            className="z-[200] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden"
          >
            <div className="p-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/80">
              <div className="relative">
                <Search
                  className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    includeEventSyntax
                      ? 'Search variables, @clickedItem, math...'
                      : 'Search variables, dicts, keys...'
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-8 pr-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="max-h-64 overflow-y-auto p-1.5 space-y-2">
              {groups.length === 0 ? (
                <div className="px-3 py-4 text-center text-xs text-slate-500 dark:text-slate-400">
                  No matching variables or syntax found.
                </div>
              ) : (
                groups.map(({ group, items }) => (
                  <div key={group}>
                    <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {group}
                    </div>
                    <div className="space-y-0.5">
                      {items.map((item) => (
                        <button
                          key={`${group}:${item.token}`}
                          type="button"
                          onClick={() => {
                            onInsert(item.token);
                            setOpen(false);
                          }}
                          className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/70 transition-colors cursor-pointer flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                              {item.label}
                            </div>
                            <div className="text-[10px] font-mono text-blue-600 dark:text-blue-400 truncate">
                              {item.token}
                            </div>
                          </div>
                          {item.preview && (
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[76px] shrink-0">
                              {item.preview}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
