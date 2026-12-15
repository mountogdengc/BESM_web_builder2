import { describe, expect, it } from 'vitest';
import { ATTRIBUTES_LIBRARY, getAttributeByKey } from './attributesLibrary';
import { DEFECTS_LIBRARY, getDefectByKey } from './defectsLibrary';
import { ENHANCEMENTS_LIBRARY } from './enhancementsLibrary';
import { LIMITERS_LIBRARY } from './limitersLibrary';
import { RACE_TEMPLATES_LIBRARY } from './raceTemplatesLibrary';
import { CLASS_TEMPLATES_LIBRARY } from './classTemplatesLibrary';
import { SIZE_TEMPLATES_LIBRARY, getSizeTemplateByRank } from './sizeTemplatesLibrary';
import { computeTemplateCp } from '../utils/templateCpUtils';

// Template totals printed in the BESM 4e corebook (Chapter 3). Templates not in the corebook
// (e.g. BEASTMAN, WEREWOLF - WOLF FORM) aren't listed.
const COREBOOK_TEMPLATE_TOTALS: Record<string, number> = {
  'ANDROID BATTLE MAID': 60, // p. 37.
  'ARCHFIEND': 80, // p. 38.
  'ASRAI': 45, // p. 39.
  'DARK ELF': 20, // p. 39.
  'DWARF': 15, // p. 40.
  'FAIRY': -10, // p. 40.
  'GIANT LIVING ROBOT': 70, // p. 41.
  'GREY': 40, // p. 42.
  'HALF-DRAGON': 35, // p. 42.
  'SHAPECHANGER': 35, // p. 47.
  'WEREWOLF': 5, // p. 54.
  'WOOLIE': 20, // p. 55.
  'SPIDER DEMON': 50, // p. 50.
  'VAMPIRE': 70, // p. 52.
  'YUREI': 50, // p. 55.
  'HALF-ONI': 30, // p. 43.
  'HALF-ORC': 20, // p. 44.
  'HAUD': 70, // p. 44.
  'HOMO PSYCHE': 35, // p. 45.
  'KODAMA': 25, // p. 46.
  'NEKOJIN': 10, // p. 46.
  'PARASITE': 55, // p. 47.
  'SKELETON KEY': 60, // p. 48.
  'SLIME': 0, // p. 49.
  'SNOW MAIDEN': 60, // p. 50.
  'ADVENTURER': 20, // p. 56.
  'ARTIFICER': 45, // p. 56.
  'BROKER': 50, // p. 57.
  'DEMON HUNTER': 40, // p. 58.
  'DETECTIVE': 35, // p. 58.
  'EXORCIST': 50, // p. 58. The template block totals 50; the contents table on p. 56 says 55.
  'GATE GUARDIAN': 60, // p. 58.
  'GENERAL': 60, // p. 60.
  'HACKTIVIST': 50, // p. 60.
  'HOT ROD': 35, // p. 60.
  'IDOL': 25, // p. 61.
  'MAGICAL GIRL': 60, // p. 62.
  'MARTIAL ARTIST': 60, // p. 62.
  'MASTER THIEF': 50, // p. 63.
  'MECHA PILOT': 50, // p. 63.
  'MERCENARY': 45, // p. 64.
  'NINJA': 70, // p. 64.
  'PET MONSTER TRAINER': 30, // p. 65.
  'PIRATE': 25, // p. 66.
  'SAMURAI': 65, // p. 66.
  'SENTAI MEMBER': 35, // p. 67.
  'SHADOW WARRIOR': 75, // p. 68.
  'STUDENT': 35, // p. 68.
  'TECH GENIUS': 55, // p. 69.
  'WARDER': 60, // p. 69.
};

const duplicates = (keys: string[]) => keys.filter((k, i) => keys.indexOf(k) !== i);

// unique_defect rows carry their own total refund.
const ALLOWED_UNRESOLVED_DEFECT_KEYS = ['unique_defect'];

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
    expect(duplicates(LIMITERS_LIBRARY.map(l => l.key))).toEqual([]);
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
    expect([...unresolved]).toEqual([]);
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

  it.each(Object.entries(COREBOOK_TEMPLATE_TOTALS))('%s costs what the corebook says', (name, total) => {
    const tpl = RACE_TEMPLATES_LIBRARY.find(r => r.race_name === name) ?? CLASS_TEMPLATES_LIBRARY.find(c => c.name === name);
    expect(tpl, name).toBeDefined();
    expect(computeTemplateCp(tpl)).toBe(total);
    expect(tpl!.totalPoints).toBe(total);
  });

  it.each(SIZE_TEMPLATES_LIBRARY.map(s => [s.name, s] as const))('size %s costs 10 CP per Size Rank (p. 32)', (_name, size) => {
    expect(computeTemplateCp(size)).toBe(size.rank * 10);
    expect(size.totalPoints).toBe(size.rank * 10);
  });
});
