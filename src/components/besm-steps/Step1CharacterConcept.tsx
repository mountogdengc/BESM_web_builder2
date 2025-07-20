import React, { useState } from 'react';
import { BesmCharacter } from '../../types/besm-character';

interface Step1CharacterConceptProps {
  character: BesmCharacter;
  onCharacterChange: (updates: Partial<BesmCharacter>) => void;
  onCharacterPointsChange: (totalCP: number) => void;
}

export const Step1CharacterConcept: React.FC<Step1CharacterConceptProps> = ({
  character,
  onCharacterChange,
  onCharacterPointsChange
}) => {
  const [cpValue, setCpValue] = useState(character.totalCP || 80);
  const [earnedCP, setEarnedCP] = useState(0);
  const [cpInput, setCpInput] = useState('');
  const [showBenchmarks, setShowBenchmarks] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    onCharacterChange({ [name]: value });
  };

  const handleCPChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newCP = parseInt(e.target.value);
    setCpValue(newCP);
    onCharacterPointsChange(newCP + earnedCP);
  };

  const handleAddCP = () => {
    const cpToAdd = parseInt(cpInput, 10);
    if (!isNaN(cpToAdd) && cpToAdd > 0) {
      const newEarnedCP = earnedCP + cpToAdd;
      setEarnedCP(newEarnedCP);
      onCharacterPointsChange(cpValue + newEarnedCP);
      setCpInput('');
    }
  };

  const benchmarks = [
    { powerLevel: 'Sub-Human', minCP: 0, maxCP: 24, maxStat: 2, attributeLevels: '1 / 6', combatValues: '10 / 40', hpEp: '2 / 4', damageMultiplier: '2 / 4' },
    { powerLevel: 'Human', minCP: 25, maxCP: 49, maxStat: 3, attributeLevels: '2 / 7', combatValues: '30 / 60', hpEp: '3 / 6', damageMultiplier: '3 / 6' },
    { powerLevel: 'Adventurer', minCP: 50, maxCP: 74, maxStat: 4, attributeLevels: '3 / 8', combatValues: '40 / 80', hpEp: '4 / 8', damageMultiplier: '4 / 8' },
    { powerLevel: 'Heroic', minCP: 75, maxCP: 99, maxStat: 5, attributeLevels: '4 / 9', combatValues: '50 / 100', hpEp: '4 / 9', damageMultiplier: '5 / 10' },
    { powerLevel: 'Mythical', minCP: 100, maxCP: 149, maxStat: 6, attributeLevels: '5 / 10', combatValues: '60 / 120', hpEp: '5 / 10', damageMultiplier: '5 / 11' },
    { powerLevel: 'Superhuman', minCP: 150, maxCP: 199, maxStat: 7, attributeLevels: '6 / 12', combatValues: '70 / 140', hpEp: '5 / 11', damageMultiplier: '6 / 12' },
    { powerLevel: 'Superpowered', minCP: 200, maxCP: 249, maxStat: 8, attributeLevels: '7 / 12+', combatValues: '80 / 160', hpEp: '6 / 12', damageMultiplier: '6 / 14+' },
    { powerLevel: 'Godlike', minCP: 250, maxCP: Infinity, maxStat: 10, attributeLevels: '8 / 12+', combatValues: '100 / 200+', hpEp: '6 / 14+', damageMultiplier: '8 / 14+' },
  ];

  const currentBenchmark = benchmarks.find(b => cpValue >= b.minCP && cpValue <= b.maxCP) || benchmarks[benchmarks.length - 1];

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
          <label htmlFor="cp" style={styles.label}>Character Points (CP)</label>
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
            Select the total Character Points for your character. This determines how powerful your character will be.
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
            
            <div style={styles.cpSection}>
              <h4 style={{...styles.label, fontSize: '1.1rem', marginBottom: '8px'}}>Earned CP</h4>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="number"
                  style={{...styles.input, flex: 1}}
                  value={cpInput}
                  onChange={(e) => setCpInput(e.target.value)}
                  placeholder="Add earned CP"
                  min="1"
                />
                <button
                  onClick={handleAddCP}
                  style={styles.addCpButton}
                  disabled={!cpInput || isNaN(parseInt(cpInput, 10))}
                >
                  Add CP
                </button>
              </div>
              <div style={{ marginTop: '8px', fontSize: '0.9rem', color: 'var(--besm-dark-text)' }}>
                <p>Starting CP: {cpValue}</p>
                <p>Earned CP: {earnedCP}</p>
                <p style={{ fontWeight: 'bold' }}>Total CP: {cpValue + earnedCP}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div style={styles.section}>
        <h3 style={{...styles.label, marginBottom: '12px' }}>BESM Character Creation Guide</h3>
        <div style={styles.guideBox}>
          <p><strong>Character Points (CP)</strong> are the currency used to build your character in BESM 4th Edition.</p>
          <ul style={{ listStyle: 'disc', paddingLeft: '20px', marginTop: '8px' }}>
            <li>Stats (Body, Mind, Soul) cost 3 CP per level</li>
            <li>Attributes (positive traits) cost CP based on their level</li>
            <li>Defects (negative traits) give you back CP</li>
            <li>Skills cost 1 CP per level</li>
          </ul>
          <p style={{ marginTop: '12px' }}>Start by defining your character concept, then allocate CP to stats, attributes, and skills in the following steps.</p>
        </div>
      </div>
    </div>
  );
};
