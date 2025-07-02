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

  return (
    <div className="character-concept">
      <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>Character Concept</h2>
      
      <div className="form-section">
        <div className="form-group">
          <label htmlFor="name" className="form-label">Character Name</label>
          <input
            type="text"
            id="name"
            name="name"
            value={character.name}
            onChange={handleInputChange}
            className="form-input"
            placeholder="Enter character name"
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="identity" className="form-label">Identity / Alias</label>
          <input
            type="text"
            id="identity"
            name="identity"
            value={character.identity}
            onChange={handleInputChange}
            className="form-input"
            placeholder="Enter character identity or alias"
          />
        </div>
      </div>
      
      <div className="form-section">
        <div className="form-group">
          <label htmlFor="description" className="form-label">Character Description</label>
          <textarea
            id="description"
            name="description"
            value={character.description}
            onChange={handleInputChange}
            className="form-textarea"
            placeholder="Describe your character's concept, personality, and background"
            rows={5}
          />
        </div>
      </div>
      
      <div className="form-section">
        <div className="form-group">
          <label htmlFor="cp" className="form-label">Character Points (CP)</label>
          <select
            id="cp"
            value={cpValue}
            onChange={handleCPChange}
            className="form-select"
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
          <p className="text-sm text-gray-600 mt-1">
            Select the total Character Points for your character. This determines how powerful your character will be.
          </p>
          
          <div className="mt-4 p-4 bg-blue-50 rounded-md">
            <h4 className="font-bold mb-2">Power Level: {currentBenchmark.powerLevel}</h4>
            <p className="text-sm">Suggested Max Stat: {currentBenchmark.maxStat}</p>
            
            <div className="mt-3">
              <button 
                onClick={() => setShowBenchmarks(!showBenchmarks)}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                {showBenchmarks ? '▼ Hide' : '▶ Show'} All Benchmarks
              </button>
              
              {showBenchmarks && (
                <div className="mt-2 overflow-x-auto">
                  <table className="min-w-full bg-white text-sm">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="p-2 text-left">Power Level</th>
                        <th className="p-2">CP</th>
                        <th className="p-2">Max Stat</th>
                        <th className="p-2">Attribute Levels</th>
                        <th className="p-2">Combat Values</th>
                        <th className="p-2">HP/EP</th>
                        <th className="p-2">Damage Multiplier</th>
                      </tr>
                    </thead>
                    <tbody>
                      {benchmarks.map((b, i) => (
                        <tr key={i} className={`border-t ${b.powerLevel === currentBenchmark.powerLevel ? 'bg-blue-50' : ''}`}>
                          <td className="p-2">{b.powerLevel}</td>
                          <td className="p-2 text-center">{b.maxCP === Infinity ? `${b.minCP}+` : `${b.minCP}-${b.maxCP}`}</td>
                          <td className="p-2 text-center">{b.maxStat}</td>
                          <td className="p-2 text-center">{b.attributeLevels}</td>
                          <td className="p-2 text-center">{b.combatValues}</td>
                          <td className="p-2 text-center">{b.hpEp}</td>
                          <td className="p-2 text-center">{b.damageMultiplier}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            
            <div className="mt-4 pt-3 border-t">
              <h4 className="font-bold mb-2">Earned CP</h4>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  className="flex-1 p-2 border rounded"
                  value={cpInput}
                  onChange={(e) => setCpInput(e.target.value)}
                  placeholder="Add earned CP"
                  min="1"
                />
                <button
                  onClick={handleAddCP}
                  className="px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-gray-300"
                  disabled={!cpInput || isNaN(parseInt(cpInput, 10))}
                >
                  Add CP
                </button>
              </div>
              <div className="mt-2 text-sm">
                <p>Starting CP: {cpValue}</p>
                <p>Earned CP: {earnedCP}</p>
                <p className="font-bold">Total CP: {cpValue + earnedCP}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="form-section">
        <h3 className="text-xl font-bold mb-2" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>BESM Character Creation Guide</h3>
        <div className="guide-box">
          <p><strong>Character Points (CP)</strong> are the currency used to build your character in BESM 4th Edition.</p>
          <ul className="list-disc pl-5 mt-2">
            <li>Stats (Body, Mind, Soul) cost 3 CP per level</li>
            <li>Attributes (positive traits) cost CP based on their level</li>
            <li>Defects (negative traits) give you back CP</li>
            <li>Skills cost 1 CP per level</li>
          </ul>
          <p className="mt-2">Start by defining your character concept, then allocate CP to stats, attributes, and skills in the following steps.</p>
        </div>
      </div>
      
      <style>
        {`
        .character-concept {
          max-width: 800px;
          margin: 0 auto;
        }
        
        .form-section {
          margin-bottom: 24px;
          background-color: #f8f9fa;
          border-radius: 8px;
          padding: 16px;
        }
        
        .form-group {
          margin-bottom: 16px;
        }
        
        .form-label {
          display: block;
          margin-bottom: 8px;
          font-weight: 600;
          font-family: 'Trebuchet MS', 'Lucida Sans Unicode', 'Lucida Grande', 'Lucida Sans', Arial, sans-serif;
        }
        
        .form-input, .form-textarea, .form-select {
          width: 100%;
          padding: 8px 12px;
          border: 1px solid #ced4da;
          border-radius: 4px;
          font-size: 1rem;
          font-family: 'Trebuchet MS', 'Lucida Sans Unicode', 'Lucida Grande', 'Lucida Sans', Arial, sans-serif;
        }
        
        .form-textarea {
          resize: vertical;
        }
        
        .guide-box {
          background-color: #e9f7fe;
          border-left: 4px solid #3498db;
          padding: 12px;
          border-radius: 4px;
          font-family: 'Trebuchet MS', 'Lucida Sans Unicode', 'Lucida Grande', 'Lucida Sans', Arial, sans-serif;
        }
        `}
      </style>
    </div>
  );
};
