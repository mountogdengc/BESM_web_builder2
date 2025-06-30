import React from 'react';
import { Character } from '../types/character';
import { BesmCharacter } from '../types/besm-character';
import { ABILITY_NAMES } from '../data/gameData';

interface CharacterSummaryProps {
  character: Character | BesmCharacter;
  className?: string;
}

export const CharacterSummary: React.FC<CharacterSummaryProps> = ({ character, className = '' }) => {
  return (
    <div className={`bg-white border border-gray-200 rounded-lg p-4 ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Character Summary</h3>
      <div className="space-y-3">
        <div>
          <span className="text-sm font-medium text-gray-600">Name:</span>
          <span className="ml-2 text-sm text-gray-900">{character.name || 'Unnamed Hero'}</span>
        </div>
        <div>
          <span className="text-sm font-medium text-gray-600">Real Name:</span>
          <span className="ml-2 text-sm text-gray-900">{character.identity || 'Unknown'}</span>
        </div>
        <div>
          <span className="text-sm font-medium text-gray-600">Campaign:</span>
          <span className="ml-2 text-sm text-gray-900 capitalize">{character.campaignRank}</span>
        </div>
        {character.origin && (
          <div>
            <span className="text-sm font-medium text-gray-600">Origin:</span>
            <span className="ml-2 text-sm text-gray-900">{character.origin.name}</span>
          </div>
        )}
        <div>
          <h4 className="text-sm font-medium text-gray-600 mb-2">Abilities:</h4>
          <div className="grid grid-cols-2 gap-1 text-xs">
            {Object.entries(character.abilities).map(([key, value]) => (
              <div key={key} className="flex justify-between">
                <span className="text-gray-600">{ABILITY_NAMES[key as keyof typeof ABILITY_NAMES].slice(0, 3)}:</span>
                <span className="font-medium text-gray-900">{value}</span>
              </div>
            ))}
          </div>
        </div>
        {character.powers.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-600 mb-1">Powers:</h4>
            <div className="space-y-1">
              {character.powers.map((power, index) => (
                <div key={index} className="text-xs text-gray-700">
                  {power.name} ({power.rank})
                </div>
              ))}
            </div>
          </div>
        )}
        {character.stunts.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-600 mb-1">Stunts:</h4>
            <div className="space-y-1">
              {character.stunts.map((stunt, index) => (
                <div key={index} className="text-xs text-gray-700">
                  {stunt.name} ({stunt.featSuccesses}/10) - {stunt.associatedPower}
                </div>
              ))}
            </div>
          </div>
        )}
        {character.talents.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-600 mb-1">Talents:</h4>
            <div className="flex flex-wrap gap-1">
              {character.talents.map((talent, index) => (
                <span key={index} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                  {talent.name}
                </span>
              ))}
            </div>
          </div>
        )}
        {character.contacts.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-600 mb-1">Contacts:</h4>
            <div className="space-y-1">
              {character.contacts.map((contact, index) => (
                <div key={index} className="text-xs text-gray-700">
                  {contact.name} {contact.identity === 'secret' ? '(S)' : contact.identity === 'heroic' ? '(H)' : ''}
                </div>
              ))}
            </div>
          </div>
        )}
        {character.calling && (
          <div>
            <span className="text-sm font-medium text-gray-600">Calling:</span>
            <span className="ml-2 text-xs text-gray-900">{character.calling.split(' - ')[0]}</span>
          </div>
        )}
      </div>
    </div>
  );
};