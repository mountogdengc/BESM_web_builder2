import React, { useEffect, useMemo, useState } from 'react';
import { Modal } from '../common/Modal';
import { ATTRIBUTES_LIBRARY, calculateAttributeCost, getAttributeByKey } from '../../data/attributesLibrary';
import type { AttributeTemplate } from '../../data/attributesLibrary';
import { DEFECTS_LIBRARY, calculateDefectBonus, getDefectByKey } from '../../data/defectsLibrary';
import type { DefectTemplate } from '../../data/defectsLibrary';
import { EnhancementsModal } from './EnhancementsModal';
import LimitersModal from './LimitersModal';
import type { AttributeEnhancement, AttributeLimiter } from '../../types/besm-character';
import { getEnhancementByKey } from '../../data/enhancementsLibrary';
import { getLimiterByKey } from '../../data/limitersLibrary';
import { v4 as uuidv4 } from 'uuid';

// Lightweight types scoped to this component to avoid ripple edits for the first scaffold
export type CompanionStats = {
  body: number;
  mind: number;
  soul: number;
};

export type CompanionConfig = {
  name: string;
  level: 1 | 2 | 3 | 4 | 5 | 6;
  stats: CompanionStats;
  description?: string;
  spentCP?: number;
  attributes?: { key: string; level: number; notes?: string; enhancements?: { key: string; notes?: string }[]; limiters?: { key: string; assignments?: number; notes?: string }[] }[];
  defects?: { key: string; rank: number; notes?: string }[];
  derived?: Record<string, number>;
};

interface CompanionBuilderModalProps {
  open: boolean;
  onClose: () => void;
  initial?: Partial<CompanionConfig>;
  onSave: (config: CompanionConfig) => void;
  defaultLevel?: 1 | 2 | 3 | 4 | 5 | 6;
}

// Tab identifiers
type TabKey = 'stats' | 'attributes' | 'defects' | 'description';

// Helper: clamp to integer >= 0
const clampNonNegativeInt = (n: number) => Math.max(0, Math.trunc(Number.isFinite(n as number) ? n as number : 0));

const tabOrder: { key: TabKey; label: string }[] = [
  { key: 'stats', label: 'Stats' },
  { key: 'attributes', label: 'Attributes' },
  { key: 'defects', label: 'Defects' },
  { key: 'description', label: 'Description' },
];

const labelStyle: React.CSSProperties = { fontWeight: 700, color: 'var(--besm-purple)', marginBottom: 6 };

const numberInputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 10px',
  border: '2px solid var(--besm-purple)',
  borderRadius: 8,
  background: 'white',
  color: 'var(--besm-dark-text)'
};

const textInputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 10px',
  border: '2px solid var(--besm-purple)',
  borderRadius: 8,
  background: 'white',
  color: 'var(--besm-dark-text)'
};

const buttonBase: React.CSSProperties = {
  padding: '10px 16px',
  border: 'none',
  borderRadius: 8,
  cursor: 'pointer',
  fontWeight: 800,
  letterSpacing: 0.5,
};

const primaryButton: React.CSSProperties = {
  ...buttonBase,
  background: 'var(--besm-pink)',
  color: 'white',
};

const secondaryButton: React.CSSProperties = {
  ...buttonBase,
  background: 'var(--besm-light-gray)',
  color: 'var(--besm-dark-text)'
};

