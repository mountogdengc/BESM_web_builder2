import React, { useEffect, useMemo, useState } from 'react';
import { Modal } from '../common/Modal';
import { ATTRIBUTES_LIBRARY, AttributeTemplate, calculateAttributeCost, getAttributeByKey } from '../../data/attributesLibrary';
import { DEFECTS_LIBRARY, DefectTemplate, calculateDefectBonus, getDefectByKey } from '../../data/defectsLibrary';
import { AttributeEnhancement, AttributeLimiter } from '../../types/besm-character';
import { EnhancementsModal } from './EnhancementsModal';
import LimitersModal from './LimitersModal';
import { getEnhancementByKey } from '../../data/enhancementsLibrary';
import { getLimiterByKey } from '../../data/limitersLibrary';
import { v4 as uuidv4 } from 'uuid';

export type ItemConfig = {
  name: string;
  description?: string;
  spentCP?: number; // points invested into the item (attributes - defects)
  attributes?: { key: string; level: number; notes?: string; enhancements?: { key: string; notes?: string }[]; limiters?: { key: string; assignments?: number; notes?: string }[] }[];
  defects?: { key: string; rank: number; notes?: string }[];
};

interface ItemBuilderModalProps {
  open: boolean;
  onClose: () => void;
  initial?: Partial<ItemConfig>;
  onSave: (config: ItemConfig) => void;
}

const labelStyle: React.CSSProperties = { fontWeight: 700, color: 'var(--besm-purple)', marginBottom: 6 };
const textInputStyle: React.CSSProperties = { width: '100%', padding: '8px 10px', border: '2px solid var(--besm-purple)', borderRadius: 8, background: 'white', color: 'var(--besm-dark-text)' };
const buttonBase: React.CSSProperties = { padding: '10px 16px', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 800, letterSpacing: 0.5 };
const primaryButton: React.CSSProperties = { ...buttonBase, background: 'var(--besm-pink)', color: 'white' };
const secondaryButton: React.CSSProperties = { ...buttonBase, background: 'var(--besm-light-gray)', color: 'var(--besm-dark-text)' };

