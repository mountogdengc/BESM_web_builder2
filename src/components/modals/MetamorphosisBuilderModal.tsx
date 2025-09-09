import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { v4 as uuidv4 } from 'uuid';
import {
  AlternateFormConfig,
  CharacterAttribute,
  CharacterDefect,
  BesmCharacter,
  AttributeEnhancement,
  AttributeLimiter,
} from '../../types/besm-character';
import { AttributeTemplate, ATTRIBUTES_LIBRARY, getAttributeByKey } from '../../data/attributesLibrary';
import { DEFECTS_LIBRARY } from '../../data/defectsLibrary';
import { RaceTemplate, RaceTemplateAttribute, RaceTemplateDefect, RaceTemplateStat, getAllRaceTemplates } from '../../data/raceTemplatesLibrary';
import { EnhancementsModal } from './EnhancementsModal';
import LimitersModal from './LimitersModal';

interface MetamorphosisBuilderModalProps {
  open: boolean;
  onClose: () => void;
  attributeId?: string; // The Metamorphosis attribute id this config attaches to
  level: number; // actual level on attribute
  effectiveLevel?: number; // effective level after enh/lim for budget display
  character: BesmCharacter;
  existingConfig?: AlternateFormConfig; // reuse same structure as AF
  computeBudget?: (level: number) => number; // default 5 * level
  budgetOverride?: number;
  onSave: (config: AlternateFormConfig) => void; // parent will call saveMetamorphosisConfig
}

