import React, { useState } from 'react';
import { Abilities, Character, RankPool } from '../../types/character';
import { ABILITY_NAMES, RANK_VALUES } from '../../data/gameData';
import { usePow } from '../PowEffect';

interface Step4AbilitiesProps {
  character: Character;
  onAbilityChange: (ability: keyof Abilities, rank: string) => void;
  canSpendRank: (rank: keyof RankPool, amount?: number) => boolean;
  canUseAboveLimitRank: (rank: string) => boolean;
  isAboveCampaignLimit: (rank: string) => boolean;
  useAboveLimitRank: () => void;
  freeAboveLimitRank: () => void;
  getAvailableAbilityRanks?: (ability: keyof Abilities) => string[];
  hasOriginBonus?: (ability: keyof Abilities) => boolean;
}

export const Step4Abilities: React.FC<Step4AbilitiesProps> = ({
  character,
  onAbilityChange,
  canSpendRank,
  canUseAboveLimitRank,
  isAboveCampaignLimit,
  useAboveLimitRank,
  freeAboveLimitRank,
  getAvailableAbilityRanks,
  hasOriginBonus
}) => {
  const pow = usePow();
  const abilities = Object.entries(ABILITY_NAMES) as [keyof Abilities, string][];

  // Group abilities
  const physicalAbilities: [keyof Abilities, string][] = abilities.filter(([k]) => ['fighting','agility','strength','endurance'].includes(k));
  const mentalAbilities: [keyof Abilities, string][] = abilities.filter(([k]) => ['reason','intuition','psyche','dynamic'].includes(k));

  const handleAbilityChange = (ability: keyof Abilities, newRank: string) => {
    const currentRank = character.abilities[ability];
    
    // Special handling for AI Psyche - cannot be changed from 0
    if (character.origin?.id === 'artificial' && ability === 'psyche' && newRank !== '0') {
      return; // Prevent changing AI Psyche from 0
    }
    
    // Check if we're changing from/to above campaign limit
    const wasAboveLimit = isAboveCampaignLimit(currentRank);
    const willBeAboveLimit = isAboveCampaignLimit(newRank);
    
    // If moving to above limit, check if allowed
    if (willBeAboveLimit && !canUseAboveLimitRank(newRank)) {
      return; // Can't use above limit rank
    }
    
    // Check if we can use this rank (either have it available or can use origin bonus)
    const canUseRank = newRank === 'TY06' || 
                      newRank === '0' || // Allow 0 for AI Psyche
                      canSpendRank(newRank as keyof RankPool) || 
                      (hasOriginBonus && hasOriginBonus(ability) && canUseOriginBonus(ability, newRank));
    
    if (!canUseRank) {
      return; // Can't use this rank
    }
    
    // Update above-limit tracking
    if (wasAboveLimit && !willBeAboveLimit) {
      freeAboveLimitRank();
    } else if (!wasAboveLimit && willBeAboveLimit) {
      useAboveLimitRank();
    }
    
    onAbilityChange(ability, newRank);
  };

  // Check if we can use origin bonus for a specific ability and rank
  const canUseOriginBonus = (ability: keyof Abilities, targetRank: string) => {
    if (!character.origin || !hasOriginBonus || !hasOriginBonus(ability)) return false;
    
    const currentRank = character.abilities[ability];
    const currentIndex = RANK_VALUES.indexOf(currentRank);
    const targetIndex = RANK_VALUES.indexOf(targetRank);
    
    // Check if target rank is exactly +1 from current
    if (targetIndex !== currentIndex + 1) return false;
    
    // Check origin bonus availability
    const bonus = character.origin.bonuses.find(b => {
      if (b.type !== 'ability') return false;
      
      if (b.value === ability) return true;
      
      if (b.value === 'any_two_fase' && ['fighting', 'agility', 'strength', 'endurance'].includes(ability)) {
        const usedBonuses = character.originBonusesUsed || {};
        const faseUsed = ['fighting', 'agility', 'strength', 'endurance'].filter(a => usedBonuses[a as keyof typeof usedBonuses]).length;
        const isUsed = usedBonuses[ability as keyof typeof usedBonuses];
        return !isUsed && faseUsed < 2;
      }
      
      if (b.value === 'any_faseripd') {
        const usedBonuses = character.originBonusesUsed || {};
        return !usedBonuses[ability as keyof typeof usedBonuses];
      }
      
      if (b.value === 'reason_or_other' && (ability === 'reason' || ability === 'intuition')) {
        const usedBonuses = character.originBonusesUsed || {};
        return !usedBonuses[ability as keyof typeof usedBonuses];
      }
      
      if (b.value === 'training_related' && ['fighting', 'agility', 'strength', 'endurance'].includes(ability)) {
        const usedBonuses = character.originBonusesUsed || {};
        return !usedBonuses[ability as keyof typeof usedBonuses];
      }
      
      return false;
    });
    
    return !!bonus;
  };

  // Check if a rank would use origin bonus for display purposes
  const wouldUseOriginBonus = (ability: keyof Abilities, rank: string) => {
    if (!hasOriginBonus || !hasOriginBonus(ability)) return false;
    
    const currentRank = character.abilities[ability];
    const currentIndex = RANK_VALUES.indexOf(currentRank);
    const rankIndex = RANK_VALUES.indexOf(rank);
    
    // Check if this rank is exactly +1 from current and we can't afford it normally
    return rankIndex === currentIndex + 1 && 
           !canSpendRank(rank as keyof RankPool) &&
           canUseOriginBonus(ability, rank);
  };

  const getAbilityDescription = (ability: keyof Abilities) => {
    const descriptions: Record<keyof Abilities, string> = {
      fighting: 'Hand-to-hand combat skill and martial prowess',
      agility: 'Speed, reflexes, and nimbleness',
      strength: 'Physical power and muscle',
      endurance: 'Stamina, constitution, and toughness',
      reason: 'Logic, deduction, and analytical thinking',
      intuition: 'Awareness, perception, and gut instincts',
      psyche: 'Mental strength, willpower, and psychic resistance',
      dynamic: 'Force of personality, persuasiveness, charisma, personal magnetism, and leadership ability'
    };
    
    // Special description for AI Psyche
    if (character.origin?.id === 'artificial' && ability === 'psyche') {
      return 'Artificial Intelligences have no psychic abilities or mental vulnerabilities (always 0)';
    }
    
    return descriptions[ability];
  };

  const getAvailableRanks = (ability: keyof Abilities) => {
    // Use the new function if available, otherwise fall back to the old logic
    if (getAvailableAbilityRanks) {
      return getAvailableAbilityRanks(ability);
    }
    
    // Special handling for AI Psyche
    if (character.origin?.id === 'artificial' && ability === 'psyche') {
      return ['0'];
    }
    
    const currentRank = character.abilities[ability];
    const baseRanks = RANK_VALUES.filter(rank => {
      if (rank === 'TY06') return true;
      if (rank === currentRank) return true;
      
      // Check if this rank is above campaign limit
      if (isAboveCampaignLimit(rank)) {
        return canUseAboveLimitRank(rank);
      }
      
      return canSpendRank(rank as keyof RankPool);
    });

    // Add origin bonus ranks if available
    if (hasOriginBonus && hasOriginBonus(ability)) {
      const currentIndex = RANK_VALUES.indexOf(currentRank);
      const bonusRank = RANK_VALUES[currentIndex + 1];
      
      if (bonusRank && !baseRanks.includes(bonusRank) && canUseOriginBonus(ability, bonusRank)) {
        baseRanks.push(bonusRank);
      }
    }

    return baseRanks.sort((a, b) => RANK_VALUES.indexOf(a) - RANK_VALUES.indexOf(b));
  };

  const getOriginBonusText = (ability: keyof Abilities) => {
    if (!character.origin || !hasOriginBonus) return null;
    
    // AI characters cannot have Psyche bonuses
    if (character.origin.id === 'artificial' && ability === 'psyche') return null;
    
    const bonus = character.origin.bonuses.find(b => {
      if (b.type !== 'ability') return false;
      
      // Check for specific ability bonuses
      if (b.value === ability) return true;
      
      // Check for group bonuses
      if (b.value === 'any_two_fase' && ['fighting', 'agility', 'strength', 'endurance'].includes(ability)) return true;
      if (b.value === 'any_faseripd') return true;
      if (b.value === 'reason_or_other' && (ability === 'reason' || ability === 'intuition')) return true;
      if (b.value === 'training_related' && ['fighting', 'agility', 'strength', 'endurance'].includes(ability)) return true;
      
      return false;
    });

    if (!bonus) return null;

    // Return appropriate text based on bonus type
    if (bonus.value === ability) {
      return `+${bonus.amount} Rank from ${character.origin.name}`;
    } else if (bonus.value === 'any_two_fase') {
      const usedBonuses = character.originBonusesUsed || {};
      const faseUsed = ['fighting', 'agility', 'strength', 'endurance'].filter(a => usedBonuses[a as keyof typeof usedBonuses]).length;
      const isUsed = usedBonuses[ability as keyof typeof usedBonuses];
      
      if (isUsed) {
        return `+${bonus.amount} Rank from ${character.origin.name}`;
      } else if (faseUsed < 2) {
        return `Can get +${bonus.amount} Rank from ${character.origin.name}`;
      } else {
        return null; // Don't show if limit reached
      }
    } else if (bonus.value === 'any_faseripd') {
      const usedBonuses = character.originBonusesUsed || {};
      const isUsed = usedBonuses[ability as keyof typeof usedBonuses];
      return isUsed ? 
        `+${bonus.amount} Rank from ${character.origin.name}` :
        `Can get +${bonus.amount} Rank from ${character.origin.name}`;
    } else if (bonus.value === 'reason_or_other') {
      const usedBonuses = character.originBonusesUsed || {};
      const isUsed = usedBonuses[ability as keyof typeof usedBonuses];
      return isUsed ? 
        `+${bonus.amount} Rank from ${character.origin.name}` :
        `Can get +${bonus.amount} Rank from ${character.origin.name}`;
    } else if (bonus.value === 'training_related') {
      const usedBonuses = character.originBonusesUsed || {};
      const isUsed = usedBonuses[ability as keyof typeof usedBonuses];
      return isUsed ? 
        `+${bonus.amount} Rank from ${character.origin.name}` :
        `Can get +${bonus.amount} Rank from ${character.origin.name}`;
    }

    return null;
  };

  const isOriginBonusUsed = (ability: keyof Abilities) => {
    if (!character.originBonusesUsed) return false;
    return character.originBonusesUsed[ability];
  };

  const getRankDisplayText = (rank: string, ability: keyof Abilities) => {
    const isAboveLimit = isAboveCampaignLimit(rank);
    const usesOriginBonus = wouldUseOriginBonus(ability, rank);
    
    let displayText = rank;
    if (isAboveLimit) displayText += ' (+1RS)';
    if (usesOriginBonus) displayText += ' (Origin Bonus)';
    
    return displayText;
  };

  // Benchmarks data for each ability
  const BENCHMARKS: Record<keyof Abilities, { rank: string; description: string }[]> = {
    fighting: [
      { rank: 'FE02', description: 'No training or aptitude' },
      { rank: 'PR04', description: 'Normal human competence' },
      { rank: 'TY06', description: 'Minimal training or natural aptitude' },
      { rank: 'GD10', description: 'Some formal training' },
      { rank: 'EX20', description: 'Regular formal training' },
      { rank: 'RM30', description: 'Superior talent' },
      { rank: 'IN40', description: 'Superior talent with training' },
      { rank: 'AM50', description: 'Maximum human potential' },
      { rank: 'MG75', description: 'Superhuman' },
      { rank: 'UN100', description: 'Superhuman with intense training' },
    ],
    agility: [
      { rank: 'FE02', description: 'Physically limited' },
      { rank: 'PR04', description: 'Clumsy, inaccurate' },
      { rank: 'TY06', description: 'Normal human reactions' },
      { rank: 'GD10', description: 'Some training in dexterity and/or accuracy' },
      { rank: 'EX20', description: 'Intensive training in dexterity and/or accuracy' },
      { rank: 'RM30', description: 'Olympic/Professional athlete' },
      { rank: 'IN40', description: 'Olympic gymnast, maximum human potential' },
      { rank: 'AM50', description: 'Superhuman' },
      { rank: 'MG75', description: 'Superhuman with intense training' },
      { rank: 'UN100', description: 'Reactions in a flash, rarely misses' },
    ],
    strength: [
      { rank: 'FE02', description: 'Able to lift up to 50 lbs/23 kg' },
      { rank: 'PR04', description: 'Able to lift up to 100 lbs/45 kg' },
      { rank: 'TY06', description: 'Able to lift up to 200 lbs/91 kg' },
      { rank: 'GD10', description: 'Able to lift up to 400 lbs/181 kg' },
      { rank: 'EX20', description: 'Able to lift up to 800 lbs/363 kg, Human Limit' },
      { rank: 'RM30', description: 'Able to lift up to 1 ton (2000 lbs/907 kg)' },
      { rank: 'IN40', description: 'Able to lift up to 10 tons (20,000 lbs/9,072 kg)' },
      { rank: 'AM50', description: 'Able to lift up to 50 tons (50,000 lbs/22,579 kg)' },
      { rank: 'MG75', description: 'Able to lift up to 80 tons (80,000 lbs/26,287 kg)' },
      { rank: 'UN100', description: 'Able to lift up to 100 tons (100,000 lbs/45,340 kg)' },
    ],
    endurance: [
      { rank: 'FE02', description: 'Reduced or impaired facility' },
      { rank: 'PR04', description: 'Minimal innate fitness or exercise' },
      { rank: 'TY06', description: 'Occasional exercise' },
      { rank: 'GD10', description: 'Moderate exercise' },
      { rank: 'EX20', description: 'Regular exercise' },
      { rank: 'RM30', description: 'Intensive exercise, maximum human potential' },
      { rank: 'IN40', description: 'Enhanced capability' },
      { rank: 'AM50', description: 'Enhanced and trained proficiency' },
      { rank: 'MG75', description: 'Rarely tires, great fortitude' },
      { rank: 'UN100', description: 'Never tires' },
    ],
    reason: [
      { rank: 'FE02', description: 'Good grasp of native language, simple machines' },
      { rank: 'PR04', description: 'Limited exposure to technology, complex machines' },
      { rank: 'TY06', description: 'Operate modern technology' },
      { rank: 'GD10', description: 'Repair and install modern technology' },
      { rank: 'EX20', description: 'Modify existing modern technology' },
      { rank: 'RM30', description: 'Understand advanced technology' },
      { rank: 'IN40', description: 'Understand non-Terran Technologies' },
      { rank: 'AM50', description: 'Create leading-edge technologies, like time travel' },
      { rank: 'MG75', description: 'Improve and modify advanced alien technologies' },
      { rank: 'UN100', description: 'Is, in effect, alien/advanced technology' },
    ],
    intuition: [
      { rank: 'FE02', description: 'Limited or impaired senses' },
      { rank: 'PR04', description: 'A little slow on the uptake' },
      { rank: 'TY06', description: 'Normal human levels' },
      { rank: 'GD10', description: 'A mother`s intuition' },
      { rank: 'EX20', description: 'Fine eye for detail' },
      { rank: 'RM30', description: 'Trained observer' },
      { rank: 'IN40', description: 'Strong gut feeling or empathic sense' },
      { rank: 'AM50', description: 'In tune with surroundings, maximum human potential' },
      { rank: 'MG75', description: 'Senses beyond all normal limitations' },
      { rank: 'UN100', description: 'In touch with universe, cannot be blindsided' },
    ],
    psyche: [
      { rank: 'FE02', description: 'Easily dominated or programmed' },
      { rank: 'PR04', description: 'Young, untrained, or hampered in sense of will' },
      { rank: 'TY06', description: 'Normal human willpower' },
      { rank: 'GD10', description: 'Resist ordinary mesmerism' },
      { rank: 'EX20', description: 'Some experience with mental control/mystic forces' },
      { rank: 'RM30', description: 'Trained in resisting domination, strong willpower' },
      { rank: 'IN40', description: 'Highly trained, or great strength of will' },
      { rank: 'AM50', description: 'Indomitable willpower' },
      { rank: 'MG75', description: 'Intense training in mental/magic Powers' },
      { rank: 'UN100', description: 'A closed mind, nigh uncontrollable by outside means' },
    ],
    dynamic: [
      { rank: 'FE02', description: 'Easily overlooked, no presence' },
      { rank: 'PR04', description: 'A wilting flower, a pushover, dull' },
      { rank: 'TY06', description: 'Normal human presence/charisma' },
      { rank: 'GD10', description: 'Friendly enough, somewhat present' },
      { rank: 'EX20', description: 'Outgoing, memorable, noticeable' },
      { rank: 'RM30', description: 'Charming, intimidating' },
      { rank: 'IN40', description: 'Life of the party, a strong presence' },
      { rank: 'AM50', description: 'Natural born leader, dominant personality' },
      { rank: 'MG75', description: 'World class celebrity/National leader' },
      { rank: 'UN100', description: 'Cult of personality' },
    ],
  };

  // Track expanded benchmarks
  const [expandedBenchmarks, setExpandedBenchmarks] = useState<Partial<Record<keyof Abilities, boolean>>>({});

  const toggleBenchmarks = (ability: keyof Abilities) => {
    setExpandedBenchmarks(prev => ({ ...prev, [ability]: !prev[ability] }));
  };

  // POW! on field focus helper
  const powOnFocus = () => {
    if (Math.random() > 0.7) pow(['ZAP!', 'BOOM!', 'WOW!'][Math.floor(Math.random() * 3)]);
  };

  return (
    <div>
      <div className="form-group" style={{ textAlign: 'center', marginBottom: 24 }}>
        <h2 className="panel-title">Assign Ability Ranks</h2>
        <div className="speech-bubble" style={{ margin: '0 auto', maxWidth: 700 }}>
          Assign your available ranks to your character's abilities. Each ability starts at Typical (TY06) unless your Origin or campaign allows otherwise.
        </div>
      </div>

      <div className="form-group" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
        {/* Physical Abilities */}
        <div>
          <h3 className="panel-title" style={{ fontSize: 18 }}>Physical Abilities</h3>
          {physicalAbilities.map(([ability, label]) => (
            <div key={ability} className="form-group" style={{ background: '#fff', border: '3px solid #000', borderRadius: 12, padding: 16, marginBottom: 12 }}>
              <label style={{ fontWeight: 'bold', color: '#000080', fontSize: 12 }}>{label}</label>
              <span style={{ fontSize: 11, color: '#555', marginLeft: 8 }}>{getAbilityDescription(ability)}</span>
              <select
                value={character.abilities[ability]}
                onChange={e => handleAbilityChange(ability, e.target.value)}
                className="comic-select"
                onFocus={powOnFocus}
                style={{ marginTop: 8 }}
              >
                {getAvailableRanks(ability).map(rank => (
                  <option key={rank} value={rank}>{rank}</option>
                ))}
              </select>
              {getOriginBonusText && (
                <div style={{ marginTop: 4, fontSize: 11, color: '#008000' }}>{getOriginBonusText(ability)}</div>
              )}
            </div>
          ))}
        </div>

        {/* Mental Abilities */}
        <div>
          <h3 className="panel-title" style={{ fontSize: 18 }}>Mental Abilities</h3>
          {mentalAbilities.map(([ability, label]) => (
            <div key={ability} className="form-group" style={{ background: '#fff', border: '3px solid #000', borderRadius: 12, padding: 16, marginBottom: 12 }}>
              <label style={{ fontWeight: 'bold', color: '#000080', fontSize: 12 }}>{label}</label>
              <span style={{ fontSize: 11, color: '#555', marginLeft: 8 }}>{getAbilityDescription(ability)}</span>
              <select
                value={character.abilities[ability]}
                onChange={e => handleAbilityChange(ability, e.target.value)}
                className="comic-select"
                onFocus={powOnFocus}
                style={{ marginTop: 8 }}
              >
                {getAvailableRanks(ability).map(rank => (
                  <option key={rank} value={rank}>{rank}</option>
                ))}
              </select>
              {getOriginBonusText && (
                <div style={{ marginTop: 4, fontSize: 11, color: '#008000' }}>{getOriginBonusText(ability)}</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};