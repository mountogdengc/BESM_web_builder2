import { useState, useCallback } from 'react';
import { useToast } from '../contexts/ToastContext';
import { v4 as uuidv4 } from 'uuid';
import { 
  AttributeTemplate, 
  CharacterAttribute as BaseCharacterAttribute,
  CharacterSkill as BaseCharacterSkill,
  ClassTemplate, 
  RaceTemplate, 
  SizeTemplate, 
  TemplateSource, 
  BesmCharacter as BaseBesmCharacter,
  createEmptyBesmCharacter,
  CharacterDefect as BaseCharacterDefect
} from '../types/besm-character';

// Local CharacterStats interface since it's not exported from besm-character
export interface CharacterStats {
  body: number;
  mind: number;
  soul: number;
  health: number;
  energyPoints: number;
  attack: number;
  defense: number;
  damage: number;
  armor: number;
  experience: number;
  movement: number;
  [key: string]: number; // Allow dynamic numeric stats
}

// Extended character attribute interface
export interface CharacterAttribute extends Omit<BaseCharacterAttribute, 'template'> {
  id: string;
  template: AttributeTemplate;
  level: number;
  cpCost: number;
  notes: string;
  source: TemplateSource;
  isCustom: boolean;
  customInputs: Record<string, any>;
  enhancements: any[];
  defects: any[];
  limiters: any[];
}

// Extended character skill interface
export interface CharacterSkill extends Omit<BaseCharacterSkill, 'template'> {
  id: string;
  template: any; // Allow any template for now
  level: number;
  cpCost: number;
  notes: string;
  source: TemplateSource;
  isCustom: boolean;
  customInputs: Record<string, any>;
}

// Character templates interface
interface CharacterTemplates {
  class: ClassTemplate | null;
  race: RaceTemplate | null;
  size: SizeTemplate | null;
}

// Extended character interface
export interface ExtendedBesmCharacter extends Omit<BaseBesmCharacter, 'stats'> {
  currentStep: number;
  availableCP: number;
  totalCP: number;
  stats: CharacterStats;
  templates: CharacterTemplates;
  characterClass: ClassTemplate | null;
  race: RaceTemplate | null;
  size: SizeTemplate | null;
  class: ClassTemplate | null;
  attributes: CharacterAttribute[];
  skills: CharacterSkill[];
  defects: CharacterDefect[];
  personality: string;
  appearance: string;
  background: string;
  notes: string;
  eyeColor?: string;
  hairColor?: string;
  skinColor?: string;
  height?: string;
  weight?: string;
  age?: number;
  gender?: string;
  alignment?: string;
  deity?: string;
  level?: number;
  experience?: number;
  hitPoints?: number;
  energyPoints?: number;
  attackBonus?: number;
  defenseBonus?: number;
  damageBonus?: number;
  armorBonus?: number;
  movementBonus?: number;
  initiativeBonus?: number;
  meleeBonus?: number;
  rangedBonus?: number;
  throwBonus?: number;
  fortitudeSave?: number;
  reflexSave?: number;
  willSave?: number;
}

// Character defect interface
interface CharacterDefect {
  id: string;
  template: BaseCharacterDefect;
  level: number;
  rank: number;
  cpRefund: number;
  notes: string;
  source: TemplateSource;
  customInputs: Record<string, any>;
  name: string;
  description: string;
  maxRank?: number;
  category?: string;
}

// Extended character type with methods
interface CharacterWithMethods {
  // The character data
  character: ExtendedBesmCharacter;
  
  // Navigation methods
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (step: number) => void;
  resetCharacter: () => void;
  
  // Character update methods
  updateCharacter: (updates: Partial<ExtendedBesmCharacter>) => void;
  
  // Attribute methods
  addAttribute: (template: AttributeTemplate, level?: number, customInputs?: Record<string, any>, enhancements?: any[], limiters?: any[]) => void;
  updateAttribute: (id: string, updates: Partial<CharacterAttribute>) => void;
  removeAttribute: (id: string) => void;
  clearTemplates: () => void;
  getAttribute: (id: string) => CharacterAttribute | undefined;
  getAttributesByCategory: (category: string) => CharacterAttribute[];
  
