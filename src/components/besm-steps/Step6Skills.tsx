import React, { useState } from 'react';
import { BesmCharacter, CharacterSkill } from '../../types/besm-character';

interface Step6SkillsProps {
  character: BesmCharacter;
  onCharacterChange: (updates: Partial<BesmCharacter>) => void;
}

// Common BESM skills
const commonSkills = [
  'Acrobatics', 'Acting', 'Animal Training', 'Archery', 'Art', 
  'Athletics', 'Biological Sciences', 'Burglary', 'Business', 'Climbing',
  'Computers', 'Cooking', 'Crafts', 'Cultural Arts', 'Demolitions',
  'Disguise', 'Driving', 'Electronics', 'Etiquette', 'Gaming',
  'Intimidation', 'Investigation', 'Languages', 'Law', 'Leadership',
  'Martial Arts', 'Mechanics', 'Medical', 'Military Sciences', 'Navigation',
  'Occult', 'Performing Arts', 'Piloting', 'Physical Sciences', 'Poisons',
  'Police Sciences', 'Riding', 'Seduction', 'Sleight of Hand', 'Social Sciences',
  'Stealth', 'Street Sense', 'Swimming', 'Weapons', 'Wilderness Tracking'
];

export const Step6Skills: React.FC<Step6SkillsProps> = ({
  character,
  onCharacterChange
}) => {
  const [newSkill, setNewSkill] = useState<CharacterSkill>({
    name: '',
    level: 1,
    cpCost: 1
  });
  const [customSkill, setCustomSkill] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const handleAddSkill = () => {
    if (!newSkill.name) return;
    
    const updatedSkills = [...character.skills, { ...newSkill }];
    
    onCharacterChange({
      skills: updatedSkills,
      availableCP: character.availableCP - newSkill.cpCost
    });
    
    // Reset form
    setNewSkill({
      name: '',
      level: 1,
      cpCost: 1
    });
    setCustomSkill('');
  };

  const handleRemoveSkill = (index: number) => {
    const skillToRemove = character.skills[index];
    const updatedSkills = character.skills.filter((_, i) => i !== index);
    
    onCharacterChange({
      skills: updatedSkills,
      availableCP: character.availableCP + skillToRemove.cpCost
    });
  };

  const handleSkillLevelChange = (index: number, newLevel: number) => {
    const updatedSkills = [...character.skills];
    const oldLevel = updatedSkills[index].level;
    const cpDifference = newLevel - oldLevel;
    
    updatedSkills[index] = {
      ...updatedSkills[index],
      level: newLevel,
      cpCost: newLevel // 1 CP per level
    };
    
    onCharacterChange({
      skills: updatedSkills,
      availableCP: character.availableCP - cpDifference
    });
  };

  const handleSkillSelect = (skillName: string) => {
    setNewSkill({
      name: skillName,
      level: 1,
      cpCost: 1
    });
    setCustomSkill('');
  };

  const handleCustomSkillChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCustomSkill(e.target.value);
    setNewSkill({
      name: e.target.value,
      level: 1,
      cpCost: 1
    });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleNewSkillLevelChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const level = parseInt(e.target.value);
    setNewSkill({
      ...newSkill,
      level,
      cpCost: level // 1 CP per level
    });
  };

  // Filter skills based on search term
  const filteredSkills = commonSkills.filter(skill => 
    skill.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculate total CP spent on skills
  const totalSkillCP = character.skills.reduce((total, skill) => total + skill.cpCost, 0);

  return (
    <div className="skills-step">
      <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>Character Skills</h2>
      
      <div className="skills-info">
        <p>
          Skills represent your character's training and expertise in various areas.
          Each skill level costs 1 Character Point.
        </p>
        <p className="cp-summary">
          Available CP: <strong>{character.availableCP}</strong> / 
          Total CP: <strong>{character.totalCP}</strong> / 
          Skills Cost: <strong>{totalSkillCP}</strong> CP
        </p>
      </div>
      
      <div className="add-skill-section">
        <h3 className="text-xl font-bold mb-2">Add a Skill</h3>
        
        <div className="skill-search">
          <input
            type="text"
            placeholder="Search skills..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="search-input"
          />
        </div>
        
        <div className="skill-selection">
          <div className="skill-list">
            {filteredSkills.map((skill, index) => (
              <div 
                key={index}
                className={`skill-item ${newSkill.name === skill ? 'selected' : ''}`}
                onClick={() => handleSkillSelect(skill)}
              >
                {skill}
              </div>
            ))}
          </div>
          
          <div className="custom-skill">
            <label>Or enter a custom skill:</label>
            <input
              type="text"
              value={customSkill}
              onChange={handleCustomSkillChange}
              placeholder="Enter custom skill name"
              className="custom-skill-input"
            />
          </div>
        </div>
        
        <div className="skill-level-selector">
          <label>Skill Level:</label>
          <input
            type="number"
            min="1"
            max="10"
            value={newSkill.level}
            onChange={handleNewSkillLevelChange}
            className="level-input"
          />
          <span className="skill-cost">Cost: {newSkill.cpCost} CP</span>
        </div>
        
        <button 
          className="add-skill-button"
          onClick={handleAddSkill}
          disabled={!newSkill.name || character.availableCP < newSkill.cpCost}
        >
          Add Skill
        </button>
      </div>
      
      <div className="selected-skills">
        <h3 className="text-xl font-bold mb-2">Selected Skills</h3>
        
        {character.skills.length === 0 ? (
          <div className="no-skills">
            <p>No skills selected yet. Choose skills from the list above.</p>
          </div>
        ) : (
          <div className="skills-table">
            <div className="skills-header">
              <div className="skill-name-header">Skill</div>
              <div className="skill-level-header">Level</div>
              <div className="skill-cost-header">CP Cost</div>
              <div className="skill-actions-header">Actions</div>
            </div>
            
            {character.skills.map((skill, index) => (
              <div key={index} className="skill-row">
                <div className="skill-name">
                  {skill.name}
                  {skill.specialization && <span className="specialization">({skill.specialization})</span>}
                </div>
                
                <div className="skill-level">
                  <button 
                    className="level-button decrease"
                    onClick={() => handleSkillLevelChange(index, Math.max(1, skill.level - 1))}
                    disabled={skill.level <= 1}
                  >
                    -
                  </button>
                  <span>{skill.level}</span>
                  <button 
                    className="level-button increase"
                    onClick={() => handleSkillLevelChange(index, skill.level + 1)}
                    disabled={character.availableCP < 1}
                  >
                    +
                  </button>
                </div>
                
                <div className="skill-cost">{skill.cpCost} CP</div>
                
                <div className="skill-actions">
                  <button 
                    className="remove-skill-button"
                    onClick={() => handleRemoveSkill(index)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      <div className="skills-guide">
        <h3 className="text-xl font-bold mb-2">Skills Guide</h3>
        <div className="guide-content">
          <p>In BESM 4th Edition, skills represent your character's training and expertise:</p>
          <ul>
            <li><strong>Level 1:</strong> Basic knowledge or training</li>
            <li><strong>Level 2-3:</strong> Professional level competence</li>
            <li><strong>Level 4-5:</strong> Expert level mastery</li>
            <li><strong>Level 6+:</strong> World-class expertise</li>
          </ul>
          <p>Each skill level costs 1 Character Point. Skills can be specialized for greater effectiveness in a specific area.</p>
        </div>
      </div>
      
      <style>{`
        .skills-step {
          max-width: 900px;
          margin: 0 auto;
        }
        
        .skills-info {
          background-color: #f8f9fa;
          border-radius: 8px;
          padding: 16px;
          margin-bottom: 24px;
        }
        
        .cp-summary {
          margin-top: 12px;
          padding: 8px;
          background-color: #e9f7fe;
          border-radius: 4px;
          font-size: 0.9rem;
        }
        
        .add-skill-section {
          background-color: #fff;
          border-radius: 8px;
          padding: 16px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          margin-bottom: 24px;
        }
        
        .search-input {
          width: 100%;
          padding: 8px 12px;
          border: 1px solid #ced4da;
          border-radius: 4px;
          font-size: 1rem;
          margin-bottom: 16px;
        }
        
        .skill-selection {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 16px;
          margin-bottom: 16px;
        }
        
        .skill-list {
          height: 200px;
          overflow-y: auto;
          border: 1px solid #ced4da;
          border-radius: 4px;
          padding: 8px;
        }
        
        .skill-item {
          padding: 6px 8px;
          cursor: pointer;
          border-radius: 4px;
          transition: background-color 0.2s;
        }
        
        .skill-item:hover {
          background-color: #f8f9fa;
        }
        
        .skill-item.selected {
          background-color: #e9f7fe;
          border-left: 3px solid #007bff;
        }
        
        .custom-skill {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        
        .custom-skill-input {
          padding: 8px 12px;
          border: 1px solid #ced4da;
          border-radius: 4px;
          font-size: 1rem;
        }
        
        .skill-level-selector {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 16px;
        }
        
        .level-input {
          width: 60px;
          padding: 4px 8px;
          border: 1px solid #ced4da;
          border-radius: 4px;
          text-align: center;
        }
        
        .skill-cost {
          font-weight: bold;
        }
        
        .add-skill-button {
          width: 100%;
          padding: 8px;
          background-color: #007bff;
          color: white;
          border: none;
          border-radius: 4px;
          font-weight: bold;
          cursor: pointer;
          transition: background-color 0.2s;
        }
        
        .add-skill-button:hover:not(:disabled) {
          background-color: #0069d9;
        }
        
        .add-skill-button:disabled {
          background-color: #6c757d;
          cursor: not-allowed;
        }
        
        .selected-skills {
          background-color: #fff;
          border-radius: 8px;
          padding: 16px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          margin-bottom: 24px;
        }
        
        .no-skills {
          padding: 16px;
          text-align: center;
          color: #6c757d;
        }
        
        .skills-table {
          width: 100%;
        }
        
        .skills-header {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 1fr;
          gap: 8px;
          padding: 8px 0;
          border-bottom: 2px solid #dee2e6;
          font-weight: bold;
          font-family: 'Comic Sans MS', 'Comic Sans', cursive;
        }
        
        .skill-row {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 1fr;
          gap: 8px;
          padding: 12px 0;
          border-bottom: 1px solid #e9ecef;
          align-items: center;
        }
        
        .skill-name {
          font-weight: bold;
          font-family: 'Comic Sans MS', 'Comic Sans', cursive;
        }
        
        .specialization {
          font-weight: normal;
          font-style: italic;
          margin-left: 4px;
          font-size: 0.9rem;
          color: #6c757d;
        }
        
        .skill-level {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        
        .level-button {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          border: none;
          background-color: #e9ecef;
          color: #495057;
          font-weight: bold;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0;
        }
        
        .level-button:hover:not(:disabled) {
          background-color: #dee2e6;
        }
        
        .level-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        
        .skill-cost {
          color: #6c757d;
        }
        
        .remove-skill-button {
          padding: 4px 8px;
          background-color: #dc3545;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 0.85rem;
        }
        
        .remove-skill-button:hover {
          background-color: #c82333;
        }
        
        .skills-guide {
          background-color: #f8f9fa;
          border-radius: 8px;
          padding: 16px;
        }
        
        .guide-content {
          background-color: #fff;
          border-radius: 4px;
          padding: 12px;
          font-size: 0.9rem;
        }
        
        .guide-content ul {
          padding-left: 20px;
          margin: 8px 0;
        }
        
        @media (max-width: 768px) {
          .skill-selection {
            grid-template-columns: 1fr;
          }
          
          .skills-header, .skill-row {
            grid-template-columns: 2fr 1fr 1fr;
          }
          
          .skill-actions-header {
            display: none;
          }
          
          .skill-actions {
            grid-column: 1 / -1;
            margin-top: 8px;
          }
        }
      `}</style>
    </div>
  );
};
