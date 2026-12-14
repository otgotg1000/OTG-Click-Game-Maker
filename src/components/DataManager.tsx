import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  Braces,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Database,
  Download,
  Folder,
  FolderOpen,
  FolderPlus,
  GripVertical,
  Image as ImageIcon,
  Layers,
  List,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  Variable,
  X,
} from 'lucide-react';
import { ARTWORK_GALLERY } from '../engine/assets';
import {
  arrayTemplateCsv,
  arrayToCsv,
  csvToDictionary,
  csvToVariables,
  dictionaryToCsv,
  mergeArrayRecordsFromCsv,
  variablesToCsv,
  type CsvArrayImportMode,
} from '../engine/csvUtils';
import {
  assignArrayRowToFolder,
  captureArrayFieldGroupSnapshot,
  countStaleFieldGroupRows,
  createArrayRowFolder,
  deleteArrayRowFolder,
  duplicateArrayRecordWithNewId,
  duplicateProjectArray,
  formatMoney,
  getArrayRowStableKey,
  getDefaultArrayRowGrouping,
  groupIndexedArrayRows,
  humanizeFieldKey,
  pickDefaultGroupByField,
  removeFieldFromArrayRecords,
  renameArrayRowFolder,
  renameProjectArray,
  renameProjectArrayField,
  renameProjectDictionary,
  renameProjectVariable,
  reorderArrayRecordFields,
  reorderObjectKeys,
  resolveImagePickerSelection,
  resolveLinkedVariablePreviewFromData,
  sanitizeDataIdentifier,
  sortArrayRecordFields,
  sortObjectKeys,
  UNGROUPED_ROW_FOLDER_ID,
} from '../engine/logic';
import type {
  ArrayRowGroupMode,
  ArrayRowGroupingConfig,
  DataRecord,
  GameProject,
  PrimitiveValue,
} from '../engine/types';
import { InsertVariableButton } from './InsertVariableButton';
import { SafeImage } from './SafeImage';
import { FileUploadButton } from './FileUploadButton';

interface DataManagerProps {
  project: GameProject;
  onUpdateProject: (updater: (prev: GameProject) => GameProject) => void;
}

type DataSubTab = 'variables' | 'arrays' | 'dictionaries' | 'json';

const GALLERY_URLS = ARTWORK_GALLERY.map((g) => g.url);

function isImageField(fieldName: string): boolean {
  return /photo|banner|image|avatar|icon|poster|sprite|portrait|backdrop|thumb|cover|picture|img/i.test(
    fieldName,
  );
}

function isImageValue(val: unknown): boolean {
  if (typeof val !== 'string') return false;
  const trimmed = val.trim();
  if (!trimmed) return false;
  return (
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('asset:') ||
    /\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(trimmed) ||
    ARTWORK_GALLERY.some((g) => g.url === trimmed)
  );
}

function resolveAssetPreviewUrl(
  val: unknown,
  imageAssets: GameProject['imageAssets'] | undefined,
): string {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (trimmed.startsWith('asset:')) {
    const aid = trimmed.slice('asset:'.length).trim();
    return (imageAssets ?? []).find((a) => a.id === aid)?.dataUrl ?? '';
  }
  return trimmed;
}

function readImageFileAsDataUrl(file: File, onLoaded: (dataUrl: string) => void): void {
  const reader = new FileReader();
  reader.onload = () => {
    onLoaded(String(reader.result || ''));
  };
  reader.readAsDataURL(file);
}

function sanitizeIdentifier(raw: string): string {
  return sanitizeDataIdentifier(raw);
}

