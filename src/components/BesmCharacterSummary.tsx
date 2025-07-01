import React from 'react';
import { BesmCharacter } from '../types/besm-character';

interface BesmCharacterSummaryProps {
  character: BesmCharacter;
  className?: string;
}

export const BesmCharacterSummary: React.FC<BesmCharacterSummaryProps> = ({ character, className = '' }) => {
  return (
    <div className={`bg-white border border-gray-200 rounded-lg p-4 ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 mb-4" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>Character Summary</h3>
      <div className="space-y-3">
        <div>
          <span className="text-sm font-medium text-gray-600">Name:</span>
          <span className="ml-2 text-sm text-gray-900">{character.name || 'Unnamed Character'}</span>
        </div>
        <div>
          <span className="text-sm font-medium text-gray-600">Identity:</span>
          <span className="ml-2 text-sm text-gray-900">{character.identity || 'Unknown'}</span>
        </div>
        
        <div className="border-t border-gray-200 pt-3">
          <span className="text-sm font-medium text-gray-600">Stats:</span>
          <div className="grid grid-cols-3 gap-2 mt-1">
            <div className="text-sm">
              <span className="font-medium">Body:</span> {character.stats.body}
            </div>
            <div className="text-sm">
              <span className="font-medium">Mind:</span> {character.stats.mind}
            </div>
            <div className="text-sm">
              <span className="font-medium">Soul:</span> {character.stats.soul}
            </div>
          </div>
        </div>
        
        <div className="border-t border-gray-200 pt-3">
          <span className="text-sm font-medium text-gray-600">Derived Values:</span>
          <div className="grid grid-cols-2 gap-2 mt-1">
            <div className="text-sm">
              <span className="font-medium">Health Points:</span> {character.derivedValues?.healthPoints ?? 0}
            </div>
            <div className="text-sm">
              <span className="font-medium">Energy Points:</span> {character.derivedValues?.energyPoints ?? 0}
            </div>
            <div className="text-sm">
              <span className="font-medium">Attack CV:</span> {character.derivedValues?.attackCombatValue ?? 0}
            </div>
            <div className="text-sm">
              <span className="font-medium">Defense CV:</span> {character.derivedValues?.defenseCombatValue ?? 0}
            </div>
            <div className="text-sm">
              <span className="font-medium">Damage:</span> {character.derivedValues?.damage ?? 0}
            </div>
            <div className="text-sm">
              <span className="font-medium">Armor Rating:</span> {character.derivedValues?.armorRating ?? 0}
            </div>
          </div>
        </div>
        
        {character.characterClass && (
          <div className="border-t border-gray-200 pt-3">
            <span className="text-sm font-medium text-gray-600">Character Class:</span>
            <div className="text-sm mt-1">{character.characterClass.name}</div>
          </div>
        )}
        
        {character.attributes.length > 0 && (
          <div className="border-t border-gray-200 pt-3">
            <span className="text-sm font-medium text-gray-600">Attributes:</span>
            <ul className="list-disc list-inside mt-1">
              {character.attributes.map((attr, index) => (
                <li key={index} className="text-sm">
                  {attr.template.name} (Level {attr.level})
                </li>
              ))}
            </ul>
          </div>
        )}
        
        {character.defects.length > 0 && (
          <div className="border-t border-gray-200 pt-3">
            <span className="text-sm font-medium text-gray-600">Defects:</span>
            <ul className="list-disc list-inside mt-1">
              {character.defects.map((defect, index) => (
                <li key={index} className="text-sm">
                  {defect.template.name} (Rank {defect.rank})
                </li>
              ))}
            </ul>
          </div>
        )}
        
        {character.skills.length > 0 && (
          <div className="border-t border-gray-200 pt-3">
            <span className="text-sm font-medium text-gray-600">Skills:</span>
            <ul className="list-disc list-inside mt-1">
              {character.skills.map((skill, index) => (
                <li key={index} className="text-sm">
                  {skill.name} (Level {skill.level})
                  {skill.specialization && ` - ${skill.specialization}`}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
