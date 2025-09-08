import { useState, useCallback } from 'react';
import { Character, RankPool } from '../types/character';

// Inline rank constants (was in ../data/gameData)
const RANK_VALUES: readonly string[] = [
  'FE02','PR04','TY06','GD10','EX20','RM30','IN40','AM50','MG75','UN100','AS150','LG200','WN500','DV1000','GL3000','CZ5000'
];

const RANK_POOLS: Record<Character['campaignRank'], RankPool> = {
  street: { FE02: 6, PR04: 6, TY06: 8, GD10: 4, EX20: 2, RM30: 0, IN40: 0, AM50: 0, MG75: 0, UN100: 0, AS150: 0, LG200: 0, WN500: 0, DV1000: 0, GL3000: 0, CZ5000: 0 },
  mid:    { FE02: 6, PR04: 6, TY06: 8, GD10: 6, EX20: 4, RM30: 2, IN40: 0, AM50: 0, MG75: 0, UN100: 0, AS150: 0, LG200: 0, WN500: 0, DV1000: 0, GL3000: 0, CZ5000: 0 },
  world:  { FE02: 6, PR04: 6, TY06: 8, GD10: 8, EX20: 6, RM30: 4, IN40: 2, AM50: 1, MG75: 0, UN100: 0, AS150: 0, LG200: 0, WN500: 0, DV1000: 0, GL3000: 0, CZ5000: 0 },
  godlike:{ FE02: 6, PR04: 6, TY06: 8, GD10: 10,EX20: 8, RM30: 6, IN40: 4, AM50: 2, MG75: 1, UN100: 1, AS150: 0, LG200: 0, WN500: 0, DV1000: 0, GL3000: 0, CZ5000: 0 },
};

const createEmptyCharacter = (): Character => ({
  name: '',
  identity: '',
  description: '',
  campaignRank: 'street',
  rankPool: { ...RANK_POOLS.street },
  availableRanks: { ...RANK_POOLS.street },
  origin: null,
  abilities: {
    fighting: 'TY06',
    agility: 'TY06',
    strength: 'TY06',
    endurance: 'TY06',
    reason: 'TY06',
    intuition: 'TY06',
    psyche: 'TY06',
    dynamic: 'TY06'
  },
  powers: [],
  gear: [],
  stunts: [],
  talents: [],
  contacts: [],
  perks: [],
  hitches: [],
  pickBalance: 0,
  calling: '',
  side: 'heroic',
  health: 0,
  mind: 0,
  karma: 0,
  resources: 'TY06',
  renown: 0,
  aboveCapRanks: 0,
  originBonusesUsed: {
    fighting: false,
    agility: false,
    strength: false,
    endurance: false,
    reason: false,
    intuition: false,
    psyche: false,
    dynamic: false
  },
  freeTalentsUsed: 0,
  freeContactsUsed: 0
});

