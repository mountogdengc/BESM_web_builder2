import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { act, renderHook, screen } from '@testing-library/react';
import { ToastProvider } from '../contexts/ToastContext';
import { useBesmCharacterBuilder } from './useBesmCharacterBuilder';
import type { BesmCharacter } from '../types/besm-character';
import { getAttributeByKey } from '../data/attributesLibrary';
import { getDefectByKey } from '../data/defectsLibrary';
import { getEnhancementByKey } from '../data/enhancementsLibrary';
import { getLimiterByKey } from '../data/limitersLibrary';
import { RACE_TEMPLATES_LIBRARY, getRaceTemplateByName } from '../data/raceTemplatesLibrary';
import { CLASS_TEMPLATES_LIBRARY, getClassTemplateByName } from '../data/classTemplatesLibrary';
import { SIZE_TEMPLATES_LIBRARY, getSizeTemplateByKey, getSizeTemplateByRank } from '../data/sizeTemplatesLibrary';
import { computeTemplateCp } from '../utils/templateCpUtils';

const wrapper = ({ children }: { children: React.ReactNode }) => <ToastProvider>{children}</ToastProvider>;

const setup = (initial: Partial<BesmCharacter> = { totalCP: 100, availableCP: 100 }) =>
  renderHook(() => useBesmCharacterBuilder(initial), { wrapper });

const absorption = getAttributeByKey('absorption')!;
const weapon = getAttributeByKey('weapon')!;
const achillesHeel = getDefectByKey('achilles_heel')!;
// Explicit picks so the tests don't depend on library pick counts.
const enhancement = { ...getEnhancementByKey('area')!, picks: 1 };
const limiter = { ...getLimiterByKey('delay')!, picks: 1 };

