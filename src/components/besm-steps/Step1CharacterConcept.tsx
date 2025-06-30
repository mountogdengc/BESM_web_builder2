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
            <option value="40">40 CP - Weak (Mundane)</option>
            <option value="60">60 CP - Below Average</option>
            <option value="80">80 CP - Average (Standard)</option>
            <option value="100">100 CP - Above Average</option>
            <option value="150">150 CP - Powerful</option>
            <option value="200">200 CP - Heroic</option>
            <option value="300">300 CP - Superheroic</option>
          </select>
          <p className="text-sm text-gray-600 mt-1">
            Select the total Character Points for your character. This determines how powerful your character will be.
          </p>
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
