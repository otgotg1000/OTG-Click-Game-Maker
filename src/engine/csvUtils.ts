import type { DataRecord, LocalizationConfig } from './types';

/**
 * Pure RFC-4180 CSV parser handling quoted fields, escaped quotes (""),
 * embedded commas/newlines, CRLF/LF, and UTF-8 BOM.
 */
export function parseCsv(rawText: string): string[][] {
  const text = rawText.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else if (ch === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

function escapeCsvCell(value: unknown): string {
  const str = value == null ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function serializeCsv(rows: unknown[][]): string {
  return rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
}

function castImportedValue(raw: string, columnKey: string): string | number | boolean {
  const trimmed = raw.trim();
  if (trimmed === '') return '';
  if (columnKey.toLowerCase() === 'id' || /date|dob|iso|phone|code|url|photo|image/i.test(columnKey)) {
    return trimmed;
  }
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (/^-?(0|[1-9]\d*)(\.\d+)?$/.test(trimmed)) {
    const n = Number(trimmed);
    if (Number.isFinite(n)) return n;
  }
  return trimmed;
}

export function arrayToCsv(records: DataRecord[]): string {
  if (records.length === 0) return 'id,name\r\n';
  const colSet = new Set<string>();
  for (const rec of records) {
    for (const k of Object.keys(rec)) {
      colSet.add(k);
    }
  }
  const cols = Array.from(colSet);
  // Keep id first if present
  const idIdx = cols.indexOf('id');
  if (idIdx > 0) {
    cols.splice(idIdx, 1);
    cols.unshift('id');
  }
  const rows: unknown[][] = [cols];
  for (const rec of records) {
    rows.push(cols.map((c) => rec[c] ?? ''));
  }
  return serializeCsv(rows);
}

export function csvToArrayRecords(
  csvText: string,
  arrayPrefix = 'item',
): { ok: true; records: DataRecord[]; columns: string[] } | { ok: false; error: string } {
  const parsed = parseCsv(csvText);
  if (parsed.length < 2) {
    return {
      ok: false,
      error: 'CSV needs a header row plus at least one data row.',
    };
  }
  const rawHeaders = parsed[0].map((h) => h.trim().replace(/[^a-zA-Z0-9_]/g, '_'));
  const headers = rawHeaders.map((h, i) => h || `col_${i + 1}`);
  const records: DataRecord[] = [];
  for (let r = 1; r < parsed.length; r++) {
    const cells = parsed[r];
    const rec: DataRecord = {};
    headers.forEach((col, cIdx) => {
      rec[col] = castImportedValue(cells[cIdx] ?? '', col);
    });
    if (!rec.id || String(rec.id).trim() === '') {
      rec.id = `${arrayPrefix}_${r}_${Date.now().toString(36).slice(-3)}`;
    }
    records.push(rec);
  }
  return { ok: true, records, columns: headers };
}

export function localizationToCsv(loc: LocalizationConfig): string {
  const langCodes = loc.languages.map((l) => l.code);
  const header = ['key', ...langCodes];
  const rows: string[][] = [header];
  for (const [key, translations] of Object.entries(loc.entries)) {
    rows.push([key, ...langCodes.map((code) => translations[code] ?? '')]);
  }
  return serializeCsv(rows);
}

export function csvToLocalization(
  csvText: string,
  current: LocalizationConfig,
): { ok: true; localization: LocalizationConfig; importedRows: number } | { ok: false; error: string } {
  const parsed = parseCsv(csvText);
  if (parsed.length < 2) {
    return {
      ok: false,
      error: 'Localization CSV needs a header row (key, en, ja, ...) and at least one translation row.',
    };
  }
  const header = parsed[0].map((h) => h.trim());
  const keyIdx = header.findIndex((h) => h.toLowerCase() === 'key');
  const effectiveKeyIdx = keyIdx >= 0 ? keyIdx : 0;
  const langCols: Array<{ idx: number; code: string }> = [];
  header.forEach((h, idx) => {
    if (idx === effectiveKeyIdx) return;
    const code = h.toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (code) langCols.push({ idx, code });
  });
  if (langCols.length === 0) {
    return { ok: false, error: 'CSV header must include at least one language column (e.g. key,en,ja).' };
  }

  const nextLanguages = [...current.languages];
  for (const lc of langCols) {
    if (!nextLanguages.some((l) => l.code === lc.code)) {
      nextLanguages.push({ code: lc.code, label: lc.code.toUpperCase() });
    }
  }

  const nextEntries: Record<string, Record<string, string>> = { ...current.entries };
  let importedRows = 0;
  for (let r = 1; r < parsed.length; r++) {
    const row = parsed[r];
    const key = (row[effectiveKeyIdx] ?? '').trim().replace(/[^a-zA-Z0-9_.-]/g, '');
    if (!key) continue;
    const mergedRow: Record<string, string> = { ...(nextEntries[key] ?? {}) };
    for (const lc of langCols) {
      mergedRow[lc.code] = row[lc.idx] ?? '';
    }
    nextEntries[key] = mergedRow;
    importedRows += 1;
  }

  if (importedRows === 0) {
    return { ok: false, error: 'No valid translation keys were found in the CSV.' };
  }

  return {
    ok: true,
    importedRows,
    localization: {
      ...current,
      languages: nextLanguages,
      entries: nextEntries,
    },
  };
}

/**
 * Generates a blank CSV template containing only the header row of an array
 * so creators can open it in Excel / Google Sheets and fill in new rows.
 */
export function arrayTemplateCsv(records: DataRecord[]): string {
  if (records.length === 0) return 'id,name,subtitle\r\n';
  const colSet = new Set<string>();
  for (const rec of records) {
    for (const k of Object.keys(rec)) {
      colSet.add(k);
    }
  }
  const cols = Array.from(colSet);
  const idIdx = cols.indexOf('id');
  if (idIdx > 0) {
    cols.splice(idIdx, 1);
    cols.unshift('id');
  }
  return serializeCsv([cols]) + '\r\n';
}

export type CsvArrayImportMode = 'replace' | 'append' | 'merge_by_id';

/**
 * Imports CSV rows into an array with support for Replace All, Append, or
 * Merge by `id` (updates matching rows while preserving existing fields not in
 * the CSV such as uploaded image dataUrls, and appends new rows).
 */
export function mergeArrayRecordsFromCsv(
  existingRecords: DataRecord[],
  csvText: string,
  arrayPrefix = 'item',
  mode: CsvArrayImportMode = 'replace',
):
  | {
      ok: true;
      records: DataRecord[];
      columns: string[];
      addedCount: number;
      updatedCount: number;
    }
  | { ok: false; error: string } {
  const parsed = csvToArrayRecords(csvText, arrayPrefix);
  if (!parsed.ok) return parsed;

  if (mode === 'replace') {
    return {
      ok: true,
      records: parsed.records,
      columns: parsed.columns,
      addedCount: parsed.records.length,
      updatedCount: 0,
    };
  }

  if (mode === 'append') {
    const existingIds = new Set(existingRecords.map((r) => String(r.id ?? '').trim()));
    const appended: DataRecord[] = parsed.records.map((rec, idx) => {
      let nextId = String(rec.id ?? '').trim();
      if (!nextId || existingIds.has(nextId)) {
        let suffix = idx + 1;
        while (existingIds.has(`${nextId || arrayPrefix}_${suffix}`)) {
          suffix += 1;
        }
        nextId = `${nextId || arrayPrefix}_${suffix}`;
      }
      existingIds.add(nextId);
      return { ...rec, id: nextId };
    });
    return {
      ok: true,
      records: [...existingRecords, ...appended],
      columns: parsed.columns,
      addedCount: appended.length,
      updatedCount: 0,
    };
  }

  // merge_by_id
  const next = existingRecords.map((r) => ({ ...r }));
  const indexById = new Map<string, number>();
  next.forEach((rec, idx) => {
    const id = String(rec.id ?? '').trim();
    if (id && !indexById.has(id)) {
      indexById.set(id, idx);
    }
  });

  let addedCount = 0;
  let updatedCount = 0;
  for (const incoming of parsed.records) {
    const id = String(incoming.id ?? '').trim();
    const existingIdx = id ? indexById.get(id) : undefined;
    if (existingIdx !== undefined) {
      const merged: DataRecord = { ...next[existingIdx] };
      for (const [k, v] of Object.entries(incoming)) {
        // Keep existing uploaded image/photo data if incoming cell is blank
        if (
          v === '' &&
          typeof merged[k] === 'string' &&
          (String(merged[k]).startsWith('data:image/') || String(merged[k]).startsWith('asset:'))
        ) {
          continue;
        }
        merged[k] = v;
      }
      next[existingIdx] = merged;
      updatedCount += 1;
    } else {
      next.push(incoming);
      if (id) indexById.set(id, next.length - 1);
      addedCount += 1;
    }
  }

  return {
    ok: true,
    records: next,
    columns: parsed.columns,
    addedCount,
    updatedCount,
  };
}

export function variablesToCsv(
  variables: Record<string, string | number | boolean>,
): string {
  const rows: unknown[][] = [['key', 'type', 'value']];
  for (const [key, val] of Object.entries(variables)) {
    const t = typeof val === 'number' ? 'number' : typeof val === 'boolean' ? 'boolean' : 'string';
    rows.push([key, t, val]);
  }
  return serializeCsv(rows);
}

export function csvToVariables(
  csvText: string,
  existing: Record<string, string | number | boolean>,
  mode: 'replace' | 'merge' = 'merge',
):
  | {
      ok: true;
      variables: Record<string, string | number | boolean>;
      importedCount: number;
    }
  | { ok: false; error: string } {
  const parsed = parseCsv(csvText);
  if (parsed.length < 2) {
    return {
      ok: false,
      error: 'Variables CSV needs a header row (key,type,value) and at least one variable row.',
    };
  }
  const header = parsed[0].map((h) => h.trim().toLowerCase());
  const keyIdx = header.findIndex((h) => h === 'key' || h === 'name' || h === 'variable');
  const valIdx = header.findIndex((h) => h === 'value' || h === 'val');
  const typeIdx = header.findIndex((h) => h === 'type');
  const effKeyIdx = keyIdx >= 0 ? keyIdx : 0;
  const effValIdx = valIdx >= 0 ? valIdx : header.length >= 3 ? 2 : 1;

  const next: Record<string, string | number | boolean> = mode === 'replace' ? {} : { ...existing };
  let importedCount = 0;

  for (let r = 1; r < parsed.length; r++) {
    const row = parsed[r];
    const rawKey = (row[effKeyIdx] ?? '').trim().replace(/[^a-zA-Z0-9_]/g, '_');
    if (!rawKey) continue;
    const rawVal = row[effValIdx] ?? '';
    const rawType = typeIdx >= 0 ? (row[typeIdx] ?? '').trim().toLowerCase() : '';
    let parsedVal: string | number | boolean;
    if (rawType === 'number') {
      const n = Number(rawVal);
      parsedVal = Number.isFinite(n) ? n : 0;
    } else if (rawType === 'boolean') {
      parsedVal = rawVal.trim().toLowerCase() === 'true';
    } else if (rawType === 'string') {
      parsedVal = rawVal;
    } else {
      parsedVal = castImportedValue(rawVal, rawKey);
    }
    next[rawKey] = parsedVal;
    importedCount += 1;
  }

  if (importedCount === 0) {
    return { ok: false, error: 'No valid variable keys were found in the CSV.' };
  }

  return { ok: true, variables: next, importedCount };
}

export function dictionaryToCsv(
  dictObj: Record<string, DataRecord | string | number | boolean>,
): string {
  const entries = Object.entries(dictObj);
  if (entries.length === 0) return 'key,type,value\r\n';
  const rows: unknown[][] = [['key', 'type', 'value']];
  for (const [k, v] of entries) {
    if (v !== null && typeof v === 'object') {
      rows.push([k, 'object', JSON.stringify(v)]);
    } else if (typeof v === 'number') {
      rows.push([k, 'number', v]);
    } else if (typeof v === 'boolean') {
      rows.push([k, 'boolean', v]);
    } else {
      rows.push([k, 'string', v ?? '']);
    }
  }
  return serializeCsv(rows);
}

export function csvToDictionary(
  csvText: string,
  existing: Record<string, DataRecord | string | number | boolean>,
  mode: 'replace' | 'merge' = 'merge',
):
  | {
      ok: true;
      dictionary: Record<string, DataRecord | string | number | boolean>;
      importedCount: number;
    }
  | { ok: false; error: string } {
  const parsed = parseCsv(csvText);
  if (parsed.length < 2) {
    return {
      ok: false,
      error: 'Dictionary CSV needs a header row (key,type,value) and at least one entry row.',
    };
  }
  const header = parsed[0].map((h) => h.trim().toLowerCase());
  const keyIdx = header.findIndex((h) => h === 'key' || h === 'id' || h === 'name');
  const valIdx = header.findIndex((h) => h === 'value' || h === 'val');
  const typeIdx = header.findIndex((h) => h === 'type');
  const effKeyIdx = keyIdx >= 0 ? keyIdx : 0;
  const effValIdx = valIdx >= 0 ? valIdx : header.length >= 3 ? 2 : 1;

  const next: Record<string, DataRecord | string | number | boolean> =
    mode === 'replace' ? {} : { ...existing };
  let importedCount = 0;

  for (let r = 1; r < parsed.length; r++) {
    const row = parsed[r];
    const rawKey = (row[effKeyIdx] ?? '').trim().replace(/[^a-zA-Z0-9_]/g, '_');
    if (!rawKey) continue;
    const rawVal = row[effValIdx] ?? '';
    const rawType = typeIdx >= 0 ? (row[typeIdx] ?? '').trim().toLowerCase() : '';
    let parsedVal: DataRecord | string | number | boolean;
    if (rawType === 'object' || (rawVal.trim().startsWith('{') && rawVal.trim().endsWith('}'))) {
      try {
        const obj = JSON.parse(rawVal);
        parsedVal = obj && typeof obj === 'object' && !Array.isArray(obj) ? (obj as DataRecord) : rawVal;
      } catch {
        parsedVal = rawVal;
      }
    } else if (rawType === 'number') {
      const n = Number(rawVal);
      parsedVal = Number.isFinite(n) ? n : 0;
    } else if (rawType === 'boolean') {
      parsedVal = rawVal.trim().toLowerCase() === 'true';
    } else if (rawType === 'string') {
      parsedVal = rawVal;
    } else {
      parsedVal = castImportedValue(rawVal, rawKey);
    }
    next[rawKey] = parsedVal;
    importedCount += 1;
  }

  if (importedCount === 0) {
    return { ok: false, error: 'No valid dictionary entries were found in the CSV.' };
  }

  return { ok: true, dictionary: next, importedCount };
}

