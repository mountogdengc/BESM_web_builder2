import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { v4 as uuidv4 } from 'uuid';
import {
  BesmCharacter,
  CharacterAttribute,
  CharacterDefect,
  AttributeEnhancement,
  AttributeLimiter,
  MinionsConfig,
} from '../../types/besm-character';
import { AttributeTemplate, ATTRIBUTES_LIBRARY, getAttributeByKey } from '../../data/attributesLibrary';
import { DEFECTS_LIBRARY } from '../../data/defectsLibrary';
import EnhancementsModal from './EnhancementsModal';
import LimitersModal from './LimitersModal';

interface MinionsBuilderModalProps {
  open: boolean;
  onClose: () => void;
  attributeId?: string; // The Minions attribute id this config attaches to
  level: number; // actual level on Minions attribute (determines count)
  effectiveLevel?: number; // display-only per BESM (enh/lim affect effective level)
  character: BesmCharacter; // used to compute per-minion budget
  existingConfig?: MinionsConfig;
  computePerMinionBudget?: (totalCP: number) => number; // default floor(totalCP/5)
  onSave: (config: MinionsConfig) => void; // parent will call saveMinionsConfig
}

const MinionsBuilderModal: React.FC<MinionsBuilderModalProps> = ({
  open,
  onClose,
  attributeId,
  level,
  effectiveLevel,
  character,
  existingConfig,
  computePerMinionBudget,
  onSave,
}) => {
  const [name, setName] = useState(existingConfig?.name || 'Minion Build');
  const [notes, setNotes] = useState(existingConfig?.notes || '');
  const [minionAttributes, setMinionAttributes] = useState<CharacterAttribute[]>(existingConfig?.minionAttributes || []);
  const [minionDefects, setMinionDefects] = useState<CharacterDefect[]>(existingConfig?.minionDefects || []);

  // Enhancements / Limiters modal state per attribute
  const [enhModalOpen, setEnhModalOpen] = useState(false);
  const [limModalOpen, setLimModalOpen] = useState(false);
  const [activeAttrForMods, setActiveAttrForMods] = useState<CharacterAttribute | null>(null);

  const perMinionBudgetCP = useMemo(() => {
    if (computePerMinionBudget) return computePerMinionBudget(character?.totalCP || 0);
    const total = character?.totalCP || 0;
    return Math.max(0, Math.floor(total / 5));
  }, [character?.totalCP, computePerMinionBudget]);

  // Spent CP per minion build = attribute costs - defect refunds (no stat deltas for now)
  const spentCP = useMemo(() => {
    const attrCost = minionAttributes.reduce((t, a) => {
      const lvl = Math.max(1, a.level || 1);
      const key = (a.template?.key || '').toLowerCase();
      const nameL = (a.template?.name || '').toLowerCase();
      const libT = ATTRIBUTES_LIBRARY.find(tl => (tl.key || '').toLowerCase() === key)
        || ATTRIBUTES_LIBRARY.find(tl => (tl.name || '').toLowerCase() === nameL)
        || ATTRIBUTES_LIBRARY.find(tl => (tl.key || '').toLowerCase() === nameL.replace(/\s+/g,'_'))
        || ATTRIBUTES_LIBRARY.find(tl => (tl.key || '').toLowerCase() === nameL.replace(/\s+/g,'-'));
      const per = libT?.cost_per_level ?? a.template?.cost_per_level ?? 0;
      const cost = a.cpCost && a.cpCost > 0 ? a.cpCost : per * lvl;
      return t + cost;
    }, 0);
    const defectRefund = minionDefects.reduce((t, d) => {
      const rank = Math.max(1, d.rank || 1);
      const key = (d.template?.key || '').toLowerCase();
      const nameL = (d.template?.name || '').toLowerCase();
      const libD = DEFECTS_LIBRARY.find(tl => (tl.key || '').toLowerCase() === key)
        || DEFECTS_LIBRARY.find(tl => (tl.name || '').toLowerCase() === nameL)
        || DEFECTS_LIBRARY.find(tl => (tl.key || '').toLowerCase() === nameL.replace(/\s+/g,'_'))
        || DEFECTS_LIBRARY.find(tl => (tl.key || '').toLowerCase() === nameL.replace(/\s+/g,'-'));
      const per = libD?.cp_refund ?? d.template?.cp_refund ?? 0;
      const refund = d.cpRefund && d.cpRefund > 0 ? d.cpRefund : per * rank;
      return t + refund;
    }, 0);
    return Math.max(0, attrCost - defectRefund);
  }, [minionAttributes, minionDefects]);

  const remainingCP = Math.max(0, perMinionBudgetCP - spentCP);

  useEffect(() => {
    if (open && existingConfig) {
      setName(existingConfig.name || 'Minion Build');
      setNotes(existingConfig.notes || '');
      // Sync costs from library for safety
      const syncedAttrs = (existingConfig.minionAttributes || []).map(a => {
        const levelSafe = Math.max(1, a.level || 1);
        const key = (a.template?.key || '').toLowerCase();
        const nameL = (a.template?.name || '').toLowerCase();
        const libT = ATTRIBUTES_LIBRARY.find(t => (t.key || '').toLowerCase() === key)
          || ATTRIBUTES_LIBRARY.find(t => (t.name || '').toLowerCase() === nameL)
          || ATTRIBUTES_LIBRARY.find(t => (t.key || '').toLowerCase() === nameL.replace(/\s+/g,'_'))
          || ATTRIBUTES_LIBRARY.find(t => (t.key || '').toLowerCase() === nameL.replace(/\s+/g,'-'));
        const per = libT?.cost_per_level ?? a.template?.cost_per_level ?? 0;
        const cpCost = a.cpCost && a.cpCost > 0 ? a.cpCost : per * levelSafe;
        return { ...a, level: levelSafe, cpCost } as CharacterAttribute;
      });
      const syncedDefects = (existingConfig.minionDefects || []).map(d => {
        const rankSafe = Math.max(1, d.rank || 1);
        const key = (d.template?.key || '').toLowerCase();
        const nameL = (d.template?.name || '').toLowerCase();
        const libD = DEFECTS_LIBRARY.find(t => (t.key || '').toLowerCase() === key)
          || DEFECTS_LIBRARY.find(t => (t.name || '').toLowerCase() === nameL)
          || DEFECTS_LIBRARY.find(t => (t.key || '').toLowerCase() === nameL.replace(/\s+/g,'_'))
          || DEFECTS_LIBRARY.find(t => (t.key || '').toLowerCase() === nameL.replace(/\s+/g,'-'));
        const perRank = libD?.cp_refund ?? d.template?.cp_refund ?? 0;
        const cpRefund = d.cpRefund && d.cpRefund > 0 ? d.cpRefund : perRank * rankSafe;
        return { ...d, rank: rankSafe, cpRefund } as CharacterDefect;
      });
      setMinionAttributes(syncedAttrs);
      setMinionDefects(syncedDefects);
    }
    if (!open && !existingConfig) {
      setName('Minion Build');
      setNotes('');
      setMinionAttributes([]);
      setMinionDefects([]);
    }
  }, [open, existingConfig]);

  useEffect(() => {
    if (open) document.body.classList.add('modal-open');
    else document.body.classList.remove('modal-open');
    return () => document.body.classList.remove('modal-open');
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

  const handleAddMinionAttribute = (template: AttributeTemplate) => {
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
    setMinionAttributes(prev => [...prev, newAttr]);
  };

  const handleRemoveMinionAttribute = (id: string) => {
    setMinionAttributes(prev => prev.filter(a => a.id !== id));
  };

  const handleChangeAttrLevel = (id: string, delta: number) => {
    setMinionAttributes(prev => prev.map(a => {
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
    setMinionAttributes(prev => prev.map(a => a.id === activeAttrForMods.id ? { ...a, enhancements: [...(a.enhancements || []), enh] } : a));
  };

  const handleAddLimiterToActive = (lim: AttributeLimiter) => {
    if (!activeAttrForMods) return;
    setMinionAttributes(prev => prev.map(a => a.id === activeAttrForMods.id ? { ...a, limiters: [...(a.limiters || []), lim] } : a));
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
    setMinionDefects(prev => [...prev, newDef]);
  };

  const handleChangeDefectRank = (id: string, delta: number) => {
    setMinionDefects(prev => prev.map(d => {
      if (d.id !== id) return d;
      const maxRank = d.template.max_rank || 1;
      const nextRank = Math.max(1, Math.min(maxRank, d.rank + delta));
      const cpRefund = (d.template.cp_refund || 0) * nextRank;
      return { ...d, rank: nextRank, cpRefund } as CharacterDefect;
    }));
  };

  const handleRemoveDefect = (id: string) => {
    setMinionDefects(prev => prev.filter(d => d.id !== id));
  };

  const minionsTemplate = useMemo(() => getAttributeByKey('minions'), []);
  const minionCountLabel = useMemo(() => {
    const levels: any = (minionsTemplate as any)?.levels || {};
    const actualLevel = level || 1;
    const raw = levels[String(actualLevel)];
    if (!raw) return '';
    if (typeof raw === 'string') return raw;
    // AttributeLevel object: use its description field
    if (typeof raw === 'object' && raw.description) return String(raw.description);
    return '';
  }, [minionsTemplate, level]);

  const handleSave = () => {
    const config: MinionsConfig = {
      id: existingConfig?.id || uuidv4(),
      name: name || 'Minion Build',
      notes,
      iconUrl: existingConfig?.iconUrl,
      level,
      perMinionBudgetCP: perMinionBudgetCP,
      minionAttributes,
      minionDefects,
      spentCP,
      remainingCP,
    } as MinionsConfig;
    onSave(config);
    onClose();
  };

  // Styles
  const modalStyle: React.CSSProperties = {
    position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999999,
  };
  const panelStyle: React.CSSProperties = {
    width: 'min(900px, 92vw)', maxHeight: '90vh', overflow: 'auto', background: 'white', borderRadius: 10, padding: 20, boxShadow: '0 10px 24px rgba(0,0,0,0.25)', color: 'var(--besm-dark-text)'
  };
  const headerStyle: React.CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 };
  const pillStyle: React.CSSProperties = { background: 'var(--besm-light-bg)', color: 'var(--besm-dark-text)', padding: '6px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600 };
  const circleBase: React.CSSProperties = { width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, border: '2px solid black', userSelect: 'none' };
  // Note: keep only used style constants to avoid lints

  const modalNode = (
    <div className="modal-overlay-high-priority" style={modalStyle}>
      <div style={panelStyle}>
        <div style={headerStyle}>
          <h3 style={{ margin: 0, color: 'var(--besm-black)' }}>Minions Builder</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={pillStyle}>Level: {level}{typeof effectiveLevel === 'number' ? ` (${effectiveLevel})` : ''}</span>
            {minionCountLabel && <span style={pillStyle}>Count: {minionCountLabel}</span>}
            <span style={pillStyle}>Per-Min Budget: {perMinionBudgetCP} CP</span>
            <span style={pillStyle}>Spent: {spentCP} CP</span>
            <span style={pillStyle}>Remaining: {remainingCP} CP</span>
          </div>
        </div>

        {/* Name */}
        <div style={{ marginTop: 8 }}>
          <label style={{ fontWeight: 700, color: 'var(--besm-black)' }}>Build Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Goblin Squad"
            style={{ width: '100%', border: '1px solid var(--besm-light-gray)', borderRadius: 6, padding: 8 }}
          />
        </div>

        {/* Attributes */}
        <div style={{ marginTop: 16 }}>
          <h4 style={{ margin: 0, marginBottom: 8, color: 'var(--besm-black)' }}>Add Minion Attributes</h4>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search attributes"
              style={{ flex: 1, padding: 8, border: '1px solid var(--besm-light-gray)', borderRadius: 6 }}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, maxHeight: 250, overflow: 'auto' }}>
            {results.slice(0, 20).map((t) => (
              <div key={t.key} style={{ border: '1px solid var(--besm-light-gray)', borderRadius: 6, padding: 12, background: 'white' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div>
                    <div style={{ fontWeight: 900, fontSize: 16, color: 'var(--besm-black)' }}>{t.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>{t.cost_per_level} CP/Level</div>
                  </div>
                  <button onClick={() => handleAddMinionAttribute(t)} style={{ background: 'var(--besm-purple)', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 10px', cursor: 'pointer' }}>
                    Add
                  </button>
                </div>
              </div>
            ))}
          </div>

          {minionAttributes.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <h4 style={{ margin: 0, marginBottom: 8, color: 'var(--besm-black)' }}>Minion Attribute List</h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {minionAttributes.map((a) => (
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
                      <button onClick={() => handleRemoveMinionAttribute(a.id)} style={{ background: 'var(--besm-red)', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 10px', cursor: 'pointer' }}>Remove</button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Defects */}
        <div style={{ marginTop: 16 }}>
          <h4 style={{ margin: 0, marginBottom: 8, color: 'var(--besm-black)' }}>Add Minion Defects</h4>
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

          {minionDefects.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <h4 style={{ margin: 0, marginBottom: 8, color: 'var(--besm-black)' }}>Minion Defect List</h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {minionDefects.map((d) => (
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
          <h4 style={{ margin: 0, marginBottom: 8, color: 'var(--besm-black)' }}>Per-Minions Summary</h4>
          <div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>Each minion budget: {perMinionBudgetCP} CP</div>
          <div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>Spent per minion: {spentCP} CP</div>
          <div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>Remaining per minion: {remainingCP} CP</div>
        </div>

        <div style={{ marginTop: 12 }}>
          <label style={{ fontWeight: 700, color: 'var(--besm-black)' }}>Notes</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} style={{ width: '100%', border: '1px solid var(--besm-light-gray)', borderRadius: 6, padding: 8 }} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
          <button onClick={onClose} style={{ background: 'var(--besm-light-gray)', color: 'var(--besm-dark-text)', border: 'none', borderRadius: 6, padding: '8px 12px', cursor: 'pointer' }}>Cancel</button>
          <button onClick={handleSave} style={{ background: 'var(--besm-purple)', color: 'white', border: 'none', padding: '8px 12px', borderRadius: 6, cursor: 'pointer' }}>
            Save Minions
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

export default MinionsBuilderModal;