  // CP and points methods
  getTotalPointsSpent: () => number;
  getAvailableCP: () => number;
  getTotalCP: () => number;
  setTotalCP: (points: number) => void;
  setCharacterPoints: (points: number) => void;
  
  // Stat methods
  updateStat: (stat: keyof CharacterStats, value: number) => void;
  
  // Defect methods
  addDefect: (defect: BaseCharacterDefect, level?: number, customInputs?: Record<string, any>) => void;
  updateDefect: (id: string, updates: Partial<CharacterDefect>) => void;
  removeDefect: (id: string) => void;
  
  // Template methods
  applyClassTemplate: (template: ClassTemplate) => void;
  removeClassTemplate: () => void;
  
  // Calculation methods
  calculateEffectiveLevel: (level: number, enhancements?: any[], limiters?: any[], attributeName?: string) => number;
  
  // Current step
  currentStep: number;
}

// Helper function to create an empty character
const createEmptyCharacter = (): ExtendedBesmCharacter => {
  const baseChar = createEmptyBesmCharacter();
  return {
    ...baseChar,
    attributes: [],
    skills: [],
    defects: [],
    templates: {
      class: null,
      race: null,
      size: null,
    },
    characterClass: null,
    race: null,
    class: null,
    size: null,
    currentStep: 0,
    availableCP: 80,
    totalCP: 80,
    stats: {
      body: 0,
      mind: 0,
      soul: 0,
      health: 0,
      energyPoints: 0,
      attack: 0,
      defense: 0,
      damage: 0,
      armor: 0,
      experience: 0,
      movement: 0,
    },
    personality: '',
    appearance: '',
    background: '',
    notes: '',
  };
};