export function DataManager({ project, onUpdateProject }: DataManagerProps) {
  const [subTab, setSubTab] = useState<DataSubTab>('arrays');
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const imageAssets = project.imageAssets ?? [];

  const preserveScrollPosition = (fn: () => void) => {
    const scroller = scrollContainerRef.current;
    const savedTop = scroller?.scrollTop ?? 0;
    fn();
    requestAnimationFrame(() => {
      if (window.scrollY !== 0) window.scrollTo(0, 0);
      if (scroller && Math.abs(scroller.scrollTop - savedTop) > 1) {
        scroller.scrollTop = savedTop;
      }
    });
  };

  // Variables creation state
  const [newVarKey, setNewVarKey] = useState('');
  const [newVarType, setNewVarType] = useState<'string' | 'number' | 'boolean' | 'image'>('number');
  const [newVarValue, setNewVarValue] = useState('0');

  // Arrays state
  const arrayNames = Object.keys(project.data.arrays);
  const [selectedArray, setSelectedArray] = useState<string>(arrayNames[0] ?? '');
  const [newArrayName, setNewArrayName] = useState('');
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldDefault, setNewFieldDefault] = useState('');
  const [arrayRowSearch, setArrayRowSearch] = useState('');
  const [csvNotice, setCsvNotice] = useState('');
  const [csvImportMode, setCsvImportMode] = useState<CsvArrayImportMode>('merge_by_id');
  const [collapsedRowsByArray, setCollapsedRowsByArray] = useState<
    Record<string, Record<number, boolean>>
  >({});
  const [collapsedFoldersByArray, setCollapsedFoldersByArray] = useState<
    Record<string, Record<string, boolean>>
  >({});
  const [newRowFolderName, setNewRowFolderName] = useState('');
  const [rowFolderError, setRowFolderError] = useState('');
  const [editingRowFolderId, setEditingRowFolderId] = useState<string | null>(null);
  const [rowFolderRenameDraft, setRowFolderRenameDraft] = useState('');
  const [rowFolderRenameError, setRowFolderRenameError] = useState('');
  const [draggingRowKey, setDraggingRowKey] = useState<string | null>(null);
  const [dragOverFolderId, setDragOverFolderId] = useState<string | null>(null);
  const [pendingRowGroupByArray, setPendingRowGroupByArray] = useState<
    Record<string, { mode: ArrayRowGroupMode; groupByField: string }>
  >({});
  const [fieldGroupSnapshotByArray, setFieldGroupSnapshotByArray] = useState<
    Record<string, { fieldKey: string; values: Record<string, string> }>
  >({});

  // Dictionaries state
  const dictNames = Object.keys(project.data.dictionaries);
  const [selectedDict, setSelectedDict] = useState<string>(dictNames[0] ?? '');
  const [newDictName, setNewDictName] = useState('');
  const [newEntryKey, setNewEntryKey] = useState('');
  const [newEntryKind, setNewEntryKind] = useState<'string' | 'number' | 'boolean' | 'image' | 'object'>('string');
  const [newEntryValue, setNewEntryValue] = useState('');
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [confirmDeleteArrayName, setConfirmDeleteArrayName] = useState<string | null>(null);
  const [confirmDeleteDictName, setConfirmDeleteDictName] = useState<string | null>(null);

  // Inline rename & drag-reorder state for Arrays, Fields, Dictionaries, and Variables
  const [editingArrayTarget, setEditingArrayTarget] = useState<{
    name: string;
    source: 'sidebar' | 'header';
  } | null>(null);
  const [arrayRenameDraft, setArrayRenameDraft] = useState('');
  const [arrayRenameError, setArrayRenameError] = useState('');
  const [draggingArrayName, setDraggingArrayName] = useState<string | null>(null);
  const [dragOverArrayName, setDragOverArrayName] = useState<string | null>(null);

  const [editingFieldTarget, setEditingFieldTarget] = useState<{
    arrayName: string;
    fieldName: string;
  } | null>(null);
  const [fieldRenameDraft, setFieldRenameDraft] = useState('');
  const [fieldRenameError, setFieldRenameError] = useState('');
  const [draggingFieldName, setDraggingFieldName] = useState<string | null>(null);
  const [dragOverFieldName, setDragOverFieldName] = useState<string | null>(null);

  const [editingDictTarget, setEditingDictTarget] = useState<{
    name: string;
    source: 'sidebar' | 'header';
  } | null>(null);
  const [dictRenameDraft, setDictRenameDraft] = useState('');
  const [dictRenameError, setDictRenameError] = useState('');
  const [dictNotice, setDictNotice] = useState('');
  const [draggingDictName, setDraggingDictName] = useState<string | null>(null);
  const [dragOverDictName, setDragOverDictName] = useState<string | null>(null);

  const [editingVarKey, setEditingVarKey] = useState<string | null>(null);
  const [varRenameDraft, setVarRenameDraft] = useState('');
  const [varRenameError, setVarRenameError] = useState('');
  const [varNotice, setVarNotice] = useState('');
  const [draggingVarKey, setDraggingVarKey] = useState<string | null>(null);
  const [dragOverVarKey, setDragOverVarKey] = useState<string | null>(null);

  const handleCopySyntax = (token: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(token).catch(() => {});
    }
    setCopiedToken(token);
    window.setTimeout(() => {
      setCopiedToken((cur) => (cur === token ? null : cur));
    }, 1500);
  };

  const activeArrayName =
    selectedArray && selectedArray in project.data.arrays ? selectedArray : arrayNames[0] ?? '';
  const activeArrayItems: DataRecord[] = activeArrayName
    ? project.data.arrays[activeArrayName] ?? []
    : [];
  const activeArrayGrouping: ArrayRowGroupingConfig =
    (activeArrayName ? project.arrayRowGroups?.[activeArrayName] : undefined) ??
    getDefaultArrayRowGrouping();

  const pendingRowGroupDraft = activeArrayName
    ? pendingRowGroupByArray[activeArrayName]
    : undefined;
  const draftRowGroupMode: ArrayRowGroupMode =
    pendingRowGroupDraft?.mode ?? activeArrayGrouping.mode;
  const draftGroupByField: string =
    pendingRowGroupDraft?.groupByField ??
    (activeArrayGrouping.groupByField || pickDefaultGroupByField(activeArrayItems));
  const hasPendingFolderModeChange = Boolean(
    pendingRowGroupDraft &&
      (pendingRowGroupDraft.mode !== activeArrayGrouping.mode ||
        (pendingRowGroupDraft.mode === 'field' &&
          pendingRowGroupDraft.groupByField !== (activeArrayGrouping.groupByField ?? ''))),
  );

  const activeFieldSnapshotEntry =
    activeArrayName &&
    activeArrayGrouping.mode === 'field' &&
    activeArrayGrouping.groupByField &&
    fieldGroupSnapshotByArray[activeArrayName]?.fieldKey === activeArrayGrouping.groupByField
      ? fieldGroupSnapshotByArray[activeArrayName]
      : undefined;
  const activeFieldSnapshot = activeFieldSnapshotEntry?.values;
  const staleFieldGroupCount =
    activeArrayGrouping.mode === 'field' && activeArrayGrouping.groupByField
      ? countStaleFieldGroupRows(
          activeArrayItems,
          activeArrayGrouping.groupByField,
          activeFieldSnapshot,
        )
      : 0;

  useEffect(() => {
    if (
      !activeArrayName ||
      activeArrayGrouping.mode !== 'field' ||
      !activeArrayGrouping.groupByField
    ) {
      return;
    }
    const targetField = activeArrayGrouping.groupByField;
    setFieldGroupSnapshotByArray((prev) => {
      if (prev[activeArrayName]?.fieldKey === targetField) return prev;
      return {
        ...prev,
        [activeArrayName]: {
          fieldKey: targetField,
          values: captureArrayFieldGroupSnapshot(activeArrayItems, targetField),
        },
      };
    });
  }, [activeArrayName, activeArrayGrouping.mode, activeArrayGrouping.groupByField, activeArrayItems]);

  const activeDictName =
    selectedDict && selectedDict in project.data.dictionaries ? selectedDict : dictNames[0] ?? '';
  const activeDictObj = activeDictName ? project.data.dictionaries[activeDictName] ?? {} : {};

  // ---- Variable Operations ----
  const handleAddVariable = () => {
    const key = sanitizeIdentifier(newVarKey);
    if (!key) return;
    let parsed: PrimitiveValue = newVarValue;
    if (newVarType === 'number') {
      const n = Number(newVarValue);
      parsed = Number.isFinite(n) ? n : 0;
    } else if (newVarType === 'boolean') {
      parsed = newVarValue === 'true';
    }

    onUpdateProject((prev) => ({
      ...prev,
      data: {
        ...prev.data,
        variables: {
          ...prev.data.variables,
          [key]: parsed,
        },
      },
    }));
    setNewVarKey('');
    setNewVarValue(newVarType === 'number' ? '0' : newVarType === 'boolean' ? 'false' : '');
  };

  const handleUpdateVariable = (key: string, nextVal: PrimitiveValue) => {
    onUpdateProject((prev) => ({
      ...prev,
      data: {
        ...prev.data,
        variables: {
          ...prev.data.variables,
          [key]: nextVal,
        },
      },
    }));
  };

  const handleDeleteVariable = (key: string) => {
    if (editingVarKey === key) {
      setEditingVarKey(null);
      setVarRenameDraft('');
      setVarRenameError('');
    }
    onUpdateProject((prev) => {
      const nextVars = { ...prev.data.variables };
      delete nextVars[key];
      return {
        ...prev,
        data: { ...prev.data, variables: nextVars },
      };
    });
  };

  const handleStartRenameVar = (key: string) => {
    setEditingVarKey(key);
    setVarRenameDraft(key);
    setVarRenameError('');
  };

  const handleCancelRenameVar = () => {
    setEditingVarKey(null);
    setVarRenameDraft('');
    setVarRenameError('');
  };

  const handleCommitRenameVar = (oldKey: string) => {
    const res = renameProjectVariable(project, oldKey, varRenameDraft);
    if (!res.ok) {
      setVarRenameError(res.error || 'Could not rename variable.');
      return;
    }
    const nextKey = res.newName ?? oldKey;
    if (nextKey !== oldKey) {
      onUpdateProject((prev) => {
        const applied = renameProjectVariable(prev, oldKey, varRenameDraft);
        return applied.ok ? applied.project : prev;
      });
      setVarNotice(
        `Renamed variable "${oldKey}" to "${nextKey}"${
          res.updatedRefs > 0
            ? ` and updated ${res.updatedRefs} project ${res.updatedRefs === 1 ? 'reference' : 'references'}`
            : ''
        }.`,
      );
    }
    handleCancelRenameVar();
  };

  const handleReorderVariables = (fromKey: string, toKey: string) => {
    if (fromKey === toKey) return;
    onUpdateProject((prev) => ({
      ...prev,
      data: {
        ...prev.data,
        variables: reorderObjectKeys(prev.data.variables, fromKey, toKey),
      },
    }));
  };

  const handleMoveVariableByDelta = (key: string, delta: -1 | 1) => {
    const keys = Object.keys(project.data.variables);
    const idx = keys.indexOf(key);
    const targetIdx = idx + delta;
    if (idx < 0 || targetIdx < 0 || targetIdx >= keys.length) return;
    handleReorderVariables(key, keys[targetIdx]);
  };

  const handleSortVariables = (direction: 'asc' | 'desc') => {
    onUpdateProject((prev) => ({
      ...prev,
      data: {
        ...prev.data,
        variables: sortObjectKeys(prev.data.variables, direction),
      },
    }));
  };

  const handleReorderArrays = (fromName: string, toName: string) => {
    if (fromName === toName) return;
    onUpdateProject((prev) => ({
      ...prev,
      data: {
        ...prev.data,
        arrays: reorderObjectKeys(prev.data.arrays, fromName, toName),
      },
    }));
  };

  const handleMoveArrayByDelta = (name: string, delta: -1 | 1) => {
    const keys = Object.keys(project.data.arrays);
    const idx = keys.indexOf(name);
    const targetIdx = idx + delta;
    if (idx < 0 || targetIdx < 0 || targetIdx >= keys.length) return;
    handleReorderArrays(name, keys[targetIdx]);
  };

  const handleSortArrays = (direction: 'asc' | 'desc') => {
    onUpdateProject((prev) => ({
      ...prev,
      data: {
        ...prev.data,
        arrays: sortObjectKeys(prev.data.arrays, direction),
      },
    }));
  };

  const handleReorderDicts = (fromName: string, toName: string) => {
    if (fromName === toName) return;
    onUpdateProject((prev) => ({
      ...prev,
      data: {
        ...prev.data,
        dictionaries: reorderObjectKeys(prev.data.dictionaries, fromName, toName),
      },
    }));
  };

  const handleMoveDictByDelta = (name: string, delta: -1 | 1) => {
    const keys = Object.keys(project.data.dictionaries);
    const idx = keys.indexOf(name);
    const targetIdx = idx + delta;
    if (idx < 0 || targetIdx < 0 || targetIdx >= keys.length) return;
    handleReorderDicts(name, keys[targetIdx]);
  };

  const handleSortDicts = (direction: 'asc' | 'desc') => {
    onUpdateProject((prev) => ({
      ...prev,
      data: {
        ...prev.data,
        dictionaries: sortObjectKeys(prev.data.dictionaries, direction),
      },
    }));
  };

  // ---- Array Operations ----
  const handleCreateArray = () => {
    const clean = sanitizeIdentifier(newArrayName);
    if (!clean) return;
    onUpdateProject((prev) => {
      if (clean in prev.data.arrays) return prev;
      return {
        ...prev,
        data: {
          ...prev.data,
          arrays: {
            ...prev.data.arrays,
            [clean]: [
              {
                id: `${clean}_1`,
                name: 'Sample Item',
                description: 'Edit or add custom fields',
              },
            ],
          },
        },
      };
    });
    setSelectedArray(clean);
    setNewArrayName('');
  };

  const handleDuplicateArray = (name: string) => {
    handleCancelRenameArray();
    setConfirmDeleteArrayName(null);
    const preview = duplicateProjectArray(project, name);
    if (!preview.ok || !preview.newName) return;
    const targetNewName = preview.newName;
    onUpdateProject((prev) => {
      const applied = duplicateProjectArray(prev, name);
      return applied.ok ? applied.project : prev;
    });
    setSelectedArray(targetNewName);
    setArrayRowSearch('');
  };

  const handleDeleteArray = (name: string) => {
    if (editingArrayTarget?.name === name) {
      setEditingArrayTarget(null);
      setArrayRenameDraft('');
      setArrayRenameError('');
    }
    onUpdateProject((prev) => {
      const nextArrays = { ...prev.data.arrays };
      delete nextArrays[name];
      let nextGroups = prev.arrayRowGroups;
      if (prev.arrayRowGroups && name in prev.arrayRowGroups) {
        const copy = { ...prev.arrayRowGroups };
        delete copy[name];
        nextGroups = copy;
      }
      return {
        ...prev,
        data: { ...prev.data, arrays: nextArrays },
        ...(nextGroups ? { arrayRowGroups: nextGroups } : {}),
      };
    });
  };

  const handleStartRenameArray = (name: string, source: 'sidebar' | 'header') => {
    setConfirmDeleteArrayName(null);
    setEditingArrayTarget({ name, source });
    setArrayRenameDraft(name);
    setArrayRenameError('');
  };

  const handleCancelRenameArray = () => {
    setEditingArrayTarget(null);
    setArrayRenameDraft('');
    setArrayRenameError('');
  };

  const handleCommitRenameArray = (oldName: string) => {
    const res = renameProjectArray(project, oldName, arrayRenameDraft);
    if (!res.ok) {
      setArrayRenameError(res.error || 'Could not rename array.');
      return;
    }
    const nextName = res.newName ?? oldName;
    if (nextName !== oldName) {
      onUpdateProject((prev) => {
        const applied = renameProjectArray(prev, oldName, arrayRenameDraft);
        return applied.ok ? applied.project : prev;
      });
      setSelectedArray(nextName);
      setCollapsedRowsByArray((prev) => {
        if (!(oldName in prev)) return prev;
        const next = { ...prev };
        next[nextName] = next[oldName];
        delete next[oldName];
        return next;
      });
      setCollapsedFoldersByArray((prev) => {
        if (!(oldName in prev)) return prev;
        const next = { ...prev };
        next[nextName] = next[oldName];
        delete next[oldName];
        return next;
      });
      setPendingRowGroupByArray((prev) => {
        if (!(oldName in prev)) return prev;
        const next = { ...prev };
        next[nextName] = next[oldName];
        delete next[oldName];
        return next;
      });
      setFieldGroupSnapshotByArray((prev) => {
        if (!(oldName in prev)) return prev;
        const next = { ...prev };
        next[nextName] = next[oldName];
        delete next[oldName];
        return next;
      });
      setCsvNotice(
        `Renamed array "${oldName}" to "${nextName}"${
          res.updatedRefs > 0
            ? ` and updated ${res.updatedRefs} project ${res.updatedRefs === 1 ? 'reference' : 'references'}`
            : ''
        }.`,
      );
    }
    handleCancelRenameArray();
  };

  const updateActiveArrayGrouping = (
    updater: (current: ArrayRowGroupingConfig, rows: DataRecord[]) => ArrayRowGroupingConfig,
  ) => {
    if (!activeArrayName) return;
    const targetArray = activeArrayName;
    onUpdateProject((prev) => {
      const cur = prev.arrayRowGroups?.[targetArray] ?? getDefaultArrayRowGrouping();
      const rows = prev.data.arrays[targetArray] ?? [];
      return {
        ...prev,
        arrayRowGroups: {
          ...(prev.arrayRowGroups ?? {}),
          [targetArray]: updater(cur, rows),
        },
      };
    });
  };

  const handleSelectDraftRowGroupMode = (mode: ArrayRowGroupMode) => {
    if (!activeArrayName) return;
    setRowFolderError('');
    setEditingRowFolderId(null);
    setRowFolderRenameError('');
    const existingFields = new Set(activeArrayItems.flatMap((r) => Object.keys(r)));
    const nextField =
      draftGroupByField && existingFields.has(draftGroupByField)
        ? draftGroupByField
        : activeArrayGrouping.groupByField && existingFields.has(activeArrayGrouping.groupByField)
          ? activeArrayGrouping.groupByField
          : pickDefaultGroupByField(activeArrayItems);

    if (
      mode === activeArrayGrouping.mode &&
      (mode !== 'field' || nextField === (activeArrayGrouping.groupByField ?? ''))
    ) {
      setPendingRowGroupByArray((prev) => {
        if (!(activeArrayName in prev)) return prev;
        const next = { ...prev };
        delete next[activeArrayName];
        return next;
      });
      return;
    }

    setPendingRowGroupByArray((prev) => ({
      ...prev,
      [activeArrayName]: {
        mode,
        groupByField: nextField,
      },
    }));
  };

  const handleSelectDraftGroupByField = (fieldKey: string) => {
    if (!activeArrayName) return;
    if (
      activeArrayGrouping.mode === 'field' &&
      fieldKey === (activeArrayGrouping.groupByField ?? '')
    ) {
      setPendingRowGroupByArray((prev) => {
        if (!(activeArrayName in prev)) return prev;
        const next = { ...prev };
        delete next[activeArrayName];
        return next;
      });
      return;
    }
    setPendingRowGroupByArray((prev) => ({
      ...prev,
      [activeArrayName]: {
        mode: 'field',
        groupByField: fieldKey,
      },
    }));
  };

  const handleConfirmRowFolders = () => {
    if (!activeArrayName) return;
    const targetArray = activeArrayName;
    const targetMode = draftRowGroupMode;
    const existingFields = new Set(activeArrayItems.flatMap((r) => Object.keys(r)));
    const targetField =
      targetMode === 'field'
        ? draftGroupByField && existingFields.has(draftGroupByField)
          ? draftGroupByField
          : pickDefaultGroupByField(activeArrayItems)
        : activeArrayGrouping.groupByField ?? '';

    setRowFolderError('');
    setEditingRowFolderId(null);
    setRowFolderRenameError('');

    if (hasPendingFolderModeChange) {
      updateActiveArrayGrouping((cur) => ({
        ...cur,
        mode: targetMode,
        ...(targetMode === 'field' ? { groupByField: targetField } : {}),
      }));
    }

    setPendingRowGroupByArray((prev) => {
      if (!(targetArray in prev)) return prev;
      const next = { ...prev };
      delete next[targetArray];
      return next;
    });

    if (targetMode === 'field' && targetField) {
      setFieldGroupSnapshotByArray((prev) => ({
        ...prev,
        [targetArray]: {
          fieldKey: targetField,
          values: captureArrayFieldGroupSnapshot(activeArrayItems, targetField),
        },
      }));
    } else {
      setFieldGroupSnapshotByArray((prev) => {
        if (!(targetArray in prev)) return prev;
        const next = { ...prev };
        delete next[targetArray];
        return next;
      });
    }
  };

  const handleCancelRowFolders = () => {
    if (!activeArrayName) return;
    setPendingRowGroupByArray((prev) => {
      if (!(activeArrayName in prev)) return prev;
      const next = { ...prev };
      delete next[activeArrayName];
      return next;
    });
  };

  const handleCreateRowFolder = () => {
    if (!activeArrayName) return;
    const folderId = `fld_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
    const check = createArrayRowFolder(activeArrayGrouping, newRowFolderName, folderId);
    if (!check.ok) {
      setRowFolderError(check.error || 'Could not create folder.');
      return;
    }
    const draft = newRowFolderName;
    updateActiveArrayGrouping((cur) => {
      const applied = createArrayRowFolder(cur, draft, folderId);
      return applied.ok ? applied.config : cur;
    });
    setNewRowFolderName('');
    setRowFolderError('');
  };

  const handleStartRenameRowFolder = (folderId: string, currentName: string) => {
    setEditingRowFolderId(folderId);
    setRowFolderRenameDraft(currentName);
    setRowFolderRenameError('');
  };

  const handleCancelRenameRowFolder = () => {
    setEditingRowFolderId(null);
    setRowFolderRenameDraft('');
    setRowFolderRenameError('');
  };

  const handleCommitRenameRowFolder = (folderId: string) => {
    const check = renameArrayRowFolder(activeArrayGrouping, folderId, rowFolderRenameDraft);
    if (!check.ok) {
      setRowFolderRenameError(check.error || 'Could not rename folder.');
      return;
    }
    const draft = rowFolderRenameDraft;
    updateActiveArrayGrouping((cur) => {
      const applied = renameArrayRowFolder(cur, folderId, draft);
      return applied.ok ? applied.config : cur;
    });
    handleCancelRenameRowFolder();
  };

  const handleDeleteRowFolder = (folderId: string, folderName: string) => {
    if (editingRowFolderId === folderId) handleCancelRenameRowFolder();
    updateActiveArrayGrouping((cur) => deleteArrayRowFolder(cur, folderId));
    setCsvNotice(
      `Removed folder "${folderName}". All row items were kept and moved to Ungrouped (press Ctrl+Z to undo).`,
    );
  };

  const handleAssignRowToFolder = (rowKey: string, folderId: string) => {
    updateActiveArrayGrouping((cur) => assignArrayRowToFolder(cur, rowKey, folderId));
  };

  const handleAddArrayRow = (targetFolderId?: string) => {
    if (!activeArrayName) return;
    const templateRow = activeArrayItems[0];
    const nextId = `${activeArrayName}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 4)}`;
    const nextRow: DataRecord = {
      id: nextId,
    };
    if (templateRow) {
      for (const [k, v] of Object.entries(templateRow)) {
        if (k === 'id') continue;
        if (typeof v === 'number') nextRow[k] = 0;
        else if (typeof v === 'boolean') nextRow[k] = false;
        else nextRow[k] = k === 'name' ? 'New Item' : '';
      }
    } else {
      nextRow.name = 'New Item';
      nextRow.subtitle = '';
    }

    const targetArray = activeArrayName;
    onUpdateProject((prev) => {
      const nextRows = [...(prev.data.arrays[targetArray] ?? []), nextRow];
      let nextGroups = prev.arrayRowGroups;
      if (targetFolderId && targetFolderId !== UNGROUPED_ROW_FOLDER_ID) {
        const curCfg = prev.arrayRowGroups?.[targetArray] ?? getDefaultArrayRowGrouping();
        nextGroups = {
          ...(prev.arrayRowGroups ?? {}),
          [targetArray]: assignArrayRowToFolder(curCfg, nextId, targetFolderId),
        };
      }
      return {
        ...prev,
        data: {
          ...prev.data,
          arrays: {
            ...prev.data.arrays,
            [targetArray]: nextRows,
          },
        },
        ...(nextGroups ? { arrayRowGroups: nextGroups } : {}),
      };
    });
  };

  const handleAddArrayField = () => {
    const field = sanitizeIdentifier(newFieldName);
    if (!activeArrayName || !field) return;
    const maybeNum = newFieldDefault !== '' && !Number.isNaN(Number(newFieldDefault));
    const coerced: PrimitiveValue = maybeNum ? Number(newFieldDefault) : newFieldDefault;

    onUpdateProject((prev) => {
      const rows = prev.data.arrays[activeArrayName] ?? [];
      const updated =
        rows.length === 0
          ? [{ id: `${activeArrayName}_1`, name: 'New Item', [field]: coerced }]
          : rows.map((row) => ({ ...row, [field]: row[field] ?? coerced }));
      return {
        ...prev,
        data: {
          ...prev.data,
          arrays: {
            ...prev.data.arrays,
            [activeArrayName]: updated,
          },
        },
      };
    });
    setNewFieldName('');
    setNewFieldDefault('');
  };

  const handleStartRenameArrayField = (fieldName: string) => {
    if (!activeArrayName || !fieldName || fieldName === 'id') return;
    setEditingFieldTarget({ arrayName: activeArrayName, fieldName });
    setFieldRenameDraft(fieldName);
    setFieldRenameError('');
  };

  const handleCancelRenameArrayField = () => {
    setEditingFieldTarget(null);
    setFieldRenameDraft('');
    setFieldRenameError('');
  };

  const handleCommitRenameArrayField = (oldField: string) => {
    if (!activeArrayName) return;
    const res = renameProjectArrayField(project, activeArrayName, oldField, fieldRenameDraft);
    if (!res.ok) {
      setFieldRenameError(res.error || 'Could not rename field.');
      return;
    }
    const nextField = res.newName ?? oldField;
    if (nextField !== oldField) {
      const targetArray = activeArrayName;
      const draft = fieldRenameDraft;
      const rowCount = project.data.arrays[targetArray]?.length ?? 0;
      onUpdateProject((prev) => {
        const applied = renameProjectArrayField(prev, targetArray, oldField, draft);
        return applied.ok ? applied.project : prev;
      });
      setCsvNotice(
        `Renamed field "${oldField}" to "${nextField}" across all ${rowCount} ${
          rowCount === 1 ? 'row' : 'rows'
        } in arrays.${targetArray}${
          res.updatedRefs > 0
            ? ` and updated ${res.updatedRefs} project ${
                res.updatedRefs === 1 ? 'reference' : 'references'
              }`
            : ''
        } (press Ctrl+Z to undo).`,
      );
    }
    handleCancelRenameArrayField();
  };

  const handleSortArrayFields = (direction: 'asc' | 'desc') => {
    if (!activeArrayName) return;
    const targetArray = activeArrayName;
    onUpdateProject((prev) => {
      const rows = prev.data.arrays[targetArray] ?? [];
      return {
        ...prev,
        data: {
          ...prev.data,
          arrays: {
            ...prev.data.arrays,
            [targetArray]: sortArrayRecordFields(rows, direction),
          },
        },
      };
    });
    setCsvNotice(
      `Sorted fields ${direction === 'asc' ? 'A–Z' : 'Z–A'} across all rows in arrays.${targetArray} (press Ctrl+Z to undo).`,
    );
  };

  const handleMoveArrayField = (fieldName: string, delta: -1 | 1) => {
    if (!activeArrayName || !fieldName || fieldName === 'id') return;
    const targetArray = activeArrayName;
    onUpdateProject((prev) => {
      const rows = prev.data.arrays[targetArray] ?? [];
      const nonId = Array.from(
        new Set(rows.flatMap((r) => Object.keys(r)).filter((k) => k !== 'id')),
      );
      const idx = nonId.indexOf(fieldName);
      const nextIdx = idx + delta;
      if (idx === -1 || nextIdx < 0 || nextIdx >= nonId.length) return prev;
      const reordered = [...nonId];
      const [moved] = reordered.splice(idx, 1);
      reordered.splice(nextIdx, 0, moved);
      return {
        ...prev,
        data: {
          ...prev.data,
          arrays: {
            ...prev.data.arrays,
            [targetArray]: reorderArrayRecordFields(rows, reordered),
          },
        },
      };
    });
  };

  const handleDropArrayField = (sourceField: string, targetField: string) => {
    if (
      !activeArrayName ||
      !sourceField ||
      !targetField ||
      sourceField === 'id' ||
      targetField === 'id' ||
      sourceField === targetField
    ) {
      return;
    }
    const targetArray = activeArrayName;
    onUpdateProject((prev) => {
      const rows = prev.data.arrays[targetArray] ?? [];
      const nonId = Array.from(
        new Set(rows.flatMap((r) => Object.keys(r)).filter((k) => k !== 'id')),
      );
      const fromIdx = nonId.indexOf(sourceField);
      const toIdx = nonId.indexOf(targetField);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const reordered = [...nonId];
      const [moved] = reordered.splice(fromIdx, 1);
      reordered.splice(toIdx, 0, moved);
      return {
        ...prev,
        data: {
          ...prev.data,
          arrays: {
            ...prev.data.arrays,
            [targetArray]: reorderArrayRecordFields(rows, reordered),
          },
        },
      };
    });
  };

  const handleRemoveArrayField = (fieldName: string) => {
    if (!activeArrayName || !fieldName || fieldName === 'id') return;
    if (
      editingFieldTarget?.arrayName === activeArrayName &&
      editingFieldTarget.fieldName === fieldName
    ) {
      handleCancelRenameArrayField();
    }
    onUpdateProject((prev) => {
      const rows = prev.data.arrays[activeArrayName] ?? [];
      const nextRows = removeFieldFromArrayRecords(rows, fieldName);
      let nextGroups = prev.arrayRowGroups;
      if (prev.arrayRowGroups?.[activeArrayName]?.groupByField === fieldName) {
        nextGroups = {
          ...prev.arrayRowGroups,
          [activeArrayName]: {
            ...prev.arrayRowGroups[activeArrayName],
            groupByField: pickDefaultGroupByField(nextRows),
          },
        };
      }
      return {
        ...prev,
        data: {
          ...prev.data,
          arrays: {
            ...prev.data.arrays,
            [activeArrayName]: nextRows,
          },
        },
        ...(nextGroups ? { arrayRowGroups: nextGroups } : {}),
      };
    });
    setCsvNotice(
      `Removed field "${fieldName}" from all rows in arrays.${activeArrayName} (press Ctrl+Z to undo).`,
    );
  };

  const handleUpdateArrayCell = (rowIndex: number, field: string, value: unknown) => {
    if (!activeArrayName) return;
    const targetArray = activeArrayName;
    const currentRows = project.data.arrays[targetArray] ?? [];
    const targetRow = currentRows[rowIndex];
    if (
      targetRow &&
      activeArrayGrouping.mode === 'field' &&
      activeArrayGrouping.groupByField
    ) {
      const groupedField = activeArrayGrouping.groupByField;
      const oldKey = getArrayRowStableKey(targetRow, rowIndex);
      const nextRowPreview = { ...targetRow, [field]: value };
      const newKey = getArrayRowStableKey(nextRowPreview, rowIndex);
      if (field === groupedField || (field === 'id' && oldKey !== newKey)) {
        setFieldGroupSnapshotByArray((prev) => {
          const existing =
            prev[targetArray]?.fieldKey === groupedField
              ? prev[targetArray].values
              : captureArrayFieldGroupSnapshot(currentRows, groupedField);
          const nextValues = { ...existing };
          if (!(oldKey in nextValues)) {
            const rawPrev = targetRow[groupedField];
            nextValues[oldKey] = rawPrev === undefined || rawPrev === null ? '' : String(rawPrev).trim();
          }
          if (field === 'id' && oldKey !== newKey && oldKey in nextValues) {
            nextValues[newKey] = nextValues[oldKey];
            delete nextValues[oldKey];
          }
          return {
            ...prev,
            [targetArray]: {
              fieldKey: groupedField,
              values: nextValues,
            },
          };
        });
      }
    }

    onUpdateProject((prev) => {
      const rows = [...(prev.data.arrays[targetArray] ?? [])];
      if (!rows[rowIndex]) return prev;
      const oldKey = getArrayRowStableKey(rows[rowIndex], rowIndex);
      rows[rowIndex] = { ...rows[rowIndex], [field]: value };
      const newKey = getArrayRowStableKey(rows[rowIndex], rowIndex);
      let nextGroups = prev.arrayRowGroups;
      if (field === 'id' && oldKey !== newKey && prev.arrayRowGroups?.[targetArray]?.rowFolderMap?.[oldKey]) {
        const curCfg = prev.arrayRowGroups[targetArray];
        const nextMap = { ...curCfg.rowFolderMap };
        nextMap[newKey] = nextMap[oldKey];
        delete nextMap[oldKey];
        nextGroups = {
          ...prev.arrayRowGroups,
          [targetArray]: { ...curCfg, rowFolderMap: nextMap },
        };
      }
      return {
        ...prev,
        data: {
          ...prev.data,
          arrays: {
            ...prev.data.arrays,
            [targetArray]: rows,
          },
        },
        ...(nextGroups ? { arrayRowGroups: nextGroups } : {}),
      };
    });
  };

  const handleDeleteArrayRow = (rowIndex: number) => {
    if (!activeArrayName) return;
    const targetArray = activeArrayName;
    onUpdateProject((prev) => {
      const curRows = prev.data.arrays[targetArray] ?? [];
      const removedRow = curRows[rowIndex];
      const rows = curRows.filter((_, idx) => idx !== rowIndex);
      let nextGroups = prev.arrayRowGroups;
      if (removedRow && prev.arrayRowGroups?.[targetArray]) {
        const removedKey = getArrayRowStableKey(removedRow, rowIndex);
        if (removedKey in prev.arrayRowGroups[targetArray].rowFolderMap) {
          const nextMap = { ...prev.arrayRowGroups[targetArray].rowFolderMap };
          delete nextMap[removedKey];
          nextGroups = {
            ...prev.arrayRowGroups,
            [targetArray]: {
              ...prev.arrayRowGroups[targetArray],
              rowFolderMap: nextMap,
            },
          };
        }
      }
      return {
        ...prev,
        data: {
          ...prev.data,
          arrays: {
            ...prev.data.arrays,
            [targetArray]: rows,
          },
        },
        ...(nextGroups ? { arrayRowGroups: nextGroups } : {}),
      };
    });
  };

  const handleDuplicateArrayRow = (rowIndex: number) => {
    if (!activeArrayName) return;
    const targetArray = activeArrayName;
    onUpdateProject((prev) => {
      const rows = [...(prev.data.arrays[targetArray] ?? [])];
      const source = rows[rowIndex];
      if (!source) return prev;
      const existingIds = rows.map((r) => String(r.id ?? ''));
      const cloned = duplicateArrayRecordWithNewId(
        source,
        existingIds,
        (prefix) => `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      );
      rows.splice(rowIndex + 1, 0, cloned);
      let nextGroups = prev.arrayRowGroups;
      const sourceKey = getArrayRowStableKey(source, rowIndex);
      const sourceFolder = prev.arrayRowGroups?.[targetArray]?.rowFolderMap?.[sourceKey];
      if (sourceFolder && prev.arrayRowGroups?.[targetArray]) {
        const clonedKey = getArrayRowStableKey(cloned, rowIndex + 1);
        nextGroups = {
          ...prev.arrayRowGroups,
          [targetArray]: assignArrayRowToFolder(prev.arrayRowGroups[targetArray], clonedKey, sourceFolder),
        };
      }
      return {
        ...prev,
        data: {
          ...prev.data,
          arrays: {
            ...prev.data.arrays,
            [targetArray]: rows,
          },
        },
        ...(nextGroups ? { arrayRowGroups: nextGroups } : {}),
      };
    });
  };

  const handleUploadImageForCell = (rowIndex: number, field: string, file: File) => {
    readImageFileAsDataUrl(file, (dataUrl) => {
      preserveScrollPosition(() => handleUpdateArrayCell(rowIndex, field, dataUrl));
    });
  };

  // ---- Dictionary Operations ----
  const handleCreateDict = () => {
    const clean = sanitizeIdentifier(newDictName);
    if (!clean) return;
    onUpdateProject((prev) => {
      if (clean in prev.data.dictionaries) return prev;
      return {
        ...prev,
        data: {
          ...prev.data,
          dictionaries: {
            ...prev.data.dictionaries,
            [clean]: {},
          },
        },
      };
    });
    setSelectedDict(clean);
    setNewDictName('');
  };

  const handleDeleteDict = (name: string) => {
    if (editingDictTarget?.name === name) {
      setEditingDictTarget(null);
      setDictRenameDraft('');
      setDictRenameError('');
    }
    onUpdateProject((prev) => {
      const nextDicts = { ...prev.data.dictionaries };
      delete nextDicts[name];
      return {
        ...prev,
        data: { ...prev.data, dictionaries: nextDicts },
      };
    });
  };

  const handleStartRenameDict = (name: string, source: 'sidebar' | 'header') => {
    setConfirmDeleteDictName(null);
    setEditingDictTarget({ name, source });
    setDictRenameDraft(name);
    setDictRenameError('');
  };

  const handleCancelRenameDict = () => {
    setEditingDictTarget(null);
    setDictRenameDraft('');
    setDictRenameError('');
  };

  const handleCommitRenameDict = (oldName: string) => {
    const res = renameProjectDictionary(project, oldName, dictRenameDraft);
    if (!res.ok) {
      setDictRenameError(res.error || 'Could not rename dictionary.');
      return;
    }
    const nextName = res.newName ?? oldName;
    if (nextName !== oldName) {
      onUpdateProject((prev) => {
        const applied = renameProjectDictionary(prev, oldName, dictRenameDraft);
        return applied.ok ? applied.project : prev;
      });
      setSelectedDict(nextName);
      setDictNotice(
        `Renamed dictionary "${oldName}" to "${nextName}"${
          res.updatedRefs > 0
            ? ` and updated ${res.updatedRefs} project ${res.updatedRefs === 1 ? 'reference' : 'references'}`
            : ''
        }.`,
      );
    }
    handleCancelRenameDict();
  };

  const handleAddDictEntry = () => {
    const key = sanitizeIdentifier(newEntryKey);
    if (!activeDictName || !key) return;
    let val: DataRecord | PrimitiveValue = newEntryValue;
    if (newEntryKind === 'number') {
      const n = Number(newEntryValue);
      val = Number.isFinite(n) ? n : 0;
    } else if (newEntryKind === 'boolean') {
      val = newEntryValue === 'true';
    } else if (newEntryKind === 'object') {
      val = { id: key, name: newEntryValue || key };
    }
    onUpdateProject((prev) => ({
      ...prev,
      data: {
        ...prev.data,
        dictionaries: {
          ...prev.data.dictionaries,
          [activeDictName]: {
            ...(prev.data.dictionaries[activeDictName] ?? {}),
            [key]: val,
          },
        },
      },
    }));
    setNewEntryKey('');
    setNewEntryValue(newEntryKind === 'boolean' ? 'false' : '');
  };

  const handleUpdateDictEntry = (entryKey: string, nextVal: DataRecord | PrimitiveValue) => {
    if (!activeDictName) return;
    onUpdateProject((prev) => ({
      ...prev,
      data: {
        ...prev.data,
        dictionaries: {
          ...prev.data.dictionaries,
          [activeDictName]: {
            ...(prev.data.dictionaries[activeDictName] ?? {}),
            [entryKey]: nextVal,
          },
        },
      },
    }));
  };

  const handleDeleteDictEntry = (entryKey: string) => {
    if (!activeDictName) return;
    onUpdateProject((prev) => {
      const nextObj = { ...(prev.data.dictionaries[activeDictName] ?? {}) };
      delete nextObj[entryKey];
      return {
        ...prev,
        data: {
          ...prev.data,
          dictionaries: {
            ...prev.data.dictionaries,
            [activeDictName]: nextObj,
          },
        },
      };
    });
  };

  const varEntries = Object.entries(project.data.variables);
  const dictEntries = Object.entries(activeDictObj);

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-slate-50 dark:bg-slate-950">
      {/* Workspace Header & Sub-Tabs */}
      <div className="shrink-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 pt-5 pb-0">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4">
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Universal Data Store (Variables, Arrays & Dictionaries)</h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                Build any data structure for any game genre—inventory arrays, character dictionaries, quests, stats, or scores—and bind them to widgets and events.
              </p>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
              {varEntries.length} variables · {arrayNames.length} arrays · {dictNames.length} dictionaries
            </div>
          </div>

          <div className="flex items-center gap-6" role="tablist" aria-label="Data Store Sections">
            {(
              [
                ['arrays', 'Arrays (Lists & Tables)', List],
                ['dictionaries', 'Dictionaries (Key-Value Maps)', Database],
                ['variables', 'Variables (Numbers & Text)', Variable],
                ['json', 'Live JSON Preview', Braces],
              ] as const
            ).map(([id, label, Icon]) => {
              const active = subTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSubTab(id)}
                  className={`relative pb-3 text-sm font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    active ? 'text-blue-600' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-blue-600 rounded-full" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sub-Tab Body */}
      <div ref={scrollContainerRef} className="flex-1 min-h-0 overflow-y-auto p-6">
        <div className="max-w-7xl mx-auto">
          {/* ===================== ARRAYS TAB ===================== */}
          {subTab === 'arrays' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Array List Sidebar */}
              <aside className="lg:col-span-3 space-y-4">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Project Arrays
                    </div>
                    {arrayNames.length > 1 && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          data-testid="sort-arrays-asc"
                          onClick={() => handleSortArrays('asc')}
                          title="Sort Project Arrays A–Z"
                          className="px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[10px] font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-300 dark:hover:border-blue-700 cursor-pointer"
                        >
                          A–Z
                        </button>
                        <button
                          type="button"
                          data-testid="sort-arrays-desc"
                          onClick={() => handleSortArrays('desc')}
                          title="Sort Project Arrays Z–A"
                          className="px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[10px] font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-300 dark:hover:border-blue-700 cursor-pointer"
                        >
                          Z–A
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="space-y-1">
                    {arrayNames.map((name, arrIdx) => {
                      const count = project.data.arrays[name]?.length ?? 0;
                      const selected = name === activeArrayName;
                      const confirming = confirmDeleteArrayName === name;
                      const isRenaming =
                        editingArrayTarget?.name === name &&
                        editingArrayTarget.source === 'sidebar';
                      const sanitizedPreview = sanitizeIdentifier(arrayRenameDraft);
                      const isDragOver = dragOverArrayName === name && draggingArrayName !== name;
                      return (
                        <div
                          key={name}
                          data-testid={`project-array-item-${name}`}
                          draggable={!isRenaming && arrayNames.length > 1}
                          onDragStart={(e) => {
                            setDraggingArrayName(name);
                            e.dataTransfer.effectAllowed = 'move';
                            e.dataTransfer.setData('text/plain', name);
                          }}
                          onDragOver={(e) => {
                            if (!draggingArrayName || draggingArrayName === name) return;
                            e.preventDefault();
                            e.dataTransfer.dropEffect = 'move';
                            if (dragOverArrayName !== name) setDragOverArrayName(name);
                          }}
                          onDragLeave={() => {
                            if (dragOverArrayName === name) setDragOverArrayName(null);
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            const source = draggingArrayName || e.dataTransfer.getData('text/plain');
                            if (source && source !== name) handleReorderArrays(source, name);
                            setDraggingArrayName(null);
                            setDragOverArrayName(null);
                          }}
                          onDragEnd={() => {
                            setDraggingArrayName(null);
                            setDragOverArrayName(null);
                          }}
                          className={`rounded-lg px-2.5 py-2 text-sm transition-colors ${
                            selected
                              ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold border border-blue-200 dark:border-blue-800'
                              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 border border-transparent'
                          } ${isDragOver ? 'ring-2 ring-blue-500/70' : ''} ${
                            draggingArrayName === name ? 'opacity-50' : ''
                          }`}
                        >
                          {isRenaming ? (
                            <div className="space-y-1.5 font-normal">
                              <div className="flex items-center gap-1">
                                <input
                                  type="text"
                                  aria-label={`Edit name for array ${name}`}
                                  data-testid="rename-array-input"
                                  value={arrayRenameDraft}
                                  autoFocus
                                  onChange={(e) => {
                                    setArrayRenameDraft(e.target.value);
                                    if (arrayRenameError) setArrayRenameError('');
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      handleCommitRenameArray(name);
                                    } else if (e.key === 'Escape') {
                                      e.preventDefault();
                                      handleCancelRenameArray();
                                    }
                                  }}
                                  className="flex-1 min-w-0 rounded border border-blue-400 dark:border-blue-600 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                                />
                                <button
                                  type="button"
                                  aria-label={`Save array name ${name}`}
                                  data-testid="save-array-rename-btn"
                                  onClick={() => handleCommitRenameArray(name)}
                                  className="p-1 rounded bg-blue-600 text-white hover:bg-blue-700 cursor-pointer shrink-0"
                                  title="Save name"
                                >
                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Cancel renaming array ${name}`}
                                  onClick={handleCancelRenameArray}
                                  className="p-1 rounded border border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                                  title="Cancel"
                                >
                                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                              {arrayRenameDraft.trim() &&
                                sanitizedPreview &&
                                sanitizedPreview !== arrayRenameDraft.trim() && (
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                                    Will save as: {sanitizedPreview}
                                  </p>
                                )}
                              {arrayRenameError && (
                                <p
                                  role="alert"
                                  data-testid="rename-array-error"
                                  className="text-[11px] text-red-600 dark:text-red-400"
                                >
                                  {arrayRenameError}
                                </p>
                              )}
                            </div>
                          ) : (
                            <div className="flex items-center justify-between gap-1">
                              {arrayNames.length > 1 && (
                                <GripVertical
                                  className="h-3.5 w-3.5 text-slate-400/70 shrink-0 cursor-grab active:cursor-grabbing"
                                  aria-hidden="true"
                                />
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedArray(name);
                                  setArrayRowSearch('');
                                  setConfirmDeleteArrayName(null);
                                }}
                                className="flex-1 min-w-0 text-left truncate cursor-pointer"
                              >
                                <span className="font-mono text-xs">{name}</span>
                                <span className="ml-1.5 text-xs text-slate-400 tabular-nums">({count})</span>
                              </button>
                              <div className="flex items-center gap-0.5 shrink-0">
                                {arrayNames.length > 1 && (
                                  <>
                                    <button
                                      type="button"
                                      aria-label={`Move array ${name} up`}
                                      title="Move up"
                                      data-testid={`move-array-up-${name}`}
                                      disabled={arrIdx === 0}
                                      onClick={() => handleMoveArrayByDelta(name, -1)}
                                      className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 p-0.5 rounded cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                                    >
                                      <ArrowUp className="h-3 w-3" aria-hidden="true" />
                                    </button>
                                    <button
                                      type="button"
                                      aria-label={`Move array ${name} down`}
                                      title="Move down"
                                      data-testid={`move-array-down-${name}`}
                                      disabled={arrIdx === arrayNames.length - 1}
                                      onClick={() => handleMoveArrayByDelta(name, 1)}
                                      className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 p-0.5 rounded cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                                    >
                                      <ArrowDown className="h-3 w-3" aria-hidden="true" />
                                    </button>
                                  </>
                                )}
                                <button
                                  type="button"
                                  aria-label={`Duplicate array ${name}`}
                                  title={`Duplicate array ${name}`}
                                  data-testid={`duplicate-array-btn-${name}`}
                                  onClick={() => handleDuplicateArray(name)}
                                  className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 p-1 rounded cursor-pointer"
                                >
                                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Rename array ${name}`}
                                  title={`Rename array ${name}`}
                                  data-testid={`rename-array-btn-${name}`}
                                  onClick={() => handleStartRenameArray(name, 'sidebar')}
                                  className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 p-1 rounded cursor-pointer"
                                >
                                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Delete array ${name}`}
                                  title={`Delete array ${name}`}
                                  onClick={() => {
                                    handleCancelRenameArray();
                                    setConfirmDeleteArrayName((cur) => (cur === name ? null : name));
                                  }}
                                  className="text-slate-400 hover:text-red-600 p-1 rounded cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          )}
                          {confirming && (
                            <div
                              data-testid="array-delete-confirm"
                              className="mt-2 pt-2 border-t border-red-200 dark:border-red-900/60 flex items-center justify-between gap-1.5 text-[11px] font-normal"
                            >
                              <span className="font-semibold text-red-700 dark:text-red-400">Delete array?</span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setConfirmDeleteArrayName(null);
                                    handleDeleteArray(name);
                                  }}
                                  className="px-2 py-0.5 rounded bg-red-600 text-white font-semibold hover:bg-red-700 cursor-pointer"
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteArrayName(null)}
                                  className="px-2 py-0.5 rounded border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                    {arrayNames.length === 0 && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 py-2">No arrays yet. Create one below.</p>
                    )}
                  </div>

                  {/* Create New Array */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <label htmlFor="new-array-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Create New Array
                    </label>
                    <input
                      id="new-array-name"
                      type="text"
                      placeholder="e.g. inventory, quests, enemies"
                      value={newArrayName}
                      onChange={(e) => setNewArrayName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleCreateArray();
                      }}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-sm font-mono text-slate-900 dark:text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={handleCreateArray}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
                    >
                      <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
                      Add Array
                    </button>
                  </div>
                </div>
              </aside>

              {/* Selected Array Rows Editor */}
              <section className="lg:col-span-9 space-y-4">
                {activeArrayName ? (
                  <>
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div>
                        {editingArrayTarget?.name === activeArrayName &&
                        editingArrayTarget.source === 'header' ? (
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-base font-bold text-slate-500 dark:text-slate-400 font-mono">
                                arrays.
                              </span>
                              <input
                                type="text"
                                aria-label={`Edit title for array ${activeArrayName}`}
                                data-testid="rename-array-header-input"
                                value={arrayRenameDraft}
                                autoFocus
                                onChange={(e) => {
                                  setArrayRenameDraft(e.target.value);
                                  if (arrayRenameError) setArrayRenameError('');
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleCommitRenameArray(activeArrayName);
                                  } else if (e.key === 'Escape') {
                                    e.preventDefault();
                                    handleCancelRenameArray();
                                  }
                                }}
                                className="rounded-lg border border-blue-400 dark:border-blue-600 bg-white dark:bg-slate-950 px-2.5 py-1 text-sm font-mono font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                              />
                              <button
                                type="button"
                                aria-label="Save array title"
                                onClick={() => handleCommitRenameArray(activeArrayName)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
                              >
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                Save
                              </button>
                              <button
                                type="button"
                                aria-label="Cancel array title edit"
                                onClick={handleCancelRenameArray}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                              >
                                <X className="h-3.5 w-3.5" aria-hidden="true" />
                                Cancel
                              </button>
                            </div>
                            {arrayRenameError && (
                              <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                                {arrayRenameError}
                              </p>
                            )}
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 font-mono">
                              arrays.{activeArrayName}
                            </h2>
                            <button
                              type="button"
                              aria-label={`Edit array title ${activeArrayName}`}
                              data-testid="rename-array-header-btn"
                              onClick={() => handleStartRenameArray(activeArrayName, 'header')}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-300 dark:hover:border-blue-700 cursor-pointer transition-colors"
                            >
                              <Pencil className="h-3 w-3" aria-hidden="true" />
                              Rename
                            </button>
                            <button
                              type="button"
                              aria-label={`Duplicate array ${activeArrayName}`}
                              data-testid="duplicate-array-header-btn"
                              onClick={() => handleDuplicateArray(activeArrayName)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-300 dark:hover:border-blue-700 cursor-pointer transition-colors"
                            >
                              <Copy className="h-3 w-3" aria-hidden="true" />
                              Duplicate Array
                            </button>
                            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                              {activeArrayItems.length} {activeArrayItems.length === 1 ? 'item' : 'items'}
                            </span>
                          </div>
                        )}
                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                          <button
                            type="button"
                            data-testid="copy-array-path"
                            onClick={() => handleCopySyntax(`arrays.${activeArrayName}`)}
                            title="Copy data source path"
                            className="inline-flex items-center gap-1 font-mono text-[11px] bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-300 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded cursor-pointer transition-colors"
                          >
                            {copiedToken === `arrays.${activeArrayName}` ? (
                              <Check className="h-3 w-3 text-emerald-500" aria-hidden="true" />
                            ) : (
                              <Copy className="h-3 w-3 opacity-60" aria-hidden="true" />
                            )}
                            arrays.{activeArrayName}
                          </button>
                          <button
                            type="button"
                            data-testid="copy-array-count"
                            onClick={() => handleCopySyntax(`{{count(${activeArrayName})}}`)}
                            title="Copy row count syntax"
                            className="inline-flex items-center gap-1 font-mono text-[11px] bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-300 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded cursor-pointer transition-colors"
                          >
                            {copiedToken === `{{count(${activeArrayName})}}` ? (
                              <Check className="h-3 w-3 text-emerald-500" aria-hidden="true" />
                            ) : (
                              <Copy className="h-3 w-3 opacity-60" aria-hidden="true" />
                            )}
                            {`{{count(${activeArrayName})}}`}
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          data-testid="array-export-csv-btn"
                          onClick={() => {
                            const csv = arrayToCsv(activeArrayItems);
                            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `${activeArrayName}.csv`;
                            document.body.appendChild(a);
                            a.click();
                            document.body.removeChild(a);
                            window.setTimeout(() => URL.revokeObjectURL(url), 3000);
                            setCsvNotice(`Exported ${activeArrayItems.length} rows to ${activeArrayName}.csv.`);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          Export CSV
                        </button>
                        <button
                          type="button"
                          data-testid="array-template-csv-btn"
                          title="Download blank CSV with headers ready for Excel or Google Sheets"
                          onClick={() => {
                            const csv = arrayTemplateCsv(activeArrayItems);
                            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `${activeArrayName}_template.csv`;
                            document.body.appendChild(a);
                            a.click();
                            document.body.removeChild(a);
                            window.setTimeout(() => URL.revokeObjectURL(url), 3000);
                            setCsvNotice(`Downloaded blank CSV template ${activeArrayName}_template.csv.`);
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          Template
                        </button>
                        <div className="inline-flex items-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
                          <select
                            aria-label="CSV import mode"
                            data-testid="array-csv-import-mode"
                            value={csvImportMode}
                            onChange={(e) => setCsvImportMode(e.target.value as CsvArrayImportMode)}
                            className="bg-slate-50 dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 px-2 py-2 text-[11px] font-medium text-slate-700 dark:text-slate-200 focus:outline-none"
                          >
                            <option value="merge_by_id">Merge by ID</option>
                            <option value="append">Append Rows</option>
                            <option value="replace">Replace All</option>
                          </select>
                          <FileUploadButton
                            accept=".csv,text/csv"
                            onSelectFile={(file) => {
                              if (!activeArrayName) return;
                              const reader = new FileReader();
                              reader.onload = () => {
                                const res = mergeArrayRecordsFromCsv(
                                  activeArrayItems,
                                  String(reader.result || ''),
                                  activeArrayName,
                                  csvImportMode,
                                );
                                if (!res.ok) {
                                  setCsvNotice(`CSV import error: ${res.error}`);
                                  return;
                                }
                                preserveScrollPosition(() => {
                                  onUpdateProject((prev) => ({
                                    ...prev,
                                    data: {
                                      ...prev.data,
                                      arrays: {
                                        ...prev.data.arrays,
                                        [activeArrayName]: res.records,
                                      },
                                    },
                                  }));
                                });
                                setCsvNotice(
                                  csvImportMode === 'merge_by_id'
                                    ? `CSV merged into arrays.${activeArrayName}: ${res.updatedCount} updated, ${res.addedCount} added (existing photos preserved).`
                                    : csvImportMode === 'append'
                                      ? `Appended ${res.addedCount} rows from CSV into arrays.${activeArrayName}.`
                                      : `Replaced arrays.${activeArrayName} with ${res.records.length} rows (${res.columns.length} columns) from CSV.`,
                                );
                              };
                              reader.readAsText(file);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-2 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                            Import CSV
                          </FileUploadButton>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAddArrayRow()}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                          Add Row Item
                        </button>
                      </div>
                    </div>

                    {csvNotice && (
                      <div
                        role="status"
                        className="rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 px-3.5 py-2 text-xs text-blue-900 dark:text-blue-100 flex items-center justify-between gap-2"
                      >
                        <span>{csvNotice}</span>
                        <button
                          type="button"
                          onClick={() => setCsvNotice('')}
                          className="text-blue-700 dark:text-blue-300 font-semibold hover:underline cursor-pointer"
                        >
                          Dismiss
                        </button>
                      </div>
                    )}

                    {/* Add / Remove Custom Columns / Fields */}
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
                      <div className="flex flex-wrap items-end gap-3">
                        <div className="flex-1 min-w-[160px]">
                          <label htmlFor="new-field-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Add Custom Field to All Rows
                          </label>
                          <input
                            id="new-field-name"
                            type="text"
                            placeholder="e.g. attack, rarity, logoImage, price"
                            value={newFieldName}
                            onChange={(e) => setNewFieldName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleAddArrayField();
                            }}
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-mono"
                          />
                        </div>
                        <div className="w-44">
                          <label htmlFor="new-field-default" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Default Value
                          </label>
                          <input
                            id="new-field-default"
                            type="text"
                            placeholder="0 or text"
                            value={newFieldDefault}
                            onChange={(e) => setNewFieldDefault(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleAddArrayField();
                            }}
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleAddArrayField}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          Add Field
                        </button>
                      </div>

                      {activeArrayItems.length > 0 && (() => {
                        const fieldNames = Array.from(
                          new Set(activeArrayItems.flatMap((row) => Object.keys(row))),
                        );
                        const nonIdFields = fieldNames.filter((k) => k !== 'id');
                        const isEditingFieldInThisArray =
                          editingFieldTarget?.arrayName === activeArrayName;
                        return (
                          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                  Current Fields:
                                </span>
                                {nonIdFields.length > 1 && (
                                  <span className="text-[10px] text-slate-400 dark:text-slate-500">
                                    Drag or use ← → to reorder
                                  </span>
                                )}
                              </div>
                              {nonIdFields.length > 1 && (
                                <div className="inline-flex items-center gap-1">
                                  <span className="text-[10px] text-slate-400 dark:text-slate-500 mr-0.5 inline-flex items-center gap-1">
                                    <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                                    Auto-Sort:
                                  </span>
                                  <button
                                    type="button"
                                    data-testid="sort-array-fields-asc"
                                    aria-label="Sort fields A to Z"
                                    title="Automatically sort all fields A → Z (keeps id first)"
                                    onClick={() => handleSortArrayFields('asc')}
                                    className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-[10px] font-semibold text-slate-600 dark:text-slate-300 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
                                  >
                                    A–Z
                                  </button>
                                  <button
                                    type="button"
                                    data-testid="sort-array-fields-desc"
                                    aria-label="Sort fields Z to A"
                                    title="Automatically sort all fields Z → A (keeps id first)"
                                    onClick={() => handleSortArrayFields('desc')}
                                    className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-[10px] font-semibold text-slate-600 dark:text-slate-300 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
                                  >
                                    Z–A
                                  </button>
                                </div>
                              )}
                            </div>

                            <div
                              data-testid="array-fields-bar"
                              className="flex flex-wrap items-center gap-1.5"
                            >
                              {fieldNames.map((fname) => {
                                const isEditingThisField =
                                  isEditingFieldInThisArray &&
                                  editingFieldTarget?.fieldName === fname;
                                if (isEditingThisField) {
                                  return (
                                    <span
                                      key={fname}
                                      data-testid={`array-field-chip-${fname}`}
                                      className="inline-flex items-center gap-1 rounded-md border border-blue-400 dark:border-blue-500 bg-blue-50/70 dark:bg-blue-950/40 px-1.5 py-0.5 text-[11px]"
                                    >
                                      <input
                                        type="text"
                                        autoFocus
                                        data-testid="rename-array-field-input"
                                        aria-label={`New name for field ${fname}`}
                                        value={fieldRenameDraft}
                                        onChange={(e) => {
                                          setFieldRenameDraft(e.target.value);
                                          if (fieldRenameError) setFieldRenameError('');
                                        }}
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter') {
                                            e.preventDefault();
                                            handleCommitRenameArrayField(fname);
                                          } else if (e.key === 'Escape') {
                                            e.preventDefault();
                                            handleCancelRenameArrayField();
                                          }
                                        }}
                                        className="w-28 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-1.5 py-0.5 text-[11px] font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                                      />
                                      <button
                                        type="button"
                                        data-testid="confirm-rename-array-field"
                                        aria-label="Save field name"
                                        title="Save field name"
                                        onClick={() => handleCommitRenameArrayField(fname)}
                                        className="p-0.5 rounded text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 cursor-pointer"
                                      >
                                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                      </button>
                                      <button
                                        type="button"
                                        data-testid="cancel-rename-array-field"
                                        aria-label="Cancel rename field"
                                        title="Cancel"
                                        onClick={handleCancelRenameArrayField}
                                        className="p-0.5 rounded text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                                      >
                                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                                      </button>
                                    </span>
                                  );
                                }
                                const nonIdIdx = nonIdFields.indexOf(fname);
                                const canMoveLeft = nonIdIdx > 0;
                                const canMoveRight =
                                  nonIdIdx !== -1 && nonIdIdx < nonIdFields.length - 1;
                                const isDragTarget =
                                  dragOverFieldName === fname && draggingFieldName !== fname;
                                return (
                                  <span
                                    key={fname}
                                    data-testid={`array-field-chip-${fname}`}
                                    draggable={fname !== 'id' && nonIdFields.length > 1}
                                    onDragStart={(e) => {
                                      if (fname === 'id') return;
                                      setDraggingFieldName(fname);
                                      e.dataTransfer.effectAllowed = 'move';
                                      e.dataTransfer.setData('text/plain', fname);
                                    }}
                                    onDragOver={(e) => {
                                      if (fname === 'id' || !draggingFieldName) return;
                                      e.preventDefault();
                                      e.dataTransfer.dropEffect = 'move';
                                      if (dragOverFieldName !== fname) setDragOverFieldName(fname);
                                    }}
                                    onDragLeave={() => {
                                      if (dragOverFieldName === fname) setDragOverFieldName(null);
                                    }}
                                    onDrop={(e) => {
                                      e.preventDefault();
                                      const src =
                                        draggingFieldName || e.dataTransfer.getData('text/plain');
                                      if (src && fname !== 'id') {
                                        handleDropArrayField(src, fname);
                                      }
                                      setDraggingFieldName(null);
                                      setDragOverFieldName(null);
                                    }}
                                    onDragEnd={() => {
                                      setDraggingFieldName(null);
                                      setDragOverFieldName(null);
                                    }}
                                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-mono transition-colors ${
                                      isDragTarget
                                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-200 ring-1 ring-blue-400'
                                        : draggingFieldName === fname
                                          ? 'opacity-50 border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200'
                                    } ${fname !== 'id' && nonIdFields.length > 1 ? 'cursor-grab active:cursor-grabbing' : ''}`}
                                  >
                                    {fname !== 'id' && nonIdFields.length > 1 && (
                                      <GripVertical
                                        className="h-3 w-3 text-slate-400 shrink-0"
                                        aria-hidden="true"
                                      />
                                    )}
                                    <span>{fname}</span>
                                    {fname !== 'id' && (
                                      <>
                                        {nonIdFields.length > 1 && (
                                          <span className="inline-flex items-center gap-0.5 ml-0.5 pl-1 border-l border-slate-200 dark:border-slate-700">
                                            <button
                                              type="button"
                                              disabled={!canMoveLeft}
                                              data-testid={`move-field-left-${fname}`}
                                              aria-label={`Move field ${fname} left`}
                                              title={`Move "${fname}" left`}
                                              onClick={() => handleMoveArrayField(fname, -1)}
                                              className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                            >
                                              <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                                            </button>
                                            <button
                                              type="button"
                                              disabled={!canMoveRight}
                                              data-testid={`move-field-right-${fname}`}
                                              aria-label={`Move field ${fname} right`}
                                              title={`Move "${fname}" right`}
                                              onClick={() => handleMoveArrayField(fname, 1)}
                                              className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                            >
                                              <ArrowRight className="h-3 w-3" aria-hidden="true" />
                                            </button>
                                          </span>
                                        )}
                                        <span className="inline-flex items-center gap-0.5 pl-1 border-l border-slate-200 dark:border-slate-700">
                                          <button
                                            type="button"
                                            data-testid={`edit-array-field-${fname}`}
                                            aria-label={`Edit field name ${fname}`}
                                            title={`Rename field "${fname}" across all rows`}
                                            onClick={() => handleStartRenameArrayField(fname)}
                                            className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                                          >
                                            <Pencil className="h-3 w-3" aria-hidden="true" />
                                          </button>
                                          <button
                                            type="button"
                                            data-testid={`remove-array-field-${fname}`}
                                            aria-label={`Remove field ${fname} from all rows`}
                                            title={`Remove field "${fname}" from all rows`}
                                            onClick={() => handleRemoveArrayField(fname)}
                                            className="text-slate-400 hover:text-red-500 dark:hover:text-red-400 cursor-pointer"
                                          >
                                            <X className="h-3 w-3" aria-hidden="true" />
                                          </button>
                                        </span>
                                      </>
                                    )}
                                  </span>
                                );
                              })}
                            </div>
                            {isEditingFieldInThisArray && fieldRenameError && (
                              <p
                                role="alert"
                                data-testid="array-field-rename-error"
                                className="text-[11px] font-medium text-red-600 dark:text-red-400"
                              >
                                {fieldRenameError}
                              </p>
                            )}
                          </div>
                        );
                      })()}
                    </div>

                    {/* Search, Row Collapse & Collapsible Folders Toolbar */}
                    {(activeArrayItems.length > 0 || activeArrayGrouping.mode === 'manual') && (() => {
                      const groupableFields = Array.from(
                        new Set(activeArrayItems.flatMap((r) => Object.keys(r))),
                      ).filter((k) => k !== 'id' && !isImageField(k));
                      const allFolderSectionsPreview =
                        activeArrayGrouping.mode !== 'none'
                          ? groupIndexedArrayRows(
                              activeArrayItems.map((row, rowIdx) => ({ row, rowIdx })),
                              activeArrayGrouping,
                              {
                                includeEmptyManualFolders: true,
                                fieldValueOverrides: activeFieldSnapshot,
                              },
                            )
                          : [];

                      return (
                        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-3 space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="relative flex-1 min-w-[200px]">
                              <Search
                                className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                                aria-hidden="true"
                              />
                              <input
                                type="text"
                                data-testid="array-row-search"
                                aria-label={`Search rows in ${activeArrayName}`}
                                value={arrayRowSearch}
                                onChange={(e) => setArrayRowSearch(e.target.value)}
                                placeholder={`Search rows in arrays.${activeArrayName} by name, id, role, or field value...`}
                                className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                              />
                            </div>
                            {arrayRowSearch.trim() && (
                              <button
                                type="button"
                                onClick={() => setArrayRowSearch('')}
                                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline px-1.5 cursor-pointer"
                              >
                                Clear Search
                              </button>
                            )}
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                data-testid="collapse-all-array-rows"
                                onClick={() => {
                                  const nextMap: Record<number, boolean> = {};
                                  activeArrayItems.forEach((_, idx) => {
                                    nextMap[idx] = true;
                                  });
                                  setCollapsedRowsByArray((prev) => ({
                                    ...prev,
                                    [activeArrayName]: nextMap,
                                  }));
                                }}
                                className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                              >
                                Collapse All
                              </button>
                              <button
                                type="button"
                                data-testid="expand-all-array-rows"
                                onClick={() => {
                                  setCollapsedRowsByArray((prev) => ({
                                    ...prev,
                                    [activeArrayName]: {},
                                  }));
                                }}
                                className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                              >
                                Expand All
                              </button>
                            </div>
                          </div>

                          {/* Row Folders & Auto-Group Controls */}
                          <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                <Layers className="h-3.5 w-3.5 text-blue-500" aria-hidden="true" />
                                Row Folders:
                              </span>
                              <div
                                role="group"
                                aria-label="Array row folder grouping mode"
                                className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-0.5 text-[11px]"
                              >
                                {(
                                  [
                                    ['none', 'Flat List'],
                                    ['manual', 'Manual Folders'],
                                    ['field', 'Group by Field'],
                                  ] as const
                                ).map(([modeId, label]) => {
                                  const selected = draftRowGroupMode === modeId;
                                  const isPendingSelection = selected && hasPendingFolderModeChange;
                                  return (
                                    <button
                                      key={modeId}
                                      type="button"
                                      data-testid={`array-group-mode-${modeId}`}
                                      aria-pressed={selected}
                                      onClick={() => handleSelectDraftRowGroupMode(modeId)}
                                      className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                                        isPendingSelection
                                          ? 'bg-amber-500 text-slate-950 shadow-xs'
                                          : selected
                                            ? 'bg-blue-600 text-white shadow-xs'
                                            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
                                      }`}
                                    >
                                      {label}
                                    </button>
                                  );
                                })}
                              </div>

                              {draftRowGroupMode === 'field' && (
                                <select
                                  data-testid="array-group-by-field-select"
                                  aria-label="Group rows by field"
                                  value={draftGroupByField}
                                  onChange={(e) => handleSelectDraftGroupByField(e.target.value)}
                                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500 ${
                                    hasPendingFolderModeChange
                                      ? 'border-amber-400 dark:border-amber-500/80 bg-amber-50/50 dark:bg-amber-950/30'
                                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950'
                                  }`}
                                >
                                  {groupableFields.length === 0 ? (
                                    <option value="">No fields available</option>
                                  ) : (
                                    groupableFields.map((fk) => (
                                      <option key={fk} value={fk}>
                                        {humanizeFieldKey(fk)} ({fk})
                                      </option>
                                    ))
                                  )}
                                </select>
                              )}

                              {(hasPendingFolderModeChange ||
                                staleFieldGroupCount > 0 ||
                                activeArrayGrouping.mode === 'field') && (
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    data-testid="confirm-row-folders-btn"
                                    disabled={!hasPendingFolderModeChange && staleFieldGroupCount === 0}
                                    onClick={handleConfirmRowFolders}
                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                                      hasPendingFolderModeChange || staleFieldGroupCount > 0
                                        ? 'bg-blue-600 text-white hover:bg-blue-700 cursor-pointer shadow-xs'
                                        : 'border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/60 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                                    }`}
                                  >
                                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                    {hasPendingFolderModeChange
                                      ? 'Confirm'
                                      : staleFieldGroupCount > 0
                                        ? `Confirm (${staleFieldGroupCount})`
                                        : 'Confirmed'}
                                  </button>
                                  {hasPendingFolderModeChange && (
                                    <button
                                      type="button"
                                      data-testid="cancel-row-folders-btn"
                                      onClick={handleCancelRowFolders}
                                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                  )}
                                </div>
                              )}

                              {activeArrayGrouping.mode === 'manual' && !hasPendingFolderModeChange && (
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <input
                                    type="text"
                                    data-testid="new-array-folder-input"
                                    aria-label="New folder name"
                                    value={newRowFolderName}
                                    onChange={(e) => {
                                      setNewRowFolderName(e.target.value);
                                      if (rowFolderError) setRowFolderError('');
                                    }}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleCreateRowFolder();
                                      }
                                    }}
                                    placeholder="New folder (e.g. Group A)"
                                    className="w-44 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                                  />
                                  <button
                                    type="button"
                                    data-testid="create-array-folder-btn"
                                    onClick={handleCreateRowFolder}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-semibold hover:bg-blue-700 cursor-pointer"
                                  >
                                    <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
                                    Add Folder
                                  </button>
                                </div>
                              )}
                            </div>

                            {activeArrayGrouping.mode !== 'none' && allFolderSectionsPreview.length > 0 && (
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  data-testid="collapse-all-array-folders"
                                  onClick={() => {
                                    const nextMap: Record<string, boolean> = {};
                                    allFolderSectionsPreview.forEach((sec) => {
                                      nextMap[sec.id] = true;
                                    });
                                    setCollapsedFoldersByArray((prev) => ({
                                      ...prev,
                                      [activeArrayName]: nextMap,
                                    }));
                                  }}
                                  className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                >
                                  Collapse Folders
                                </button>
                                <button
                                  type="button"
                                  data-testid="expand-all-array-folders"
                                  onClick={() => {
                                    setCollapsedFoldersByArray((prev) => ({
                                      ...prev,
                                      [activeArrayName]: {},
                                    }));
                                  }}
                                  className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                >
                                  Expand Folders
                                </button>
                              </div>
                            )}
                          </div>

                          {rowFolderError && (
                            <p
                              role="alert"
                              data-testid="array-folder-error"
                              className="text-[11px] font-medium text-red-600 dark:text-red-400"
                            >
                              {rowFolderError}
                            </p>
                          )}
                          {hasPendingFolderModeChange ? (
                            <p
                              data-testid="row-folders-pending-notice"
                              className="text-[11px] font-medium text-amber-700 dark:text-amber-300"
                            >
                              Pending Row Folders change:{' '}
                              <strong>
                                {draftRowGroupMode === 'none'
                                  ? 'Flat List'
                                  : draftRowGroupMode === 'manual'
                                    ? 'Manual Folders'
                                    : `Group by Field (${draftGroupByField || 'none'})`}
                              </strong>{' '}
                              — click <strong>Confirm</strong> to apply.
                            </p>
                          ) : activeArrayGrouping.mode === 'field' && staleFieldGroupCount > 0 ? (
                            <p
                              data-testid="row-folders-stale-notice"
                              className="text-[11px] font-medium text-amber-700 dark:text-amber-300"
                            >
                              {staleFieldGroupCount}{' '}
                              {staleFieldGroupCount === 1 ? 'row value' : 'row values'} changed for{' '}
                              <code className="font-mono">{activeArrayGrouping.groupByField}</code> — folders stay locked while typing so your cursor keeps focus. Click{' '}
                              <strong>Confirm ({staleFieldGroupCount})</strong> when ready to re-sort folders.
                            </p>
                          ) : activeArrayGrouping.mode === 'field' && activeArrayGrouping.groupByField ? (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              Folders stay locked while editing{' '}
                              <code className="font-mono">{activeArrayGrouping.groupByField}</code> so your cursor never loses focus — click <strong>Confirm</strong> after editing to re-sort folders.
                            </p>
                          ) : activeArrayGrouping.mode === 'manual' ? (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              Editor-only folders — drag any row onto a folder or pick its folder dropdown. Game array data and Event Sheets remain untouched.
                            </p>
                          ) : null}
                        </div>
                      );
                    })()}

                    {/* Items List */}
                    <div className="space-y-3">
                      {activeArrayItems.length === 0 && activeArrayGrouping.mode !== 'manual' ? (
                        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                          This array currently starts empty (items can be added here or pushed at runtime via Event Sheet actions like <strong>Copy Item to Array</strong>).
                        </div>
                      ) : (() => {
                        const rowQ = arrayRowSearch.trim().toLowerCase();
                        const indexedRows = activeArrayItems
                          .map((row, rowIdx) => ({ row, rowIdx }))
                          .filter(({ row }) => {
                            if (!rowQ) return true;
                            return Object.entries(row).some(([k, v]) => {
                              if (typeof v === 'string' && v.startsWith('data:image/')) {
                                return k.toLowerCase().includes(rowQ);
                              }
                              return (
                                k.toLowerCase().includes(rowQ) ||
                                String(v ?? '').toLowerCase().includes(rowQ)
                              );
                            });
                          });

                        if (indexedRows.length === 0 && rowQ) {
                          return (
                            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                              No rows in <code className="font-mono">arrays.{activeArrayName}</code> match &ldquo;{arrayRowSearch}&rdquo;.
                            </div>
                          );
                        }

                        const renderRowCard = ({ row, rowIdx }: { row: DataRecord; rowIdx: number }) => {
                          const entries = Object.entries(row);
                          const isCollapsed = Boolean(collapsedRowsByArray[activeArrayName]?.[rowIdx]);
                          const rowKey = getArrayRowStableKey(row, rowIdx);
                          const assignedFolderId =
                            activeArrayGrouping.mode === 'manual'
                              ? activeArrayGrouping.rowFolderMap[rowKey] ?? UNGROUPED_ROW_FOLDER_ID
                              : UNGROUPED_ROW_FOLDER_ID;
                          const toggleRowCollapsed = () => {
                            setCollapsedRowsByArray((prev) => ({
                              ...prev,
                              [activeArrayName]: {
                                ...(prev[activeArrayName] ?? {}),
                                [rowIdx]: !prev[activeArrayName]?.[rowIdx],
                              },
                            }));
                          };
                          const isManualDraggable = activeArrayGrouping.mode === 'manual';

                          return (
                            <div
                              key={`${activeArrayName}-${rowIdx}`}
                              data-testid="array-row-card"
                              data-collapsed={isCollapsed ? 'true' : 'false'}
                              draggable={isManualDraggable}
                              onDragStart={
                                isManualDraggable
                                  ? (e) => {
                                      setDraggingRowKey(rowKey);
                                      e.dataTransfer.effectAllowed = 'move';
                                      e.dataTransfer.setData('text/plain', rowKey);
                                    }
                                  : undefined
                              }
                              onDragEnd={
                                isManualDraggable
                                  ? () => {
                                      setDraggingRowKey(null);
                                      setDragOverFolderId(null);
                                    }
                                  : undefined
                              }
                              className={`rounded-xl border bg-white dark:bg-slate-900 p-4 space-y-3 transition-opacity ${
                                draggingRowKey === rowKey
                                  ? 'opacity-50 border-blue-400 dark:border-blue-500'
                                  : 'border-slate-200 dark:border-slate-800'
                              }`}
                            >
                              <div
                                className={`flex flex-wrap items-center justify-between gap-2 ${
                                  isCollapsed ? '' : 'border-b border-slate-100 dark:border-slate-800 pb-2'
                                }`}
                              >
                                <div className="flex-1 min-w-0 flex items-center gap-1.5">
                                  {isManualDraggable && (
                                    <GripVertical
                                      className="h-3.5 w-3.5 text-slate-400 shrink-0 cursor-grab active:cursor-grabbing"
                                      aria-hidden="true"
                                    />
                                  )}
                                  <button
                                    type="button"
                                    data-testid={`toggle-array-row-${rowIdx}`}
                                    aria-expanded={!isCollapsed}
                                    onClick={toggleRowCollapsed}
                                    className="flex-1 min-w-0 flex items-center gap-2 text-xs text-left cursor-pointer group"
                                  >
                                    {isCollapsed ? (
                                      <ChevronRight
                                        className="h-4 w-4 text-slate-400 group-hover:text-blue-600 shrink-0"
                                        aria-hidden="true"
                                      />
                                    ) : (
                                      <ChevronDown
                                        className="h-4 w-4 text-slate-400 group-hover:text-blue-600 shrink-0"
                                        aria-hidden="true"
                                      />
                                    )}
                                    <span className="font-mono font-semibold text-slate-400 tabular-nums shrink-0">
                                      #{rowIdx + 1}
                                    </span>
                                    <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                                      {String(row.name ?? row.title ?? row.id ?? `Item ${rowIdx + 1}`)}
                                    </span>
                                    {row.id != null && String(row.id) !== '' && (
                                      <span className="font-mono text-slate-400 truncate">id: {String(row.id)}</span>
                                    )}
                                    {isCollapsed && (
                                      <span className="text-[11px] text-slate-400 shrink-0">
                                        · {entries.length} {entries.length === 1 ? 'field' : 'fields'}
                                      </span>
                                    )}
                                  </button>
                                </div>
                                <div className="flex items-center gap-2.5 shrink-0">
                                  {activeArrayGrouping.mode === 'manual' && activeArrayGrouping.folders.length > 0 && (
                                    <select
                                      data-testid={`row-folder-select-${rowIdx}`}
                                      aria-label={`Folder for row ${rowIdx + 1}`}
                                      value={assignedFolderId}
                                      onChange={(e) => handleAssignRowToFolder(rowKey, e.target.value)}
                                      className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-500 cursor-pointer max-w-[140px]"
                                    >
                                      <option value={UNGROUPED_ROW_FOLDER_ID}>Ungrouped</option>
                                      {activeArrayGrouping.folders.map((f) => (
                                        <option key={f.id} value={f.id}>
                                          {f.name}
                                        </option>
                                      ))}
                                    </select>
                                  )}
                                  <button
                                    type="button"
                                    data-testid="duplicate-array-row"
                                    aria-label={`Duplicate row ${rowIdx + 1}`}
                                    onClick={() => handleDuplicateArrayRow(rowIdx)}
                                    className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                                  >
                                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                    Duplicate
                                  </button>
                                  <button
                                    type="button"
                                    aria-label={`Delete row ${rowIdx + 1}`}
                                    onClick={() => handleDeleteArrayRow(rowIdx)}
                                    className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 hover:text-red-600 cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    Remove
                                  </button>
                                </div>
                              </div>

                              {!isCollapsed && (
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                {entries.map(([field, val]) => {
                                  const fieldId = `arr-${activeArrayName}-${rowIdx}-${field}`;
                                  const isImg = isImageField(field) || isImageValue(val);
                                  const isNum = typeof val === 'number';
                                  const isBool = typeof val === 'boolean';
                                  const arrayImgSel = isImg
                                    ? resolveImagePickerSelection(val, imageAssets, GALLERY_URLS)
                                    : null;

                                  return (
                                    <div key={field} className="space-y-1">
                                      <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                                        <label htmlFor={fieldId} className="font-mono">
                                          {field}
                                        </label>
                                        {isImg && (
                                          <div className="flex items-center gap-2 shrink-0">
                                            {arrayImgSel?.hasImage && (
                                              <button
                                                type="button"
                                                data-testid={`array-photo-clear-${rowIdx}-${field}`}
                                                aria-label={`Clear photo for ${field} in row ${rowIdx + 1}`}
                                                title={`Clear photo for ${field}`}
                                                onClick={() => handleUpdateArrayCell(rowIdx, field, '')}
                                                className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                                              >
                                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                                                Clear
                                              </button>
                                            )}
                                            <FileUploadButton
                                              accept="image/*"
                                              data-testid={`array-photo-upload-${rowIdx}-${field}`}
                                              aria-label={`Upload photo for ${field} in row ${rowIdx + 1}`}
                                              onSelectFile={(f) => handleUploadImageForCell(rowIdx, field, f)}
                                              className="inline-flex items-center gap-1 text-[11px] text-blue-600 hover:underline cursor-pointer"
                                            >
                                              <Upload className="h-3 w-3" aria-hidden="true" />
                                              Upload
                                            </FileUploadButton>
                                          </div>
                                        )}
                                      </div>

                                      {isImg && arrayImgSel ? (
                                        <div className="flex items-center gap-2">
                                          <div className="h-9 w-9 shrink-0 rounded-md overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
                                            {resolveAssetPreviewUrl(val, imageAssets) ? (
                                              <SafeImage
                                                src={resolveAssetPreviewUrl(val, imageAssets)}
                                                alt={field}
                                                className="h-full w-full object-cover"
                                              />
                                            ) : (
                                              <div className="h-full w-full flex items-center justify-center text-slate-400">
                                                <ImageIcon className="h-4 w-4" aria-hidden="true" />
                                              </div>
                                            )}
                                          </div>
                                          <select
                                            id={fieldId}
                                            value={arrayImgSel.selectValue}
                                            onChange={(e) => {
                                              if (e.target.value !== '__custom__') {
                                                handleUpdateArrayCell(rowIdx, field, e.target.value);
                                              }
                                            }}
                                            className="flex-1 min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                                          >
                                            <option value="">None (No Image)</option>
                                            {arrayImgSel.isCustomOrUploaded && (
                                              <option value="__custom__">Custom / Uploaded</option>
                                            )}
                                            {imageAssets.length > 0 && (
                                              <optgroup label="Project Media Assets">
                                                {imageAssets.map((a) => (
                                                  <option key={a.id} value={`asset:${a.id}`}>
                                                    {a.name} ({a.category})
                                                  </option>
                                                ))}
                                              </optgroup>
                                            )}
                                            <optgroup label="Built-in Artwork">
                                              {ARTWORK_GALLERY.map((art) => (
                                                <option key={art.url} value={art.url}>
                                                  {art.label}
                                                </option>
                                              ))}
                                            </optgroup>
                                          </select>
                                        </div>
                                      ) : isBool ? (
                                        <label className="flex items-center gap-2 text-xs text-slate-800 dark:text-slate-200 py-1.5">
                                          <input
                                            id={fieldId}
                                            type="checkbox"
                                            checked={Boolean(val)}
                                            onChange={(e) =>
                                              handleUpdateArrayCell(rowIdx, field, e.target.checked)
                                            }
                                            className="accent-blue-600 h-4 w-4"
                                          />
                                          {val ? 'true' : 'false'}
                                        </label>
                                      ) : isNum ? (
                                        <input
                                          id={fieldId}
                                          type="number"
                                          value={val}
                                          onChange={(e) =>
                                            handleUpdateArrayCell(rowIdx, field, Number(e.target.value))
                                          }
                                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs tabular-nums text-slate-900 dark:text-slate-100"
                                        />
                                      ) : (
                                        <input
                                          id={fieldId}
                                          type="text"
                                          value={String(val ?? '')}
                                          onChange={(e) =>
                                            handleUpdateArrayCell(rowIdx, field, e.target.value)
                                          }
                                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
                                        />
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                              )}
                            </div>
                          );
                        };

                        if (activeArrayGrouping.mode === 'none') {
                          return indexedRows.map(renderRowCard);
                        }

                        const folderSections = groupIndexedArrayRows(indexedRows, activeArrayGrouping, {
                          includeEmptyManualFolders: !rowQ,
                          fieldValueOverrides: activeFieldSnapshot,
                        });

                        if (folderSections.length === 0) {
                          return indexedRows.map(renderRowCard);
                        }

                        return folderSections.map((section) => {
                          const isFolderCollapsed = Boolean(
                            collapsedFoldersByArray[activeArrayName]?.[section.id],
                          );
                          const isEditingThisFolder =
                            section.isManualFolder && editingRowFolderId === section.id;
                          const isDropTarget =
                            activeArrayGrouping.mode === 'manual' && dragOverFolderId === section.id;
                          const toggleFolderCollapsed = () => {
                            setCollapsedFoldersByArray((prev) => ({
                              ...prev,
                              [activeArrayName]: {
                                ...(prev[activeArrayName] ?? {}),
                                [section.id]: !prev[activeArrayName]?.[section.id],
                              },
                            }));
                          };

                          return (
                            <div
                              key={section.id}
                              data-testid="array-folder-section"
                              data-folder-id={section.id}
                              data-collapsed={isFolderCollapsed ? 'true' : 'false'}
                              onDragOver={
                                activeArrayGrouping.mode === 'manual'
                                  ? (e) => {
                                      e.preventDefault();
                                      e.dataTransfer.dropEffect = 'move';
                                      if (dragOverFolderId !== section.id) {
                                        setDragOverFolderId(section.id);
                                      }
                                    }
                                  : undefined
                              }
                              onDragLeave={
                                activeArrayGrouping.mode === 'manual'
                                  ? (e) => {
                                      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                                        setDragOverFolderId((cur) => (cur === section.id ? null : cur));
                                      }
                                    }
                                  : undefined
                              }
                              onDrop={
                                activeArrayGrouping.mode === 'manual'
                                  ? (e) => {
                                      e.preventDefault();
                                      const droppedKey =
                                        draggingRowKey || e.dataTransfer.getData('text/plain');
                                      if (droppedKey) {
                                        handleAssignRowToFolder(droppedKey, section.id);
                                      }
                                      setDraggingRowKey(null);
                                      setDragOverFolderId(null);
                                    }
                                  : undefined
                              }
                              className={`rounded-xl border transition-colors ${
                                isDropTarget
                                  ? 'border-blue-500 ring-2 ring-blue-500/25 bg-blue-50/40 dark:bg-blue-950/30'
                                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50'
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
                                {isEditingThisFolder ? (
                                  <div className="flex-1 min-w-[200px] space-y-1">
                                    <div className="flex items-center gap-1.5">
                                      <FolderOpen
                                        className="h-4 w-4 text-blue-500 shrink-0"
                                        aria-hidden="true"
                                      />
                                      <input
                                        type="text"
                                        data-testid="rename-array-folder-input"
                                        aria-label={`Rename folder ${section.label}`}
                                        value={rowFolderRenameDraft}
                                        autoFocus
                                        onChange={(e) => {
                                          setRowFolderRenameDraft(e.target.value);
                                          if (rowFolderRenameError) setRowFolderRenameError('');
                                        }}
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter') {
                                            e.preventDefault();
                                            handleCommitRenameRowFolder(section.id);
                                          } else if (e.key === 'Escape') {
                                            e.preventDefault();
                                            handleCancelRenameRowFolder();
                                          }
                                        }}
                                        className="w-52 rounded-md border border-blue-500 bg-white dark:bg-slate-950 px-2 py-1 text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-none"
                                      />
                                      <button
                                        type="button"
                                        data-testid="save-array-folder-rename"
                                        aria-label="Save folder name"
                                        onClick={() => handleCommitRenameRowFolder(section.id)}
                                        className="p-1 rounded bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                                      >
                                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                      </button>
                                      <button
                                        type="button"
                                        aria-label="Cancel folder rename"
                                        onClick={handleCancelRenameRowFolder}
                                        className="p-1 rounded border border-slate-300 dark:border-slate-700 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                      >
                                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                                      </button>
                                    </div>
                                    {rowFolderRenameError && (
                                      <p
                                        role="alert"
                                        className="text-[11px] font-medium text-red-600 dark:text-red-400"
                                      >
                                        {rowFolderRenameError}
                                      </p>
                                    )}
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    data-testid={`toggle-array-folder-${section.id}`}
                                    aria-expanded={!isFolderCollapsed}
                                    onClick={toggleFolderCollapsed}
                                    className="flex-1 min-w-0 flex items-center gap-2 text-left cursor-pointer group"
                                  >
                                    {isFolderCollapsed ? (
                                      <ChevronRight
                                        className="h-4 w-4 text-slate-400 group-hover:text-blue-500 shrink-0"
                                        aria-hidden="true"
                                      />
                                    ) : (
                                      <ChevronDown
                                        className="h-4 w-4 text-slate-400 group-hover:text-blue-500 shrink-0"
                                        aria-hidden="true"
                                      />
                                    )}
                                    {isFolderCollapsed ? (
                                      <Folder
                                        className={`h-4 w-4 shrink-0 ${
                                          section.isUngrouped
                                            ? 'text-slate-400'
                                            : 'text-blue-500 dark:text-blue-400'
                                        }`}
                                        aria-hidden="true"
                                      />
                                    ) : (
                                      <FolderOpen
                                        className={`h-4 w-4 shrink-0 ${
                                          section.isUngrouped
                                            ? 'text-slate-400'
                                            : 'text-blue-500 dark:text-blue-400'
                                        }`}
                                        aria-hidden="true"
                                      />
                                    )}
                                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                                      {section.label}
                                    </span>
                                    <span className="px-2 py-0.5 rounded-full bg-slate-200/80 dark:bg-slate-800 text-[10px] font-semibold text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
                                      {section.items.length}{' '}
                                      {section.items.length === 1 ? 'item' : 'items'}
                                    </span>
                                    {activeArrayGrouping.mode === 'field' && !section.isUngrouped && (
                                      <span className="text-[10px] font-mono text-slate-400 shrink-0">
                                        {activeArrayGrouping.groupByField}
                                      </span>
                                    )}
                                  </button>
                                )}

                                {section.isManualFolder && !isEditingThisFolder && (
                                  <div className="flex items-center gap-2 shrink-0">
                                    <button
                                      type="button"
                                      data-testid={`add-row-in-folder-${section.id}`}
                                      aria-label={`Add row item in folder ${section.label}`}
                                      onClick={() => handleAddArrayRow(section.id)}
                                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                                    >
                                      <Plus className="h-3 w-3" aria-hidden="true" />
                                      Add Item
                                    </button>
                                    <button
                                      type="button"
                                      data-testid={`rename-folder-btn-${section.id}`}
                                      aria-label={`Rename folder ${section.label}`}
                                      onClick={() =>
                                        handleStartRenameRowFolder(section.id, section.label)
                                      }
                                      className="p-1 rounded-md text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer"
                                    >
                                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                    </button>
                                    <button
                                      type="button"
                                      data-testid={`delete-folder-btn-${section.id}`}
                                      aria-label={`Delete folder ${section.label}`}
                                      onClick={() =>
                                        handleDeleteRowFolder(section.id, section.label)
                                      }
                                      className="p-1 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    </button>
                                  </div>
                                )}
                              </div>

                              {!isFolderCollapsed && (
                                <div className="px-3 pb-3 pt-1 space-y-2.5 border-t border-slate-200/70 dark:border-slate-800/70">
                                  {section.items.length === 0 ? (
                                    <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 px-4 py-5 text-center text-xs text-slate-500 dark:text-slate-400">
                                      Folder is empty — drag a row item here, use a row&apos;s folder dropdown, or click <strong>Add Item</strong>.
                                    </div>
                                  ) : (
                                    section.items.map(renderRowCard)
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        });
                      })()}
                    </div>
                  </>
                ) : (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                    Select or create an array on the left to manage its items.
                  </div>
                )}
              </section>
            </div>
          )}

          {/* ===================== DICTIONARIES TAB ===================== */}
          {subTab === 'dictionaries' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <aside className="lg:col-span-3 space-y-4">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Project Dictionaries
                    </div>
                    {dictNames.length > 1 && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          data-testid="sort-dicts-asc"
                          onClick={() => handleSortDicts('asc')}
                          title="Sort Project Dictionaries A–Z"
                          className="px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[10px] font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-300 dark:hover:border-blue-700 cursor-pointer"
                        >
                          A–Z
                        </button>
                        <button
                          type="button"
                          data-testid="sort-dicts-desc"
                          onClick={() => handleSortDicts('desc')}
                          title="Sort Project Dictionaries Z–A"
                          className="px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[10px] font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-300 dark:hover:border-blue-700 cursor-pointer"
                        >
                          Z–A
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="space-y-1">
                    {dictNames.map((name, dictIdx) => {
                      const entryCount = Object.keys(project.data.dictionaries[name] ?? {}).length;
                      const selected = name === activeDictName;
                      const confirming = confirmDeleteDictName === name;
                      const isRenaming =
                        editingDictTarget?.name === name &&
                        editingDictTarget.source === 'sidebar';
                      const sanitizedPreview = sanitizeIdentifier(dictRenameDraft);
                      const isDragOver = dragOverDictName === name && draggingDictName !== name;
                      return (
                        <div
                          key={name}
                          data-testid={`project-dict-item-${name}`}
                          draggable={!isRenaming && dictNames.length > 1}
                          onDragStart={(e) => {
                            setDraggingDictName(name);
                            e.dataTransfer.effectAllowed = 'move';
                            e.dataTransfer.setData('text/plain', name);
                          }}
                          onDragOver={(e) => {
                            if (!draggingDictName || draggingDictName === name) return;
                            e.preventDefault();
                            e.dataTransfer.dropEffect = 'move';
                            if (dragOverDictName !== name) setDragOverDictName(name);
                          }}
                          onDragLeave={() => {
                            if (dragOverDictName === name) setDragOverDictName(null);
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            const source = draggingDictName || e.dataTransfer.getData('text/plain');
                            if (source && source !== name) handleReorderDicts(source, name);
                            setDraggingDictName(null);
                            setDragOverDictName(null);
                          }}
                          onDragEnd={() => {
                            setDraggingDictName(null);
                            setDragOverDictName(null);
                          }}
                          className={`rounded-lg px-2.5 py-2 text-sm transition-colors ${
                            selected
                              ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold border border-blue-200 dark:border-blue-800'
                              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 border border-transparent'
                          } ${isDragOver ? 'ring-2 ring-blue-500/70' : ''} ${
                            draggingDictName === name ? 'opacity-50' : ''
                          }`}
                        >
                          {isRenaming ? (
                            <div className="space-y-1.5 font-normal">
                              <div className="flex items-center gap-1">
                                <input
                                  type="text"
                                  aria-label={`Edit name for dictionary ${name}`}
                                  data-testid="rename-dict-input"
                                  value={dictRenameDraft}
                                  autoFocus
                                  onChange={(e) => {
                                    setDictRenameDraft(e.target.value);
                                    if (dictRenameError) setDictRenameError('');
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      handleCommitRenameDict(name);
                                    } else if (e.key === 'Escape') {
                                      e.preventDefault();
                                      handleCancelRenameDict();
                                    }
                                  }}
                                  className="flex-1 min-w-0 rounded border border-blue-400 dark:border-blue-600 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                                />
                                <button
                                  type="button"
                                  aria-label={`Save dictionary name ${name}`}
                                  data-testid="save-dict-rename-btn"
                                  onClick={() => handleCommitRenameDict(name)}
                                  className="p-1 rounded bg-blue-600 text-white hover:bg-blue-700 cursor-pointer shrink-0"
                                  title="Save name"
                                >
                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Cancel renaming dictionary ${name}`}
                                  onClick={handleCancelRenameDict}
                                  className="p-1 rounded border border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                                  title="Cancel"
                                >
                                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                              {dictRenameDraft.trim() &&
                                sanitizedPreview &&
                                sanitizedPreview !== dictRenameDraft.trim() && (
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                                    Will save as: {sanitizedPreview}
                                  </p>
                                )}
                              {dictRenameError && (
                                <p
                                  role="alert"
                                  data-testid="rename-dict-error"
                                  className="text-[11px] text-red-600 dark:text-red-400"
                                >
                                  {dictRenameError}
                                </p>
                              )}
                            </div>
                          ) : (
                            <div className="flex items-center justify-between gap-1">
                              {dictNames.length > 1 && (
                                <GripVertical
                                  className="h-3.5 w-3.5 text-slate-400/70 shrink-0 cursor-grab active:cursor-grabbing"
                                  aria-hidden="true"
                                />
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedDict(name);
                                  setConfirmDeleteDictName(null);
                                }}
                                className="flex-1 min-w-0 text-left truncate cursor-pointer"
                              >
                                <span className="font-mono text-xs">{name}</span>
                                <span className="ml-1.5 text-xs text-slate-400 tabular-nums">
                                  ({entryCount})
                                </span>
                              </button>
                              <div className="flex items-center gap-0.5 shrink-0">
                                {dictNames.length > 1 && (
                                  <>
                                    <button
                                      type="button"
                                      aria-label={`Move dictionary ${name} up`}
                                      title="Move up"
                                      data-testid={`move-dict-up-${name}`}
                                      disabled={dictIdx === 0}
                                      onClick={() => handleMoveDictByDelta(name, -1)}
                                      className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 p-0.5 rounded cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                                    >
                                      <ArrowUp className="h-3 w-3" aria-hidden="true" />
                                    </button>
                                    <button
                                      type="button"
                                      aria-label={`Move dictionary ${name} down`}
                                      title="Move down"
                                      data-testid={`move-dict-down-${name}`}
                                      disabled={dictIdx === dictNames.length - 1}
                                      onClick={() => handleMoveDictByDelta(name, 1)}
                                      className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 p-0.5 rounded cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                                    >
                                      <ArrowDown className="h-3 w-3" aria-hidden="true" />
                                    </button>
                                  </>
                                )}
                                <button
                                  type="button"
                                  aria-label={`Rename dictionary ${name}`}
                                  title={`Rename dictionary ${name}`}
                                  data-testid={`rename-dict-btn-${name}`}
                                  onClick={() => handleStartRenameDict(name, 'sidebar')}
                                  className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 p-1 rounded cursor-pointer"
                                >
                                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Delete dictionary ${name}`}
                                  title={`Delete dictionary ${name}`}
                                  onClick={() => {
                                    handleCancelRenameDict();
                                    setConfirmDeleteDictName((cur) => (cur === name ? null : name));
                                  }}
                                  className="text-slate-400 hover:text-red-600 p-1 rounded cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          )}
                          {confirming && (
                            <div className="mt-2 pt-2 border-t border-red-200 dark:border-red-900/60 flex items-center justify-between gap-1.5 text-[11px] font-normal">
                              <span className="font-semibold text-red-700 dark:text-red-400">Delete map?</span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setConfirmDeleteDictName(null);
                                    handleDeleteDict(name);
                                  }}
                                  className="px-2 py-0.5 rounded bg-red-600 text-white font-semibold hover:bg-red-700 cursor-pointer"
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteDictName(null)}
                                  className="px-2 py-0.5 rounded border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <label htmlFor="new-dict-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Create New Dictionary
                    </label>
                    <input
                      id="new-dict-name"
                      type="text"
                      placeholder="e.g. playerStats, flags"
                      value={newDictName}
                      onChange={(e) => setNewDictName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleCreateDict();
                      }}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-sm font-mono text-slate-900 dark:text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={handleCreateDict}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
                    >
                      <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
                      Add Dictionary
                    </button>
                  </div>
                </div>
              </aside>

              <section className="lg:col-span-9 space-y-4">
                {activeDictName ? (
                  <>
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                      {editingDictTarget?.name === activeDictName &&
                      editingDictTarget.source === 'header' ? (
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-base font-bold text-slate-500 dark:text-slate-400 font-mono">
                              dictionaries.
                            </span>
                            <input
                              type="text"
                              aria-label={`Edit title for dictionary ${activeDictName}`}
                              data-testid="rename-dict-header-input"
                              value={dictRenameDraft}
                              autoFocus
                              onChange={(e) => {
                                setDictRenameDraft(e.target.value);
                                if (dictRenameError) setDictRenameError('');
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleCommitRenameDict(activeDictName);
                                } else if (e.key === 'Escape') {
                                  e.preventDefault();
                                  handleCancelRenameDict();
                                }
                              }}
                              className="rounded-lg border border-blue-400 dark:border-blue-600 bg-white dark:bg-slate-950 px-2.5 py-1 text-sm font-mono font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                            />
                            <button
                              type="button"
                              aria-label="Save dictionary title"
                              onClick={() => handleCommitRenameDict(activeDictName)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              Save
                            </button>
                            <button
                              type="button"
                              aria-label="Cancel dictionary title edit"
                              onClick={handleCancelRenameDict}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                              Cancel
                            </button>
                          </div>
                          {dictRenameError && (
                            <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                              {dictRenameError}
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 font-mono">
                              dictionaries.{activeDictName}
                            </h2>
                            <button
                              type="button"
                              aria-label={`Edit dictionary title ${activeDictName}`}
                              data-testid="rename-dict-header-btn"
                              onClick={() => handleStartRenameDict(activeDictName, 'header')}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-300 dark:hover:border-blue-700 cursor-pointer transition-colors"
                            >
                              <Pencil className="h-3 w-3" aria-hidden="true" />
                              Rename
                            </button>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              data-testid="dict-export-csv-btn"
                              onClick={() => {
                                const csv = dictionaryToCsv(activeDictObj);
                                const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = `dict_${activeDictName}.csv`;
                                document.body.appendChild(a);
                                a.click();
                                document.body.removeChild(a);
                                window.setTimeout(() => URL.revokeObjectURL(url), 3000);
                                setDictNotice(
                                  `Exported ${dictEntries.length} entries to dict_${activeDictName}.csv.`,
                                );
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <Download className="h-3.5 w-3.5" aria-hidden="true" />
                              Export CSV
                            </button>
                            <FileUploadButton
                              accept=".csv,text/csv"
                              onSelectFile={(file) => {
                                if (!activeDictName) return;
                                const reader = new FileReader();
                                reader.onload = () => {
                                  const res = csvToDictionary(
                                    String(reader.result || ''),
                                    activeDictObj,
                                    'merge',
                                  );
                                  if (!res.ok) {
                                    setDictNotice(`CSV import error: ${res.error}`);
                                    return;
                                  }
                                  onUpdateProject((prev) => ({
                                    ...prev,
                                    data: {
                                      ...prev.data,
                                      dictionaries: {
                                        ...prev.data.dictionaries,
                                        [activeDictName]: res.dictionary,
                                      },
                                    },
                                  }));
                                  setDictNotice(
                                    `Imported ${res.importedCount} entries into dictionaries.${activeDictName} from CSV.`,
                                  );
                                };
                                reader.readAsText(file);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                              Import CSV
                            </FileUploadButton>
                          </div>
                        </div>
                      )}
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        Read fields directly with{' '}
                        <code className="font-mono bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">
                          {`{{dictionaries.${activeDictName}.key}}`}
                        </code>{' '}
                        or dynamically look up stored objects with{' '}
                        <code className="font-mono bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">
                          {`{{lookup:${activeDictName}:variables.selectedId:name}}`}
                        </code>
                        .
                      </p>
                    </div>

                    {dictNotice && (
                      <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-2.5 text-xs text-emerald-800 dark:text-emerald-200 flex items-center justify-between gap-2">
                        <span>{dictNotice}</span>
                        <button
                          type="button"
                          onClick={() => setDictNotice('')}
                          aria-label="Dismiss dictionary notice"
                          className="text-emerald-600 dark:text-emerald-300 hover:underline font-semibold cursor-pointer"
                        >
                          Dismiss
                        </button>
                      </div>
                    )}

                    {/* Add Entry Form */}
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                      <div className="sm:col-span-4">
                        <label htmlFor="dict-entry-key" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Key Name
                        </label>
                        <input
                          id="dict-entry-key"
                          type="text"
                          placeholder="e.g. name, hp, npc_1"
                          value={newEntryKey}
                          onChange={(e) => setNewEntryKey(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-mono"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label htmlFor="dict-entry-kind" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Value Type
                        </label>
                        <select
                          id="dict-entry-kind"
                          value={newEntryKind}
                          onChange={(e) => {
                            const nextKind = e.target.value as 'string' | 'number' | 'boolean' | 'image' | 'object';
                            setNewEntryKind(nextKind);
                            if (nextKind === 'boolean') {
                              setNewEntryValue('false');
                            } else if (nextKind === 'image' && !newEntryValue && imageAssets[0]) {
                              setNewEntryValue(`asset:${imageAssets[0].id}`);
                            } else if (nextKind === 'number' && (newEntryValue === 'true' || newEntryValue === 'false')) {
                              setNewEntryValue('0');
                            }
                          }}
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                        >
                          <option value="string">Text</option>
                          <option value="number">Number</option>
                          <option value="boolean">Boolean (true / false)</option>
                          <option value="image">Image / Photo</option>
                          <option value="object">Record Object</option>
                        </select>
                      </div>
                      <div className="sm:col-span-3">
                        <label htmlFor="dict-entry-val" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Initial Value
                        </label>
                        {newEntryKind === 'boolean' ? (
                          <select
                            id="dict-entry-val"
                            value={newEntryValue === 'true' ? 'true' : 'false'}
                            onChange={(e) => setNewEntryValue(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                          >
                            <option value="true">true</option>
                            <option value="false">false</option>
                          </select>
                        ) : newEntryKind === 'image' ? (
                          <div className="flex items-center gap-1.5">
                            <select
                              id="dict-entry-val"
                              value={resolveImagePickerSelection(newEntryValue, imageAssets, GALLERY_URLS).selectValue}
                              onChange={(e) => {
                                if (e.target.value !== '__custom__') setNewEntryValue(e.target.value);
                              }}
                              className="flex-1 min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                            >
                              <option value="">None (No Photo)</option>
                              {resolveImagePickerSelection(newEntryValue, imageAssets, GALLERY_URLS).isCustomOrUploaded && (
                                <option value="__custom__">Uploaded / Custom</option>
                              )}
                              {imageAssets.length > 0 && (
                                <optgroup label="Project Media Assets">
                                  {imageAssets.map((a) => (
                                    <option key={a.id} value={`asset:${a.id}`}>
                                      {a.name} ({a.category})
                                    </option>
                                  ))}
                                </optgroup>
                              )}
                              <optgroup label="Built-in Artwork">
                                {ARTWORK_GALLERY.map((art) => (
                                  <option key={art.url} value={art.url}>
                                    {art.label}
                                  </option>
                                ))}
                              </optgroup>
                            </select>
                            {newEntryValue.trim() && (
                              <button
                                type="button"
                                aria-label="Clear new dictionary photo"
                                title="Clear photo"
                                onClick={() => setNewEntryValue('')}
                                className="inline-flex items-center px-2 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 text-xs font-semibold text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/50 shrink-0 cursor-pointer"
                              >
                                <X className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            )}
                            <FileUploadButton
                              accept="image/*"
                              title="Upload photo file"
                              aria-label="Upload new dictionary photo"
                              onSelectFile={(f) => readImageFileAsDataUrl(f, setNewEntryValue)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-700 shrink-0 cursor-pointer"
                            >
                              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                            </FileUploadButton>
                          </div>
                        ) : (
                          <input
                            id="dict-entry-val"
                            type="text"
                            placeholder={newEntryKind === 'object' ? 'Display name (creates { id, name })' : 'Value'}
                            value={newEntryValue}
                            onChange={(e) => setNewEntryValue(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs"
                          />
                        )}
                      </div>
                      <div className="sm:col-span-2">
                        <button
                          type="button"
                          onClick={handleAddDictEntry}
                          className="w-full inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          Add
                        </button>
                      </div>
                    </div>

                    {/* Entries Table / Cards */}
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
                      {dictEntries.length === 0 ? (
                        <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                          This dictionary starts empty. Entries can be added above or populated dynamically via Event Sheet <strong>Set Dictionary Entry</strong> actions.
                        </div>
                      ) : (
                        dictEntries.map(([entryKey, entryVal]) => {
                          const showAsImage =
                            typeof entryVal === 'string' &&
                            (isImageField(entryKey) || isImageValue(entryVal));
                          const previewUrl = resolveAssetPreviewUrl(entryVal, imageAssets);

                          return (
                            <div key={entryKey} className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                              <div className="sm:w-52 shrink-0 space-y-1">
                                <div className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                                  {entryKey}
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopySyntax(`{{dictionaries.${activeDictName}.${entryKey}}}`)
                                  }
                                  title="Copy dictionary syntax"
                                  className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                                >
                                  {copiedToken === `{{dictionaries.${activeDictName}.${entryKey}}}` ? (
                                    <>
                                      <Check className="h-3 w-3 text-emerald-500" aria-hidden="true" />
                                      <span className="text-emerald-600 dark:text-emerald-400">Copied!</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="h-3 w-3" aria-hidden="true" />
                                      <span className="truncate max-w-[175px]">
                                        {`{{dictionaries.${activeDictName}.${entryKey}}}`}
                                      </span>
                                    </>
                                  )}
                                </button>
                              </div>
                              <div className="flex-1 min-w-0">
                                {entryVal && typeof entryVal === 'object' ? (
                                  <pre className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2.5 text-xs font-mono text-slate-700 dark:text-slate-300 overflow-x-auto">
                                    {JSON.stringify(entryVal, null, 2)}
                                  </pre>
                                ) : typeof entryVal === 'boolean' ? (
                                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-800 dark:text-slate-200 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      aria-label={`Dictionary ${activeDictName} boolean key ${entryKey}`}
                                      checked={entryVal}
                                      onChange={(e) => handleUpdateDictEntry(entryKey, e.target.checked)}
                                      className="accent-blue-600 h-4 w-4"
                                    />
                                    <span className="font-mono">{entryVal ? 'true' : 'false'}</span>
                                  </label>
                                ) : typeof entryVal === 'number' ? (
                                  <input
                                    type="number"
                                    aria-label={`Dictionary ${activeDictName} key ${entryKey}`}
                                    value={entryVal}
                                    onChange={(e) =>
                                      handleUpdateDictEntry(entryKey, Number(e.target.value))
                                    }
                                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs tabular-nums"
                                  />
                                ) : showAsImage ? (() => {
                                  const dictImgSel = resolveImagePickerSelection(entryVal, imageAssets, GALLERY_URLS);
                                  return (
                                  <div className="flex flex-wrap items-center gap-2" data-testid={`dict-photo-editor-${entryKey}`}>
                                    <div className="h-10 w-10 shrink-0 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
                                      {previewUrl ? (
                                        <SafeImage
                                          src={previewUrl}
                                          alt={entryKey}
                                          className="h-full w-full object-cover"
                                        />
                                      ) : (
                                        <div className="h-full w-full flex items-center justify-center text-slate-400">
                                          <ImageIcon className="h-4 w-4" aria-hidden="true" />
                                        </div>
                                      )}
                                    </div>
                                    <select
                                      aria-label={`Pick photo asset for ${activeDictName}.${entryKey}`}
                                      value={dictImgSel.selectValue}
                                      onChange={(e) => {
                                        if (e.target.value !== '__custom__') {
                                          handleUpdateDictEntry(entryKey, e.target.value);
                                        }
                                      }}
                                      className="flex-1 min-w-[180px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                                    >
                                      <option value="">None (No Photo)</option>
                                      {dictImgSel.isCustomOrUploaded && (
                                        <option value="__custom__">Custom / Uploaded Photo</option>
                                      )}
                                      {imageAssets.length > 0 && (
                                        <optgroup label="Project Media Assets">
                                          {imageAssets.map((a) => (
                                            <option key={a.id} value={`asset:${a.id}`}>
                                              {a.name} ({a.category})
                                            </option>
                                          ))}
                                        </optgroup>
                                      )}
                                      <optgroup label="Built-in Artwork">
                                        {ARTWORK_GALLERY.map((art) => (
                                          <option key={art.url} value={art.url}>
                                            {art.label}
                                          </option>
                                        ))}
                                      </optgroup>
                                    </select>
                                    <FileUploadButton
                                      accept="image/*"
                                      aria-label={`Upload photo for ${activeDictName}.${entryKey}`}
                                      onSelectFile={(f) =>
                                        readImageFileAsDataUrl(f, (dataUrl) =>
                                          preserveScrollPosition(() => handleUpdateDictEntry(entryKey, dataUrl)),
                                        )
                                      }
                                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 cursor-pointer shrink-0"
                                    >
                                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                                      Upload
                                    </FileUploadButton>
                                    {dictImgSel.hasImage && (
                                      <button
                                        type="button"
                                        data-testid={`dict-photo-clear-${entryKey}`}
                                        aria-label={`Clear photo for ${activeDictName}.${entryKey}`}
                                        title={`Clear photo for ${entryKey}`}
                                        onClick={() => handleUpdateDictEntry(entryKey, '')}
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 text-xs font-semibold text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/50 cursor-pointer shrink-0"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                        Clear
                                      </button>
                                    )}
                                  </div>
                                  );
                                })() : (
                                  <div className="flex items-center gap-2">
                                    <input
                                      type="text"
                                      aria-label={`Dictionary ${activeDictName} key ${entryKey}`}
                                      value={String(entryVal ?? '')}
                                      onChange={(e) => handleUpdateDictEntry(entryKey, e.target.value)}
                                      className="flex-1 min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs"
                                    />
                                    <FileUploadButton
                                      accept="image/*"
                                      title={`Upload photo for ${entryKey}`}
                                      aria-label={`Upload photo for ${activeDictName}.${entryKey}`}
                                      onSelectFile={(f) =>
                                        readImageFileAsDataUrl(f, (dataUrl) =>
                                          preserveScrollPosition(() => handleUpdateDictEntry(entryKey, dataUrl)),
                                        )
                                      }
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-400 cursor-pointer shrink-0"
                                    >
                                      <Upload className="h-3 w-3" aria-hidden="true" />
                                      Photo
                                    </FileUploadButton>
                                  </div>
                                )}
                              </div>
                              <button
                                type="button"
                                aria-label={`Delete key ${entryKey}`}
                                onClick={() => handleDeleteDictEntry(entryKey)}
                                className="text-slate-400 hover:text-red-600 p-1.5 rounded cursor-pointer self-end sm:self-center"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </>
                ) : (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                    Select or create a dictionary on the left.
                  </div>
                )}
              </section>
            </div>
          )}

          {/* ===================== VARIABLES TAB ===================== */}
          {subTab === 'variables' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-4">
                  <label htmlFor="new-var-key" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    New Variable Name
                  </label>
                  <input
                    id="new-var-key"
                    type="text"
                    placeholder="e.g. health, level, gold, dayCount"
                    value={newVarKey}
                    onChange={(e) => setNewVarKey(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label htmlFor="new-var-type" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Type
                  </label>
                  <select
                    id="new-var-type"
                    value={newVarType}
                    onChange={(e) => {
                      const t = e.target.value as 'string' | 'number' | 'boolean' | 'image';
                      setNewVarType(t);
                      setNewVarValue(
                        t === 'number'
                          ? '0'
                          : t === 'boolean'
                            ? 'false'
                            : t === 'image' && imageAssets[0]
                              ? `asset:${imageAssets[0].id}`
                              : '',
                      );
                    }}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                  >
                    <option value="number">Number</option>
                    <option value="string">Text</option>
                    <option value="image">Image / Photo</option>
                    <option value="boolean">Boolean</option>
                  </select>
                </div>
                <div className="sm:col-span-3">
                  <label htmlFor="new-var-val" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Initial Value
                  </label>
                  {newVarType === 'boolean' ? (
                    <select
                      id="new-var-val"
                      value={newVarValue}
                      onChange={(e) => setNewVarValue(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                    >
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </select>
                  ) : newVarType === 'image' ? (
                    <div className="flex items-center gap-1.5">
                      <select
                        id="new-var-val"
                        value={resolveImagePickerSelection(newVarValue, imageAssets, GALLERY_URLS).selectValue}
                        onChange={(e) => {
                          if (e.target.value !== '__custom__') setNewVarValue(e.target.value);
                        }}
                        className="flex-1 min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs"
                      >
                        <option value="">None (No Photo)</option>
                        {resolveImagePickerSelection(newVarValue, imageAssets, GALLERY_URLS).isCustomOrUploaded && (
                          <option value="__custom__">Uploaded / Custom</option>
                        )}
                        {imageAssets.length > 0 && (
                          <optgroup label="Project Media Assets">
                            {imageAssets.map((a) => (
                              <option key={a.id} value={`asset:${a.id}`}>
                                {a.name} ({a.category})
                              </option>
                            ))}
                          </optgroup>
                        )}
                        <optgroup label="Built-in Artwork">
                          {ARTWORK_GALLERY.map((art) => (
                            <option key={art.url} value={art.url}>
                              {art.label}
                            </option>
                          ))}
                        </optgroup>
                      </select>
                      {newVarValue.trim() && (
                        <button
                          type="button"
                          aria-label="Clear new variable photo"
                          title="Clear photo"
                          onClick={() => setNewVarValue('')}
                          className="inline-flex items-center px-2 py-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 text-xs font-semibold text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/50 shrink-0 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                      <FileUploadButton
                        accept="image/*"
                        title="Upload photo file"
                        aria-label="Upload new variable photo"
                        onSelectFile={(f) => readImageFileAsDataUrl(f, setNewVarValue)}
                        className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-700 shrink-0 cursor-pointer"
                      >
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      </FileUploadButton>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <input
                        id="new-var-val"
                        type={newVarType === 'number' ? 'number' : 'text'}
                        value={newVarValue}
                        placeholder={
                          newVarType === 'number'
                            ? '0'
                            : 'Text or {{variables.otherVar}}'
                        }
                        onChange={(e) => setNewVarValue(e.target.value)}
                        className="flex-1 min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm tabular-nums"
                      />
                      <InsertVariableButton
                        project={project}
                        compact
                        mode="template"
                        ariaLabel="Link another variable as initial value"
                        testId="new-var-insert-var-btn"
                        onInsert={(tok) => {
                          setNewVarType('string');
                          setNewVarValue((cur) =>
                            newVarType === 'number' || !cur ? tok : `${cur}${tok}`,
                          );
                        }}
                      />
                    </div>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="button"
                    onClick={handleAddVariable}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add
                  </button>
                </div>
              </div>

              {varNotice && (
                <div
                  data-testid="var-rename-notice"
                  className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-2.5 text-xs text-emerald-800 dark:text-emerald-200 flex items-center justify-between gap-2"
                >
                  <span>{varNotice}</span>
                  <button
                    type="button"
                    onClick={() => setVarNotice('')}
                    aria-label="Dismiss variable notice"
                    className="text-emerald-600 dark:text-emerald-300 hover:underline font-semibold cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                      Project Variables ({varEntries.length})
                    </span>
                    {varEntries.length > 1 && (
                      <span className="text-[11px] text-slate-400 dark:text-slate-500">
                        Drag or use ↑ ↓ to reorder
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      data-testid="vars-export-csv-btn"
                      onClick={() => {
                        const csv = variablesToCsv(project.data.variables);
                        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = 'variables.csv';
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                        window.setTimeout(() => URL.revokeObjectURL(url), 3000);
                        setVarNotice(`Exported ${varEntries.length} variables to variables.csv.`);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-300 cursor-pointer"
                    >
                      <Download className="h-3 w-3" aria-hidden="true" />
                      Export CSV
                    </button>
                    <FileUploadButton
                      accept=".csv,text/csv"
                      onSelectFile={(file) => {
                        const reader = new FileReader();
                        reader.onload = () => {
                          const res = csvToVariables(
                            String(reader.result || ''),
                            project.data.variables,
                            'merge',
                          );
                          if (!res.ok) {
                            setVarNotice(`CSV import error: ${res.error}`);
                            return;
                          }
                          onUpdateProject((prev) => ({
                            ...prev,
                            data: {
                              ...prev.data,
                              variables: res.variables,
                            },
                          }));
                          setVarNotice(`Imported & merged ${res.importedCount} variables from CSV.`);
                        };
                        reader.readAsText(file);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-300 cursor-pointer"
                    >
                      <Upload className="h-3 w-3" aria-hidden="true" />
                      Import CSV
                    </FileUploadButton>
                    {varEntries.length > 1 && (
                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                          <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                          Auto-Sort:
                        </span>
                        <button
                          type="button"
                          data-testid="sort-vars-asc"
                          onClick={() => handleSortVariables('asc')}
                          title="Sort Variables A–Z"
                          className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-300 dark:hover:border-blue-700 cursor-pointer"
                        >
                          A–Z
                        </button>
                        <button
                          type="button"
                          data-testid="sort-vars-desc"
                          onClick={() => handleSortVariables('desc')}
                          title="Sort Variables Z–A"
                          className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-300 dark:hover:border-blue-700 cursor-pointer"
                        >
                          Z–A
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {varEntries.map(([key, val], varIdx) => {
                    const linkedPreview = resolveLinkedVariablePreviewFromData(
                      val,
                      project.data,
                      key,
                    );
                    const showAsImage =
                      typeof val === 'string' &&
                      !linkedPreview.isLinked &&
                      (isImageField(key) || isImageValue(val));
                    const previewUrl = resolveAssetPreviewUrl(val, imageAssets);
                    const isRenaming = editingVarKey === key;
                    const sanitizedPreview = sanitizeIdentifier(varRenameDraft);
                    const isDragOver = dragOverVarKey === key && draggingVarKey !== key;

                    return (
                      <div
                        key={key}
                        data-testid={`project-var-item-${key}`}
                        draggable={!isRenaming && varEntries.length > 1}
                        onDragStart={(e) => {
                          setDraggingVarKey(key);
                          e.dataTransfer.effectAllowed = 'move';
                          e.dataTransfer.setData('text/plain', key);
                        }}
                        onDragOver={(e) => {
                          if (!draggingVarKey || draggingVarKey === key) return;
                          e.preventDefault();
                          e.dataTransfer.dropEffect = 'move';
                          if (dragOverVarKey !== key) setDragOverVarKey(key);
                        }}
                        onDragLeave={() => {
                          if (dragOverVarKey === key) setDragOverVarKey(null);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          const source = draggingVarKey || e.dataTransfer.getData('text/plain');
                          if (source && source !== key) handleReorderVariables(source, key);
                          setDraggingVarKey(null);
                          setDragOverVarKey(null);
                        }}
                        onDragEnd={() => {
                          setDraggingVarKey(null);
                          setDragOverVarKey(null);
                        }}
                        className={`p-4 flex flex-col sm:flex-row sm:items-center gap-3 transition-colors ${
                          isDragOver ? 'bg-blue-50/50 dark:bg-blue-950/40 ring-2 ring-inset ring-blue-500/60' : ''
                        } ${draggingVarKey === key ? 'opacity-50' : ''}`}
                      >
                        <div className="flex-1 min-w-0 space-y-1">
                          {isRenaming ? (
                            <div className="space-y-1.5 max-w-md">
                              <div className="flex items-center gap-1">
                                <span className="font-mono text-xs text-slate-400 shrink-0">variables.</span>
                                <input
                                  type="text"
                                  aria-label={`Edit name for variable ${key}`}
                                  data-testid="rename-var-input"
                                  value={varRenameDraft}
                                  autoFocus
                                  onChange={(e) => {
                                    setVarRenameDraft(e.target.value);
                                    if (varRenameError) setVarRenameError('');
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      handleCommitRenameVar(key);
                                    } else if (e.key === 'Escape') {
                                      e.preventDefault();
                                      handleCancelRenameVar();
                                    }
                                  }}
                                  className="flex-1 min-w-0 rounded border border-blue-400 dark:border-blue-600 bg-white dark:bg-slate-950 px-2 py-1 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                                />
                                <button
                                  type="button"
                                  aria-label={`Save variable name ${key}`}
                                  data-testid="save-var-rename-btn"
                                  onClick={() => handleCommitRenameVar(key)}
                                  className="p-1 rounded bg-blue-600 text-white hover:bg-blue-700 cursor-pointer shrink-0"
                                  title="Save name"
                                >
                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Cancel renaming variable ${key}`}
                                  onClick={handleCancelRenameVar}
                                  className="p-1 rounded border border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                                  title="Cancel"
                                >
                                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                              {varRenameDraft.trim() &&
                                sanitizedPreview &&
                                sanitizedPreview !== varRenameDraft.trim() && (
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                                    Will save as: {sanitizedPreview}
                                  </p>
                                )}
                              {varRenameError && (
                                <p
                                  role="alert"
                                  data-testid="rename-var-error"
                                  className="text-[11px] text-red-600 dark:text-red-400"
                                >
                                  {varRenameError}
                                </p>
                              )}
                            </div>
                          ) : (
                            <div className="flex items-start gap-1.5 min-w-0">
                              {varEntries.length > 1 && (
                                <GripVertical
                                  className="h-3.5 w-3.5 mt-0.5 text-slate-400/70 shrink-0 cursor-grab active:cursor-grabbing"
                                  aria-hidden="true"
                                />
                              )}
                              <div
                                data-testid={`var-name-label-${key}`}
                                className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 whitespace-normal break-all leading-snug min-w-0"
                              >
                                variables.{key}
                              </div>
                            </div>
                          )}
                          <div className="flex flex-wrap items-center gap-1.5 pl-5 min-w-0">
                            <button
                              type="button"
                              data-testid={`copy-var-${key}`}
                              onClick={() => handleCopySyntax(`{{variables.${key}}}`)}
                              title={`Copy {{variables.${key}}}`}
                              className="inline-flex items-start gap-1 max-w-full font-mono text-[11px] bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-300 border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 rounded cursor-pointer transition-colors text-left"
                            >
                              {copiedToken === `{{variables.${key}}}` ? (
                                <>
                                  <Check className="h-3 w-3 mt-0.5 shrink-0 text-emerald-500" aria-hidden="true" />
                                  <span className="text-emerald-600 dark:text-emerald-400">Copied!</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3 mt-0.5 shrink-0 opacity-60" aria-hidden="true" />
                                  <span className="whitespace-normal break-all leading-tight">{`{{variables.${key}}}`}</span>
                                </>
                              )}
                            </button>
                            {key === 'money' && (
                              <button
                                type="button"
                                onClick={() => handleCopySyntax('{{money}}')}
                                title="Copy formatted currency syntax"
                                className="inline-flex items-center gap-1 font-mono text-[11px] bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-300 border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 rounded cursor-pointer transition-colors"
                              >
                                {copiedToken === '{{money}}' ? (
                                  <Check className="h-3 w-3 text-emerald-500" aria-hidden="true" />
                                ) : (
                                  <Copy className="h-3 w-3 opacity-60" aria-hidden="true" />
                                )}
                                {'{{money}}'}
                              </button>
                            )}
                            {linkedPreview.isLinked && (
                              <span
                                data-testid={`var-linked-preview-${key}`}
                                className={`inline-flex items-center gap-1 font-mono text-[11px] px-1.5 py-0.5 rounded border ${
                                  linkedPreview.isCircular
                                    ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300'
                                    : 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300'
                                }`}
                              >
                                {linkedPreview.isCircular
                                  ? 'Circular link'
                                  : `→ ${linkedPreview.resolved === '' ? '(empty)' : String(linkedPreview.resolved)}`}
                              </span>
                            )}
                          </div>
                        </div>
                        <div
                          data-testid={`var-controls-group-${key}`}
                          className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-2 shrink-0 w-full sm:w-auto"
                        >
                          <div className="flex items-center justify-end gap-2 min-w-0">
                            {key === 'money' && typeof val === 'number' && (
                              <span className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-300 tabular-nums shrink-0">
                                Displays as {formatMoney(val, project.monetaryConfig)}
                              </span>
                            )}
                            {typeof val === 'boolean' ? (
                              <label className="flex items-center gap-2 text-sm text-slate-800 dark:text-slate-200 cursor-pointer px-2 py-1.5">
                                <input
                                  type="checkbox"
                                  checked={val}
                                  onChange={(e) => handleUpdateVariable(key, e.target.checked)}
                                  className="accent-blue-600 h-4 w-4"
                                />
                                {val ? 'true' : 'false'}
                              </label>
                            ) : typeof val === 'number' ? (
                              <div className="flex items-center gap-1.5 w-full sm:w-auto">
                                <input
                                  type="number"
                                  aria-label={`Variable ${key}`}
                                  value={val}
                                  onChange={(e) => handleUpdateVariable(key, Number(e.target.value))}
                                  className="flex-1 sm:w-48 md:w-56 min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-sm tabular-nums"
                                />
                                <InsertVariableButton
                                  project={project}
                                  compact
                                  mode="template"
                                  ariaLabel={`Link another variable into ${key}`}
                                  testId={`var-link-btn-${key}`}
                                  onInsert={(tok) => handleUpdateVariable(key, tok)}
                                />
                              </div>
                            ) : showAsImage ? (() => {
                              const varImgSel = resolveImagePickerSelection(val, imageAssets, GALLERY_URLS);
                              return (
                              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto" data-testid={`var-photo-editor-${key}`}>
                                <div className="h-9 w-9 shrink-0 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
                                  {previewUrl ? (
                                    <SafeImage
                                      src={previewUrl}
                                      alt={key}
                                      className="h-full w-full object-cover"
                                    />
                                  ) : (
                                    <div className="h-full w-full flex items-center justify-center text-slate-400">
                                      <ImageIcon className="h-4 w-4" aria-hidden="true" />
                                    </div>
                                  )}
                                </div>
                                <select
                                  aria-label={`Pick photo asset for variable ${key}`}
                                  value={varImgSel.selectValue}
                                  onChange={(e) => {
                                    if (e.target.value !== '__custom__') {
                                      handleUpdateVariable(key, e.target.value);
                                    }
                                  }}
                                  className="flex-1 sm:w-48 md:w-56 min-w-[140px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                                >
                                  <option value="">None (No Photo)</option>
                                  {varImgSel.isCustomOrUploaded && (
                                    <option value="__custom__">Custom / Uploaded Photo</option>
                                  )}
                                  {imageAssets.length > 0 && (
                                    <optgroup label="Project Media Assets">
                                      {imageAssets.map((a) => (
                                        <option key={a.id} value={`asset:${a.id}`}>
                                          {a.name} ({a.category})
                                        </option>
                                      ))}
                                    </optgroup>
                                  )}
                                  <optgroup label="Built-in Artwork">
                                    {ARTWORK_GALLERY.map((art) => (
                                      <option key={art.url} value={art.url}>
                                        {art.label}
                                      </option>
                                    ))}
                                  </optgroup>
                                </select>
                                <FileUploadButton
                                  accept="image/*"
                                  aria-label={`Upload photo for variable ${key}`}
                                  onSelectFile={(f) =>
                                    readImageFileAsDataUrl(f, (dataUrl) =>
                                      preserveScrollPosition(() => handleUpdateVariable(key, dataUrl)),
                                    )
                                  }
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 cursor-pointer shrink-0"
                                >
                                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                                  Upload
                                </FileUploadButton>
                                {varImgSel.hasImage && (
                                  <button
                                    type="button"
                                    data-testid={`var-photo-clear-${key}`}
                                    aria-label={`Clear photo for variable ${key}`}
                                    title={`Clear photo for ${key}`}
                                    onClick={() => handleUpdateVariable(key, '')}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 text-xs font-semibold text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/50 cursor-pointer shrink-0"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    Clear
                                  </button>
                                )}
                              </div>
                              );
                            })() : (
                              <div className="flex items-center gap-1.5 w-full sm:w-auto">
                                <input
                                  type="text"
                                  aria-label={`Variable ${key}`}
                                  value={String(val)}
                                  onChange={(e) => handleUpdateVariable(key, e.target.value)}
                                  className="flex-1 sm:w-48 md:w-56 min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-sm font-mono"
                                />
                                <InsertVariableButton
                                  project={project}
                                  compact
                                  mode="template"
                                  ariaLabel={`Insert linked variable into ${key}`}
                                  testId={`var-link-btn-${key}`}
                                  onInsert={(tok) =>
                                    handleUpdateVariable(key, String(val) ? `${val}${tok}` : tok)
                                  }
                                />
                                <FileUploadButton
                                  accept="image/*"
                                  title={`Upload photo for ${key}`}
                                  data-testid={`var-photo-upload-${key}`}
                                  aria-label={`Upload photo for variable ${key}`}
                                  onSelectFile={(f) =>
                                    readImageFileAsDataUrl(f, (dataUrl) =>
                                      preserveScrollPosition(() => handleUpdateVariable(key, dataUrl)),
                                    )
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-400 cursor-pointer shrink-0"
                                >
                                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                                  Photo
                                </FileUploadButton>
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
                            {varEntries.length > 1 && (
                              <>
                                <button
                                  type="button"
                                  aria-label={`Move variable ${key} up`}
                                  title="Move up"
                                  data-testid={`move-var-up-${key}`}
                                  disabled={varIdx === 0}
                                  onClick={() => handleMoveVariableByDelta(key, -1)}
                                  className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 p-1 rounded cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                                >
                                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Move variable ${key} down`}
                                  title="Move down"
                                  data-testid={`move-var-down-${key}`}
                                  disabled={varIdx === varEntries.length - 1}
                                  onClick={() => handleMoveVariableByDelta(key, 1)}
                                  className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 p-1 rounded cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                                >
                                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              aria-label={`Rename variable ${key}`}
                              title={`Rename variable ${key}`}
                              data-testid={`rename-var-btn-${key}`}
                              onClick={() => handleStartRenameVar(key)}
                              className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 p-1.5 rounded cursor-pointer"
                            >
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete variable ${key}`}
                              title={`Delete variable ${key}`}
                              onClick={() => handleDeleteVariable(key)}
                              className="text-slate-400 hover:text-red-600 p-1.5 rounded cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {varEntries.length === 0 && (
                    <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                      No variables yet. Create one above.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ===================== LIVE JSON TAB ===================== */}
          {subTab === 'json' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Complete Project Data Snapshot (JSON)</h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  This universal JSON structure is embedded directly inside your offline itch.io export and modified live by Event Sheet actions.
                </p>
              </div>
              <pre className="rounded-xl bg-slate-900 text-slate-100 p-4 text-xs font-mono overflow-x-auto max-h-[540px] leading-relaxed">
                {JSON.stringify(project.data, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
