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
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    onCharacterChange({ [name]: value });
  };
  
  const handleCPChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newCP = parseInt(e.target.value);
    setCpValue(newCP);
    onCharacterPointsChange(newCP);
  };

  return (
    <div className="manga-panel">
      <h2 className="panel-title">Character Genesis</h2>
      
      <div className="thought-bubble">
        Every legendary character begins with a spark of inspiration. Define the essence of your anime hero - their name, their hidden identity, and the story that drives them forward!
      </div>
      
      <div style={{ 
        display: 'grid', 
        gap: '25px', 
        maxWidth: '700px',
        margin: '0 auto'
      }}>
        <div className="form-group">
          <label htmlFor="name">Character Name</label>
          <input
            type="text"
            id="name"
            name="name"
            value={character.name || ''}
            onChange={handleInputChange}
            placeholder="Enter your hero's legendary name..."
            className="sparkle-effect"
          />
        </div>

        <div className="form-group">
          <label htmlFor="identity">Secret Identity</label>
          <input
            type="text"
            id="identity"
            name="identity"
            value={character.identity || ''}
            onChange={handleInputChange}
            placeholder="Their hidden civilian persona..."
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Character Chronicle</label>
          <textarea
            id="description"
            name="description"
            value={character.description || ''}
            onChange={handleInputChange}
            placeholder="Weave the tale of your character's appearance, personality, dreams, and the events that shaped their destiny..."
            rows={5}
            style={{ resize: 'vertical' }}
          />
        </div>

        <div className="form-group">
          <label htmlFor="characterPoints">Power Level Classification</label>
          <select
            id="characterPoints"
            value={cpValue}
            onChange={handleCPChange}
            className="anime-button"
            style={{
              padding: '15px 20px',
              fontSize: '16px',
              fontWeight: '600'
            }}
          >
            <option value={125}>🌟 Heroic Tier (125 CP)</option>
            <option value={150}>⚡ Legendary Tier (150 CP)</option>
            <option value={175}>🔥 Epic Tier (175 CP)</option>
            <option value={200}>💫 Mythic Tier (200 CP)</option>
            <option value={250}>🌌 Godlike Tier (250 CP)</option>
          </select>
          
          <div className="manga-panel" style={{
            marginTop: '15px',
            background: 'linear-gradient(135deg, #f0f8ff 0%, #e8f4fd 100%)',
            border: '2px solid #ff6b9d',
            borderRadius: '15px',
            padding: '20px'
          }}>
            <h4 style={{ 
              fontSize: '1.1rem', 
              fontWeight: '700',
              marginBottom: '15px',
              color: '#2c3e50',
              fontFamily: 'Rajdhani, sans-serif'
            }}>
              ⚡ Power Classification Guide
            </h4>
            <div style={{ 
              display: 'grid', 
              gap: '8px',
              fontSize: '14px',
              lineHeight: '1.6'
            }}>
              <div><strong>🌟 Heroic:</strong> Street-level champions, skilled martial artists</div>
              <div><strong>⚡ Legendary:</strong> Superhuman abilities, elemental powers</div>
              <div><strong>🔥 Epic:</strong> Reality-bending powers, magical mastery</div>
              <div><strong>💫 Mythic:</strong> Cosmic forces, dimensional guardians</div>
              <div><strong>🌌 Godlike:</strong> Universe-shaping entities, omnipotent beings</div>
            </div>
          </div>
        </div>

        <div className="stat-hexagon" style={{
          background: 'linear-gradient(135deg, #12c2e9 0%, #c471ed 100%)',
          textAlign: 'center',
          padding: '25px'
        }}>
          <h3 className="stat-name">Character Points Allocation</h3>
          <div className="stat-value">{cpValue}</div>
          <p style={{ 
            fontSize: '13px', 
            opacity: '0.9',
            marginTop: '10px',
            lineHeight: '1.5'
          }}>
            These points will forge your character's Stats, Attributes, and legendary abilities across the creation journey!
          </p>
        </div>
      </div>
    </div>
  );
};