export const ItemBuilderModal: React.FC<ItemBuilderModalProps> = ({ open, onClose, initial, onSave }) => {
  type SelAttr = { id: string; template: AttributeTemplate; level: number; notes?: string; enhancements?: AttributeEnhancement[]; limiters?: AttributeLimiter[] };
  const [name, setName] = useState<string>(initial?.name ?? 'Item');
  const [description, setDescription] = useState<string>(initial?.description ?? '');
  const [selectedAttrs, setSelectedAttrs] = useState<SelAttr[]>([]);
  type SelDefect = { id: string; template: DefectTemplate; rank: number; notes?: string };
  const [selectedDefects, setSelectedDefects] = useState<SelDefect[]>([]);

  const [attrSearch, setAttrSearch] = useState('');
  const filteredAttrLib = useMemo(() => {
    const q = attrSearch.trim().toLowerCase();
    if (!q) return ATTRIBUTES_LIBRARY;
    return ATTRIBUTES_LIBRARY.filter(a => a.name.toLowerCase().includes(q) || a.description.toLowerCase().includes(q));
  }, [attrSearch]);

  const [defectSearch, setDefectSearch] = useState('');
  const filteredDefectsLib = useMemo(() => {
    const q = defectSearch.trim().toLowerCase();
    if (!q) return DEFECTS_LIBRARY;
    return DEFECTS_LIBRARY.filter(d => d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q));
  }, [defectSearch]);

  // compute points in item (attributes - defects)
  const attrsCost = useMemo(() => selectedAttrs.reduce((sum, a) => sum + calculateAttributeCost(a.template as any, a.level), 0), [selectedAttrs]);
  const defectsRefund = useMemo(() => selectedDefects.reduce((sum, d) => sum + calculateDefectBonus(d.template as any, d.rank), 0), [selectedDefects]);
  const computedSpentCP = Math.max(0, attrsCost - defectsRefund);
  const itemAttributeCost = Math.max(0, Math.floor(computedSpentCP / 2));

  useEffect(() => {
    if (!open) return;
    // preload from initial
    if (initial?.attributes && Array.isArray(initial.attributes)) {
      const mapped = initial.attributes
        .map(a => {
          const tpl = a.key ? getAttributeByKey(a.key) : undefined;
          if (!tpl) return null;
          const enhancements: AttributeEnhancement[] = (a.enhancements || [])
            .map(e => {
              const et = e.key ? getEnhancementByKey(e.key) : undefined;
              if (!et) return null;
              return { id: uuidv4(), template: et, notes: e.notes || '' } as AttributeEnhancement;
            })
            .filter(Boolean) as AttributeEnhancement[];
          const limiters: AttributeLimiter[] = (a.limiters || [])
            .map(l => {
              const lt = l.key ? getLimiterByKey(l.key) : undefined;
              if (!lt) return null;
              return { id: uuidv4(), template: lt, assignments: l.assignments, notes: l.notes || '' } as AttributeLimiter;
            })
            .filter(Boolean) as AttributeLimiter[];
          return {
            id: `${tpl.key}-${Date.now()}-${Math.random().toString(36).slice(2,6)}`,
            template: tpl,
            level: Math.max(1, Math.trunc(a.level || 1)),
            notes: a.notes,
            enhancements,
            limiters,
          } as SelAttr;
        })
        .filter(Boolean) as SelAttr[];
      setSelectedAttrs(mapped);
    } else {
      setSelectedAttrs([]);
    }
    if (initial?.defects && Array.isArray(initial.defects)) {
      const mappedD = initial.defects
        .map(d => {
          const tpl = d.key ? getDefectByKey(d.key) : undefined;
          if (!tpl) return null;
          const rank = Math.min(Math.max(1, Math.trunc(d.rank || 1)), tpl.max_rank);
          return { id: `${tpl.key}-${Date.now()}-${Math.random().toString(36).slice(2,6)}`, template: tpl, rank, notes: d.notes } as SelDefect;
        })
        .filter(Boolean) as SelDefect[];
      setSelectedDefects(mappedD);
    } else {
      setSelectedDefects([]);
    }
    setName(initial?.name ?? 'Item');
    setDescription(initial?.description ?? '');
  }, [open, initial]);

  const addAttr = (tpl: AttributeTemplate) => {
    const exists = selectedAttrs.some(sa => sa.template.key === tpl.key);
    if (exists) return;
    setSelectedAttrs(prev => [...prev, { id: `${tpl.key}-${Date.now()}`, template: tpl, level: 1, enhancements: [], limiters: [] }]);
  };
  const removeAttr = (id: string) => setSelectedAttrs(prev => prev.filter(a => a.id !== id));
  const updateAttrLevel = (id: string, lvl: number) => setSelectedAttrs(prev => prev.map(a => a.id === id ? { ...a, level: Math.max(1, Math.trunc(lvl || 1)) } : a));

  const [enhModalOpen, setEnhModalOpen] = useState(false);
  const [limModalOpen, setLimModalOpen] = useState(false);
  const [activeAttrForMods, setActiveAttrForMods] = useState<SelAttr | null>(null);
  const openEnhancementsFor = (attr: SelAttr) => { setActiveAttrForMods(attr); setEnhModalOpen(true); };
  const openLimitersFor = (attr: SelAttr) => { setActiveAttrForMods(attr); setLimModalOpen(true); };
  const handleAddEnhancementToActive = (enh: AttributeEnhancement) => {
    if (!activeAttrForMods) return;
    setSelectedAttrs(prev => prev.map(a => a.id === activeAttrForMods.id ? { ...a, enhancements: [...(a.enhancements || []), enh] } : a));
  };
  const handleAddLimiterToActive = (lim: AttributeLimiter) => {
    if (!activeAttrForMods) return;
    setSelectedAttrs(prev => prev.map(a => a.id === activeAttrForMods.id ? { ...a, limiters: [...(a.limiters || []), lim] } : a));
  };

  const addDefect = (tpl: DefectTemplate) => {
    const exists = selectedDefects.some(sd => sd.template.key === tpl.key);
    if (exists) return;
    const initialRank = Math.min(1, tpl.max_rank || 1) || 1;
    setSelectedDefects(prev => [...prev, { id: `${tpl.key}-${Date.now()}`, template: tpl, rank: initialRank }]);
  };
  const removeDefect = (id: string) => setSelectedDefects(prev => prev.filter(d => d.id !== id));
  const updateDefectRank = (id: string, r: number) => setSelectedDefects(prev => prev.map(d => d.id === id ? { ...d, rank: Math.min(Math.max(1, Math.trunc(r || 1)), d.template.max_rank) } : d));
  const updateDefectNotes = (id: string, notes: string) => setSelectedDefects(prev => prev.map(d => d.id === id ? { ...d, notes } : d));

  const handleSave = () => {
    const payload: ItemConfig = {
      name: name?.trim() || 'Item',
      description: description?.trim() || undefined,
      spentCP: computedSpentCP,
      attributes: selectedAttrs.map(a => ({
        key: a.template.key,
        level: a.level,
        notes: a.notes,
        enhancements: (a.enhancements || []).map(e => ({ key: e.template.key, notes: e.notes })),
        limiters: (a.limiters || []).map(l => ({ key: l.template.key, assignments: l.assignments, notes: l.notes }))
      })),
      defects: selectedDefects.map(d => ({ key: d.template.key, rank: d.rank, notes: d.notes })),
    };
    onSave(payload);
    onClose();
  };

  return (
    <Modal isOpen={open} onClose={onClose} title="Edit Item" maxWidth="900px">
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 8 }}>
        <div style={{ flex: 1 }}>
          <label style={labelStyle}>Item Name</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} style={textInputStyle} placeholder="Item Name" />
        </div>
        <div style={{ marginLeft: 'auto', textAlign: 'right', minWidth: 260 }}>
          <div style={{ color: 'var(--besm-dark-text)', fontWeight: 700 }}>Item Points: {computedSpentCP}</div>
          <div style={{ color: 'var(--besm-dark-text)' }}>Attribute Cost: {itemAttributeCost} CP (floor(points/2))</div>
          <div style={{ marginTop: 6, background: '#eee', height: 8, borderRadius: 999, overflow: 'hidden' }}>
            <div style={{ width: `${Math.min(100, computedSpentCP)}%`, height: '100%', background: 'var(--besm-pink)' }} />
          </div>
        </div>
      </div>

      <div style={{ border: '2px solid var(--besm-purple)', borderRadius: 8, padding: 16, background: 'var(--besm-light-bg)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {/* Attribute selection */}
          <div style={{ border: '1px solid var(--besm-light-gray)', borderRadius: 8, background: 'white', padding: 10 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
              <input type="text" placeholder="Search attributes..." value={attrSearch} onChange={(e) => setAttrSearch(e.target.value)} style={textInputStyle} />
            </div>
            <div style={{ maxHeight: 260, overflow: 'auto' }}>
              {filteredAttrLib.map(tpl => (
                <div key={tpl.key} style={{ padding: 8, borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{tpl.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>{tpl.cost_per_level ?? 0} CP/Lvl</div>
                  </div>
                  <button style={secondaryButton} onClick={() => addAttr(tpl)}>Add</button>
                </div>
              ))}
            </div>
          </div>

          {/* Selected attributes */}
          <div style={{ border: '1px solid var(--besm-light-gray)', borderRadius: 8, background: 'white', padding: 10 }}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Item Attributes</div>
            {selectedAttrs.length === 0 && (
              <div style={{ color: 'var(--besm-dark-text)' }}>No attributes selected.</div>
            )}
            {selectedAttrs.map(sa => (
              <div key={sa.id} style={{ border: '1px solid #eee', borderRadius: 8, padding: 8, marginBottom: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontWeight: 700 }}>{sa.template.name}</div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button style={{ ...secondaryButton, background: 'var(--besm-red)', color: 'white' }} onClick={() => removeAttr(sa.id)}>Remove</button>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 8 }}>
                  <label style={labelStyle}>Level</label>
                  <input type="number" min={1} step={1} value={sa.level} onChange={(e) => updateAttrLevel(sa.id, Number(e.target.value))} style={{ ...textInputStyle, width: 100 }} />
                  <div style={{ marginLeft: 'auto', fontWeight: 700 }}>{calculateAttributeCost(sa.template as any, sa.level)} CP</div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 8, flexWrap: 'wrap' }}>
                  <button style={{ ...secondaryButton, background: 'var(--besm-yellow)', border: '1px solid black', color: '#000' }} onClick={() => openEnhancementsFor(sa)}>Enhancements</button>
                  <button style={{ ...secondaryButton, background: 'var(--besm-yellow)', border: '1px solid black', color: '#000' }} onClick={() => openLimitersFor(sa)}>Limiters</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Defects */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 12 }}>
          <div style={{ border: '1px solid var(--besm-light-gray)', borderRadius: 8, background: 'white', padding: 10 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
              <input type="text" placeholder="Search defects..." value={defectSearch} onChange={(e) => setDefectSearch(e.target.value)} style={textInputStyle} />
            </div>
            <div style={{ maxHeight: 260, overflow: 'auto' }}>
              {filteredDefectsLib.map(tpl => (
                <div key={tpl.key} style={{ padding: 8, borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{tpl.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>Refund {tpl.cp_refund} CP / rank • Max {tpl.max_rank}</div>
                  </div>
                  <button style={secondaryButton} onClick={() => addDefect(tpl)}>Add</button>
                </div>
              ))}
            </div>
          </div>
          <div style={{ border: '1px solid var(--besm-light-gray)', borderRadius: 8, background: 'white', padding: 10 }}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Item Defects</div>
            {selectedDefects.length === 0 && (
              <div style={{ color: 'var(--besm-dark-text)' }}>No defects selected.</div>
            )}
            {selectedDefects.map(sd => (
              <div key={sd.id} style={{ border: '1px solid #eee', borderRadius: 8, padding: 8, marginBottom: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontWeight: 700 }}>{sd.template.name}</div>
                  <button style={{ ...secondaryButton, background: 'var(--besm-red)', color: 'white' }} onClick={() => removeDefect(sd.id)}>Remove</button>
                </div>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 8 }}>
                  <label style={labelStyle}>Rank</label>
                  <input type="number" min={1} max={sd.template.max_rank} step={1} value={sd.rank} onChange={(e) => updateDefectRank(sd.id, Number(e.target.value))} style={{ ...textInputStyle, width: 100 }} />
                  <div style={{ marginLeft: 'auto', fontWeight: 700 }}>Refund {calculateDefectBonus(sd.template as any, sd.rank)} CP</div>
                </div>
                {sd.template.requires_description && (
                  <div style={{ marginTop: 8 }}>
                    <label style={labelStyle}>Notes / Details</label>
                    <textarea value={sd.notes || ''} onChange={(e) => updateDefectNotes(sd.id, e.target.value)} rows={3} style={{ ...textInputStyle, resize: 'vertical' }} placeholder="Describe specifics for this defect" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Description */}
        <div style={{ marginTop: 12 }}>
          <label style={labelStyle}>Description / Notes</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} style={{ ...textInputStyle, resize: 'vertical' }} placeholder="What is this item?" />
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>
        <div>
          <button style={secondaryButton} onClick={onClose}>Cancel</button>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={primaryButton} onClick={handleSave}>Save</button>
        </div>
      </div>

      {enhModalOpen && activeAttrForMods && (
        <EnhancementsModal
          isOpen={enhModalOpen}
          onClose={() => setEnhModalOpen(false)}
          attribute={activeAttrForMods.template}
          currentEnhancements={activeAttrForMods.enhancements || []}
          onAddEnhancement={(enh) => { handleAddEnhancementToActive(enh); setEnhModalOpen(false); }}
        />
      )}
      {limModalOpen && activeAttrForMods && (
        <LimitersModal
          isOpen={limModalOpen}
          onClose={() => setLimModalOpen(false)}
          attribute={activeAttrForMods.template}
          currentLimiters={activeAttrForMods.limiters || []}
          onAddLimiter={(lim) => { handleAddLimiterToActive(lim); setLimModalOpen(false); }}
        />
      )}
    </Modal>
  );
};

export default ItemBuilderModal;