export const useCharacterBuilder = () => {
  const [character, setCharacter] = useState<Character>(createEmptyCharacter());
  const [currentStep, setCurrentStep] = useState(1);

  const updateCharacter = useCallback((updates: Partial<Character>) => {
    setCharacter(prev => ({ ...prev, ...updates }));
  }, []);

  const setCampaignRank = useCallback((rank: Character['campaignRank']) => {
    const newRankPool = { ...RANK_POOLS[rank] };
    updateCharacter({
      campaignRank: rank,
      rankPool: newRankPool,
      availableRanks: newRankPool,
      aboveCapRanks: 0 // Reset when changing campaign rank
    });
  }, [updateCharacter]);

  // Minimal types to remove `any` and satisfy lints
  type OriginBonus = { type: string; value?: string; amount: number };
  type Origin = {
    id: string;
    name: string;
    hitches?: string[];
    bonuses: OriginBonus[];
    special?: string[];
  } | null;

  // Apply origin bonuses and hitches when origin is selected
  const applyOriginEffects = useCallback((character: Character, newOrigin: Origin) => {
    if (!newOrigin) return character;

    const updatedCharacter: Character = { ...character };

    // Special handling for Artificial Intelligence origin
    if (newOrigin.id === 'artificial') {
      // Set Psyche to 0 for AI characters
      updatedCharacter.abilities = {
        ...updatedCharacter.abilities,
        psyche: '0' // AI characters have no psychic abilities
      };
    }

    // Apply automatic hitches
    if (newOrigin.hitches && newOrigin.hitches.length > 0) {
      const newHitches = [...updatedCharacter.hitches];
      
      newOrigin.hitches.forEach((hitchName: string) => {
        // Check if this hitch is already applied
        if (!newHitches.some(h => h.name === hitchName)) {
          let hitchBenefit = 0;
          let hitchDescription = '';
          
          // Define hitch effects
          switch (hitchName) {
            case 'Unliving':
              hitchBenefit = 3;
              hitchDescription = 'Immunity to mind control and psionics. No need for food/water/sleep/oxygen. Healing only through specific means.';
              break;
            case 'Unusual Appearance':
              hitchBenefit = 1;
              hitchDescription = 'Looks human but distinctive. -1CS to hide in crowds.';
              break;
            case 'Normal Human':
              hitchBenefit = 2;
              hitchDescription = 'No FASERIPD Rank can exceed human benchmarks without technology.';
              break;
            case 'Vulnerable':
              hitchBenefit = 2;
              hitchDescription = 'Particularly susceptible to specific types of attacks or conditions.';
              break;
            default:
              hitchBenefit = 1;
              hitchDescription = hitchName;
          }
          
          newHitches.push({
            name: hitchName,
            pickValue: hitchBenefit,
            description: hitchDescription
          });
        }
      });
      
      updatedCharacter.hitches = newHitches;
      updatedCharacter.pickBalance = (updatedCharacter.pickBalance || 0) + newHitches.length - character.hitches.length;
    }

    // Apply automatic ability bonuses (like Mystical origin's Psyche boost)
    newOrigin.bonuses.forEach((bonus: OriginBonus) => {
      if (bonus.type === 'ability' && bonus.value === 'psyche') {
        // Automatically apply Psyche bonus for Mystical origin
        const currentRank = updatedCharacter.abilities.psyche;
        const currentIndex = RANK_VALUES.indexOf(currentRank);
        const newIndex = Math.min(currentIndex + bonus.amount, RANK_VALUES.length - 1);
        updatedCharacter.abilities.psyche = RANK_VALUES[newIndex];
        
        // Mark this bonus as used
        if (!updatedCharacter.originBonusesUsed) {
          updatedCharacter.originBonusesUsed = {
            fighting: false, agility: false, strength: false, endurance: false,
            reason: false, intuition: false, psyche: false, dynamic: false
          };
        }
        updatedCharacter.originBonusesUsed.psyche = true;
      }
      
      if (bonus.type === 'renown') {
        updatedCharacter.renown = (updatedCharacter.renown || 0) + bonus.amount;
      }
    });

    // Add special rules to notes
    if (newOrigin.special && newOrigin.special.length > 0) {
      const specialRules = newOrigin.special.join('\n• ');
      const existingNotes = updatedCharacter.notes || '';
      const originNotes = `Origin Special Rules (${newOrigin.name}):\n• ${specialRules}`;
      
      updatedCharacter.notes = existingNotes ? 
        `${existingNotes}\n\n${originNotes}` : 
        originNotes;
    }

    return updatedCharacter;
  }, []);

  // Get campaign rank limit
  const getCampaignRankLimit = useCallback(() => {
    const limits = {
      street: 'RM30',
      mid: 'AM50',
      world: 'UN100',
      godlike: 'DV1000'
    };
    return limits[character.campaignRank];
  }, [character.campaignRank]);

  // Check if a rank is above campaign limit
  const isAboveCampaignLimit = useCallback((rank: string) => {
    const campaignLimit = getCampaignRankLimit();
    const campaignLimitIndex = RANK_VALUES.indexOf(campaignLimit);
    const rankIndex = RANK_VALUES.indexOf(rank);
    return rankIndex > campaignLimitIndex;
  }, [getCampaignRankLimit]);

  // Get the +1RS rank above campaign limit
  const getAboveLimitRank = useCallback(() => {
    const campaignLimit = getCampaignRankLimit();
    const campaignLimitIndex = RANK_VALUES.indexOf(campaignLimit);
    return RANK_VALUES[campaignLimitIndex + 1] || null;
  }, [getCampaignRankLimit]);

  // Check how many free talents are available from origin
  const getFreeTalentsAvailable = useCallback(() => {
    if (!character.origin) return 0;
    
    const talentBonuses = character.origin.bonuses.filter(b => b.type === 'talent');
    const totalFree = talentBonuses.reduce((sum, bonus) => {
      if (bonus.value === 'free' || bonus.value === 'any' || bonus.value === 'mystical' || 
          bonus.value === 'training' || bonus.value === 'origin_field') {
        return sum + bonus.amount;
      }
      return sum;
    }, 0);
    
    return Math.max(0, totalFree - (character.freeTalentsUsed || 0));
  }, [character.origin, character.freeTalentsUsed]);

  // Check how many free contacts are available from origin
  const getFreeContactsAvailable = useCallback(() => {
    if (!character.origin) return 0;
    
    const contactBonuses = character.origin.bonuses.filter(b => b.type === 'contact');
    const totalFree = contactBonuses.reduce((sum, bonus) => sum + bonus.amount, 0);
    
    return Math.max(0, totalFree - (character.freeContactsUsed || 0));
  }, [character.origin, character.freeContactsUsed]);

  // Use a free talent from origin
  const useFreeTalent = useCallback(() => {
    if (getFreeTalentsAvailable() > 0) {
      updateCharacter({
        freeTalentsUsed: (character.freeTalentsUsed || 0) + 1
      });
      return true;
    }
    return false;
  }, [getFreeTalentsAvailable, character.freeTalentsUsed, updateCharacter]);

  // Use a free contact from origin
  const useFreeContact = useCallback(() => {
    if (getFreeContactsAvailable() > 0) {
      updateCharacter({
        freeContactsUsed: (character.freeContactsUsed || 0) + 1
      });
      return true;
    }
    return false;
  }, [getFreeContactsAvailable, character.freeContactsUsed, updateCharacter]);

  // Free a talent (when removing)
  const freeOriginTalent = useCallback(() => {
    if ((character.freeTalentsUsed || 0) > 0) {
      updateCharacter({
        freeTalentsUsed: (character.freeTalentsUsed || 0) - 1
      });
    }
  }, [character.freeTalentsUsed, updateCharacter]);

  // Free a contact (when removing)
  const freeOriginContact = useCallback(() => {
    if ((character.freeContactsUsed || 0) > 0) {
      updateCharacter({
        freeContactsUsed: (character.freeContactsUsed || 0) - 1
      });
    }
  }, [character.freeContactsUsed, updateCharacter]);

  // Combine two ranks of the same level into one higher rank
  const combineRanks = useCallback((rank: keyof RankPool) => {
    if (rank === 'CZ5000') return false; // Can't combine highest rank
    if (rank === 'TY06') return false; // TY06 cannot be combined during character creation
    
    // Don't allow combining the +1RS rank above campaign limit to prevent going +2RS
    const aboveLimitRank = getAboveLimitRank();
    if (rank === aboveLimitRank) return false;
    
    setCharacter(prev => {
      const newAvailable = { ...prev.availableRanks };
      
      // Check if we have at least 2 of this rank
      if (newAvailable[rank] < 2) return prev;
      
      // Find the next higher rank
      const currentIndex = RANK_VALUES.indexOf(rank);
      const nextRank = RANK_VALUES[currentIndex + 1] as keyof RankPool;
      
      if (!nextRank) return prev;
      
      // Remove 2 of current rank, add 1 of next rank
      newAvailable[rank] -= 2;
      newAvailable[nextRank] += 1;
      
      return { ...prev, availableRanks: newAvailable };
    });
    return true;
  }, [getAboveLimitRank]);

  // Split one rank into two ranks of the next lower level
  const splitRank = useCallback((rank: keyof RankPool) => {
    if (rank === 'TY06') return false; // Can't split lowest rank
    
    // Don't allow splitting GD10 because it becomes TY06 which can't be recombined
    if (rank === 'GD10') return false;
    
    setCharacter(prev => {
      const newAvailable = { ...prev.availableRanks };
      
      // Check if we have at least 1 of this rank
      if (newAvailable[rank] < 1) return prev;
      
      // Find the next lower rank
      const currentIndex = RANK_VALUES.indexOf(rank);
      const lowerRank = RANK_VALUES[currentIndex - 1] as keyof RankPool;
      
      if (!lowerRank) return prev;
      
      // Remove 1 of current rank, add 2 of lower rank
      newAvailable[rank] -= 1;
      newAvailable[lowerRank] += 2;
      
      return { ...prev, availableRanks: newAvailable };
    });
    return true;
  }, []);

  const spendRank = useCallback((rank: keyof RankPool, amount: number = 1) => {
    setCharacter(prev => {
      const newAvailable = { ...prev.availableRanks };
      if (newAvailable[rank] >= amount) {
        newAvailable[rank] -= amount;
        return { ...prev, availableRanks: newAvailable };
      }
      return prev;
    });
  }, []);

  const refundRank = useCallback((rank: keyof RankPool, amount: number = 1) => {
    setCharacter(prev => {
      const newAvailable = { ...prev.availableRanks };
      newAvailable[rank] += amount;
      return { ...prev, availableRanks: newAvailable };
    });
  }, []);

  const canSpendRank = useCallback((rank: keyof RankPool, amount: number = 1) => {
    return character.availableRanks[rank] >= amount;
  }, [character.availableRanks]);

  // Check if we can use a rank above campaign limit
  const canUseAboveLimitRank = useCallback((rank: string) => {
    if (!isAboveCampaignLimit(rank)) return true;
    
    const aboveLimitRank = getAboveLimitRank();
    if (rank !== aboveLimitRank) return false; // Can only be +1RS above limit
    
    return character.aboveCapRanks < 1; // Only one allowed
  }, [isAboveCampaignLimit, getAboveLimitRank, character.aboveCapRanks]);

  // Track above-limit rank usage
  const useAboveLimitRank = useCallback(() => {
    setCharacter(prev => ({
      ...prev,
      aboveCapRanks: prev.aboveCapRanks + 1
    }));
  }, []);

  const freeAboveLimitRank = useCallback(() => {
    setCharacter(prev => ({
      ...prev,
      aboveCapRanks: Math.max(0, prev.aboveCapRanks - 1)
    }));
  }, []);

  // Get available ability ranks for a specific ability, considering origin bonuses
  // Check if an ability has an origin bonus available (moved above for dependency)
  const hasOriginBonus = useCallback((ability: keyof Character['abilities']) => {
    if (!character.origin) return false;
    if (character.origin.id === 'artificial' && ability === 'psyche') return false;
    return character.origin.bonuses.some(bonus => {
      if (bonus.type !== 'ability') return false;
      if (bonus.value === ability) return true;
      if (bonus.value === 'any_two_fase' && ['fighting', 'agility', 'strength', 'endurance'].includes(ability)) {
        type AbilityFlag = keyof NonNullable<Character['originBonusesUsed']>;
        const usedBonuses: Partial<Record<AbilityFlag, boolean>> = character.originBonusesUsed ?? {};
        const faseUsed = (['fighting', 'agility', 'strength', 'endurance'] as AbilityFlag[])
          .filter((a) => !!usedBonuses[a]).length;
        return faseUsed < 2;
      }
      if (bonus.value === 'any_faseripd') return true;
      if (bonus.value === 'reason_or_other' && (ability === 'reason' || ability === 'intuition')) return true;
      if (bonus.value === 'training_related' && ['fighting', 'agility', 'strength', 'endurance'].includes(ability)) return true;
      return false;
    });
  }, [character.origin, character.originBonusesUsed]);

  const getAvailableAbilityRanks = useCallback((ability: keyof Character['abilities']) => {
    // Special handling for AI Psyche - only allow 0
    if (character.origin?.id === 'artificial' && ability === 'psyche') {
      return ['0'];
    }

    const baseRanks = RANK_VALUES.filter((rank: string) => {
      if (rank === 'TY06') return true;
      if (rank === character.abilities[ability]) return true;
      
      // Check if this rank is above campaign limit
      if (isAboveCampaignLimit(rank)) {
        return canUseAboveLimitRank(rank);
      }
      
      return canSpendRank(rank as keyof RankPool);
    });

    // Check if this ability can get an origin bonus
    if (character.origin && hasOriginBonus(ability)) {
      // Add one rank higher than what they can normally afford
      const currentRank = character.abilities[ability];
      const currentIndex = RANK_VALUES.indexOf(currentRank);
      const bonusRank = RANK_VALUES[currentIndex + 1];
      
      if (bonusRank && !baseRanks.includes(bonusRank)) {
        // Check if the bonus rank would be above campaign limit
        if (isAboveCampaignLimit(bonusRank)) {
          if (canUseAboveLimitRank(bonusRank)) {
            baseRanks.push(bonusRank);
          }
        } else {
          baseRanks.push(bonusRank);
        }
      }
    }

    return baseRanks.sort((a: string, b: string) => RANK_VALUES.indexOf(a) - RANK_VALUES.indexOf(b));
  }, [character.abilities, character.origin, isAboveCampaignLimit, canUseAboveLimitRank, canSpendRank, hasOriginBonus]);

  // Use an origin bonus for a specific ability
  const useOriginBonus = useCallback((ability: keyof Character['abilities']) => {
    if (!character.originBonusesUsed) {
      updateCharacter({
        originBonusesUsed: {
          fighting: false, agility: false, strength: false, endurance: false,
          reason: false, intuition: false, psyche: false, dynamic: false,
          [ability]: true
        }
      });
    } else {
      updateCharacter({
        originBonusesUsed: {
          ...character.originBonusesUsed,
          [ability]: true
        }
      });
    }
  }, [character.originBonusesUsed, updateCharacter]);

  // Free an origin bonus for a specific ability
  const freeOriginBonus = useCallback((ability: keyof Character['abilities']) => {
    if (character.originBonusesUsed) {
      updateCharacter({
        originBonusesUsed: {
          ...character.originBonusesUsed,
          [ability]: false
        }
      });
    }
  }, [character.originBonusesUsed, updateCharacter]);

  const nextStep = useCallback(() => {
    setCurrentStep(prev => Math.min(prev + 1, 10));
  }, []);

  const prevStep = useCallback(() => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  }, []);

  const goToStep = useCallback((step: number) => {
    setCurrentStep(Math.max(1, Math.min(step, 10)));
  }, []);

  const resetCharacter = useCallback(() => {
    setCharacter(createEmptyCharacter());
    setCurrentStep(1);
  }, []);

  return {
    character,
    currentStep,
    updateCharacter,
    setCampaignRank,
    spendRank,
    refundRank,
    canSpendRank,
    combineRanks,
    splitRank,
    getCampaignRankLimit,
    isAboveCampaignLimit,
    getAboveLimitRank,
    canUseAboveLimitRank,
    useAboveLimitRank,
    freeAboveLimitRank,
    getAvailableAbilityRanks,
    hasOriginBonus,
    useOriginBonus,
    freeOriginBonus,
    applyOriginEffects,
    getFreeTalentsAvailable,
    getFreeContactsAvailable,
    useFreeTalent,
    useFreeContact,
    freeOriginTalent,
    freeOriginContact,
    nextStep,
    prevStep,
    goToStep,
    resetCharacter
  };
};