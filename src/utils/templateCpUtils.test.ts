import { describe, expect, it } from 'vitest';
import { computeAttributeCpCost, computeDefectCpRefund, computeTemplateCp } from './templateCpUtils';
import { getAttributeByKey } from '../data/attributesLibrary';
import { getDefectByKey } from '../data/defectsLibrary';

const absorption = getAttributeByKey('absorption')!;
const achillesHeel = getDefectByKey('achilles_heel')!;

describe('computeAttributeCpCost', () => {
  it('returns null for missing input', () => {
    expect(computeAttributeCpCost(undefined)).toBeNull();
  });

  it('uses the printed points of a template row over its level fields', () => {
    // Dark Elf, corebook p. 39: "5 (2) 10 Unaffected" - 5 levels bought, effective level 2, 10 CP.
    expect(computeAttributeCpCost({ key: 'unaffected', level: 2, baseLevel: 5, points: 10 })).toBe(10);
  });

  it('multiplies the library cost per level by baseLevel', () => {
    expect(computeAttributeCpCost({ key: 'absorption', baseLevel: 2, level: 5 })).toBe(absorption.cost_per_level! * 2);
  });

  it('falls back to level when baseLevel is missing', () => {
    expect(computeAttributeCpCost({ key: 'absorption', level: 3 })).toBe(absorption.cost_per_level! * 3);
  });

  it('looks up the template by name, case-insensitively, when the key is missing', () => {
    expect(computeAttributeCpCost({ name: 'ABSORPTION', level: 1 })).toBe(absorption.cost_per_level!);
  });

  it('reads nested attribute shapes', () => {
    expect(computeAttributeCpCost({ attribute: { key: 'absorption', level: 2 } })).toBe(absorption.cost_per_level! * 2);
  });

  it('uses the stored points when the attribute is not in the library', () => {
    expect(computeAttributeCpCost({ key: 'not_a_real_attribute', level: 4, points: 7 })).toBe(7);
  });

  it('returns null when the attribute is unknown and has no points', () => {
    expect(computeAttributeCpCost({ key: 'not_a_real_attribute', level: 4 })).toBeNull();
  });

  describe('Unique Attribute', () => {
    it('uses custom_cp_cost per level when set', () => {
      expect(computeAttributeCpCost({ key: 'unique_attribute', level: 3, user_input: { custom_cp_cost: 4 } })).toBe(12);
    });

    it('falls back to stored points without a custom cost', () => {
      expect(computeAttributeCpCost({ key: 'unique_attribute', level: 10, points: 20 })).toBe(20);
    });

    it('returns null with neither a custom cost nor points', () => {
      expect(computeAttributeCpCost({ key: 'unique_attribute', level: 2 })).toBeNull();
    });
  });
});

describe('computeDefectCpRefund', () => {
  it('uses the printed refund of a template row', () => {
    // Wanted is -2 for the Exorcist but -1 for the Hot Rod (corebook pp. 58, 60).
    expect(computeDefectCpRefund({ key: 'wanted', rank: 1, cp_refund: 1 })).toBe(1);
  });

  it('multiplies the library refund per rank by rank', () => {
    expect(computeDefectCpRefund({ key: 'achilles_heel', rank: 2 })).toBe(achillesHeel.cp_refund * 2);
  });

  it('looks up the defect by name when the key is missing', () => {
    expect(computeDefectCpRefund({ name: achillesHeel.name, rank: 1 })).toBe(achillesHeel.cp_refund);
  });

  it('treats a stored cp_refund as the total when the defect is not in the library', () => {
    // Size templates store unique_defect rows with a pre-computed total refund.
    expect(computeDefectCpRefund({ key: 'unique_defect', rank: 10, cp_refund: 138 })).toBe(138);
  });

  it('returns null when the defect is unknown and has no refund', () => {
    expect(computeDefectCpRefund({ key: 'unique_defect', rank: 2 })).toBeNull();
  });
});

describe('computeTemplateCp', () => {
  it('returns null for missing input and 0 for an empty template', () => {
    expect(computeTemplateCp(null)).toBeNull();
    expect(computeTemplateCp({})).toBe(0);
  });

  it('adds attributes and stats, subtracts defects', () => {
    const cp = computeTemplateCp({
      attributes: [{ key: 'absorption', level: 2 }],
      stats: [{ stat: 'Body', value: 1, points: 2 }],
      defects: [{ key: 'achilles_heel', rank: 1 }],
    });
    expect(cp).toBe(absorption.cost_per_level! * 2 + 2 - achillesHeel.cp_refund);
  });

  it('charges 2 CP per race-style stat adjustment and ignores null adjustments', () => {
    expect(computeTemplateCp({ stats: [{ body_adj: 2, mind_adj: null, soul_adj: 1 }] })).toBe(6);
  });

  it('never uses the stored totalPoints', () => {
    expect(computeTemplateCp({ totalPoints: 999, attributes: [{ key: 'absorption', level: 1 }] })).toBe(absorption.cost_per_level);
  });
});
