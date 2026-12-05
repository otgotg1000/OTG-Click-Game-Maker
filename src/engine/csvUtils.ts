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
