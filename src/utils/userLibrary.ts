/*
  Utilities for exporting/importing user library files that live on disk.
  Files are JSON with a small wrapper for forward-compatibility:
  {
    "type": "companion" | "minion" | "item" | "metamorphosis" | "alt_form" | "weapon" | "template_race" | ...,
    "version": 1,
    "data": { ...entity specific payload... }
  }
*/

export type LibraryEntityType =
  | 'companion'
  | 'minion'
  | 'item'
  | 'metamorphosis'
  | 'alt_form'
  | 'weapon'
  | 'template_race'
  | 'template_class'
  | 'template_size'
  | 'attribute'
  | 'defect'
  | 'enhancement'
  | 'limiter';

export type LibraryWrapper<TData> = {
  type: LibraryEntityType | string;
  version: number;
  data: TData;
};

export type ExportFilenameOptions = {
  prefix?: string; // e.g. "BESM_companion"
  baseName?: string; // e.g. character/entity name
};

export const JSON_IMPORT_LIMITS = {
  maxFileBytes: 5 * 1024 * 1024,
  maxDepth: 20,
  maxStringLength: 2 * 1024 * 1024,
  maxCollectionEntries: 1000,
  maxTotalValues: 50_000,
} as const;

function importLimitError(limit: string): Error {
  return new Error(`JSON import exceeds the supported ${limit} limit.`);
}

function assertBoundedJsonStructure(root: unknown): void {
  const pending: Array<{ value: unknown; depth: number }> = [{ value: root, depth: 0 }];
  let totalValues = 0;

  while (pending.length > 0) {
    const current = pending.pop()!;
    totalValues += 1;

    if (totalValues > JSON_IMPORT_LIMITS.maxTotalValues) {
      throw importLimitError('value count');
    }
    if (current.depth > JSON_IMPORT_LIMITS.maxDepth) {
      throw importLimitError('nesting depth');
    }

    if (typeof current.value === 'string') {
      if (current.value.length > JSON_IMPORT_LIMITS.maxStringLength) {
        throw importLimitError('string length');
      }
      continue;
    }
    if (current.value === null || typeof current.value === 'number' || typeof current.value === 'boolean') {
      continue;
    }

    if (Array.isArray(current.value)) {
      if (current.value.length > JSON_IMPORT_LIMITS.maxCollectionEntries) {
        throw importLimitError('array length');
      }
      for (const value of current.value) {
        pending.push({ value, depth: current.depth + 1 });
      }
      continue;
    }

    if (typeof current.value === 'object') {
      const objectValue = current.value as Record<string, unknown>;
      let propertyCount = 0;
      for (const key in objectValue) {
        if (!Object.prototype.hasOwnProperty.call(objectValue, key)) continue;
        propertyCount += 1;
        if (propertyCount > JSON_IMPORT_LIMITS.maxCollectionEntries) {
          throw importLimitError('object property count');
        }
        if (key.length > JSON_IMPORT_LIMITS.maxStringLength) {
          throw importLimitError('property name length');
        }
        pending.push({
          value: objectValue[key],
          depth: current.depth + 1,
        });
      }
      continue;
    }

    throw new Error('JSON import contains an unsupported value.');
  }
}

export async function parseJsonImportFile(file: File): Promise<unknown> {
  if (!Number.isFinite(file.size) || file.size < 0 || file.size > JSON_IMPORT_LIMITS.maxFileBytes) {
    throw importLimitError('file size');
  }

  const text = await file.text();
  const parsed: unknown = JSON.parse(text);
  assertBoundedJsonStructure(parsed);
  return parsed;
}

export function buildExportFilename(
  type: LibraryEntityType | string,
  opts: ExportFilenameOptions = {}
): string {
  const prefix = opts.prefix ?? `BESM_${type}`;
  const base = (opts.baseName ?? type).replace(/[^a-z0-9-_]+/gi, '_');
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  return `${prefix}_${base}_${ts}.json`;
}

export function downloadJsonFile<TData>(data: TData, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 0);
}

export function exportLibraryFile<TData>(
  type: LibraryEntityType | string,
  version: number,
  payload: TData,
  filenameOpts: ExportFilenameOptions = {}
) {
  const wrapper: LibraryWrapper<TData> = { type, version, data: payload };
  const filename = buildExportFilename(type, filenameOpts);
  downloadJsonFile(wrapper, filename);
}

export async function parseLibraryFile<TData = unknown>(
  file: File,
  expectedType?: LibraryEntityType | string
): Promise<LibraryWrapper<TData> | { type?: string; version?: number; data: TData }> {
  const parsed = await parseJsonImportFile(file);
  // Accept either wrapped or raw data
  if (parsed && typeof parsed === 'object' && 'data' in parsed && 'type' in parsed) {
    const wrapped = parsed as { data: unknown; type: unknown };
    if (expectedType && wrapped.type !== expectedType) {
      throw new Error(`Expected a '${expectedType}' file but got '${String(wrapped.type)}'.`);
    }
    return parsed as LibraryWrapper<TData>;
  }
  return { data: parsed as TData };
}

/*
  Loose shapes for entries read back from an imported library file. Files may hold
  either full template objects or just template keys, so every field is optional.
*/
export type ImportedTemplateRef = {
  key?: string;
  template?: { key?: string };
};

export type ImportedModifier = ImportedTemplateRef & {
  notes?: string;
  assignments?: number;
};

export type ImportedAttribute = ImportedTemplateRef & {
  level?: number;
  notes?: string;
  enhancements?: ImportedModifier[];
  limiters?: ImportedModifier[];
  selectedOptions?: string[];
};

export type ImportedDefect = ImportedTemplateRef & {
  rank?: number;
  notes?: string;
};
