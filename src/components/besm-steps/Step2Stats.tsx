import React, { useEffect } from 'react';
import { CharacterStats } from '../../hooks/useBesmCharacterBuilder';

interface Step2StatsProps {
  character: {
    stats: CharacterStats;
    availableCP: number;
    totalCP: number;
  };
  onStatChange: (stat: 'body' | 'mind' | 'soul', value: number) => void;
}

export const Step2Stats: React.FC<Step2StatsProps> = ({
  character,
  onStatChange
}) => {
  // Define all styles as React inline styles
  const styles = {
    statsStep: {
      maxWidth: '780px',
      margin: '0 auto',
      padding: '0 10px'
    },
    statsInfo: {
      backgroundColor: 'var(--besm-light-bg)',
      borderRadius: '8px',
      padding: '16px',
      marginBottom: '24px',
      border: '2px solid var(--besm-purple)'
    },
    cpSummary: {
      marginTop: '12px',
      padding: '8px',
      backgroundColor: '#007bff',
      color: 'white',
      borderRadius: '4px',
      fontSize: '0.9rem'
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr',
      gap: '16px',
      marginBottom: '24px',
      width: '95%',
      margin: '0 auto'
    },
    statControl: {
      backgroundColor: '#fff',
      borderRadius: '8px',
      padding: '12px',
      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
      width: '100%',
      boxSizing: 'border-box' as 'border-box',
      border: '2px solid var(--besm-purple)'
    },
    statHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '8px'
    },
    statName: {
      fontSize: '1.25rem',
      fontWeight: 'bold',
      margin: '0',
      fontFamily: "'Permanent Marker', cursive",
      color: 'var(--besm-pink)',
      textTransform: 'uppercase' as 'uppercase'
    },
    statValue: {
      fontSize: '1.5rem',
      fontWeight: 'bold',
      backgroundColor: 'var(--besm-button-blue)',
      color: 'white',
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)'
    },
    statDescription: {
      marginBottom: '16px',
      fontSize: '0.9rem',
      color: '#6c757d',
      height: '100px',
      display: 'flex',
      alignItems: 'flex-start'
    },
    statSliderContainer: {
      display: 'flex',
      alignItems: 'center',
      marginBottom: '8px',
      marginTop: '8px'
    },
    statButton: {
      width: '32px',
      height: '32px',
      borderRadius: '50%',
      border: 'none',
      backgroundColor: 'var(--besm-light-pink)',
      color: 'white',
      fontWeight: 'bold',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 0,
      minWidth: '32px',
      maxWidth: '32px',
      lineHeight: '1',
      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)'
    },
    statButtonDisabled: {
      opacity: '0.5',
      cursor: 'not-allowed'
    },
    statButtonHover: {
      backgroundColor: '#dee2e6'
    },
    // Removed dot-related styles as we simplified the UI
    statCost: {
      textAlign: 'center' as const,
      fontSize: '0.9rem',
      color: 'var(--besm-dark-text)',
      marginTop: '8px',
      fontWeight: 'bold'
    },
    derivedValues: {
      backgroundColor: 'var(--besm-light-bg)',
      borderRadius: '8px',
      padding: '16px',
      marginBottom: '24px',
      border: '2px solid var(--besm-purple)'
    },
    derivedGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '16px',
      marginTop: '12px'
    },
    derivedStat: {
      backgroundColor: '#fff',
      padding: '12px',
      borderRadius: '4px',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
      display: 'flex',
      flexDirection: 'column' as const
    },
    derivedLabel: {
      fontWeight: 'bold',
      display: 'block',
      marginBottom: '4px',
      fontFamily: "'Permanent Marker', cursive",
      color: 'var(--besm-pink)',
      fontSize: '1.1rem'
    },
    derivedValue: {
      fontSize: '1.5rem',
      fontWeight: 'bold',
      color: 'var(--besm-button-blue)',
      display: 'block'
    },
    derivedFormula: {
      fontSize: '0.8rem',
      color: '#6c757d'
    },
    derivedValueBox: {
      backgroundColor: '#fff',
      borderRadius: '8px',
      padding: '12px',
      marginBottom: '16px',
      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
      border: '1px solid var(--besm-purple)'
    },
    // Media query is handled with conditional rendering
  };
  
  // Use React's useState and useEffect for responsive design
  const [isDesktop, setIsDesktop] = React.useState(window.innerWidth >= 768);
  
  React.useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 768);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  const renderStatControl = (
    stat: 'body' | 'mind' | 'soul',
    label: string,
    description: string
  ) => {
    const currentValue = character.stats[stat];
    const cost = currentValue < 12 ? currentValue * 2 : 24 + (currentValue - 12) * 4;
    
    return (
      <div style={styles.statControl}>
        <div style={styles.statHeader}>
          <h3 style={styles.statName}>{label}</h3>
          <div style={styles.statValue}>{currentValue}</div>
        </div>
        
        <div style={styles.statDescription}>
          <p style={{ margin: 0 }}>{description}</p>
        </div>
        
        <div style={{
          ...styles.statSliderContainer,
          justifyContent: 'center'
        }}>
          <button 
            style={{
              ...styles.statButton,
              ...(currentValue <= 0 ? styles.statButtonDisabled : {})
            }}
            onClick={() => onStatChange(stat, currentValue - 1)}
            disabled={currentValue <= 0}
          >
            -
          </button>
          
          <div style={{
            fontSize: '1.25rem',
            fontWeight: 'bold',
            margin: '0 20px',
            minWidth: '30px',
            textAlign: 'center'
          }}>
            {currentValue}
          </div>
          
          <button 
            style={styles.statButton}
            onClick={() => onStatChange(stat, currentValue + 1)}
          >
            +
          </button>
        </div>
        
        <div style={styles.statCost}>
          Cost: {cost} CP
          {currentValue < 12 
            ? ` (${currentValue} × 2 CP)` 
            : `(12 × 2 CP + ${currentValue - 12} × 4 CP)`
          }
        </div>
      </div>
    );
  };

  const calculateStatCost = (statValue: number) => {
    if (statValue <= 0) return 0;
    return statValue < 12 ? statValue * 2 : 24 + (statValue - 12) * 4;
  };

  const totalStatCost = calculateStatCost(character.stats.body) + 
                        calculateStatCost(character.stats.mind) + 
                        calculateStatCost(character.stats.soul);

  const availableCP = character.totalCP - totalStatCost;

  // Update character's CP when it changes
  useEffect(() => {
    if (character.availableCP !== availableCP) {
      // You might want to update the character's CP in your state management here
      console.log('CP updated:', { availableCP, totalCP: character.totalCP });
    }
  }, [availableCP, character]);

  // Calculate derived values from stats
  const { body, mind, soul } = character.stats;
  const derivedValues = {
    healthPoints: body * 10,
    energyPoints: soul * 10,
    attackCombatValue: Math.floor((body + mind) / 2),
    defenseCombatValue: Math.floor((body + soul) / 2),
    damage: body
  };

  return (
    <div style={styles.statsStep}>
      <h2 style={{ 
        fontFamily: "'Permanent Marker', cursive", 
        color: 'var(--besm-pink)', 
        textShadow: '1px 1px 0px #ffffff',
        letterSpacing: '1px',
        textTransform: 'uppercase' as 'uppercase'
      }}>CHARACTER STATS</h2>
      
      <div style={styles.statsInfo}>
        <p><strong>Allocate points to your character's core stats.</strong></p>
        <p>Each stat level costs <strong>2 points</strong>.</p>
        <p>Once a stat reaches <strong>12 or higher</strong>, the cost for each subsequent level increases to <strong>4 points</strong>.</p>
        <p><strong>Example:</strong> Raising a stat from 10 to 11 costs 2 points. Raising it from 12 to 13 costs 4 points.</p>
        <div style={styles.cpSummary}>
          <div>Total CP: {character.totalCP}</div>
          <div>Available CP: {availableCP} / {character.totalCP}</div>
          <div>Stat Cost: {totalStatCost} CP</div>
        </div>
      </div>
      
      <div style={{
        ...styles.statsGrid,
        gridTemplateColumns: isDesktop ? 'repeat(3, minmax(0, 1fr))' : '1fr',
        maxWidth: '95%'
      }}>
        {renderStatControl(
          'body',
          'Body',
          'Physical strength, endurance, and toughness. Affects Health Points and Attack Combat Value.'
        )}
        
        {renderStatControl(
          'mind',
          'Mind',
          'Intelligence, awareness, and mental discipline. Affects Attack Combat Value and skill checks.'
        )}
        
        {renderStatControl(
          'soul',
          'Soul',
          'Willpower, charisma, and spiritual strength. Affects Energy Points and Defense Combat Value.'
        )}
      </div>
      
      <div style={styles.derivedValues}>
        <h3 style={{ 
          fontFamily: "'Permanent Marker', cursive", 
          marginBottom: '16px', 
          color: 'var(--besm-pink)',
          textShadow: '1px 1px 0px #ffffff',
          letterSpacing: '1px',
          textTransform: 'uppercase' as 'uppercase'
        }}>DERIVED VALUES</h3>
        
        <div style={styles.derivedGrid}>
          <div style={styles.derivedValueBox}>
            <span style={styles.derivedLabel}>Health Points:</span>
            <span style={styles.derivedValue}>{derivedValues.healthPoints}</span>
            <span style={styles.derivedFormula}>(Body × 10)</span>
          </div>
          
          <div style={styles.derivedValueBox}>
            <span style={styles.derivedLabel}>Energy Points:</span>
            <span style={styles.derivedValue}>{derivedValues.energyPoints}</span>
            <span style={styles.derivedFormula}>(Soul × 10)</span>
          </div>
          
          <div style={styles.derivedValueBox}>
            <span style={styles.derivedLabel}>Attack Combat Value:</span>
            <span style={styles.derivedValue}>{derivedValues.attackCombatValue}</span>
            <span style={styles.derivedFormula}>((Body + Mind) ÷ 2)</span>
          </div>
          
          <div style={styles.derivedValueBox}>
            <span style={styles.derivedLabel}>Defense Combat Value:</span>
            <span style={styles.derivedValue}>{derivedValues.defenseCombatValue}</span>
            <span style={styles.derivedFormula}>((Body + Soul) ÷ 2)</span>
          </div>
          
          <div style={styles.derivedValueBox}>
            <span style={styles.derivedLabel}>Damage Multiplier:</span>
            <span style={styles.derivedValue}>{derivedValues.damage}</span>
            <span style={styles.derivedFormula}>(Body)</span>
          </div>
        </div>
      </div>
      

    </div>
  );
};

export default Step2Stats;