describe('useBesmCharacterBuilder', () => {
  describe('initial state', () => {
    it('starts on step 1 with an empty character', () => {
      const { result } = setup();
      expect(result.current.currentStep).toBe(1);
      expect(result.current.character.attributes).toEqual([]);
      expect(result.current.character.defects).toEqual([]);
      expect(result.current.character.totalCP).toBe(100);
    });

    it('merges initial stats with the defaults', () => {
      const { result } = setup({ stats: { body: 5 } as BesmCharacter['stats'] });
      expect(result.current.character.stats).toEqual({ body: 5, mind: 0, soul: 0 });
    });

    it('throws outside a ToastProvider', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => renderHook(() => useBesmCharacterBuilder())).toThrow('useToast must be used within a ToastProvider');
    });
  });

  describe('step navigation', () => {
    it('clamps steps between 1 and 7', () => {
      const { result } = setup();
      act(() => result.current.prevStep());
      expect(result.current.currentStep).toBe(1);
      act(() => result.current.goToStep(99));
      expect(result.current.currentStep).toBe(7);
      act(() => result.current.nextStep());
      expect(result.current.currentStep).toBe(7);
      act(() => result.current.goToStep(3));
      act(() => result.current.nextStep());
      expect(result.current.currentStep).toBe(4);
    });
  });

  describe('stats and CP', () => {
    // Rules: 2 CP per point up to 12, then 4 CP per point.
    it.each([
      [4, 8],
      [12, 24],
      [13, 28],
      [14, 32],
    ])('a stat of %i costs %i CP', (value, cost) => {
      const { result } = setup();
      act(() => result.current.updateStat('body', value));
      expect(result.current.character.totalPointsSpent).toBe(cost);
      expect(result.current.character.availableCP).toBe(100 - cost);
    });

    it('computes derived values from stats', () => {
      const { result } = setup();
      act(() => {
        result.current.updateStat('body', 6);
        result.current.updateStat('mind', 4);
        result.current.updateStat('soul', 5);
      });
      expect(result.current.character.derivedValues).toMatchObject({
        healthPoints: (6 + 5) * 5,
        energyPoints: (4 + 5) * 5,
        attackCombatValue: 5,
        defenseCombatValue: 5,
        damage: 5,
        sv: 12,
        scv: 4,
      });
    });

    it('setTotalCP updates total and available CP', () => {
      const { result } = setup();
      act(() => result.current.updateStat('mind', 5));
      act(() => result.current.setTotalCP(150));
      expect(result.current.getTotalCP()).toBe(150);
      expect(result.current.getAvailableCP()).toBe(140);
    });
  });

  describe('attributes', () => {
    it('charges cost per level and refunds on removal', () => {
      const { result } = setup();
      act(() => result.current.addAttribute(absorption, 3));
      const attr = result.current.character.attributes[0];
      expect(attr.cpCost).toBe(absorption.cost_per_level! * 3);
      expect(result.current.character.availableCP).toBe(100 - attr.cpCost);
      expect(result.current.getAttribute(attr.id)).toBe(attr);
      expect(result.current.getTotalPointsSpent()).toBe(attr.cpCost);

      act(() => result.current.removeAttribute(attr.id));
      expect(result.current.character.attributes).toEqual([]);
      expect(result.current.character.availableCP).toBe(100);
    });

    it('recomputes cost when the level changes', () => {
      const { result } = setup();
      act(() => result.current.addAttribute(absorption, 1));
      const id = result.current.character.attributes[0].id;
      act(() => result.current.updateAttribute(id, { level: 4 }));
      expect(result.current.character.attributes[0].cpCost).toBe(absorption.cost_per_level! * 4);
      expect(result.current.character.totalPointsSpent).toBe(absorption.cost_per_level! * 4);
    });

    it('refuses an enhancement that drops effective level below 1 and shows a toast', () => {
      const { result } = setup();
      act(() => result.current.addAttribute(absorption, 1));
      const id = result.current.character.attributes[0].id;
      act(() => result.current.updateAttribute(id, { enhancements: [{ id: 'e1', template: enhancement, notes: '' }] }));
      expect(result.current.character.attributes[0].enhancements).toEqual([]);
      expect(screen.getByText('Enhancement would reduce Effective Level below 1.')).toBeInTheDocument();
    });

    it('lets a Weapon go down to effective level -1', () => {
      const { result } = setup();
      act(() => result.current.addAttribute(weapon, 1));
      const id = result.current.character.attributes[0].id;
      const enh = { id: 'e1', template: enhancement, notes: '' };
      act(() => result.current.updateAttribute(id, { enhancements: [enh, { ...enh, id: 'e2' }] }));
      expect(result.current.character.attributes[0].enhancements).toHaveLength(2);
    });
  });

  describe('calculateEffectiveLevel', () => {
    it('subtracts enhancement picks and adds limiter assignments', () => {
      const { result } = setup();
      const enh = { id: 'e', template: { ...enhancement, picks: 1 }, notes: '' };
      const lim = { id: 'l', template: { ...limiter, picks: 1 }, assignments: 2, notes: '' };
      expect(result.current.calculateEffectiveLevel(3, [enh], [lim])).toBe(4);
    });

    it('floors at 1 for normal attributes and -1 for weapons', () => {
      const { result } = setup();
      const enh = { id: 'e', template: { ...enhancement, picks: 5 }, notes: '' };
      expect(result.current.calculateEffectiveLevel(1, [enh], [])).toBe(1);
      expect(result.current.calculateEffectiveLevel(1, [enh], [], 'Weapon')).toBe(-1);
    });
  });

  describe('defects', () => {
    it('refunds CP per rank and updates on rank change and removal', () => {
      const { result } = setup();
      act(() => result.current.addDefect(achillesHeel, 1));
      const id = result.current.character.defects[0].id;
      expect(result.current.character.availableCP).toBe(100 + achillesHeel.cp_refund);

      act(() => result.current.updateDefect(id, { rank: 2 }));
      expect(result.current.character.defects[0].cpRefund).toBe(achillesHeel.cp_refund * 2);
      expect(result.current.character.availableCP).toBe(100 + achillesHeel.cp_refund * 2);

      act(() => result.current.removeDefect(id));
      expect(result.current.character.availableCP).toBe(100);
    });
  });

  describe('templates', () => {
    const race = getRaceTemplateByName('ANDROID BATTLE MAID')!;
    const cls = getClassTemplateByName('ARTIFICER')!;

    it('applies a race template: stats, attributes, defects and CP', () => {
      const { result } = setup();
      act(() => result.current.applyRaceTemplate(race));
      const c = result.current.character;
      expect(c.stats.body).toBe(2);
      expect(c.attributes).toHaveLength(race.attributes.length);
      expect(c.attributes.every(a => a.source === 'race')).toBe(true);
      expect(c.defects).toHaveLength(race.defects.length);
      expect(c.appliedTemplates).toHaveLength(1);
      expect(c.appliedTemplates![0]).toMatchObject({ type: 'race', name: race.race_name, statsDelta: { body: 2, mind: 0, soul: 0 } });
      expect(c.totalPointsSpent).toBe(computeTemplateCp(race));
      expect(c.availableCP).toBe(100 - c.totalPointsSpent);
    });

    it('removing an applied race template restores the character', () => {
      const { result } = setup();
      act(() => result.current.updateStat('body', 4));
      const before = result.current.character;
      act(() => result.current.applyRaceTemplate(race));
      act(() => result.current.removeAppliedTemplate(result.current.character.appliedTemplates![0].id));
      const after = result.current.character;
      expect(after.stats).toEqual(before.stats);
      expect(after.attributes).toEqual(before.attributes);
      expect(after.defects).toEqual(before.defects);
      expect(after.appliedTemplates).toEqual([]);
      expect(after.availableCP).toBe(before.availableCP);
    });

    it('gives template attributes their bought level and printed cost', () => {
      // Dark Elf, corebook p. 39: "5 (2) 10 Unaffected" - 5 levels bought at 2 CP, effective level 2.
      const { result } = setup();
      act(() => result.current.applyRaceTemplate(getRaceTemplateByName('DARK ELF')!));
      const unaffected = result.current.character.attributes.find(a => a.template.key === 'unaffected')!;
      expect(unaffected.level).toBe(5);
      expect(unaffected.cpCost).toBe(10);
    });

    it('keeps a race\'s own levels beyond its size package', () => {
      // Slime, corebook p. 49: Ranged Defence 2 = 1 from Small size + 1 of its own.
      const { result } = setup();
      act(() => result.current.applyRaceTemplate(getRaceTemplateByName('SLIME')!));
      const rd = result.current.character.attributes.filter(a => a.template.key === 'ranged_defence');
      expect(rd).toHaveLength(1);
      expect(rd[0].cpCost).toBe(1);
      // Its Slime Trail defect isn't part of the size package and must stay.
      expect(result.current.character.defects.some(d => d.template.description.includes('Slime Trail'))).toBe(true);
      expect(result.current.character.defects.some(d => d.template.description.includes('Lifting Capacity'))).toBe(false);
    });

    it('sets up the Werewolf\'s wolf form as its Alternate Form', () => {
      const { result } = setup();
      act(() => result.current.applyRaceTemplate(getRaceTemplateByName('WEREWOLF')!));
      const alt = result.current.character.attributes.find(a => a.template.key === 'alternate_form')!;
      expect(alt.alternateForm?.name).toBe('Wolf');
      expect(alt.alternateForm?.formAttributes?.length).toBeGreaterThan(0);
      expect(alt.limiters.map(l => l.template.key).sort()).toEqual(['concentration', 'delay']);
    });

    it('applies and removes a class template by name and type', () => {
      const { result } = setup();
      act(() => result.current.applyClassTemplate(cls));
      expect(result.current.character.stats).not.toEqual({ body: 0, mind: 0, soul: 0 });
      expect(result.current.character.attributes.every(a => a.source === 'class')).toBe(true);
      expect(result.current.character.totalPointsSpent).toBe(computeTemplateCp(cls));

      act(() => result.current.removeTemplatesByNameAndType('class', cls.name));
      expect(result.current.character.stats).toEqual({ body: 0, mind: 0, soul: 0 });
      expect(result.current.character.attributes).toEqual([]);
      expect(result.current.character.defects).toEqual([]);
      expect(result.current.character.availableCP).toBe(100);
    });

    it('does not double-charge size attributes when a race has a non-medium base size', () => {
      const bigRace = RACE_TEMPLATES_LIBRARY.find(r => r.baseSize.size_rank !== 0)!;
      const size = getSizeTemplateByRank(bigRace.baseSize.size_rank)!;
      const sizeKeys = new Set(size.attributes.map(a => a.key));
      const { result } = setup();
      act(() => result.current.applyRaceTemplate(bigRace));
      const keys = result.current.character.attributes.map(a => a.template.key);
      expect(keys.some(k => sizeKeys.has(k))).toBe(false);
    });

    it('replaces the size template instead of stacking', () => {
      const large = getSizeTemplateByKey('large')!;
      const huge = getSizeTemplateByKey('huge')!;
      const { result } = setup();
      act(() => result.current.applySizeTemplate(large));
      act(() => result.current.applySizeTemplate(huge));
      const c = result.current.character;
      expect(c.appliedTemplates!.filter(t => t.type === 'size')).toHaveLength(1);
      expect(c.size?.key).toBe('huge');
      expect(c.attributes).toHaveLength(huge.attributes.length);
      expect(c.defects).toHaveLength(huge.defects.length);
      expect(c.totalPointsSpent).toBe(computeTemplateCp(huge));
    });

    it('clearSizeTemplate removes the size and its CP', () => {
      const { result } = setup();
      act(() => result.current.applySizeTemplate(getSizeTemplateByKey('large')!));
      act(() => result.current.clearSizeTemplate());
      const c = result.current.character;
      expect(c.size).toBeUndefined();
      expect(c.attributes).toEqual([]);
      expect(c.defects).toEqual([]);
      expect(c.availableCP).toBe(100);
    });

    // Applying a race or class with a non-Medium base size leaves the size rows out; the UI then
    // offers the matching Size Template, which adds them back. Charge both, like a player would.
    // Characters start at Stat 4 so negative stat adjustments (e.g. Vampire Soul -3) aren't
    // clamped at 0.
    const STAT_BASE_COST = 3 * 4 * 2;

    // SLIME - BASE isn't in the corebook and its size entries are still marked
    // "Placeholder - update from book", so its size package can't be separated reliably.
    const races = RACE_TEMPLATES_LIBRARY.filter(r => r.race_name !== 'SLIME - BASE');

    it.each(races.map(r => [r.race_name, r] as const))('race %s charges the CP shown on its card', (_name, tpl) => {
      const { result } = setup({ totalCP: 100, stats: { body: 4, mind: 4, soul: 4 } });
      act(() => result.current.applyRaceTemplate(tpl));
      if (tpl.baseSize.size_rank !== 0) act(() => result.current.applySizeTemplate(getSizeTemplateByRank(tpl.baseSize.size_rank)!));
      expect(result.current.character.totalPointsSpent - STAT_BASE_COST).toBe(computeTemplateCp(tpl));
    });

    it.each(CLASS_TEMPLATES_LIBRARY.map(c => [c.name, c] as const))('class %s charges the CP shown on its card', (_name, tpl) => {
      const { result } = setup({ totalCP: 100, stats: { body: 4, mind: 4, soul: 4 } });
      act(() => result.current.applyClassTemplate(tpl));
      if (tpl.baseSize.rank !== 0) act(() => result.current.applySizeTemplate(getSizeTemplateByRank(tpl.baseSize.rank)!));
      expect(result.current.character.totalPointsSpent - STAT_BASE_COST).toBe(computeTemplateCp(tpl));
    });

    it.each(SIZE_TEMPLATES_LIBRARY.map(s => [s.name, s] as const))('size %s charges the CP shown on its card', (_name, tpl) => {
      const { result } = setup();
      act(() => result.current.applySizeTemplate(tpl));
      expect(result.current.character.totalPointsSpent).toBe(computeTemplateCp(tpl));
    });
  });

  describe('sub-builder budgets', () => {
    it('alternate form and metamorphosis budgets are 5 CP per level', () => {
      const { result } = setup();
      expect(result.current.computeAlternateFormBudget(3)).toBe(15);
      expect(result.current.computeMetamorphosisBudget(4)).toBe(20);
      expect(result.current.computeAlternateFormBudget(-2)).toBe(0);
    });

    it('each minion gets up to a fifth of the total CP', () => {
      const { result } = setup();
      expect(result.current.computeMinionsBudget(100)).toBe(20);
      expect(result.current.computeMinionsBudget(52)).toBe(10);
    });

    it('saveAlternateFormConfig stores the budget for the effective level', () => {
      const altForm = getAttributeByKey('alternate_form')!;
      const { result } = setup();
      act(() => result.current.addAttribute(altForm, 2, {}, [], [{ id: 'l', template: limiter, assignments: 1, notes: '' }]));
      const id = result.current.character.attributes[0].id;
      act(() => result.current.saveAlternateFormConfig(id, { id: 'f', name: 'Wolf', spentCP: 4 } as never));
      const cfg = result.current.character.attributes[0].alternateForm!;
      expect(cfg.budgetCP).toBe(15); // level 2 + 1 limiter = effective 3
      expect(cfg.remainingCP).toBe(11);
    });
  });

  it('resetCharacter clears everything', () => {
    const { result } = setup();
    act(() => result.current.addAttribute(absorption, 2));
    act(() => result.current.resetCharacter());
    expect(result.current.character.attributes).toEqual([]);
    expect(result.current.character.totalCP).toBe(0);
  });
});
