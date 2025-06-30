import React from 'react';
import { BesmCharacter } from '../../types/besm-character';

interface Step2StatsProps {
  character: BesmCharacter;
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
      backgroundColor: '#e9f7fe',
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
    const statCost = currentValue <= 12 ? currentValue * 2 : 24 + (currentValue - 12) * 4;
    
    // Get gradient colors based on stat type
    const getStatGradient = () => {
      switch (stat) {
        case 'body': return 'linear-gradient(135deg, #ff6b9d 0%, #ff8a80 100%)';
        case 'mind': return 'linear-gradient(135deg, #12c2e9 0%, #00bcd4 100%)';
        case 'soul': return 'linear-gradient(135deg, #c471ed 0%, #9c27b0 100%)';
        default: return 'linear-gradient(135deg, #ff6b9d 0%, #c471ed 100%)';
      }
    };
    
    return (
      <div className="stat-hexagon" style={{
        background: getStatGradient(),
        padding: '25px',
        borderRadius: '20px',
        color: 'white',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '15px'
        }}>
          <h3 className="stat-name" style={{ 
            fontSize: '1.4rem',
            margin: 0,
            textShadow: '0 2px 4px rgba(0,0,0,0.3)'
          }}>{label}</h3>
          <div className="stat-value" style={{
            background: 'rgba(255,255,255,0.2)',
            borderRadius: '50%',
            width: '50px',
            height: '50px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.8rem',
            fontWeight: '700',
            border: '2px solid rgba(255,255,255,0.3)'
          }}>{currentValue}</div>
        </div>
        
        <div style={{
          fontSize: '13px',
          lineHeight: '1.5',
          marginBottom: '20px',
          opacity: '0.95'
        }}>
          {description}
        </div>
        
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '20px',
          marginBottom: '15px'
        }}>
          <button 
            className="anime-button"
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              fontSize: '1.5rem',
              fontWeight: 'bold',
              background: currentValue <= 1 ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.9)',
              color: currentValue <= 1 ? 'rgba(255,255,255,0.5)' : '#2c3e50',
              border: '2px solid rgba(255,255,255,0.5)',
              cursor: currentValue <= 1 ? 'not-allowed' : 'pointer',
              padding: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            onClick={() => onStatChange(stat, Math.max(1, currentValue - 1))}
            disabled={currentValue <= 1}
          >
            −
          </button>
          
          <div style={{
            fontSize: '2rem',
            fontWeight: '700',
            fontFamily: 'Orbitron, sans-serif',
            textShadow: '0 2px 4px rgba(0,0,0,0.3)',
            minWidth: '60px',
            textAlign: 'center'
          }}>
            {currentValue}
          </div>
          
          <button 
            className="anime-button"
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              fontSize: '1.5rem',
              fontWeight: 'bold',
              background: currentValue >= 12 ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.9)',
              color: currentValue >= 12 ? 'rgba(255,255,255,0.5)' : '#2c3e50',
              border: '2px solid rgba(255,255,255,0.5)',
              cursor: currentValue >= 12 ? 'not-allowed' : 'pointer',
              padding: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            onClick={() => onStatChange(stat, Math.min(12, currentValue + 1))}
            disabled={currentValue >= 12}
          >
            +
          </button>
        </div>
        
        <div style={{
          textAlign: 'center',
          fontSize: '14px',
          fontWeight: '600',
          background: 'rgba(255,255,255,0.2)',
          padding: '10px',
          borderRadius: '10px',
          border: '1px solid rgba(255,255,255,0.3)'
        }}>
          <div>⚡ Cost: {statCost} CP</div>
          <div style={{ fontSize: '12px', opacity: '0.9', marginTop: '5px' }}>
            {currentValue <= 12 ? `${currentValue} × 2 CP` : `12 × 2 CP + ${currentValue - 12} × 4 CP`}
          </div>
        </div>
      </div>
    );
  };

  const calculateStatCost = (statValue: number) => {
    return statValue <= 12 ? statValue * 2 : 24 + (statValue - 12) * 4;
  };

  const totalStatCost = calculateStatCost(character.stats.body) + 
                        calculateStatCost(character.stats.mind) + 
                        calculateStatCost(character.stats.soul);

  return (
    <div className="manga-panel">
      <h2 className="panel-title">Power Awakening</h2>
      
      <div className="thought-bubble">
        Channel your inner strength! These three fundamental forces shape your character's destiny. Body governs physical prowess, Mind controls mental acuity, and Soul determines spiritual power. Each point invested unlocks greater potential!
      </div>
      
      <div className="stat-hexagon" style={{
        background: 'linear-gradient(135deg, #ff6b9d 0%, #c471ed 100%)',
        textAlign: 'center',
        padding: '20px',
        marginBottom: '25px'
      }}>
        <div className="stat-name">Character Points Status</div>
        <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: '15px' }}>
          <div>
            <div className="stat-value">{character.availableCP}</div>
            <div style={{ fontSize: '12px', opacity: '0.9' }}>Available</div>
          </div>
          <div>
            <div className="stat-value">{character.totalCP}</div>
            <div style={{ fontSize: '12px', opacity: '0.9' }}>Total</div>
          </div>
          <div>
            <div className="stat-value">{totalStatCost}</div>
            <div style={{ fontSize: '12px', opacity: '0.9' }}>Stats Cost</div>
          </div>
        </div>
      </div>
      
      <div className="stats-grid" style={{
        gridTemplateColumns: isDesktop ? 'repeat(3, minmax(0, 1fr))' : '1fr',
        gap: '25px',
        margin: '25px 0'
      }}>
        {renderStatControl(
          'body',
          '💪 Body',
          'Physical prowess, strength, agility, and overall physical fitness. The foundation of your warrior spirit!'
        )}
        
        {renderStatControl(
          'mind',
          '🧠 Mind',
          'Intelligence, perception, and mental acuity. The source of your tactical genius and mystical knowledge!'
        )}
        
        {renderStatControl(
          'soul',
          '✨ Soul',
          'Willpower, charisma, and spiritual strength. The wellspring of your inner power and determination!'
        )}
      </div>
      
      <div className="manga-panel" style={{
        background: 'linear-gradient(135deg, #f0f8ff 0%, #e8f4fd 100%)',
        border: '2px solid #12c2e9',
        borderRadius: '20px',
        padding: '25px'
      }}>
        <h3 className="panel-title" style={{ color: '#12c2e9', marginBottom: '20px' }}>⚡ Derived Combat Values</h3>
        <div className="stats-grid" style={{
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '15px'
        }}>
          <div className="stat-hexagon" style={{
            background: 'linear-gradient(135deg, #ff6b9d 0%, #ff8a80 100%)',
            padding: '15px',
            textAlign: 'center'
          }}>
            <div className="stat-name">Health Points</div>
            <div className="stat-value">{character.derivedValues.healthPoints}</div>
            <div style={{ fontSize: '11px', opacity: '0.9' }}>(Body × 10)</div>
          </div>
          
          <div className="stat-hexagon" style={{
            background: 'linear-gradient(135deg, #c471ed 0%, #9c27b0 100%)',
            padding: '15px',
            textAlign: 'center'
          }}>
            <div className="stat-name">Energy Points</div>
            <div className="stat-value">{character.derivedValues.energyPoints}</div>
            <div style={{ fontSize: '11px', opacity: '0.9' }}>(Soul × 10)</div>
          </div>
          
          <div className="stat-hexagon" style={{
            background: 'linear-gradient(135deg, #12c2e9 0%, #00bcd4 100%)',
            padding: '15px',
            textAlign: 'center'
          }}>
            <div className="stat-name">Attack Value</div>
            <div className="stat-value">{character.derivedValues.attackCombatValue}</div>
            <div style={{ fontSize: '11px', opacity: '0.9' }}>((Body + Mind) ÷ 2)</div>
          </div>
          
          <div className="stat-hexagon" style={{
            background: 'linear-gradient(135deg, #4caf50 0%, #8bc34a 100%)',
            padding: '15px',
            textAlign: 'center'
          }}>
            <div className="stat-name">Defense Value</div>
            <div className="stat-value">{character.derivedValues.defenseCombatValue}</div>
            <div style={{ fontSize: '11px', opacity: '0.9' }}>((Body + Soul) ÷ 2)</div>
          </div>
          
          <div className="stat-hexagon" style={{
            background: 'linear-gradient(135deg, #ff9800 0%, #ffc107 100%)',
            padding: '15px',
            textAlign: 'center'
          }}>
            <div className="stat-name">Damage Multiplier</div>
            <div className="stat-value">{character.derivedValues.damage}</div>
            <div style={{ fontSize: '11px', opacity: '0.9' }}>(Body)</div>
          </div>
        </div>
      </div>
      

    </div>
  );
};
