import { describe, expect, it } from 'vitest';
import { ATTRIBUTES_LIBRARY, getAttributeByKey } from './attributesLibrary';
import { DEFECTS_LIBRARY, getDefectByKey } from './defectsLibrary';
import { ENHANCEMENTS_LIBRARY } from './enhancementsLibrary';
import { LIMITERS_LIBRARY } from './limitersLibrary';
import { RACE_TEMPLATES_LIBRARY } from './raceTemplatesLibrary';
import { CLASS_TEMPLATES_LIBRARY } from './classTemplatesLibrary';
import { SIZE_TEMPLATES_LIBRARY, getSizeTemplateByRank } from './sizeTemplatesLibrary';

const duplicates = (keys: string[]) => keys.filter((k, i) => keys.indexOf(k) !== i);

// Known data gaps, listed so new ones fail the build. Remove entries as the data is fixed.
const KNOWN_DUPLICATE_LIMITER_KEYS = ['environmental', 'semi_permanent'];
const KNOWN_UNRESOLVED_ATTRIBUTE_KEYS = [
  'organisational_ties',
  'weapon_soul_blast',
  'weapon_magical_attack',
  'weapon_finishing_move',
  'weapon_ki_blast',
];
// unique_defect rows carry their own total refund; blank keys resolve by custom_name.
const ALLOWED_UNRESOLVED_DEFECT_KEYS = ['unique_defect', ''];

type Row = { key?: string | null; custom_name?: string | null };
const templates = [
  ...RACE_TEMPLATES_LIBRARY.map(t => ({ name: t.race_name, attributes: t.attributes as Row[], defects: t.defects as Row[] })),
  ...CLASS_TEMPLATES_LIBRARY.map(t => ({ name: t.name, attributes: t.attributes as Row[], defects: t.defects as Row[] })),
  ...SIZE_TEMPLATES_LIBRARY.map(t => ({ name: t.name, attributes: t.attributes as Row[], defects: t.defects as Row[] })),
];

const resolvesByName = (lib: { name: string }[], row: Row) =>
  !!row.custom_name && lib.some(x => x.name.toLowerCase() === row.custom_name!.toLowerCase());

describe('data libraries', () => {
  it('have unique keys', () => {
    expect(duplicates(ATTRIBUTES_LIBRARY.map(a => a.key))).toEqual([]);
    expect(duplicates(DEFECTS_LIBRARY.map(d => d.key))).toEqual([]);
    expect(duplicates(ENHANCEMENTS_LIBRARY.map(e => e.key))).toEqual([]);
    expect(duplicates(LIMITERS_LIBRARY.map(l => l.key)).sort()).toEqual(KNOWN_DUPLICATE_LIMITER_KEYS);
    expect(duplicates(SIZE_TEMPLATES_LIBRARY.map(s => s.key))).toEqual([]);
  });

  it('give every attribute a cost per level (Unique Attribute is set per character)', () => {
    const missing = ATTRIBUTES_LIBRARY.filter(a => !(typeof a.cost_per_level === 'number' && a.cost_per_level > 0)).map(a => a.key);
    expect(missing).toEqual(['unique_attribute']);
  });

  it('give every defect a positive refund per rank', () => {
    expect(DEFECTS_LIBRARY.filter(d => !(d.cp_refund > 0)).map(d => d.key)).toEqual([]);
  });

  it('cover every size rank from -10 to 10', () => {
    for (let rank = -10; rank <= 10; rank++) {
      expect(getSizeTemplateByRank(rank), `size rank ${rank}`).toBeDefined();
    }
  });

  it('only reference size ranks that exist', () => {
    for (const r of RACE_TEMPLATES_LIBRARY) expect(getSizeTemplateByRank(r.baseSize.size_rank), r.race_name).toBeDefined();
    for (const c of CLASS_TEMPLATES_LIBRARY) expect(getSizeTemplateByRank(c.baseSize.rank), c.name).toBeDefined();
  });

  it('template attributes resolve to library attributes', () => {
    const unresolved = new Set<string>();
    for (const t of templates) {
      for (const a of t.attributes) {
        if (getAttributeByKey(a.key ?? '') || resolvesByName(ATTRIBUTES_LIBRARY, a)) continue;
        unresolved.add(a.key ?? '');
      }
    }
    expect([...unresolved].sort()).toEqual([...KNOWN_UNRESOLVED_ATTRIBUTE_KEYS].sort());
  });

  it('template defects resolve to library defects', () => {
    const unresolved: string[] = [];
    for (const t of templates) {
      for (const d of t.defects) {
        if (getDefectByKey(d.key ?? '') || resolvesByName(DEFECTS_LIBRARY, d)) continue;
        if (ALLOWED_UNRESOLVED_DEFECT_KEYS.includes(d.key ?? '')) continue;
        unresolved.push(`${t.name}: ${d.key}`);
      }
    }
    expect(unresolved).toEqual([]);
  });
});
