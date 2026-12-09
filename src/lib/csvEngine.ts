import Papa from 'papaparse';
import { ColumnConfig, DataColumnType, ValidationRules } from '@/types/statpython';

export interface ParsedCsvData {
  headers: string[];
  rows: Record<string, string>[];
}

export interface RowValidationResult {
  isValid: boolean;
  cellErrors: Record<string, string>;
}

export interface DescriptiveStatsResult {
  column: string;
  totalRows: number;
  validCount: number;
  nullCount: number;
  nonNumericCount: number;
  min: number | null;
  max: number | null;
  sum: number | null;
  mean: number | null;
  median: number | null;
  mode: string | null;
}

export function parseCsvContent(csvText: string): ParsedCsvData {
  const result = Papa.parse<Record<string, string>>(csvText.trim(), {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });

  const headers = result.meta.fields ?? [];
  const rows = (result.data ?? []).map((row) => {
    const clean: Record<string, string> = {};
    for (const h of headers) {
      clean[h] = row[h] !== undefined && row[h] !== null ? String(row[h]).trim() : '';
    }
    return clean;
  });

  return { headers, rows };
}

export function serializeCsvContent(headers: string[], rows: Record<string, string>[]): string {
  return Papa.unparse({
    fields: headers,
    data: rows.map((r) => headers.map((h) => r[h] ?? '')),
  });
}

export function inferColumnType(values: string[]): DataColumnType {
  const nonEmpty = values.map((v) => v.trim()).filter((v) => v !== '' && v.toUpperCase() !== 'NULL');
  if (nonEmpty.length === 0) return 'string';

  const allBool = nonEmpty.every((v) => ['true', 'false', 'ya', 'tidak'].includes(v.toLowerCase()));
  if (allBool) return 'boolean';

  const allInt = nonEmpty.every((v) => /^-?\d+$/.test(v));
  if (allInt) return 'integer';

  const allFloat = nonEmpty.every((v) => /^-?\d+(\.\d+)?$/.test(v));
  if (allFloat) return 'float';

  const allDate = nonEmpty.every((v) => /^\d{4}-\d{2}-\d{2}$/.test(v));
  if (allDate) return 'date';

  return 'string';
}

export function buildDefaultColumnConfigs(headers: string[], rows: Record<string, string>[]): ColumnConfig[] {
  return headers.map((key) => {
    const lower = key.toLowerCase();
    const isLikelyPii =
      lower.includes('nama') ||
      lower.includes('hp') ||
      lower.includes('telp') ||
      lower.includes('email') ||
      lower.includes('nik') ||
      lower.includes('pelapor');

    const values = rows.map((r) => r[key] ?? '');
    const inferred = inferColumnType(values);

    const rules: ValidationRules = { required: true };
    if (lower.includes('tahun')) {
      rules.min = 2010;
      rules.max = 2026;
    } else if (lower.includes('luas') || lower.includes('deforestasi')) {
      rules.min = 0;
    }

    return {
      key,
      dataType: lower.includes('luas') || lower.includes('deforestasi') ? 'float' : lower.includes('tahun') ? 'integer' : inferred,
      isPii: isLikelyPii,
      piiPolicy: isLikelyPii ? 'mask' : 'show',
      validationRules: rules,
    };
  });
}

export function maskPiiValue(value: string, policy: 'show' | 'mask' | 'exclude'): string {
  if (policy === 'show') return value;
  if (policy === 'exclude') return '[DIKECUALIKAN]';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.length <= 2) return '***';
  return `${trimmed[0]}${'*'.repeat(Math.min(5, trimmed.length - 2))}${trimmed[trimmed.length - 1]}`;
}

