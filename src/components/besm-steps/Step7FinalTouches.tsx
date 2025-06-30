import React, { useState } from 'react';
import { BesmCharacter } from '../../types/besm-character';

interface Step7FinalTouchesProps {
  character: BesmCharacter;
  onCharacterChange: (updates: Partial<BesmCharacter>) => void;
  onExport: () => void;
  onReset?: () => void;
}

export const Step7FinalTouches: React.FC<Step7FinalTouchesProps> = ({
  character,
  onCharacterChange,
  onExport,
  onReset
}) => {
  const [notes, setNotes] = useState(character.notes || '');
  const [appearance, setAppearance] = useState(character.appearance || '');
  const [background, setBackground] = useState(character.background || '');
  const [personality, setPersonality] = useState(character.personality || '');
  
  const handleSaveChanges = () => {
    onCharacterChange({
      notes,
      appearance,
      background,
      personality
    });
  };

  // Calculate derived values for display
  const healthPoints = character.derivedValues.healthPoints;
  const energyPoints = character.derivedValues.energyPoints;
  const attackCombat = character.derivedValues.attackCombatValue;
  const defenseCombat = character.derivedValues.defenseCombatValue;
  
  // Calculate total CP spent
  const statsCost = (character.stats.body + character.stats.mind + character.stats.soul - 3) * 3; // 3 CP per stat level, starting from 1 each
  const attributesCost = character.attributes.reduce((total, attr) => total + attr.cpCost, 0);
  const defectsCost = character.defects.reduce((total, defect) => total - defect.cpRefund, 0); // Defects give CP back
  const skillsCost = character.skills.reduce((total, skill) => total + skill.cpCost, 0);
  
  return (
    <div className="final-touches-step">
      <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>Final Touches</h2>
      
      <div className="character-summary">
        <div className="character-header">
          <div className="character-identity">
            <h3 className="character-name" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>{character.name || 'Unnamed Character'}</h3>
            <div className="character-identity-text">{character.identity || 'No identity set'}</div>
          </div>
          
          <div className="character-cp">
            <div className="cp-total">Total CP: {character.totalCP}</div>
            <div className="cp-spent">Spent CP: {character.totalCP - character.availableCP}</div>
            <div className="cp-available">Available CP: {character.availableCP}</div>
          </div>
        </div>
        
        <div className="character-stats-section">
          <h4 className="section-title" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>Stats & Derived Values</h4>
          
          <div className="stats-grid">
            <div className="stat-box">
              <div className="stat-name">Body</div>
              <div className="stat-value">{character.stats.body}</div>
            </div>
            <div className="stat-box">
              <div className="stat-name">Mind</div>
              <div className="stat-value">{character.stats.mind}</div>
            </div>
            <div className="stat-box">
              <div className="stat-name">Soul</div>
              <div className="stat-value">{character.stats.soul}</div>
            </div>
            
            <div className="stat-box">
              <div className="stat-name">Health Points</div>
              <div className="stat-value">{healthPoints}</div>
            </div>
            <div className="stat-box">
              <div className="stat-name">Energy Points</div>
              <div className="stat-value">{energyPoints}</div>
            </div>
            <div className="stat-box">
              <div className="stat-name">Attack Combat</div>
              <div className="stat-value">{attackCombat}</div>
            </div>
            <div className="stat-box">
              <div className="stat-name">Defense Combat</div>
              <div className="stat-value">{defenseCombat}</div>
            </div>
          </div>
        </div>
        
        <div className="character-cp-breakdown">
          <h4 className="section-title" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>Character Points Breakdown</h4>
          
          <div className="cp-breakdown-table">
            <div className="cp-row">
              <div className="cp-category">Stats</div>
              <div className="cp-amount">{statsCost} CP</div>
            </div>
            <div className="cp-row">
              <div className="cp-category">Attributes</div>
              <div className="cp-amount">{attributesCost} CP</div>
            </div>
            <div className="cp-row">
              <div className="cp-category">Defects</div>
              <div className="cp-amount">-{Math.abs(defectsCost)} CP</div>
            </div>
            <div className="cp-row">
              <div className="cp-category">Skills</div>
              <div className="cp-amount">{skillsCost} CP</div>
            </div>
            <div className="cp-row total">
              <div className="cp-category">Total Spent</div>
              <div className="cp-amount">{character.totalCP - character.availableCP} CP</div>
            </div>
            <div className="cp-row remaining">
              <div className="cp-category">Remaining</div>
              <div className="cp-amount">{character.availableCP} CP</div>
            </div>
          </div>
        </div>
        
        <div className="character-lists">
          <div className="attributes-section">
            <h4 className="section-title" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>Attributes</h4>
            {character.attributes.length === 0 ? (
              <div className="empty-list">No attributes selected</div>
            ) : (
              <ul className="attributes-list">
                {character.attributes.map((attr, index) => (
                  <li key={index} className="attribute-item">
                    <span className="item-name">{attr.template.name}</span>
                    <span className="item-level">Level {attr.level}</span>
                    <span className="item-cost">{attr.cpCost} CP</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          
          <div className="defects-section">
            <h4 className="section-title" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>Defects</h4>
            {character.defects.length === 0 ? (
              <div className="empty-list">No defects selected</div>
            ) : (
              <ul className="defects-list">
                {character.defects.map((defect, index) => (
                  <li key={index} className="defect-item">
                    <span className="item-name">{defect.template.name}</span>
                    <span className="item-level">Rank {defect.rank}</span>
                    <span className="item-refund">-{defect.cpRefund} CP</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          
          <div className="skills-section">
            <h4 className="section-title" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>Skills</h4>
            {character.skills.length === 0 ? (
              <div className="empty-list">No skills selected</div>
            ) : (
              <ul className="skills-list">
                {character.skills.map((skill, index) => (
                  <li key={index} className="skill-item">
                    <span className="item-name">{skill.name}</span>
                    <span className="item-level">Level {skill.level}</span>
                    <span className="item-cost">{skill.cpCost} CP</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
      
      <div className="character-details">
        <h4 className="section-title" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>Character Details</h4>
        
        <div className="details-grid">
          <div className="detail-section">
            <label className="detail-label">Appearance</label>
            <textarea
              className="detail-textarea"
              value={appearance}
              onChange={(e) => setAppearance(e.target.value)}
              placeholder="Describe your character's physical appearance..."
            />
          </div>
          
          <div className="detail-section">
            <label className="detail-label">Personality</label>
            <textarea
              className="detail-textarea"
              value={personality}
              onChange={(e) => setPersonality(e.target.value)}
              placeholder="Describe your character's personality traits..."
            />
          </div>
          
          <div className="detail-section">
            <label className="detail-label">Background</label>
            <textarea
              className="detail-textarea"
              value={background}
              onChange={(e) => setBackground(e.target.value)}
              placeholder="Describe your character's history and background..."
            />
          </div>
          
          <div className="detail-section">
            <label className="detail-label">Notes</label>
            <textarea
              className="detail-textarea"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Additional notes about your character..."
            />
          </div>
        </div>
        
        <div className="save-changes">
          <button 
            className="save-button"
            onClick={handleSaveChanges}
          >
            Save Details
          </button>
        </div>
      </div>
      
      <div className="export-section">
        <h4 className="section-title" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>Export Character</h4>
        <p className="export-info">
          Your character is complete! You can now export your character sheet for use in your BESM 4th Edition game.
        </p>
        
        <div className="export-buttons">
          <button 
            className="export-button"
            onClick={onExport}
          >
            Export Character Sheet
          </button>
          
          {onReset && (
            <button
              onClick={onReset}
              className="reset-button"
              style={{
                marginLeft: '12px',
                padding: '12px 24px',
                backgroundColor: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                fontWeight: 'bold',
                fontSize: '1.1rem',
                cursor: 'pointer',
                transition: 'background-color 0.2s'
              }}
            >
              Reset Character
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