export const useBesmCharacterBuilder = (initialCharacter: Partial<ExtendedBesmCharacter> = {}): CharacterWithMethods => {
  const { addToast } = useToast();
  const [character, setCharacter] = useState<ExtendedBesmCharacter>(() => {
    const emptyChar = createEmptyCharacter();
    const initialStats = initialCharacter?.stats || {};
    
    return {
      ...emptyChar,
      ...initialCharacter,
      templates: {
        class: initialCharacter?.templates?.class || null,
        race: initialCharacter?.templates?.race || null,
        size: initialCharacter?.templates?.size || null,
      },
      characterClass: initialCharacter?.characterClass || null,
      race: initialCharacter?.race || null,
      class: initialCharacter?.class || null,
      size: initialCharacter?.size || null,
      currentStep: initialCharacter?.currentStep || 1,
      availableCP: initialCharacter?.availableCP !== undefined 
        ? initialCharacter.availableCP 
        : (initialCharacter?.totalCP || 20),
      totalCP: initialCharacter?.totalCP || 20,
      stats: {
        ...emptyChar.stats,
        ...initialStats,
      },
      personality: initialCharacter?.personality || '',
      appearance: initialCharacter?.appearance || '',
      background: initialCharacter?.background || '',
      notes: initialCharacter?.notes || '',
    };
  });

  const [, setCurrentStep] = useState<number>(character.currentStep);

  const updateCharacter = useCallback((updates: Partial<ExtendedBesmCharacter>) => {
    setCharacter(prev => ({
      ...prev,
      ...updates
    }));
  }, []);

  const goToStep = useCallback((step: number) => {
    setCharacter(prev => ({
      ...prev,
      currentStep: Math.max(1, Math.min(step, 7)) // Ensure step is between 1 and 7
    }));
  }, []);

  const nextStep = useCallback(() => {
    setCharacter(prev => ({
      ...prev,
      currentStep: Math.min(prev.currentStep + 1, 7) // Don't go past step 7
    }));
  }, []);

  const prevStep = useCallback(() => {
    setCharacter(prev => ({
      ...prev,
      currentStep: Math.max(prev.currentStep - 1, 1) // Don't go below step 1
    }));
  }, []);

  // Helper function to calculate attribute cost
  // According to BESM rules: Enhancements and Limiters do NOT change cost
  const calculateAttributeCost = useCallback((template: AttributeTemplate, level: number, _enhancements: any[] = [], _limiters: any[] = []) => {
    // Use cost_per_level from template, fallback to baseCost or default
    const costPerLevel = (template as any).cost_per_level || (template as any).baseCost || 2;
    
    // Cost is always based on the actual attribute level
    return costPerLevel * level;
  }, []);

  // Helper function to calculate effective level with enhancements and limiters
  const calculateEffectiveLevel = useCallback((level: number, enhancements: any[] = [], limiters: any[] = [], attributeName?: string) => {
    // Calculate enhancement picks (decreases effective level)
    const enhancementPicks = enhancements.reduce((total, enhancement) => {
      return total + (enhancement.template?.picks || 0);
    }, 0);
    
    // Calculate limiter picks (increases effective level)
    const limiterPicks = limiters.reduce((total, limiter) => {
      return total + (limiter.template?.picks || 0);
    }, 0);
    
    // Calculate raw effective level
    const rawEffectiveLevel = level - enhancementPicks + limiterPicks;
    
    // Apply BESM rules for minimum effective level
    const isWeaponAttribute = attributeName?.toLowerCase().includes('weapon') || false;
    
    if (isWeaponAttribute) {
      // Weapon attributes can have effective level 0 or -1, but not below -1
      return Math.max(-1, rawEffectiveLevel);
    } else {
      // All other attributes must have minimum effective level of 1
      return Math.max(1, rawEffectiveLevel);
    }
  }, []);

  const addAttribute = useCallback((template: AttributeTemplate, level = 1, customInputs = {}, enhancements: any[] = [], limiters: any[] = []) => {
    const cpCost = calculateAttributeCost(template, level, enhancements, limiters);
    
    const newAttribute: CharacterAttribute = {
      id: uuidv4(),
      template,
      level,
      cpCost,
      notes: '',
      source: 'custom',
      isCustom: true,
      customInputs: customInputs || {},
      enhancements: enhancements || [],
      defects: [],
      limiters: limiters || [],
    };

    setCharacter(prev => ({
      ...prev,
      attributes: [...prev.attributes, newAttribute],
    }));
  }, [calculateAttributeCost]);

  const updateAttribute = useCallback((id: string, updates: Partial<CharacterAttribute>) => {
    setCharacter(prev => {
      const attributeIndex = prev.attributes.findIndex(attr => attr.id === id);
      if (attributeIndex === -1) return prev;
      
      const currentAttribute = prev.attributes[attributeIndex];
      const updatedEnhancements = updates.enhancements || currentAttribute.enhancements || [];
      const updatedLimiters = updates.limiters || currentAttribute.limiters || [];
      const updatedLevel = updates.level !== undefined ? updates.level : currentAttribute.level;

      // Validate effective level before applying changes
      const prospectiveEffectiveLevel = calculateEffectiveLevel(updatedLevel, updatedEnhancements, updatedLimiters, currentAttribute.template.name);
      const isWeapon = currentAttribute.template.name.toLowerCase().includes('weapon');
      
      if (!isWeapon && prospectiveEffectiveLevel < 1) {
        addToast('Enhancement would reduce Effective Level below 1.', 'error');
        return prev; // Reject update
      } else if (isWeapon && prospectiveEffectiveLevel < -1) {
        addToast('Enhancement would reduce Weapon Effective Level below -1.', 'error');
        return prev; // Reject update
      }

      
      // Recalculate cost if level, enhancements, or limiters changed
      const newCpCost = (updates.level !== undefined || updates.enhancements || updates.limiters) 
        ? calculateAttributeCost(currentAttribute.template, updatedLevel, updatedEnhancements, updatedLimiters)
        : currentAttribute.cpCost;
      
      const attributes = [...prev.attributes];
      attributes[attributeIndex] = {
        ...currentAttribute,
        ...updates,
        enhancements: updatedEnhancements,
        limiters: updatedLimiters,
        cpCost: newCpCost
      };
      
      return {
        ...prev,
        attributes,
      };
    });
  }, [calculateAttributeCost, addToast, calculateEffectiveLevel]);

  const removeAttribute = useCallback((id: string) => {
    setCharacter(prev => ({
      ...prev,
      attributes: prev.attributes.filter(attr => attr.id !== id)
    }));
  }, []);

  const clearTemplates = useCallback(() => {
    setCharacter(prev => ({
      ...prev,
      templates: {
        class: null,
        race: null,
        size: null,
      },
      characterClass: null,
      race: null,
      class: null,
      size: null,
    }));
  }, []);

  const getAttribute = useCallback((id: string) => {
    return character.attributes.find(attr => attr.id === id);
  }, [character.attributes]);

  const getAttributesByCategory = useCallback((category: string) => {
    return character.attributes.filter(attr => 
      (attr.template as any).category === category
    );
  }, [character.attributes]);

  const getTotalPointsSpent = useCallback(() => {
    return character.attributes.reduce((total, attr) => total + attr.cpCost, 0);
  }, [character.attributes]);

  const getAvailableCP = useCallback(() => character.availableCP, [character.availableCP]);

  const getTotalCP = useCallback(() => character.totalCP, [character.totalCP]);

  const setTotalCP = useCallback((points: number) => {
    setCharacter(prev => ({
      ...prev,
      totalCP: points,
      availableCP: points - character.attributes.reduce((total, attr) => total + attr.cpCost, 0)
    }));
  }, [character.attributes]);

  const setCharacterPoints = useCallback((points: number) => {
    setCharacter(prev => ({
      ...prev,
      totalCP: points,
      availableCP: points - character.attributes.reduce((total, attr) => total + attr.cpCost, 0)
    }));
  }, [character.attributes]);

  const updateStat = useCallback((stat: keyof CharacterStats, value: number) => {
    setCharacter(prev => ({
      ...prev,
      stats: {
        ...prev.stats,
        [stat]: value
      }
    }));
  }, []);

  const addDefect = useCallback((defect: BaseCharacterDefect, level = 1, customInputs = {}) => {
    const newDefect: CharacterDefect = {
      id: uuidv4(),
      template: defect,
      level,
      rank: level,
      cpRefund: (defect as any).cpRefund * level || level,
      notes: '',
      source: 'custom',
      customInputs: customInputs || {},
      name: (defect as any).name || 'Unnamed Defect',
      description: (defect as any).description || '',
      maxRank: (defect as any).maxRank,
      category: (defect as any).category
    };
    
    setCharacter(prev => ({
      ...prev,
      defects: [...prev.defects, newDefect],
      availableCP: prev.availableCP + newDefect.cpRefund
    }));
  }, []);

  const updateDefect = useCallback((id: string, updates: Partial<CharacterDefect>) => {
    setCharacter(prev => {
      const defectIndex = prev.defects.findIndex(d => d.id === id);
      if (defectIndex === -1) return prev;
      
      const updatedDefects = [...prev.defects];
      updatedDefects[defectIndex] = {
        ...updatedDefects[defectIndex],
        ...updates
      };
      
      return {
        ...prev,
        defects: updatedDefects
      };
    });
  }, []);

  const removeDefect = useCallback((id: string) => {
    setCharacter(prev => ({
      ...prev,
      defects: prev.defects.filter(d => d.id !== id)
    }));
  }, []);

  const applyClassTemplate = useCallback((template: ClassTemplate) => {
    setCharacter(prev => ({
      ...prev,
      templates: {
        ...prev.templates,
        class: template
      },
      characterClass: template,
      class: template
    }));
  }, []);

  const removeClassTemplate = useCallback(() => {
    setCharacter(prev => ({
      ...prev,
      templates: {
        ...prev.templates,
        class: null
      },
      characterClass: null,
      class: null
    }));
  }, []);

  const resetCharacter = useCallback(() => {
    const empty = createEmptyCharacter();
    setCharacter({
      ...empty,
      availableCP: empty.totalCP,
      totalCP: empty.totalCP
    });
    setCurrentStep(0);
  }, []);

  // Create the return object with explicit typing to satisfy TypeScript
  return {
    character,
    nextStep,
    prevStep,
    goToStep,
    resetCharacter,
    updateCharacter,
    addAttribute: (template, level = 1, customInputs = {}, enhancements = []) => {
      addAttribute(template, level, customInputs, enhancements);
    },
    updateAttribute,
    removeAttribute,
    clearTemplates,
    getAttribute,
    getAttributesByCategory,
    getTotalPointsSpent,
    getAvailableCP,
    getTotalCP,
    setTotalCP,
    setCharacterPoints,
    updateStat,
    addDefect,
    updateDefect,
    removeDefect,
    applyClassTemplate,
    removeClassTemplate,
    calculateEffectiveLevel,
    currentStep: character.currentStep,
  };
};

export default useBesmCharacterBuilder;
