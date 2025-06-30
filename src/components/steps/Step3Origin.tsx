import React from 'react';
import { Bot, Zap, Sparkles, AlignCenter as Alien, Cpu, Target, FlaskConical, Star } from 'lucide-react';
import { Character, Abilities } from '../../types/character';
import { ORIGINS, ABILITY_NAMES } from '../../data/gameData';
import { usePow } from '../PowEffect';

interface Step3OriginProps {
  character: Character;
  onOriginChange: (origin: typeof ORIGINS[0] | null, originBonusSelections?: Partial<Record<keyof Abilities, boolean>>) => void;
}

const originIcons = {
  artificial: Bot,
  birthright_legacy: Star,
  birthright_mutant: Zap,
  mystical: Sparkles,
  outsider: Alien,
  technological: Cpu,
  trained: Target,
  transformed: FlaskConical
};

export const Step3Origin: React.FC<Step3OriginProps> = ({
  character,
  onOriginChange
}) => {
  const pow = usePow();
  // POW! on field focus helper
  const powOnFocus = () => {
    if (Math.random() > 0.7) pow(['ZAP!', 'BOOM!', 'WOW!'][Math.floor(Math.random() * 3)]);
  };

  // Get current origin bonus selections
  const getOriginBonusSelections = (): Partial<Record<keyof Abilities, boolean>> => {
    if (!character.originBonusesUsed) return {};
    return character.originBonusesUsed;
  };

  const handleOriginBonusChange = (ability: keyof Abilities, selected: boolean) => {
    if (!character.origin) return;
    
    const currentSelections = getOriginBonusSelections();
    const newSelections = { ...currentSelections, [ability]: selected };
    
    // For Artificial origin, ensure only 2 FASE abilities are selected
    if (character.origin.id === 'artificial') {
      const faseAbilities = ['fighting', 'agility', 'strength', 'endurance'] as const;
      const selectedFase = faseAbilities.filter(a => newSelections[a] === true).length;
      
      if (selected && selectedFase > 2) {
        // Don't allow more than 2 selections
        return;
      }
    }
    
    onOriginChange(character.origin, newSelections);
  };

  const canSelectOriginBonus = (origin: typeof ORIGINS[0], ability: keyof Abilities) => {
    return origin.bonuses.some(bonus => {
      if (bonus.type !== 'ability') return false;
      
      // Check for specific ability bonuses
      if (bonus.value === ability) return true;
      
      // Check for group bonuses
      if (bonus.value === 'any_two_fase' && ['fighting', 'agility', 'strength', 'endurance'].includes(ability)) return true;
      if (bonus.value === 'any_faseripd') return true;
      if (bonus.value === 'reason_or_other' && (ability === 'reason' || ability === 'intuition')) return true;
      if (bonus.value === 'training_related' && ['fighting', 'agility', 'strength', 'endurance'].includes(ability)) return true;
      
      return false;
    });
  };

  const getOriginBonusText = (origin: typeof ORIGINS[0]) => {
    const abilityBonuses = origin.bonuses.filter(b => b.type === 'ability');
    if (abilityBonuses.length === 0) return null;
    
    return abilityBonuses.map(bonus => {
      switch (bonus.value) {
        case 'any_two_fase':
          return `Choose 2 FASE abilities for +${bonus.amount} rank each`;
        case 'any_faseripd':
          return `Choose any ability for +${bonus.amount} rank`;
        case 'reason_or_other':
          return `Choose Reason or Intuition for +${bonus.amount} rank`;
        case 'training_related':
          return `Choose any FASE ability for +${bonus.amount} rank`;
        case 'psyche':
          return `Automatic +${bonus.amount} rank to Psyche`;
        default:
          return `+${bonus.amount} rank to ${bonus.value}`;
      }
    });
  };

  const renderOriginBonusSelectors = (origin: typeof ORIGINS[0]) => {
    const abilityBonuses = origin.bonuses.filter(b => b.type === 'ability');
    if (abilityBonuses.length === 0) return null;
    
    // Check if this origin has selectable bonuses
    const hasSelectableBonuses = abilityBonuses.some(bonus => 
      ['any_two_fase', 'any_faseripd', 'reason_or_other', 'training_related'].includes(bonus.value)
    );
    
    if (!hasSelectableBonuses) return null;
    
    const currentSelections = getOriginBonusSelections();
    const abilities = Object.keys(ABILITY_NAMES) as (keyof Abilities)[];
    
    return (
      <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h5 className="text-sm font-semibold text-blue-800 mb-3">Select Ability Bonuses:</h5>
        
        <div className="grid grid-cols-2 gap-2">
          {abilities.map(ability => {
            const canSelect = canSelectOriginBonus(origin, ability);
            const isSelected = currentSelections[ability] === true;
            
            if (!canSelect) return null;
            
            // For Artificial origin, check if we can still select more FASE abilities
            let disabled = false;
            if (origin.id === 'artificial') {
              const faseAbilities = ['fighting', 'agility', 'strength', 'endurance'] as const;
              const selectedFase = faseAbilities.filter(a => currentSelections[a] === true).length;
              
              if (!isSelected && selectedFase >= 2 && faseAbilities.includes(ability as any)) {
                disabled = true;
              }
            }
            
            return (
              <label key={ability} className="form-group" style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: disabled ? 0.5 : 1, cursor: disabled ? 'not-allowed' : 'pointer', background: isSelected ? '#e0f7fa' : undefined, borderRadius: 8, padding: 4 }}>
                <input
                  type="checkbox"
                  checked={isSelected}
                  disabled={disabled}
                  onChange={(e) => handleOriginBonusChange(ability, e.target.checked)}
                  onFocus={powOnFocus}
                  style={{ marginRight: 8 }}
                />
                <span style={{ fontSize: 13, fontWeight: 500 }}>{ABILITY_NAMES[ability]}</span>
              </label>
            );
          })}
        </div>
        
        {origin.id === 'artificial' && (
          <div className="mt-2 text-xs text-blue-600">
            Select exactly 2 FASE abilities (Fighting, Agility, Strength, Endurance)
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      <div className="form-group" style={{ textAlign: 'center', marginBottom: 24 }}>
        <h2 className="panel-title">Choose Your Origin</h2>
        <div className="speech-bubble" style={{ margin: '0 auto', maxWidth: 700 }}>
          Origins determine where your character got their powers from. This is usually tied to their background and history. Each Origin provides certain advantages and disadvantages. HEROIC has several types of Origins for how your character came to be a superhero.
        </div>
      </div>

      <div className="form-group" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
        {ORIGINS.map((origin) => {
          const Icon = originIcons[origin.id as keyof typeof originIcons];
          const isSelected = character.origin?.id === origin.id;
          const bonusText = getOriginBonusText(origin);
          return (
            <button
              key={origin.id}
              type="button"
              className={`comic-button${isSelected ? ' action-burst' : ''}`}
              style={{ width: '100%', minHeight: 120, marginBottom: 8, borderColor: isSelected ? '#ff0000' : '#000', background: isSelected ? 'linear-gradient(90deg, #ffff00 0%, #ffa500 100%)' : undefined, color: isSelected ? '#000' : undefined, textAlign: 'center', padding: 24, borderRadius: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start' }}
              onClick={() => {
                onOriginChange(isSelected ? null : origin);
                pow(['POW!','ZAP!','WOW!'][Math.floor(Math.random()*3)]);
              }}
              onFocus={powOnFocus}
            >
              <span style={{ fontSize: 32, marginBottom: 8 }}><Icon /></span>
              <span
                style={{
                  fontWeight: 'bold',
                  fontSize: 26,
                  color: '#fff',
                  letterSpacing: 1,
                  textShadow: `
                    -2px -2px 0 #000,
                     2px -2px 0 #000,
                    -2px  2px 0 #000,
                     2px  2px 0 #000
                  `,
                  textAlign: 'center',
                  marginBottom: 8,
                }}
              >
                {origin.name.toUpperCase()}
              </span>
              <div
                style={{
                  fontSize: 15,
                  color: '#002060',
                  marginTop: 4,
                  fontWeight: 'bold',
                  letterSpacing: 1,
                  textShadow: `
                    -1px -1px 0 #fff,
                     1px -1px 0 #fff,
                    -1px  1px 0 #fff,
                     1px  1px 0 #fff,
                    -2px -2px 0 #000,
                     2px -2px 0 #000,
                    -2px  2px 0 #000,
                     2px  2px 0 #000
                  `,
                  textAlign: 'center',
                }}
              >
                {origin.description}
              </div>
              <div style={{ fontSize: 12, color: '#008000', marginTop: 8 }}>
                {bonusText && bonusText.map((text, idx) => <div key={idx}>+ {text}</div>)}
              </div>
            </button>
          );
        })}
      </div>

      {/* Origin Bonus Selectors - Only show if this origin is selected */}
      {character.origin && renderOriginBonusSelectors(character.origin)}

      <div className="speech-bubble" style={{ background: '#ffffe0', color: '#000', borderColor: '#ff0', marginTop: 32 }}>
        <strong>Important:</strong> You can only have one Power, Ability, or Secondary Ability at Campaign Rank +1 Rank. Choose your Origin bonuses wisely as they will affect your ability purchases in the next steps.
      </div>
    </div>
  );
};