const MetamorphosisBuilderModal: React.FC<MetamorphosisBuilderModalProps> = ({
  open,
  onClose,
  level,
  effectiveLevel,
  character,
  existingConfig,
  computeBudget,
  budgetOverride,
  onSave,
}) => {
  const [name, setName] = useState(existingConfig?.name || '');
  const [notes, setNotes] = useState(existingConfig?.notes || '');
  const [formAttributes, setFormAttributes] = useState<CharacterAttribute[]>(existingConfig?.formAttributes || []);
  const [formDefects, setFormDefects] = useState<CharacterDefect[]>(existingConfig?.formDefects || []);
  const [statDeltas, setStatDeltas] = useState(existingConfig?.statDeltas || { body: 0, mind: 0, soul: 0 });

  const [attrSectionOpen, setAttrSectionOpen] = useState(true);
  const [defectSectionOpen, setDefectSectionOpen] = useState(true);
  const [raceSectionOpen, setRaceSectionOpen] = useState(true);

  // Modals for per-attribute Enhancements / Limiters
  const [enhModalOpen, setEnhModalOpen] = useState(false);
  const [limModalOpen, setLimModalOpen] = useState(false);
  const [activeAttrForMods, setActiveAttrForMods] = useState<CharacterAttribute | null>(null);

  // Race template selection
  const [raceQuery, setRaceQuery] = useState('');
  const raceTemplates = useMemo(() => getAllRaceTemplates() || [], []);
  const filteredRaces = useMemo(() => {
    const q = raceQuery.trim().toLowerCase();
    if (!q) return raceTemplates;
    return raceTemplates.filter(r => (r.race_name || '').toLowerCase().includes(q));
  }, [raceTemplates, raceQuery]);

  const budgetCP = useMemo(() => {
    if (typeof budgetOverride === 'number') return budgetOverride;
    if (computeBudget) return computeBudget(effectiveLevel ?? level);
    return Math.max(0, (effectiveLevel ?? level) * 5);
  }, [budgetOverride, computeBudget, level, effectiveLevel]);

  // Stat cost per point: 2 up to and including 12, then 4 after that
  const statCostTotal = (value: number) => {
    if (value <= 0) return 0;
    return value <= 12 ? value * 2 : 24 + (value - 12) * 4;
  };

  // Stat delta CP impact relative to base character
  const { statDeltaCost, statDeltaRefund } = useMemo(() => {
    const base = character?.stats || { body: 0, mind: 0, soul: 0 };
    const bodyNew = Math.max(0, base.body + (statDeltas.body || 0));
    const mindNew = Math.max(0, base.mind + (statDeltas.mind || 0));
    const soulNew = Math.max(0, base.soul + (statDeltas.soul || 0));

    const baseCost = statCostTotal(base.body) + statCostTotal(base.mind) + statCostTotal(base.soul);
    const newCost = statCostTotal(bodyNew) + statCostTotal(mindNew) + statCostTotal(soulNew);
    const diff = newCost - baseCost;
    return { statDeltaCost: Math.max(0, diff), statDeltaRefund: Math.max(0, -diff) };
  }, [character, statDeltas]);

  // Spent = attribute costs (from library) + stat delta cost - defect refunds (from library)
  const spentCP = useMemo(() => {
    const attrCost = formAttributes.reduce((t, a) => {
      const lvl = Math.max(1, a.level || 1);
      const key = (a.template?.key || '').toLowerCase();
      const nameL = (a.template?.name || '').toLowerCase();
      const libT = ATTRIBUTES_LIBRARY.find(t => (t.key || '').toLowerCase() === key)
        || ATTRIBUTES_LIBRARY.find(t => (t.name || '').toLowerCase() === nameL)
        || ATTRIBUTES_LIBRARY.find(t => (t.key || '').toLowerCase() === nameL.replace(/\s+/g,'_'))
        || ATTRIBUTES_LIBRARY.find(t => (t.key || '').toLowerCase() === nameL.replace(/\s+/g,'-'));
      const per = libT?.cost_per_level ?? a.template?.cost_per_level ?? 0;
      const cost = a.cpCost && a.cpCost > 0 ? a.cpCost : per * lvl;
      return t + cost;
    }, 0);
    const defectRefund = formDefects.reduce((t, d) => {
      const rank = Math.max(1, d.rank || 1);
      const key = (d.template?.key || '').toLowerCase();
      const nameL = (d.template?.name || '').toLowerCase();
      const libD = DEFECTS_LIBRARY.find(t => (t.key || '').toLowerCase() === key)
        || DEFECTS_LIBRARY.find(t => (t.name || '').toLowerCase() === nameL)
        || DEFECTS_LIBRARY.find(t => (t.key || '').toLowerCase() === nameL.replace(/\s+/g,'_'))
        || DEFECTS_LIBRARY.find(t => (t.key || '').toLowerCase() === nameL.replace(/\s+/g,'-'));
      const per = libD?.cp_refund ?? d.template?.cp_refund ?? 0;
      const refund = d.cpRefund && d.cpRefund > 0 ? d.cpRefund : per * rank;
      return t + refund;
    }, 0);
    return Math.max(0, attrCost + statDeltaCost - defectRefund);
  }, [formAttributes, formDefects, statDeltaCost]);

  const totalBudgetCP = Math.max(0, budgetCP + statDeltaRefund);
  const remainingCP = Math.max(0, totalBudgetCP - spentCP);

  useEffect(() => {
    if (open && existingConfig) {
      setName(existingConfig.name || '');
      setNotes(existingConfig.notes || '');
      const syncedAttrs = (existingConfig.formAttributes || []).map(a => {
        const levelSafe = Math.max(1, a.level || 1);
        const key = (a.template?.key || '').toLowerCase();
        const nameL = (a.template?.name || '').toLowerCase();
        const libT = ATTRIBUTES_LIBRARY.find(t => (t.key || '').toLowerCase() === key)
          || ATTRIBUTES_LIBRARY.find(t => (t.name || '').toLowerCase() === nameL)
          || ATTRIBUTES_LIBRARY.find(t => (t.key || '').toLowerCase() === nameL.replace(/\s+/g,'_'))
          || ATTRIBUTES_LIBRARY.find(t => (t.key || '').toLowerCase() === nameL.replace(/\s+/g,'-'));
        const per = (libT?.cost_per_level ?? a.template?.cost_per_level ?? 0);
        const cpCost = a.cpCost && a.cpCost > 0 ? a.cpCost : per * levelSafe;
        return { ...a, level: levelSafe, cpCost } as CharacterAttribute;
      });
      const syncedDefects = (existingConfig.formDefects || []).map(d => {
        const rankSafe = Math.max(1, d.rank || 1);
        const key = (d.template?.key || '').toLowerCase();
        const nameL = (d.template?.name || '').toLowerCase();
        const libD = DEFECTS_LIBRARY.find(t => (t.key || '').toLowerCase() === key)
          || DEFECTS_LIBRARY.find(t => (t.name || '').toLowerCase() === nameL)
          || DEFECTS_LIBRARY.find(t => (t.key || '').toLowerCase() === nameL.replace(/\s+/g,'_'))
          || DEFECTS_LIBRARY.find(t => (t.key || '').toLowerCase() === nameL.replace(/\s+/g,'-'));
        const perRank = libD?.cp_refund ?? d.template?.cp_refund ?? 0;
        const cpRefund = perRank * rankSafe;
        return { ...d, rank: rankSafe, cpRefund } as CharacterDefect;
      });
      setFormAttributes(syncedAttrs);
      setFormDefects(syncedDefects);
      setStatDeltas(existingConfig.statDeltas || { body: 0, mind: 0, soul: 0 });
    }
    if (!open && !existingConfig) {
      setName('');
      setNotes('');
      setFormAttributes([]);
      setFormDefects([]);
      setStatDeltas({ body: 0, mind: 0, soul: 0 });
    }
  }, [open, existingConfig]);

  useEffect(() => {
    if (open) {
      document.body.classList.add('modal-open');
    } else {
      document.body.classList.remove('modal-open');
    }
    return () => {
      document.body.classList.remove('modal-open');
    };
  }, [open]);

  // Attribute search within modal
  const [query, setQuery] = useState('');
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ATTRIBUTES_LIBRARY;
    return ATTRIBUTES_LIBRARY.filter(a =>
      a.name.toLowerCase().includes(q) || (a.description || '').toLowerCase().includes(q)
    );
  }, [query]);

  const handleAddFormAttribute = (template: AttributeTemplate) => {
    const level = 1;
    const cpCost = (template.cost_per_level || 2) * level;
    const newAttr: CharacterAttribute = {
      id: uuidv4(),
      template,
      level,
      cpCost,
      notes: '',
      source: 'custom',
      isCustom: true,
      customInputs: {},
      enhancements: [],
      defects: [],
      limiters: [],
      selectedOptions: [],
    };
    setFormAttributes(prev => [...prev, newAttr]);
  };

  const handleRemoveFormAttribute = (id: string) => {
    setFormAttributes(prev => prev.filter(a => a.id !== id));
  };

  const handleChangeAttrLevel = (id: string, delta: number) => {
    setFormAttributes(prev => prev.map(a => {
      if (a.id !== id) return a;
      const nextLevel = Math.max(1, a.level + delta);
      const cpCost = (a.template.cost_per_level || 2) * nextLevel;
      return { ...a, level: nextLevel, cpCost };
    }));
  };

  const calculateEffectiveLevel = (attr: CharacterAttribute) => {
    const enhancementPicks = (attr.enhancements || []).reduce((s, e) => s + (e.template?.picks || 1), 0);
    const limiterPicks = (attr.limiters || []).reduce((s, l) => s + ((l.template?.picks || 1) * (l.assignments || 1)), 0);
    return Math.max(1, (attr.level || 1) - enhancementPicks + limiterPicks);
  };

  const openEnhancementsFor = (attribute: CharacterAttribute) => {
    setActiveAttrForMods(attribute);
    setEnhModalOpen(true);
  };
  const openLimitersFor = (attribute: CharacterAttribute) => {
    setActiveAttrForMods(attribute);
    setLimModalOpen(true);
  };

  const handleAddEnhancementToActive = (enh: AttributeEnhancement) => {
    if (!activeAttrForMods) return;
    setFormAttributes(prev => prev.map(a => a.id === activeAttrForMods.id ? { ...a, enhancements: [...(a.enhancements || []), enh] } : a));
  };

  const handleAddLimiterToActive = (lim: AttributeLimiter) => {
    if (!activeAttrForMods) return;
    setFormAttributes(prev => prev.map(a => a.id === activeAttrForMods.id ? { ...a, limiters: [...(a.limiters || []), lim] } : a));
  };

  const loadFromRaceTemplate = (template: RaceTemplate) => {
    // Attributes from race template -> formAttributes, excluding AF/Metamorphosis to avoid nesting
    const wolfAttrs = (template.attributes || [])
      .filter((a: RaceTemplateAttribute) => {
        const key = (a.key || '').toLowerCase();
        const name = (a.custom_name || '').toLowerCase();
        if (key === 'metamorphosis' || key === 'alternate_form') return false;
        if (name.includes('metamorphosis') || name.includes('alternate form')) return false;
        return true;
      })
      .map((a: RaceTemplateAttribute) => {
        const rawKey = (a.key || '').trim();
        let tpl = rawKey ? getAttributeByKey(rawKey) : undefined;
        if (!tpl && a.custom_name) {
          const nameLower = a.custom_name.toLowerCase();
          tpl = ATTRIBUTES_LIBRARY.find(at => at.name.toLowerCase() === nameLower)
            || getAttributeByKey(nameLower.replace(/\s+/g, '_'))
            || getAttributeByKey(nameLower.replace(/\s+/g, '-'))
            || getAttributeByKey(nameLower || '');
        }
        const templateResolved = (tpl as AttributeTemplate) || ({
          id: rawKey || (a.custom_name || '').toLowerCase().replace(/\s+/g, '-'),
          name: a.custom_name || rawKey,
          key: rawKey || (a.custom_name || ''),
          category: 'special',
          description: '',
          source: 'Template',
          baseCost: 0,
          hasLevels: true,
          levels: {},
        } as unknown as AttributeTemplate);
        const cpCostA = (templateResolved.cost_per_level || 2) * (a.level ?? 1);
        return {
          id: uuidv4(),
          template: templateResolved,
          level: a.level ?? 1,
          cpCost: cpCostA,
          notes: a.user_description || '',
          source: 'custom',
          isCustom: true,
          customInputs: {},
          enhancements: [],
          defects: [],
          limiters: [],
          selectedOptions: a.options || [],
        } as CharacterAttribute;
      });

    const wolfDefects = (template.defects || []).map((d: RaceTemplateDefect) => {
      const rawKey = (d.key || '').trim();
      const nameLower = (d.custom_name || '').toLowerCase();
      const defectTpl = rawKey ? DEFECTS_LIBRARY.find(t => (t.key || '').toLowerCase() === rawKey.toLowerCase())
        : DEFECTS_LIBRARY.find(t => (t.name || '').toLowerCase() === nameLower);
      const rank = d.rank ?? 1;
      const perRankRefund = defectTpl?.cp_refund ?? (d.cp_refund ?? 0);
      const cpRefund = perRankRefund * rank;
      return {
        id: uuidv4(),
        template: defectTpl || {
          // Synthesize a minimal but valid DefectTemplate from the race template data
          name: d.custom_name || rawKey || 'Custom Defect',
          key: (rawKey || d.custom_name || 'custom_defect').toString(),
          rank_type: 'Lesser',
          cp_refund: perRankRefund,
          max_rank: Math.max(1, rank),
          description: d.user_description || '',
          source: 'Template',
          ranks: [
            {
              rank: String(rank),
              description: d.user_description || 'Imported from race template',
            },
          ],
          category: 'general',
        },
        rank,
        cpRefund,
        notes: '',
        source: 'custom',
        customInputs: {},
      } as CharacterDefect;
    });

    const statDelta = (template.stats || []).reduce(
      (acc: { body: number; mind: number; soul: number }, s: RaceTemplateStat) => ({
        body: acc.body + (s.body_adj ?? 0),
        mind: acc.mind + (s.mind_adj ?? 0),
        soul: acc.soul + (s.soul_adj ?? 0),
      }),
      { body: 0, mind: 0, soul: 0 }
    );

    setFormAttributes(wolfAttrs);
    setFormDefects(wolfDefects);
    setStatDeltas(statDelta);
  };

  const handleAddDefect = (key: string) => {
    const t = DEFECTS_LIBRARY.find(d => d.key === key);
    if (!t) return;
    const rank = 1;
    const cpRefund = (t.cp_refund || 0) * rank;
    const newDef: CharacterDefect = {
      id: uuidv4(),
      template: t,
      rank,
      cpRefund,
      notes: '',
      source: 'custom',
    } as CharacterDefect;
    setFormDefects(prev => [...prev, newDef]);
  };

  const handleChangeDefectRank = (id: string, delta: number) => {
    setFormDefects(prev => prev.map(d => {
      if (d.id !== id) return d;
      const maxRank = d.template.max_rank || 1;
      const nextRank = Math.max(1, Math.min(maxRank, d.rank + delta));
      const cpRefund = (d.template.cp_refund || 0) * nextRank;
      return { ...d, rank: nextRank, cpRefund } as CharacterDefect;
    }));
  };

  const handleRemoveDefect = (id: string) => {
    setFormDefects(prev => prev.filter(d => d.id !== id));
  };

  const handleSave = () => {
    const config: AlternateFormConfig = {
      id: existingConfig?.id || uuidv4(),
      name: name || 'Metamorphosis Form',
      notes,
      iconUrl: existingConfig?.iconUrl,
      level,
      budgetCP: totalBudgetCP,
      formAttributes,
      formDefects,
      reducedBaseAttributes: [],
      boughtOffBaseDefects: [],
      statDeltas,
      spentCP,
      remainingCP,
    };
    onSave(config);
    onClose();
  };

  // Styles (match AF modal styling)
  const modalStyle: React.CSSProperties = {
    position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999999,
  };
  const panelStyle: React.CSSProperties = {
    width: 'min(900px, 92vw)', maxHeight: '90vh', overflow: 'auto', background: 'white', borderRadius: 10, padding: 20, boxShadow: '0 10px 24px rgba(0,0,0,0.25)', color: 'var(--besm-dark-text)'
  };
  const headerStyle: React.CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 };
  const pillStyle: React.CSSProperties = { background: 'var(--besm-light-bg)', color: 'var(--besm-dark-text)', padding: '6px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600 };
  const circleBase: React.CSSProperties = { width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, border: '2px solid black', userSelect: 'none' };
  const circlePink: React.CSSProperties = { ...circleBase, background: 'var(--besm-pink)', color: '#fff', cursor: 'pointer' };
  const circlePinkLight: React.CSSProperties = { ...circleBase, background: 'var(--besm-light-pink-bg, #ffd1e6)', color: 'var(--besm-pink)', cursor: 'pointer' };
  const circleBlue: React.CSSProperties = { ...circleBase, background: 'var(--besm-blue, #0b74ff)', color: '#fff' };

  const modalNode = (
    <div className="modal-overlay-high-priority" style={modalStyle}>
      <div style={panelStyle}>
        <div style={headerStyle}>
          <h3 style={{ margin: 0, color: 'var(--besm-black)' }}>Metamorphosis Builder</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={pillStyle}>Level: {level}{typeof effectiveLevel === 'number' ? ` (${effectiveLevel})` : ''}</span>
            <span style={pillStyle}>Budget: {budgetCP} CP</span>
            <span style={pillStyle}>Spent: {spentCP} CP</span>
            <span style={pillStyle}>Remaining: {remainingCP} CP</span>
          </div>
        </div>

        {/* Name */}
        <div style={{ marginTop: 8 }}>
          <label style={{ fontWeight: 700, color: 'var(--besm-black)' }}>Form Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Battle Form"
            style={{ width: '100%', border: '1px solid var(--besm-light-gray)', borderRadius: 6, padding: 8 }}
          />
        </div>

        {/* Race Template Loader */}
        <div style={{ marginTop: 4 }}>
          <h4 onClick={() => setRaceSectionOpen(o => !o)} style={{ margin: 0, marginBottom: 8, cursor: 'pointer', color: 'var(--besm-black)' }}>
            Load From Race Template {raceSectionOpen ? '▾' : '▸'}
          </h4>
          {raceSectionOpen && (
            <div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <input
                  type="text"
                  value={raceQuery}
                  onChange={(e) => setRaceQuery(e.target.value)}
                  placeholder="Search race templates"
                  style={{ flex: 1, padding: 8, border: '1px solid var(--besm-light-gray)', borderRadius: 6 }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, maxHeight: 220, overflow: 'auto' }}>
                {filteredRaces.slice(0, 20).map((r) => (
                  <div key={r.race_name} style={{ border: '1px solid var(--besm-light-gray)', borderRadius: 6, padding: 12, background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontWeight: 900, fontSize: 16, color: 'var(--besm-black)' }}>{r.race_name}</div>
                      {typeof r.totalPoints === 'number' && (
                        <div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>Template Points: {r.totalPoints}</div>
                      )}
                    </div>
                    <button onClick={() => loadFromRaceTemplate(r)} style={{ background: 'var(--besm-yellow)', border: '1px solid black', borderRadius: 6, padding: '6px 10px', cursor: 'pointer' }}>Load</button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Stat Deltas */}
        <div style={{ marginTop: 16 }}>
          <h4 style={{ margin: 0, marginBottom: 8 }}>Stat Adjustments (Deltas)</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {(['body','mind','soul'] as const).map((key) => (
              <div key={key} style={{ border: '1px solid var(--besm-light-gray)', borderRadius: 6, padding: 10 }}>
                <div style={{ fontWeight: 700, marginBottom: 6, color: 'var(--besm-black)' }}>{key.toUpperCase()}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <button type="button" onClick={() => setStatDeltas(s => ({ ...s, [key]: (s[key] as number) - 1 }))} style={circlePinkLight}>-</button>
                  <div style={circleBlue}>{statDeltas[key]}</div>
                  <button type="button" onClick={() => setStatDeltas(s => ({ ...s, [key]: (s[key] as number) + 1 }))} style={circlePink}>+</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Attributes */}
        <div style={{ marginTop: 16 }}>
          <h4 onClick={() => setAttrSectionOpen(o => !o)} style={{ margin: 0, marginBottom: 8, cursor: 'pointer', color: 'var(--besm-black)' }}>
            Add Form Attributes {attrSectionOpen ? '▾' : '▸'}
          </h4>
          {attrSectionOpen && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search attributes"
              style={{ flex: 1, padding: 8, border: '1px solid var(--besm-light-gray)', borderRadius: 6 }}
            />
          </div>
          )}
          {attrSectionOpen && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, maxHeight: 250, overflow: 'auto' }}>
            {results.slice(0, 20).map((t) => (
              <div key={t.key} style={{ border: '1px solid var(--besm-light-gray)', borderRadius: 6, padding: 12, background: 'white' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div>
                    <div style={{ fontWeight: 900, fontSize: 16, color: 'var(--besm-black)' }}>{t.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>{t.cost_per_level} CP/Level</div>
                  </div>
                  <button onClick={() => handleAddFormAttribute(t)} style={{ background: 'var(--besm-purple)', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 10px', cursor: 'pointer' }}>
                    Add
                  </button>
                </div>
              </div>
            ))}
          </div>
          )}

          {formAttributes.length > 0 && attrSectionOpen && (
            <div style={{ marginTop: 16 }}>
              <h4 style={{ margin: 0, marginBottom: 8, color: 'var(--besm-black)' }}>Form Attribute List</h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {formAttributes.map((a) => (
                  <li key={a.id} style={{ border: '1px solid var(--besm-light-gray)', borderRadius: 6, padding: 12, marginBottom: 8, background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                    <div>
                      <div style={{ fontWeight: 900, fontSize: 16, color: 'var(--besm-black)' }}>{a.template.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>
                        Level: {a.level} ({calculateEffectiveLevel(a)}) • Cost: {a.cpCost} CP
                      </div>
                      {(a.enhancements?.length || 0) > 0 && (
                        <div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>Enhancements: {a.enhancements.length}</div>
                      )}
                      {(a.limiters?.length || 0) > 0 && (
                        <div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>Limiters: {a.limiters.reduce((s, l) => s + (l.assignments || 1), 0)}</div>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <button onClick={() => handleChangeAttrLevel(a.id, -1)} style={{ padding: '6px 10px' }}>-</button>
                      <span style={{ minWidth: 24, textAlign: 'center', fontWeight: 700 }}>{a.level}</span>
                      <button onClick={() => handleChangeAttrLevel(a.id, +1)} style={{ padding: '6px 10px' }}>+</button>
                      <button onClick={() => openEnhancementsFor(a)} style={{ background: 'var(--besm-yellow)', border: '1px solid black', borderRadius: 6, padding: '6px 10px', cursor: 'pointer' }}>Enhancements</button>
                      <button onClick={() => openLimitersFor(a)} style={{ background: 'var(--besm-yellow)', border: '1px solid black', borderRadius: 6, padding: '6px 10px', cursor: 'pointer' }}>Limiters</button>
                      <button onClick={() => handleRemoveFormAttribute(a.id)} style={{ background: 'var(--besm-red)', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 10px', cursor: 'pointer' }}>Remove</button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Defects */}
        <div style={{ marginTop: 16 }}>
          <h4 onClick={() => setDefectSectionOpen(o => !o)} style={{ margin: 0, marginBottom: 8, cursor: 'pointer', color: 'var(--besm-black)' }}>
            Add Form Defects {defectSectionOpen ? '▾' : '▸'}
          </h4>
          {defectSectionOpen && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <input
              type="text"
              value={''}
              onChange={() => { /* simple list below; keeping parity with AF modal would add search */ }}
              placeholder="Search defects"
              style={{ flex: 1, padding: 8, border: '1px solid var(--besm-light-gray)', borderRadius: 6 }}
              disabled
            />
          </div>
          )}
          {defectSectionOpen && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, maxHeight: 220, overflow: 'auto' }}>
            {DEFECTS_LIBRARY.slice(0, 20).map(d => (
              <div key={d.key} style={{ border: '1px solid var(--besm-light-gray)', borderRadius: 6, padding: 12, background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontWeight: 900, fontSize: 16, color: 'var(--besm-black)' }}>{d.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>Refund: {d.cp_refund} CP/rank • Max {d.max_rank}</div>
                </div>
                <button onClick={() => handleAddDefect(d.key)} style={{ background: 'var(--besm-yellow)', border: '1px solid black', borderRadius: 6, padding: '6px 10px', cursor: 'pointer' }}>Add</button>
              </div>
            ))}
          </div>
          )}

          {formDefects.length > 0 && defectSectionOpen && (
            <div style={{ marginTop: 12 }}>
              <h4 style={{ margin: 0, marginBottom: 8, color: 'var(--besm-black)' }}>Form Defect List</h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {formDefects.map((d) => (
                  <li key={d.id} style={{ border: '1px solid var(--besm-light-gray)', borderRadius: 6, padding: 12, marginBottom: 8, background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                    <div>
                      <div style={{ fontWeight: 900, fontSize: 16, color: 'var(--besm-black)' }}>{d.template.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>Rank: {d.rank} • Refund: {d.cpRefund} CP</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button onClick={() => handleChangeDefectRank(d.id, -1)} style={{ padding: '6px 10px' }}>-</button>
                      <span style={{ minWidth: 24, textAlign: 'center', fontWeight: 700 }}>{d.rank}</span>
                      <button onClick={() => handleChangeDefectRank(d.id, +1)} style={{ padding: '6px 10px' }}>+</button>
                      <button onClick={() => handleRemoveDefect(d.id)} style={{ background: 'var(--besm-red)', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 10px', cursor: 'pointer' }}>Remove</button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Summary / Save */}
        <div style={{ marginTop: 16, border: '1px solid var(--besm-light-gray)', borderRadius: 6, padding: 12 }}>
          <h4 style={{ margin: 0, marginBottom: 8, color: 'var(--besm-black)' }}>Derived Values Preview (with Stat Deltas)</h4>
          <div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>Stat Delta Cost: {statDeltaCost} CP</div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
          <button onClick={onClose} style={{ background: 'var(--besm-light-gray)', color: 'var(--besm-dark-text)', border: 'none', borderRadius: 6, padding: '8px 12px', cursor: 'pointer' }}>Cancel</button>
          <button onClick={handleSave} style={{ background: 'var(--besm-purple)', color: 'white', border: 'none', padding: '8px 12px', borderRadius: 6, cursor: 'pointer' }}>
            Save Metamorphosis
          </button>
        </div>

        {/* Enhancement / Limiter Modals */}
        {enhModalOpen && activeAttrForMods && (
          <EnhancementsModal
            isOpen={enhModalOpen}
            onClose={() => setEnhModalOpen(false)}
            attribute={activeAttrForMods.template}
            currentEnhancements={activeAttrForMods.enhancements || []}
            onAddEnhancement={handleAddEnhancementToActive}
          />
        )}
        {limModalOpen && activeAttrForMods && (
          <LimitersModal
            isOpen={limModalOpen}
            onClose={() => setLimModalOpen(false)}
            attribute={activeAttrForMods.template}
            currentLimiters={activeAttrForMods.limiters || []}
            onAddLimiter={handleAddLimiterToActive}
          />
        )}
      </div>
    </div>
  );

  return open ? createPortal(modalNode, document.body) : null;
};

export default MetamorphosisBuilderModal;
