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
  AlternateFormAttributeReduction,
  AlternateFormDefectBuyoff,
} from '../../types/besm-character';
import { AttributeTemplate, ATTRIBUTES_LIBRARY } from '../../data/attributesLibrary';
import { DEFECTS_LIBRARY } from '../../data/defectsLibrary';
import { EnhancementsModal } from './EnhancementsModal';
import LimitersModal from './LimitersModal';

interface AlternateFormBuilderModalProps {
  open: boolean;
  onClose: () => void;
  // The attribute id this config will attach to (for existing AF). Optional when creating before add.
  attributeId?: string;
  // The current AF level to compute budget
  level: number;
  // Effective level of the AF after enhancements/limiters; display and budget should reflect this
  effectiveLevel?: number;
  // Base character (used for Reductions/Buy-offs pickers)
  character: BesmCharacter;
  // Existing config if editing
  existingConfig?: AlternateFormConfig;
  // Provide a simple budget helper (5 * level) or pass a number via budgetOverride
  computeBudget?: (level: number) => number;
  // If provided, overrides computeBudget output
  budgetOverride?: number;
  // Persist handler in parent (usually calls saveAlternateFormConfig)
  onSave: (config: AlternateFormConfig) => void;
}

// Minimal, non-destructive scaffolded modal to define: name, notes, and simple attribute adds.
// Future: tabs for Add Attributes, Reduce Base, Buy Off Defects, and a Presets chooser.
const AlternateFormBuilderModal: React.FC<AlternateFormBuilderModalProps> = ({
  open,
  onClose,
  attributeId,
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

  // Modals for per-attribute Enhancements / Limiters
  const [enhModalOpen, setEnhModalOpen] = useState(false);
  const [limModalOpen, setLimModalOpen] = useState(false);
  const [activeAttrForMods, setActiveAttrForMods] = useState<CharacterAttribute | null>(null);

  // Base reductions / buy-offs state
  const [reducedBaseAttributes, setReducedBaseAttributes] = useState<AlternateFormAttributeReduction[]>(existingConfig?.reducedBaseAttributes || []);
  const [boughtOffBaseDefects, setBoughtOffBaseDefects] = useState<AlternateFormDefectBuyoff[]>(existingConfig?.boughtOffBaseDefects || []);

  // Removed internal focus/edit button; no ref needed

  const budgetCP = useMemo(() => {
    if (typeof budgetOverride === 'number') return budgetOverride;
    if (computeBudget) return computeBudget(level);
    return Math.max(0, level * 5);
  }, [budgetOverride, computeBudget, level]);

  // Stat cost per point: 2 up to and including 12, then 4 after that
  const statCostTotal = (value: number) => {
    if (value <= 0) return 0;
    return value <= 12 ? value * 2 : 24 + (value - 12) * 4;
  };

  // Stat delta CP impact: positive = extra cost, negative = refund when reducing stats in the AF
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

  // Compute budget adjustments from reductions/buy-offs
  const reductionsRefund = useMemo(() => reducedBaseAttributes.reduce((t, r) => t + (r.refundedCP || 0), 0), [reducedBaseAttributes]);
  const buyoffCost = useMemo(() => boughtOffBaseDefects.reduce((t, b) => t + (b.costCP || 0), 0), [boughtOffBaseDefects]);
  const totalBudgetCP = Math.max(0, budgetCP + reductionsRefund + statDeltaRefund - buyoffCost);

  const remainingCP = Math.max(0, totalBudgetCP - spentCP);

  // Display values: if no form items are loaded yet but existingConfig has totals, show those to avoid 0 flash
  const hasLoadedItems = (formAttributes?.length || 0) > 0 || (formDefects?.length || 0) > 0;
  const budgetDisplay = hasLoadedItems ? totalBudgetCP : (existingConfig?.budgetCP ?? totalBudgetCP);
  const spentDisplay = hasLoadedItems ? spentCP : (existingConfig?.spentCP ?? spentCP);
  const remainingDisplay = hasLoadedItems ? remainingCP : (existingConfig?.remainingCP ?? remainingCP);

  useEffect(() => {
    if (open && existingConfig) {
      // Sync current config into local state when opening, recomputing any missing costs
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
      setReducedBaseAttributes(existingConfig.reducedBaseAttributes || []);
      setBoughtOffBaseDefects(existingConfig.boughtOffBaseDefects || []);
    }
    if (!open && !existingConfig) {
      // Reset when closing if there is no existing config
      setName('');
      setNotes('');
      setFormAttributes([]);
      setFormDefects([]);
      setStatDeltas({ body: 0, mind: 0, soul: 0 });
      setReducedBaseAttributes([]);
      setBoughtOffBaseDefects([]);
    }
  }, [open, existingConfig]);

  // Match other modals: disable underlying interactions and scrolling when open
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

  // Simple attribute search (must be declared before any conditional return to keep Hook order stable)
  const [query, setQuery] = useState('');
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ATTRIBUTES_LIBRARY;
    return ATTRIBUTES_LIBRARY.filter(a =>
      a.name.toLowerCase().includes(q) || (a.description || '').toLowerCase().includes(q)
    );
  }, [query]);

  // Defects search
  const [defectQuery, setDefectQuery] = useState('');
  const defectResults = useMemo(() => {
    const q = defectQuery.trim().toLowerCase();
    if (!q) return DEFECTS_LIBRARY;
    return DEFECTS_LIBRARY.filter(d =>
      d.name.toLowerCase().includes(q) || (d.description || '').toLowerCase().includes(q)
    );
  }, [defectQuery]);

  // Do not early-return before hooks are declared; render conditionally at the end instead to preserve hook order

  // Minimal inline styling to match existing style approach
  const modalStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    backgroundColor: 'rgba(0,0,0,0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999999,
  };

  const panelStyle: React.CSSProperties = {
    width: 'min(900px, 92vw)',
    maxHeight: '90vh',
    overflow: 'auto',
    background: 'white',
    borderRadius: 10,
    padding: 20,
    boxShadow: '0 10px 24px rgba(0,0,0,0.25)',
    color: 'var(--besm-dark-text)'
  };

  const headerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  };

  const pillStyle: React.CSSProperties = {
    background: 'var(--besm-light-bg)',
    color: 'var(--besm-dark-text)',
    padding: '6px 10px',
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 600,
  };

  // Circular stepper styles to match BESM theme (similar to Companion modal)
  const circleBase: React.CSSProperties = {
    width: 36,
    height: 36,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 800,
    border: '2px solid black',
    userSelect: 'none',
  };
  const circlePink: React.CSSProperties = {
    ...circleBase,
    background: 'var(--besm-pink)',
    color: '#fff',
    cursor: 'pointer',
  };
  const circlePinkLight: React.CSSProperties = {
    ...circleBase,
    background: 'var(--besm-light-pink-bg, #ffd1e6)',
    color: 'var(--besm-pink)',
    cursor: 'pointer',
  };
  const circleBlue: React.CSSProperties = {
    ...circleBase,
    background: 'var(--besm-blue, #0b74ff)',
    color: '#fff',
  };

  const handleAddFormAttribute = (template: AttributeTemplate) => {
    // Minimal add: level 1, cpCost = cost_per_level * 1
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
      // Cost uses actual level (enhancements/limiters do not affect cost)
      const cpCost = (a.template.cost_per_level || 2) * nextLevel;
      return { ...a, level: nextLevel, cpCost };
    }));
  };

  // Effective level: enhancements decrease by 1 each; limiters increase by 1 each. Min 1.
  const calculateEffectiveLevel = (attr: CharacterAttribute) => {
    const enhancementPicks = (attr.enhancements || []).reduce((s, e) => s + (e.template?.picks || 1), 0);
    const limiterPicks = (attr.limiters || []).reduce((s, l) => s + ((l.template?.picks || 1) * (l.assignments || 1)), 0);
    return Math.max(1, (attr.level || 1) - enhancementPicks + limiterPicks);
  };

  // Handlers for opening modals
  const openEnhancementsFor = (attribute: CharacterAttribute) => {
    setActiveAttrForMods(attribute);
    setEnhModalOpen(true);
  };
  const openLimitersFor = (attribute: CharacterAttribute) => {
    setActiveAttrForMods(attribute);
    setLimModalOpen(true);
  };

  // Callbacks from modals
  const handleAddEnhancementToActive = (enh: AttributeEnhancement) => {
    if (!activeAttrForMods) return;
    setFormAttributes(prev => prev.map(a => a.id === activeAttrForMods.id ? { ...a, enhancements: [...(a.enhancements || []), enh] } : a));
  };

  const handleAddLimiterToActive = (lim: AttributeLimiter) => {
    if (!activeAttrForMods) return;
    setFormAttributes(prev => prev.map(a => a.id === activeAttrForMods.id ? { ...a, limiters: [...(a.limiters || []), lim] } : a));
  };

  // Derived Values Preview based on base stats + deltas (attributes/defects not yet applied here)
  const derivedPreview = useMemo(() => {
    const base = character?.stats || { body: 0, mind: 0, soul: 0 };
    const body = Math.max(0, base.body + (statDeltas.body || 0));
    const mind = Math.max(0, base.mind + (statDeltas.mind || 0));
    const soul = Math.max(0, base.soul + (statDeltas.soul || 0));

    const cv = Math.floor((body + mind + soul) / 3);
    const hp = (body + soul) * 5;
    const ep = (mind + soul) * 5;
    const sv = body * 2;
    const dm = 5; // baseline as in Step2Stats
    const sp = mind + soul;
    const sop = mind * 10;
    const scv = Math.floor((mind + soul) / 2);

    return { body, mind, soul, hp, ep, acv: cv, dcv: cv, sv, dm, sp, sop, scv };
  }, [character, statDeltas]);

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
    };
    setFormDefects(prev => [...prev, newDef]);
  };

  const handleChangeDefectRank = (id: string, delta: number) => {
    setFormDefects(prev => prev.map(d => {
      if (d.id !== id) return d;
      const maxRank = d.template.max_rank || 1;
      const nextRank = Math.max(1, Math.min(maxRank, d.rank + delta));
      const cpRefund = (d.template.cp_refund || 0) * nextRank;
      return { ...d, rank: nextRank, cpRefund };
    }));
  };

  const handleRemoveDefect = (id: string) => {
    setFormDefects(prev => prev.filter(d => d.id !== id));
  };

  const handleSave = () => {
    const config: AlternateFormConfig = {
      id: existingConfig?.id || uuidv4(),
      name: name || 'Alternate Form',
      notes,
      iconUrl: existingConfig?.iconUrl,
      level,
      budgetCP: totalBudgetCP,
      formAttributes,
      formDefects,
      reducedBaseAttributes,
      boughtOffBaseDefects,
      statDeltas,
      spentCP,
      remainingCP,
    };
    onSave(config);
    onClose();
  };


  const modalNode = (
    <div className="modal-overlay-high-priority" style={modalStyle}>
      <div style={panelStyle}>
        <div style={headerStyle}>
          <h3 style={{ margin: 0, color: 'var(--besm-black)' }}>Alternate Form Builder</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={pillStyle}>Level: {level}{typeof effectiveLevel === 'number' ? ` (${effectiveLevel})` : ''}</span>
            <span style={pillStyle}>Budget: {budgetDisplay} CP</span>
            <span style={pillStyle}>Spent: {spentDisplay} CP</span>
            <span style={pillStyle}>Remaining: {remainingDisplay} CP</span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div>
            <label style={{ fontWeight: 600, color: 'var(--besm-black)' }}>Form Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Flame Form"
              style={{ width: '100%', padding: 8, border: '1px solid var(--besm-light-gray)', borderRadius: 6, marginTop: 4 }}
            />
          </div>

          <div>
            <label style={{ fontWeight: 600, color: 'var(--besm-black)' }}>Notes / Description</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Describe the form’s appearance, trigger, and theme..."
              style={{ width: '100%', minHeight: 80, padding: 8, border: '1px solid var(--besm-light-gray)', borderRadius: 6, marginTop: 4, resize: 'vertical' }}
            />
          </div>
        </div>

        {/* Stats Section */}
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

        {/* Defects Section */}
        <div style={{ marginTop: 16 }}>
          <h4 onClick={() => setDefectSectionOpen(o => !o)} style={{ margin: 0, marginBottom: 8, cursor: 'pointer', color: 'var(--besm-black)' }}>
            Add Form Defects {defectSectionOpen ? '▾' : '▸'}
          </h4>
          {defectSectionOpen && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <input
              type="text"
              value={defectQuery}
              onChange={(e) => setDefectQuery(e.target.value)}
              placeholder="Search defects"
              style={{ flex: 1, padding: 8, border: '1px solid var(--besm-light-gray)', borderRadius: 6 }}
            />
          </div>
          )}
          {defectSectionOpen && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, maxHeight: 220, overflow: 'auto' }}>
            {defectResults.slice(0, 20).map(d => (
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

        {/* Derived Values Preview (reflects statDeltas) */}
        <div style={{ marginTop: 16, border: '1px solid var(--besm-light-gray)', borderRadius: 6, padding: 12 }}>
          <h4 style={{ margin: 0, marginBottom: 8, color: 'var(--besm-black)' }}>Derived Values Preview (with Stat Deltas)</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 8 }}>
            <div><div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>Body</div><div style={{ fontWeight: 700 }}>{derivedPreview.body}</div></div>
            <div><div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>Mind</div><div style={{ fontWeight: 700 }}>{derivedPreview.mind}</div></div>
            <div><div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>Soul</div><div style={{ fontWeight: 700 }}>{derivedPreview.soul}</div></div>
            <div><div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>HP</div><div style={{ fontWeight: 700 }}>{derivedPreview.hp}</div></div>
            <div><div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>EP</div><div style={{ fontWeight: 700 }}>{derivedPreview.ep}</div></div>
            <div><div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>SV</div><div style={{ fontWeight: 700 }}>{derivedPreview.sv}</div></div>
            <div><div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>ACV</div><div style={{ fontWeight: 700 }}>{derivedPreview.acv}</div></div>
            <div><div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>DCV</div><div style={{ fontWeight: 700 }}>{derivedPreview.dcv}</div></div>
            <div><div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>DM</div><div style={{ fontWeight: 700 }}>{derivedPreview.dm}x</div></div>
            <div><div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>SaP</div><div style={{ fontWeight: 700 }}>{derivedPreview.sp}</div></div>
            <div><div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>SCV</div><div style={{ fontWeight: 700 }}>{derivedPreview.scv}</div></div>
            <div><div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>SoP</div><div style={{ fontWeight: 700 }}>{derivedPreview.sop}</div></div>
          </div>
          <div style={{ marginTop: 8, fontSize: 12, color: 'var(--besm-dark-text)' }}>Stat Delta Cost: {statDeltaCost} CP</div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
          <button onClick={onClose} style={{ background: 'var(--besm-light-gray)', color: 'var(--besm-dark-text)', border: 'none', borderRadius: 6, padding: '8px 12px', cursor: 'pointer' }}>Cancel</button>
          <button onClick={handleSave} style={{ background: 'var(--besm-purple)', color: 'white', border: 'none', padding: '8px 12px', borderRadius: 6, cursor: 'pointer' }}>
            Save Form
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

export default AlternateFormBuilderModal;
