import React, { useState } from 'react';
import { BesmCharacter } from '../../types/besm-character';

interface Step1CharacterConceptProps {
  character: BesmCharacter;
  onCharacterChange: (updates: Partial<BesmCharacter>) => void;
  onCharacterPointsChange: (totalCP: number) => void;
  onPowerLevelCPChange?: (cp: number) => void; // lift advisory selection to parent
}

export const Step1CharacterConcept: React.FC<Step1CharacterConceptProps> = ({
  character,
  onCharacterChange,
  onCharacterPointsChange,
  onPowerLevelCPChange,
}) => {

  const [cpValue, setCpValue] = useState(80); // Advisory-only: benchmark selector
  const [earnedCP, setEarnedCP] = useState<number>(character.totalCP || 0);
  const [showBenchmarks, setShowBenchmarks] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    onCharacterChange({ [name]: value });
  };

  const handleCPChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    // Power Level is advisory only; do not change character CP
    const newCP = parseInt(e.target.value);
    setCpValue(newCP);
    onPowerLevelCPChange?.(newCP);
  };

  const handleEarnedCPDirectChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    const newEarned = isNaN(val) ? 0 : Math.max(0, val);
    setEarnedCP(newEarned);
    onCharacterPointsChange(newEarned);
  };

  const benchmarks = [
    { powerLevel: 'Sub-Human',   minCP: 0,   maxCP: 24,  maxStat: 5,   attributeLevels: '2',    combatValues: '1 / 6',   hpEp: '10 / 40',   damageMultiplier: '2 / 4' },
    { powerLevel: 'Human',       minCP: 25,  maxCP: 49,  maxStat: 7,   attributeLevels: '3',    combatValues: '2 / 7',   hpEp: '30 / 60',   damageMultiplier: '3 / 6' },
    { powerLevel: 'Adventurer',  minCP: 50,  maxCP: 74,  maxStat: 9,   attributeLevels: '4',    combatValues: '3 / 8',   hpEp: '40 / 80',   damageMultiplier: '4 / 8' },
    { powerLevel: 'Heroic',      minCP: 75,  maxCP: 99,  maxStat: 10,  attributeLevels: '5',    combatValues: '4 / 9',   hpEp: '50 / 100',  damageMultiplier: '4 / 9' },
    { powerLevel: 'Mythical',    minCP: 100, maxCP: 149, maxStat: 12,  attributeLevels: '6',    combatValues: '5 / 10',  hpEp: '60 / 120',  damageMultiplier: '5 / 10' },
    { powerLevel: 'Superhuman',  minCP: 150, maxCP: 199, maxStat: '12+', attributeLevels: '7-8', combatValues: '6 / 12',  hpEp: '70 / 140',  damageMultiplier: '5 / 11' },
    { powerLevel: 'Superpowered',minCP: 200, maxCP: 249, maxStat: '12+', attributeLevels: '8-9', combatValues: '7 / 12+', hpEp: '80 / 160',  damageMultiplier: '6 / 12' },
    { powerLevel: 'Godlike',     minCP: 250, maxCP: Infinity, maxStat: '12+', attributeLevels: '10+', combatValues: '8 / 12+', hpEp: '100 / 200+', damageMultiplier: '6 / 14+' },
  ];

  const currentBenchmark = benchmarks.find(b => cpValue >= b.minCP && cpValue <= b.maxCP) || benchmarks[benchmarks.length - 1];

  // Helpers to parse benchmark ranges
  const parseSingleOrRange = (value: string | number): { min: number; max: number } => {
    if (typeof value === 'number') {
      if (Number.isFinite(value)) return { min: value, max: value };
      return { min: 0, max: Number.POSITIVE_INFINITY };
    }
    const v = String(value).trim();
    if (v.includes('-')) {
      const [a, b] = v.split('-').map(s => s.trim());
      const min = parseInt(a, 10);
      const max = b.includes('+') ? Number.POSITIVE_INFINITY : parseInt(b, 10);
      return { min: isNaN(min) ? 0 : min, max: isNaN(max) ? Number.POSITIVE_INFINITY : max };
    }
    if (v.includes('+')) {
      const min = parseInt(v, 10);
      return { min: isNaN(min) ? 0 : min, max: Number.POSITIVE_INFINITY };
    }
    const n = parseInt(v, 10);
    if (isNaN(n)) return { min: 0, max: Number.POSITIVE_INFINITY };
    return { min: n, max: n };
  };

  const parseSlashRange = (value: string): { min: number; max: number } => {
    const [a, b] = value.split('/').map(s => s.trim());
    const min = parseInt(a, 10);
    const max = (b || '').includes('+') ? Number.POSITIVE_INFINITY : parseInt(b || '0', 10);
    return { min: isNaN(min) ? 0 : min, max: isNaN(max) ? Number.POSITIVE_INFINITY : max };
  };

  const clampStatus = (val: number, range: { min: number; max: number }): 'below' | 'within' | 'above' => {
    if (val < range.min) return 'below';
    if (val > range.max) return 'above';
    return 'within';
  };

  // Compute live values from character
  const totalCP = character.totalCP ?? 0;
  const maxStatActual = Math.max(character.stats?.body ?? 0, character.stats?.mind ?? 0, character.stats?.soul ?? 0);
  const maxAttrLevelActual = (character.attributes || []).reduce((m, a) => Math.max(m, a.level || 0), 0);
  const acv = character.derivedValues?.attackCombatValue ?? 0;
  const dcv = character.derivedValues?.defenseCombatValue ?? 0;
  const hp = character.derivedValues?.healthPoints ?? 0;
  const ep = character.derivedValues?.energyPoints ?? 0;
  const dmg = character.derivedValues?.damage ?? 0;

  // Build ranges from current benchmark
  const cpRange = { min: currentBenchmark.minCP, max: Number.isFinite(currentBenchmark.maxCP) ? currentBenchmark.maxCP : Number.POSITIVE_INFINITY };
  const statRange = parseSingleOrRange(currentBenchmark.maxStat);
  const attrLvlRange = parseSingleOrRange(currentBenchmark.attributeLevels);
  const cvRange = parseSlashRange(currentBenchmark.combatValues);
  const hpEpRange = parseSlashRange(currentBenchmark.hpEp);
  const dmgRange = parseSlashRange(currentBenchmark.damageMultiplier);

  const styles: { [key: string]: React.CSSProperties } = {
    container: {
      maxWidth: '800px',
      margin: '0 auto',
      padding: '0 10px',
    },
    title: {
      fontFamily: "'Permanent Marker', cursive",
      color: 'var(--besm-pink)',
      textShadow: '1px 1px 0px #ffffff',
      letterSpacing: '1px',
      textTransform: 'uppercase',
      marginBottom: '24px',
      textAlign: 'center',
    },
    section: {
      backgroundColor: 'var(--besm-light-bg)',
      borderRadius: '8px',
      padding: '20px',
      marginBottom: '24px',
      border: '2px solid var(--besm-purple)',
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    },
    formGroup: {
      marginBottom: '16px',
    },
    label: {
      display: 'block',
      marginBottom: '8px',
      fontWeight: 'bold',
      fontFamily: "'Bangers', cursive",
      color: 'var(--besm-purple)',
      fontSize: '1.2rem',
      letterSpacing: '1px',
    },
    input: {
      width: '100%',
      padding: '10px 15px',
      border: '2px solid var(--besm-black)',
      borderRadius: '4px',
      fontSize: '1rem',
      fontFamily: "'Comic Neue', sans-serif",
      backgroundColor: '#fff',
      color: 'var(--besm-dark-text)',
    },
    textarea: {
      width: '100%',
      padding: '10px 15px',
      border: '2px solid var(--besm-black)',
      borderRadius: '4px',
      fontSize: '1rem',
      fontFamily: "'Comic Neue', sans-serif",
      backgroundColor: '#fff',
      color: 'var(--besm-dark-text)',
      resize: 'vertical',
      minHeight: '100px',
    },
    select: {
      width: '100%',
      padding: '10px 15px',
      border: '2px solid var(--besm-black)',
      borderRadius: '4px',
      fontSize: '1rem',
      fontFamily: "'Comic Neue', sans-serif",
      backgroundColor: '#fff',
      color: 'var(--besm-dark-text)',
    },
    benchmarkInfo: {
      marginTop: '16px',
      padding: '16px',
      backgroundColor: 'rgba(0, 123, 255, 0.05)',
      borderRadius: '8px',
      border: '1px solid rgba(0, 123, 255, 0.2)',
    },
    benchmarkTitle: {
      fontFamily: "'Bangers', cursive",
      color: 'var(--besm-button-blue)',
      fontSize: '1.1rem',
      marginBottom: '8px',
    },
    toggleButton: {
      background: 'none',
      border: 'none',
      color: 'var(--besm-button-blue)',
      fontWeight: 'bold',
      cursor: 'pointer',
      padding: '5px',
      fontSize: '0.9rem',
    },
    tableContainer: {
      marginTop: '12px',
      overflowX: 'auto',
    },
    table: {
      minWidth: '100%',
      borderCollapse: 'collapse',
      backgroundColor: '#fff',
      borderRadius: '4px',
      overflow: 'hidden',
    },
    th: {
      backgroundColor: 'var(--besm-purple)',
      color: 'white',
      padding: '10px',
      textAlign: 'center',
      fontFamily: "'Bangers', cursive",
      letterSpacing: '1px',
    },
    td: {
      padding: '10px',
      border: '1px solid #ddd',
      textAlign: 'center',
      color: 'var(--besm-dark-text)',
    },
    highlightRow: {
      backgroundColor: 'rgba(233, 58, 125, 0.1)',
      fontWeight: 'bold',
    },
    cpSection: {
      marginTop: '16px',
      paddingTop: '16px',
      borderTop: '2px dashed var(--besm-purple)',
    },
    addCpButton: {
      padding: '10px 15px',
      backgroundColor: 'var(--besm-button-blue)',
      color: 'white',
      border: '2px solid var(--besm-black)',
      borderRadius: '4px',
      fontWeight: 'bold',
      cursor: 'pointer',
    },
    guideBox: {
      backgroundColor: '#e9f7fe',
      borderLeft: '4px solid #3498db',
      padding: '12px',
      borderRadius: '4px',
      fontFamily: "'Trebuchet MS', sans-serif",
      color: 'var(--besm-dark-text)',
    },
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Character Concept</h2>
      
      <div style={styles.section}>
        <div style={styles.formGroup}>
          <label htmlFor="name" style={styles.label}>Character Name</label>
          <input
            type="text"
            id="name"
            name="name"
            value={character.name}
            onChange={handleInputChange}
            style={styles.input}
            placeholder="Enter character name"
          />
        </div>
        
        <div style={styles.formGroup}>
          <label htmlFor="identity" style={styles.label}>Identity / Alias</label>
          <input
            type="text"
            id="identity"
            name="identity"
            value={character.identity}
            onChange={handleInputChange}
            style={styles.input}
            placeholder="Enter character identity or alias"
          />
        </div>
      </div>
      
      <div style={styles.section}>
        <div style={styles.formGroup}>
          <label htmlFor="description" style={styles.label}>Character Description</label>
          <textarea
            id="description"
            name="description"
            value={character.description}
            onChange={handleInputChange}
            style={styles.textarea}
            placeholder="Describe your character's concept, personality, and background"
            rows={5}
          />
        </div>
      </div>
      
      <div style={styles.section}>
        <div style={styles.formGroup}>
          <label htmlFor="cp" style={styles.label}>Power Level (Advisory Only)</label>
          <select
            id="cp"
            value={cpValue}
            onChange={handleCPChange}
            style={styles.select}
          >
            <option value="0">0 CP - Sub-Human (0-24 CP)</option>
            <option value="25">25 CP - Human (25-49 CP)</option>
            <option value="50">50 CP - Adventurer (50-74 CP)</option>
            <option value="75">75 CP - Heroic (75-99 CP)</option>
            <option value="100">100 CP - Mythical (100-149 CP)</option>
            <option value="150">150 CP - Superhuman (150-199 CP)</option>
            <option value="200">200 CP - Superpowered (200-249 CP)</option>
            <option value="250">250+ CP - Godlike (250+ CP)</option>
          </select>
          <p style={{ fontSize: '0.9rem', color: '#666', marginTop: '4px' }}>
            Choose a Power Level for guidance. It does not change your CP. Enter your total CP under Earned CP below.
          </p>
          
          <div style={styles.benchmarkInfo}>
            <h4 style={styles.benchmarkTitle}>Power Level: {currentBenchmark.powerLevel}</h4>
            <p style={{ fontSize: '0.9rem' }}>Suggested Max Stat: {currentBenchmark.maxStat}</p>
            
            <div>
              <button 
                onClick={() => setShowBenchmarks(!showBenchmarks)}
                style={styles.toggleButton}
              >
                {showBenchmarks ? '▼ Hide' : '▶ Show'} All Benchmarks
              </button>
              
              {showBenchmarks && (
                <div style={styles.tableContainer}>
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        <th style={styles.th}>Power Level</th>
                        <th style={styles.th}>CP</th>
                        <th style={styles.th}>Max Stat</th>
                        <th style={styles.th}>Attributes</th>
                        <th style={styles.th}>Combat</th>
                        <th style={styles.th}>HP/EP</th>
                        <th style={styles.th}>Damage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {benchmarks.map((b, i) => (
                        <tr key={i} style={b.powerLevel === currentBenchmark.powerLevel ? styles.highlightRow : {}}>
                          <td style={styles.td}>{b.powerLevel}</td>
                          <td style={styles.td}>{b.maxCP === Infinity ? `${b.minCP}+` : `${b.minCP}-${b.maxCP}`}</td>
                          <td style={styles.td}>{b.maxStat}</td>
                          <td style={styles.td}>{b.attributeLevels}</td>
                          <td style={styles.td}>{b.combatValues}</td>
                          <td style={styles.td}>{b.hpEp}</td>
                          <td style={styles.td}>{b.damageMultiplier}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Advisory indicators */}
            <div style={{ marginTop: 12, display: 'grid', gap: 8 }}>
              {(() => {
                const badge = (status: 'below'|'within'|'above') => {
                  const bg = status === 'within' ? 'rgba(40,167,69,0.15)' : status === 'below' ? 'rgba(0,123,255,0.15)' : 'rgba(220,53,69,0.15)';
                  const border = status === 'within' ? 'rgba(40,167,69,0.35)' : status === 'below' ? 'rgba(0,123,255,0.35)' : 'rgba(220,53,69,0.35)';
                  const color = status === 'within' ? '#155724' : status === 'below' ? '#004085' : '#721c24';
                  const label = status === 'within' ? 'Within' : status === 'below' ? 'Below' : 'Above';
                  return <span style={{ padding: '2px 8px', borderRadius: 999, background: bg, color, border: `1px solid ${border}`, fontWeight: 700, fontSize: 12 }}>{label}</span>;
                };
                const row = (title: string, value: string | number, rangeText: string, status: 'below'|'within'|'above') => (
                  <div key={title} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, background: 'white', border: '1px solid #eee', borderRadius: 6, padding: '6px 10px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontWeight: 700, color: 'var(--besm-dark-text)' }}>{title}</span>
                      <span style={{ fontSize: 12, color: '#555' }}>Your value: {value} • Guideline: {rangeText}</span>
                    </div>
                    {badge(status)}
                  </div>
                );
                return (
                  <>
                    {row('Total CP', totalCP, `${cpRange.min} - ${Number.isFinite(cpRange.max) ? cpRange.max : cpRange.min + '+'}`, clampStatus(totalCP, cpRange))}
                    {row('Max Stat', maxStatActual, `${statRange.min} - ${Number.isFinite(statRange.max) ? statRange.max : statRange.min + '+'}`, clampStatus(maxStatActual, statRange))}
                    {row('Max Attribute Level', maxAttrLevelActual, `${attrLvlRange.min} - ${Number.isFinite(attrLvlRange.max) ? attrLvlRange.max : attrLvlRange.min + '+'}`, clampStatus(maxAttrLevelActual, attrLvlRange))}
                    {row('Attack CV', acv, `${cvRange.min} - ${Number.isFinite(cvRange.max) ? cvRange.max : cvRange.min + '+'}`, clampStatus(acv, cvRange))}
                    {row('Defense CV', dcv, `${cvRange.min} - ${Number.isFinite(cvRange.max) ? cvRange.max : cvRange.min + '+'}`, clampStatus(dcv, cvRange))}
                    {row('Health Points (HP)', hp, `${hpEpRange.min} - ${Number.isFinite(hpEpRange.max) ? hpEpRange.max : hpEpRange.min + '+'}`, clampStatus(hp, hpEpRange))}
                    {row('Energy Points (EP)', ep, `${hpEpRange.min} - ${Number.isFinite(hpEpRange.max) ? hpEpRange.max : hpEpRange.min + '+'}`, clampStatus(ep, hpEpRange))}
                    {row('Damage', dmg, `${dmgRange.min} - ${Number.isFinite(dmgRange.max) ? dmgRange.max : dmgRange.min + '+'}`, clampStatus(dmg, dmgRange))}
                  </>
                );
              })()}
            </div>

            <div style={styles.cpSection}>
              <h4 style={{...styles.label, fontSize: '1.1rem', marginBottom: '8px'}}>Earned CP (Sets Total CP)</h4>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="number"
                  style={{...styles.input, flex: 1}}
                  value={earnedCP}
                  onChange={handleEarnedCPDirectChange}
                  placeholder="Enter total CP for this character"
                  min="0"
                />
              </div>
              <div style={{ marginTop: '8px', fontSize: '0.9rem', color: 'var(--besm-dark-text)' }}>
                <p style={{ fontWeight: 'bold' }}>Total CP: {earnedCP}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Guide section removed per user request */}
    </div>
  );
};
