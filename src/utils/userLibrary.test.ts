import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildExportFilename, exportLibraryFile, parseLibraryFile } from './userLibrary';

const jsonFile = (value: unknown, name = 'lib.json') =>
  new File([typeof value === 'string' ? value : JSON.stringify(value)], name, { type: 'application/json' });

describe('buildExportFilename', () => {
  it('uses the type as the default prefix and base name', () => {
    expect(buildExportFilename('weapon')).toMatch(/^BESM_weapon_weapon_\d{4}-\d{2}-\d{2}T[\d-]+Z\.json$/);
  });

  it('sanitises the base name', () => {
    const name = buildExportFilename('companion', { prefix: 'BESM_companion', baseName: 'Mr. Fluffy/Paws!' });
    expect(name.startsWith('BESM_companion_Mr_Fluffy_Paws__')).toBe(true);
    expect(name).not.toMatch(/[/:]/);
  });
});

describe('parseLibraryFile', () => {
  it('returns a wrapped file as-is', async () => {
    const wrapped = { type: 'weapon', version: 1, data: { name: 'Sword' } };
    await expect(parseLibraryFile(jsonFile(wrapped), 'weapon')).resolves.toEqual(wrapped);
  });

  it('rejects a wrapped file of the wrong type', async () => {
    const wrapped = { type: 'item', version: 1, data: {} };
    await expect(parseLibraryFile(jsonFile(wrapped), 'weapon')).rejects.toThrow("Expected a 'weapon' file but got 'item'.");
  });

  it('accepts raw, unwrapped data', async () => {
    await expect(parseLibraryFile(jsonFile({ name: 'Raw' }), 'weapon')).resolves.toEqual({ data: { name: 'Raw' } });
  });

  it('throws on invalid JSON', async () => {
    await expect(parseLibraryFile(jsonFile('{not json'))).rejects.toThrow();
  });
});

describe('exportLibraryFile', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('downloads a wrapped JSON file that parseLibraryFile can read back', async () => {
    vi.useFakeTimers();
    const blobs: Blob[] = [];
    URL.createObjectURL = vi.fn((b: Blob) => { blobs.push(b); return 'blob:test'; });
    URL.revokeObjectURL = vi.fn();
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    exportLibraryFile('item', 1, { name: 'Ring' }, { prefix: 'BESM_item', baseName: 'Ring' });

    expect(click).toHaveBeenCalledTimes(1);
    const anchor = click.mock.contexts[0] as HTMLAnchorElement;
    expect(anchor.download).toMatch(/^BESM_item_Ring_.*\.json$/);

    vi.runAllTimers();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test');
    expect(document.querySelector('a[download]')).toBeNull();
    vi.useRealTimers();

    const roundTrip = await parseLibraryFile(new File([blobs[0]], 'x.json'), 'item');
    expect(roundTrip).toEqual({ type: 'item', version: 1, data: { name: 'Ring' } });
  });
});