// Circular stepper styles for stats (- value +)
const circleBase: React.CSSProperties = {
  width: 38,
  height: 38,
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontWeight: 800,
  border: 'none',
  boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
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

// Shared panel for tab content to normalize height across tabs
const contentPanelStyle: React.CSSProperties = {
  border: '2px solid var(--besm-purple)',
  borderRadius: 8,
  padding: 16,
  background: 'var(--besm-light-bg)',
  height: 460,          // fixed tab height to prevent growth
  overflowY: 'auto',    // scroll if content overflows
};

export const CompanionBuilderModal: React.FC<CompanionBuilderModalProps> = ({ open, onClose, initial, onSave, defaultLevel }) => {
  // Name and Level
  const [name, setName] = useState<string>(initial?.name ?? 'Companion (4 CP)');
  const [level, setLevel] = useState<1 | 2 | 3 | 4 | 5 | 6>((initial?.level as any) ?? (defaultLevel as any) ?? 4);

  // Tabs
  const [activeTab, setActiveTab] = useState<TabKey>('stats');

  // Stats
  const [stats, setStats] = useState<CompanionStats>({
    body: clampNonNegativeInt(initial?.stats?.body ?? 0),
    mind: clampNonNegativeInt(initial?.stats?.mind ?? 0),
    soul: clampNonNegativeInt(initial?.stats?.soul ?? 0),
  });

  // Description
  const [description, setDescription] = useState<string>(initial?.description ?? '');

  // Budget: Companion gives 10 CP per attribute level (BESM rule)
  const budgetCP = useMemo(() => (Number(level) || 0) * 10, [level]);

  // Selected attributes for the companion (simple: template + level)
  type SelAttr = { id: string; template: AttributeTemplate; level: number; notes?: string; enhancements?: AttributeEnhancement[]; limiters?: AttributeLimiter[] };
  const [selectedAttrs, setSelectedAttrs] = useState<SelAttr[]>([]);
  type SelDefect = { id: string; template: DefectTemplate; rank: number; notes?: string };
  const [selectedDefects, setSelectedDefects] = useState<SelDefect[]>([]);

  // Compute CP spent from selected attributes (Enhancements/Limiters to be added later, do not affect cost per rules)
  const attrsCost = useMemo(() => selectedAttrs.reduce((sum, a) => sum + calculateAttributeCost(a.template as any, a.level), 0), [selectedAttrs]);
  const defectsRefund = useMemo(() => selectedDefects.reduce((sum, d) => sum + calculateDefectBonus(d.template as any, d.rank), 0), [selectedDefects]);
  const computedSpentCP = Math.max(0, attrsCost - defectsRefund);
  const remainingCP = Math.max(0, budgetCP - computedSpentCP);

  // Aggregate derived bonuses from selected attributes that declare stat_mods.derived
  const derivedBonuses = useMemo(() => {
    const out: Record<string, number> = {};
    for (const a of selectedAttrs) {
      const mods = (a.template as any).stat_mods;
      const d = mods?.derived;
      if (!d) continue;
      for (const key of Object.keys(d)) {
        const perLevel = Number(d[key]) || 0;
        out[key] = (out[key] || 0) + perLevel * (a.level || 1);
      }
    }
    return out;
  }, [selectedAttrs]);

  // Compute derived values from stats + derivedBonuses where applicable
  const derivedPreview = useMemo(() => {
    const body = stats.body || 0;
    const mind = stats.mind || 0;
    const soul = stats.soul || 0;
    const cvBase = Math.floor((body + mind + soul) / 3);
    const hpBase = (body + soul) * 5;
    const epBase = (mind + soul) * 5;
    const svBase = body * 2;
    const dmBase = 5;
    const spBase = mind + soul;
    const sopBase = mind * 10;
    const scvBase = Math.floor((mind + soul) / 2);

    const hp = hpBase + (derivedBonuses['HP'] || 0) + (derivedBonuses['Health Points'] || 0);
    const ep = epBase + (derivedBonuses['EP'] || 0) + (derivedBonuses['Energy Points'] || 0);
    const acv = cvBase + (derivedBonuses['ACV'] || 0) + (derivedBonuses['Attack Combat Value'] || 0);
    const dcv = cvBase + (derivedBonuses['DCV'] || 0) + (derivedBonuses['Defense Combat Value'] || 0);
    const sv = svBase + (derivedBonuses['SV'] || 0) + (derivedBonuses['Shock Value'] || 0);
    const dm = dmBase + (derivedBonuses['DM'] || 0) + (derivedBonuses['Damage Multiplier'] || 0);
    const sp = spBase + (derivedBonuses['SaP'] || derivedBonuses['SP'] || 0);
    const sop = sopBase + (derivedBonuses['SoP'] || 0);
    const scv = scvBase + (derivedBonuses['SCV'] || 0);
    const armorRating = (derivedBonuses['Armour Rating'] || derivedBonuses['Armor Rating'] || 0);

    // Capture any other unmapped derived bonuses for display
    const mappedKeys = new Set(['HP','Health Points','EP','Energy Points','ACV','Attack Combat Value','DCV','Defense Combat Value','SV','Shock Value','DM','Damage Multiplier','SaP','SP','SoP','SCV','Armour Rating','Armor Rating']);
    const other: Record<string, number> = {};
    for (const [k, v] of Object.entries(derivedBonuses)) {
      if (!mappedKeys.has(k)) other[k] = v;
    }

    // Movement calculations (base formulas, body-scaled)
    // Apply a simple "Fast" special movement multiplier if present in selected attributes
    const fastMultiplier = (() => {
      try {
        return (selectedAttrs || []).reduce((mult, a) => {
          const key = (a.template as any)?.key || (a.template as any)?.name?.toLowerCase();
          const name = (a.template as any)?.name?.toLowerCase() || '';
          const notes = (a.notes || '').toLowerCase();
          if (key === 'special_movement' || name.includes('special movement')) {
            if (name.includes('fast') || notes.includes('fast')) return mult * 2;
          }
          return mult;
        }, 1);
      } catch { return 1; }
    })();

    const calcSpeed = (base: number) => (body * base) * fastMultiplier; // meters per round
    const movement = {
      walk: calcSpeed(1),
      jog: calcSpeed(1.5),
      run: calcSpeed(2),
      sprint: calcSpeed(4),
      swim: calcSpeed(0.5),
      crawl: calcSpeed(0.25),
      standingHighJump: body * 0.125,
      standingLongJump: body * 0.25,
      runningLongJump: body * 1,
    };

    return { body, mind, soul, hp, ep, acv, dcv, sv, dm, sp, sop, scv, armorRating, movement, other };
  }, [stats, derivedBonuses, selectedAttrs]);

  // Reset state on open and preload initial selections
  useEffect(() => {
    if (!open) return;
    setActiveTab('stats');
    // Preload attributes/defects if provided in initial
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
  }, [open, initial]);

  const handleLevelChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = Math.min(6, Math.max(1, Math.trunc(Number(e.target.value) || 1)));
    setLevel(next as 1 | 2 | 3 | 4 | 5 | 6);
  };

  const bumpStat = (key: keyof CompanionStats, delta: number) => {
    setStats(s => ({ ...s, [key]: Math.max(0, (s[key] as number || 0) + delta) }));
  };
  // Attribute selection helpers
  const [attrSearch, setAttrSearch] = useState('');
  const filteredAttrLib = useMemo(() => {
    const q = attrSearch.trim().toLowerCase();
    if (!q) return ATTRIBUTES_LIBRARY;
    return ATTRIBUTES_LIBRARY.filter(a => a.name.toLowerCase().includes(q) || a.description.toLowerCase().includes(q));
  }, [attrSearch]);
  const addAttr = (tpl: AttributeTemplate) => {
    // Avoid duplicates by key; if exists, focus list
    const exists = selectedAttrs.some(sa => sa.template.key === tpl.key);
    if (exists) return;
    setSelectedAttrs(prev => [...prev, { id: `${tpl.key}-${Date.now()}`, template: tpl, level: 1, enhancements: [], limiters: [] }]);
  };
  const removeAttr = (id: string) => setSelectedAttrs(prev => prev.filter(a => a.id !== id));
  const updateAttrLevel = (id: string, lvl: number) => setSelectedAttrs(prev => prev.map(a => a.id === id ? { ...a, level: Math.max(1, Math.trunc(lvl || 1)) } : a));

  // Enhancement / Limiter modals integration
  const [enhModalOpen, setEnhModalOpen] = useState(false);
  const [limModalOpen, setLimModalOpen] = useState(false);
  const [activeAttrForMods, setActiveAttrForMods] = useState<SelAttr | null>(null);

  const openEnhancementsFor = (attr: SelAttr) => {
    setActiveAttrForMods(attr);
    setEnhModalOpen(true);
  };
  const openLimitersFor = (attr: SelAttr) => {
    setActiveAttrForMods(attr);
    setLimModalOpen(true);
  };
  const handleAddEnhancementToActive = (enh: AttributeEnhancement) => {
    if (!activeAttrForMods) return;
    setSelectedAttrs(prev => prev.map(a => a.id === activeAttrForMods.id ? { ...a, enhancements: [...(a.enhancements || []), enh] } : a));
  };
  const handleAddLimiterToActive = (lim: AttributeLimiter) => {
    if (!activeAttrForMods) return;
    setSelectedAttrs(prev => prev.map(a => a.id === activeAttrForMods.id ? { ...a, limiters: [...(a.limiters || []), lim] } : a));
  };

  const countEnhancementPicks = (a: SelAttr) => (a.enhancements || []).reduce((s, e) => s + (e.template?.picks || 1), 0);
  const countLimiterPicks = (a: SelAttr) => (a.limiters || []).reduce((s, l) => s + ((l.template?.picks || 1) * (l.assignments || 1)), 0);
  const calcEffectiveLevel = (a: SelAttr) => Math.max(1, (a.level || 1) - countEnhancementPicks(a) + countLimiterPicks(a));

  // Defect selection helpers
  const [defectSearch, setDefectSearch] = useState('');
  const filteredDefectsLib = useMemo(() => {
    const q = defectSearch.trim().toLowerCase();
    if (!q) return DEFECTS_LIBRARY;
    return DEFECTS_LIBRARY.filter(d => d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q));
  }, [defectSearch]);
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
    const payload: CompanionConfig = {
      name: name?.trim() || 'Companion',
      level: level,
      stats,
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
      derived: {
        Body: derivedPreview.body,
        Mind: derivedPreview.mind,
        Soul: derivedPreview.soul,
        HP: derivedPreview.hp,
        EP: derivedPreview.ep,
        ACV: derivedPreview.acv,
        DCV: derivedPreview.dcv,
        SV: derivedPreview.sv,
        DM: derivedPreview.dm,
        SaP: derivedPreview.sp,
        SoP: derivedPreview.sop,
        SCV: derivedPreview.scv,
        'Armour Rating': derivedPreview.armorRating,
        ...derivedPreview.other,
      }
    };
    onSave(payload);
    onClose();
  };

  // Modals for Enhancements / Limiters are rendered within the Modal below

  const header = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 8 }}>
      <div style={{ flex: 1 }}>
        <label style={labelStyle}>Companion Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={textInputStyle}
          className="sheet-input"
          placeholder="Companion Name"
        />
      </div>
      <div style={{ width: 140 }}>
        <label style={labelStyle}>Companion Level</label>
        <input
          type="number"
          min={1}
          max={6}
          step={1}
          value={level}
          onChange={handleLevelChange}
          style={numberInputStyle}
          className="sheet-input"
        />
      </div>
      <div style={{ marginLeft: 'auto', textAlign: 'right', minWidth: 260 }}>
        <div style={{ color: 'var(--besm-dark-text)', fontWeight: 700 }}>CP Budget: {budgetCP}</div>
        <div style={{ color: 'var(--besm-dark-text)' }}>CP Spent: {computedSpentCP}</div>
        <div style={{ color: 'var(--besm-dark-text)', fontSize: 12 }}>Cost: {attrsCost} • Refund: {defectsRefund}</div>
        <div style={{ color: 'var(--besm-purple)', fontWeight: 800 }}>CP Remaining: {remainingCP}</div>
        <div style={{ marginTop: 6, background: '#eee', height: 8, borderRadius: 999, overflow: 'hidden' }}>
          <div style={{ width: `${Math.min(100, Math.round((computedSpentCP / Math.max(1, budgetCP)) * 100))}%`, height: '100%', background: 'var(--besm-pink)' }} />
        </div>
      </div>
    </div>
  );

  const tabs = (
    <div style={{ display: 'flex', gap: 8, margin: '8px 0 12px 0' }}>
      {tabOrder.map(t => (
        <button
          key={t.key}
          onClick={() => setActiveTab(t.key)}
          style={{
            ...buttonBase,
            background: activeTab === t.key ? 'var(--besm-purple)' : 'white',
            color: activeTab === t.key ? 'white' : 'var(--besm-dark-text)',
            border: '2px solid var(--besm-purple)'
          }}
        >
          {t.label}
        </button>
      ))}
    </div>
  );

  const statsTab = (
    <div>
      <p style={{ marginTop: 0, marginBottom: 10, color: 'var(--besm-dark-text)' }}>
        Stats represent your companion's basic capabilities.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
        {/* Body */}
        <div style={{ border: '2px solid var(--besm-purple)', borderRadius: 12, padding: 10, background: '#fff' }}>
          <div style={{ fontFamily: 'var(--font-header)', color: 'var(--besm-pink)', fontWeight: 900, textTransform: 'uppercase', marginBottom: 6 }}>Body</div>
          <div
            style={{ display: 'flex', alignItems: 'center', gap: 12 }}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); bumpStat('body', -1); }
              if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); bumpStat('body', 1); }
            }}
            aria-label="Body level stepper"
          >
            <button type="button" onClick={() => bumpStat('body', -1)} style={circlePinkLight}>-</button>
            <div style={circleBlue}>{stats.body}</div>
            <button type="button" onClick={() => bumpStat('body', 1)} style={circlePink}>+</button>
          </div>
        </div>
        {/* Mind */}
        <div style={{ border: '2px solid var(--besm-purple)', borderRadius: 12, padding: 10, background: '#fff' }}>
          <div style={{ fontFamily: 'var(--font-header)', color: 'var(--besm-pink)', fontWeight: 900, textTransform: 'uppercase', marginBottom: 6 }}>Mind</div>
          <div
            style={{ display: 'flex', alignItems: 'center', gap: 12 }}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); bumpStat('mind', -1); }
              if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); bumpStat('mind', 1); }
            }}
            aria-label="Mind level stepper"
          >
            <button type="button" onClick={() => bumpStat('mind', -1)} style={circlePinkLight}>-</button>
            <div style={circleBlue}>{stats.mind}</div>
            <button type="button" onClick={() => bumpStat('mind', 1)} style={circlePink}>+</button>
          </div>
        </div>
        {/* Soul */}
        <div style={{ border: '2px solid var(--besm-purple)', borderRadius: 12, padding: 10, background: '#fff' }}>
          <div style={{ fontFamily: 'var(--font-header)', color: 'var(--besm-pink)', fontWeight: 900, textTransform: 'uppercase', marginBottom: 6 }}>Soul</div>
          <div
            style={{ display: 'flex', alignItems: 'center', gap: 12 }}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); bumpStat('soul', -1); }
              if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); bumpStat('soul', 1); }
            }}
            aria-label="Soul level stepper"
          >
            <button type="button" onClick={() => bumpStat('soul', -1)} style={circlePinkLight}>-</button>
            <div style={circleBlue}>{stats.soul}</div>
            <button type="button" onClick={() => bumpStat('soul', 1)} style={circlePink}>+</button>
          </div>
        </div>
      </div>
      {/* Derived values preview under the three stats */}
      <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div style={{ border: '2px solid var(--besm-purple)', borderRadius: 12, padding: 12, background: '#fff' }}>
          <div style={{ fontFamily: 'var(--font-header)', color: 'var(--besm-pink)', fontWeight: 900, textTransform: 'uppercase', marginBottom: 8 }}>Derived Values</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', rowGap: 6, columnGap: 12 }}>
            <div style={{ color: 'var(--besm-dark-text)' }}>Health Points (HP)</div><div style={{ fontWeight: 800 }}>{derivedPreview.hp}</div>
            <div style={{ color: 'var(--besm-dark-text)' }}>Energy Points (EP)</div><div style={{ fontWeight: 800 }}>{derivedPreview.ep}</div>
            <div style={{ color: 'var(--besm-dark-text)' }}>Attack Combat Value (ACV)</div><div style={{ fontWeight: 800 }}>{derivedPreview.acv}</div>
            <div style={{ color: 'var(--besm-dark-text)' }}>Defense Combat Value (DCV)</div><div style={{ fontWeight: 800 }}>{derivedPreview.dcv}</div>
            <div style={{ color: 'var(--besm-dark-text)' }}>Shock Value (SV)</div><div style={{ fontWeight: 800 }}>{derivedPreview.sv}</div>
            <div style={{ color: 'var(--besm-dark-text)' }}>Damage Multiplier (DM)</div><div style={{ fontWeight: 800 }}>{derivedPreview.dm}x</div>
            <div style={{ color: 'var(--besm-dark-text)' }}>Sanity Points (SaP)</div><div style={{ fontWeight: 800 }}>{derivedPreview.sp}</div>
            <div style={{ color: 'var(--besm-dark-text)' }}>Social Combat Value (SCV)</div><div style={{ fontWeight: 800 }}>{derivedPreview.scv}</div>
            <div style={{ color: 'var(--besm-dark-text)' }}>Social Points (SoP)</div><div style={{ fontWeight: 800 }}>{derivedPreview.sop}</div>
            <div style={{ color: 'var(--besm-dark-text)' }}>Armour Rating</div><div style={{ fontWeight: 800 }}>{derivedPreview.armorRating}</div>
          </div>
        </div>
        <div style={{ border: '2px solid var(--besm-purple)', borderRadius: 12, padding: 12, background: '#fff' }}>
          <div style={{ fontFamily: 'var(--font-header)', color: 'var(--besm-pink)', fontWeight: 900, textTransform: 'uppercase', marginBottom: 8 }}>Movement</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', rowGap: 6, columnGap: 12 }}>
            <div style={{ color: 'var(--besm-dark-text)' }}>Walk</div><div style={{ fontWeight: 800 }}>{derivedPreview.movement.walk.toFixed(1)} m/rd</div>
            <div style={{ color: 'var(--besm-dark-text)' }}>Jog</div><div style={{ fontWeight: 800 }}>{derivedPreview.movement.jog.toFixed(1)} m/rd</div>
            <div style={{ color: 'var(--besm-dark-text)' }}>Run</div><div style={{ fontWeight: 800 }}>{derivedPreview.movement.run.toFixed(1)} m/rd</div>
            <div style={{ color: 'var(--besm-dark-text)' }}>Sprint</div><div style={{ fontWeight: 800 }}>{derivedPreview.movement.sprint.toFixed(1)} m/rd</div>
            <div style={{ color: 'var(--besm-dark-text)' }}>Swim</div><div style={{ fontWeight: 800 }}>{derivedPreview.movement.swim.toFixed(1)} m/rd</div>
            <div style={{ color: 'var(--besm-dark-text)' }}>Crawl</div><div style={{ fontWeight: 800 }}>{derivedPreview.movement.crawl.toFixed(1)} m/rd</div>
            <div style={{ color: 'var(--besm-dark-text)' }}>Standing High Jump</div><div style={{ fontWeight: 800 }}>{derivedPreview.movement.standingHighJump.toFixed(2)} m</div>
            <div style={{ color: 'var(--besm-dark-text)' }}>Standing Long Jump</div><div style={{ fontWeight: 800 }}>{derivedPreview.movement.standingLongJump.toFixed(2)} m</div>
            <div style={{ color: 'var(--besm-dark-text)' }}>Running Long Jump</div><div style={{ fontWeight: 800 }}>{derivedPreview.movement.runningLongJump.toFixed(2)} m</div>
          </div>
        </div>
      </div>
    </div>
  );

  const attributesTab = (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div style={{ border: '1px solid var(--besm-light-gray)', borderRadius: 8, background: 'white', padding: 10 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
            <input
              type="text"
              placeholder="Search attributes..."
              value={attrSearch}
              onChange={(e) => setAttrSearch(e.target.value)}
              style={textInputStyle}
              className="sheet-input"
            />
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
        <div style={{ border: '1px solid var(--besm-light-gray)', borderRadius: 8, background: 'white', padding: 10 }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>Selected Attributes</div>
          {selectedAttrs.length === 0 && (
            <div style={{ color: 'var(--besm-dark-text)' }}>No attributes selected.</div>
          )}
          {selectedAttrs.map(sa => (
            <div key={sa.id} style={{ border: '1px solid #eee', borderRadius: 8, padding: 8, marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontWeight: 700 }}>{sa.template.name}</div>
                <button style={{ ...secondaryButton, background: 'var(--besm-red)', color: 'white' }} onClick={() => removeAttr(sa.id)}>Remove</button>
              </div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 8 }}>
                <label style={labelStyle}>Level</label>
                <div
                  style={{ display: 'flex', alignItems: 'center', gap: 12 }}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); updateAttrLevel(sa.id, sa.level - 1); }
                    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); updateAttrLevel(sa.id, sa.level + 1); }
                  }}
                  aria-label={`${sa.template.name} level stepper`}
                >
                  <button type="button" onClick={() => updateAttrLevel(sa.id, sa.level - 1)} style={circlePinkLight} aria-label={`Decrease ${sa.template.name} level`}>-</button>
                  <div style={circleBlue} aria-live="polite">{sa.level}</div>
                  <button type="button" onClick={() => updateAttrLevel(sa.id, sa.level + 1)} style={circlePink} aria-label={`Increase ${sa.template.name} level`}>+</button>
                </div>
                <div style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>Effective: {calcEffectiveLevel(sa)}</div>
                <div style={{ marginLeft: 'auto', fontWeight: 700 }}>{calculateAttributeCost(sa.template as any, sa.level)} CP</div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 8, flexWrap: 'wrap' }}>
                <button style={{ ...secondaryButton, background: 'var(--besm-yellow)', border: '1px solid black', color: '#000' }} onClick={() => openEnhancementsFor(sa)}>Enhancements ({countEnhancementPicks(sa)})</button>
                <button style={{ ...secondaryButton, background: 'var(--besm-yellow)', border: '1px solid black', color: '#000' }} onClick={() => openLimitersFor(sa)}>Limiters ({countLimiterPicks(sa)})</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const defectsTab = (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div style={{ border: '1px solid var(--besm-light-gray)', borderRadius: 8, background: 'white', padding: 10 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
            <input
              type="text"
              placeholder="Search defects..."
              value={defectSearch}
              onChange={(e) => setDefectSearch(e.target.value)}
              style={textInputStyle}
              className="sheet-input"
            />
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
          <div style={{ fontWeight: 700, marginBottom: 8 }}>Selected Defects</div>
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
                <input type="number" min={1} max={sd.template.max_rank} step={1} value={sd.rank} onChange={(e) => updateDefectRank(sd.id, Number(e.target.value))} style={{ ...numberInputStyle, width: 100 }} className="sheet-input" />
                <div style={{ marginLeft: 'auto', fontWeight: 700 }}>Refund {calculateDefectBonus(sd.template as any, sd.rank)} CP</div>
              </div>
              {sd.template.requires_description && (
                <div style={{ marginTop: 8 }}>
                  <label style={labelStyle}>Notes / Details</label>
                  <textarea value={sd.notes || ''} onChange={(e) => updateDefectNotes(sd.id, e.target.value)} rows={3} style={{ ...textInputStyle, resize: 'vertical' }} className="sheet-input" placeholder="Describe specifics for this defect" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  

  const descriptionTab = (
    <div>
      <label style={labelStyle}>Description / Notes</label>
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={6}
        style={{ ...textInputStyle, resize: 'vertical' }}
        className="sheet-input"
        placeholder="Background, appearance, role, etc."
      />
    </div>
  );

  return (
    <Modal isOpen={open} onClose={onClose} title="Edit Companion" maxWidth="900px">
      {header}
      {tabs}
      <div style={contentPanelStyle}>
        {activeTab === 'stats' && statsTab}
        {activeTab === 'attributes' && attributesTab}
        {activeTab === 'defects' && defectsTab}
        {activeTab === 'description' && descriptionTab}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>
        <div>
          <button style={secondaryButton} onClick={onClose}>Cancel</button>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={secondaryButton} onClick={() => {/* Placeholder for import from library */}}>Import from Library</button>
          <button style={secondaryButton} onClick={() => {/* Placeholder for save to library */}}>Save to Library</button>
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

export default CompanionBuilderModal;