export function validateRowAgainstConfigs(
  row: Record<string, string>,
  configs: ColumnConfig[]
): RowValidationResult {
  const cellErrors: Record<string, string> = {};

  for (const cfg of configs) {
    const raw = (row[cfg.key] ?? '').trim();
    const isMissing = raw === '' || raw.toUpperCase() === 'NULL' || raw.toUpperCase() === 'NA';

    if (cfg.validationRules.required && isMissing) {
      cellErrors[cfg.key] = `Kolom "${cfg.key}" wajib diisi (ditemukan nilai kosong/NULL).`;
      continue;
    }

    if (isMissing) continue;

    if (cfg.dataType === 'integer') {
      if (!/^-?\d+$/.test(raw)) {
        cellErrors[cfg.key] = `Nilai "${raw}" bukan bilangan bulat (integer) yang valid.`;
        continue;
      }
      const num = parseInt(raw, 10);
      if (cfg.validationRules.min !== undefined && num < cfg.validationRules.min) {
        cellErrors[cfg.key] = `Nilai ${num} di bawah batas minimum (${cfg.validationRules.min}).`;
      } else if (cfg.validationRules.max !== undefined && num > cfg.validationRules.max) {
        cellErrors[cfg.key] = `Nilai ${num} melebihi batas maksimum (${cfg.validationRules.max}).`;
      }
    } else if (cfg.dataType === 'float') {
      if (!/^-?\d+(\.\d+)?$/.test(raw)) {
        cellErrors[cfg.key] = `Nilai "${raw}" bukan angka desimal (float) — periksa penulisan teks/satuan.`;
        continue;
      }
      const num = parseFloat(raw);
      if (cfg.validationRules.min !== undefined && num < cfg.validationRules.min) {
        cellErrors[cfg.key] = `Nilai ${num} di bawah batas minimum (${cfg.validationRules.min}).`;
      } else if (cfg.validationRules.max !== undefined && num > cfg.validationRules.max) {
        cellErrors[cfg.key] = `Nilai ${num} melebihi batas maksimum (${cfg.validationRules.max}).`;
      }
    } else if (cfg.dataType === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      cellErrors[cfg.key] = `Format tanggal harus YYYY-MM-DD.`;
    }

    if (
      !cellErrors[cfg.key] &&
      cfg.validationRules.allowedValues &&
      cfg.validationRules.allowedValues.length > 0 &&
      !cfg.validationRules.allowedValues.includes(raw)
    ) {
      cellErrors[cfg.key] = `Nilai "${raw}" tidak termasuk daftar kategori yang diizinkan.`;
    }
  }

  return {
    isValid: Object.keys(cellErrors).length === 0,
    cellErrors,
  };
}

export function computeDescriptiveStats(
  rows: Record<string, string>[],
  column: string
): DescriptiveStatsResult {
  let nullCount = 0;
  let nonNumericCount = 0;
  const nums: number[] = [];
  const freq = new Map<string, number>();

  for (const r of rows) {
    const raw = (r[column] ?? '').trim();
    if (!raw || raw.toUpperCase() === 'NULL' || raw.toUpperCase() === 'NA') {
      nullCount++;
      continue;
    }
    freq.set(raw, (freq.get(raw) ?? 0) + 1);
    if (/^-?\d+(\.\d+)?$/.test(raw)) {
      nums.push(parseFloat(raw));
    } else {
      nonNumericCount++;
    }
  }

  let mode: string | null = null;
  let maxFreq = 0;
  for (const [val, count] of freq.entries()) {
    if (count > maxFreq) {
      maxFreq = count;
      mode = `${val} (${count}x)`;
    }
  }

  if (nums.length === 0) {
    return {
      column,
      totalRows: rows.length,
      validCount: rows.length - nullCount,
      nullCount,
      nonNumericCount,
      min: null,
      max: null,
      sum: null,
      mean: null,
      median: null,
      mode,
    };
  }

  const sorted = [...nums].sort((a, b) => a - b);
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const mean = sum / sorted.length;
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;

  return {
    column,
    totalRows: rows.length,
    validCount: nums.length,
    nullCount,
    nonNumericCount,
    min: sorted[0],
    max: sorted[sorted.length - 1],
    sum: Number(sum.toFixed(2)),
    mean: Number(mean.toFixed(2)),
    median: Number(median.toFixed(2)),
    mode,
  };
}
