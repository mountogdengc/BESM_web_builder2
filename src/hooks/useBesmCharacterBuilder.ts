import { useState, useCallback } from 'react';
import { useToast } from '../contexts/ToastContext';
import { v4 as uuidv4 } from 'uuid';
import { 
  BesmCharacter,
  CharacterAttribute,
  CharacterDefect,
  AttributeEnhancement,
  AttributeLimiter,
  AlternateFormConfig,
  createEmptyBesmCharacter,
} from '../types/besm-character';
import { AttributeTemplate } from '../data/attributesLibrary';
import { ClassTemplate } from '../data/classTemplatesLibrary';
import { DefectTemplate } from '../data/defectsLibrary';

interface CharacterWithMethods {
  character: BesmCharacter;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (step: number) => void;
  resetCharacter: () => void;
  updateCharacter: (updates: Partial<BesmCharacter>) => void;
  addAttribute: (template: AttributeTemplate, level?: number, customInputs?: Record<string, any>, enhancements?: AttributeEnhancement[], limiters?: AttributeLimiter[], selectedOptions?: string[], notes?: string) => void;
  updateAttribute: (id: string, updates: Partial<CharacterAttribute>) => void;
  removeAttribute: (id: string) => void;
  clearTemplates: () => void;
  getAttribute: (id: string) => CharacterAttribute | undefined;
  getAttributesByCategory: (category: string) => CharacterAttribute[];
  getTotalPointsSpent: () => number;
  getAvailableCP: () => number;
  getTotalCP: () => number;
  setTotalCP: (points: number) => void;
  setCharacterPoints: (points: number) => void;
  updateStat: (stat: keyof BesmCharacter['stats'], value: number) => void;
  addDefect: (defect: DefectTemplate, rank?: number, customInputs?: Record<string, any>) => void;
  updateDefect: (id: string, updates: Partial<CharacterDefect>) => void;
  removeDefect: (id: string) => void;
  applyClassTemplate: (template: ClassTemplate) => void;
  removeClassTemplate: () => void;
  calculateEffectiveLevel: (level: number, enhancements?: AttributeEnhancement[], limiters?: AttributeLimiter[], attributeName?: string) => number;
  computeAlternateFormBudget: (level: number) => number;
  saveAlternateFormConfig: (attributeId: string, config: AlternateFormConfig) => void;
  currentStep: number;
}

export const useBesmCharacterBuilder = (initialCharacter: Partial<BesmCharacter> = {}): CharacterWithMethods => {
  const { addToast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);

  const [character, setCharacter] = useState<BesmCharacter>(() => {
    const emptyChar = createEmptyBesmCharacter();
    const initialStats = initialCharacter?.stats || {};
    
    return {
      ...emptyChar,
      ...initialCharacter,
      stats: {
        ...emptyChar.stats,
        ...initialStats,
      },
    };
  });

  const updateCharacter = useCallback((updates: Partial<BesmCharacter>) => {
    setCharacter((prev: BesmCharacter) => ({
      ...prev,
      ...updates
    }));
  }, []);

  // Alternate Form helpers
  const computeAlternateFormBudget = useCallback((level: number) => {
    return Math.max(0, level * 5);
  }, []);

  const goToStep = useCallback((step: number) => {
    setCurrentStep(Math.max(1, Math.min(step, 7))); // Ensure step is between 1 and 7
  }, []);

  const nextStep = useCallback(() => {
    setCurrentStep(prev => Math.min(prev + 1, 7)); // Don't go past step 7
  }, []);

  const prevStep = useCallback(() => {
    setCurrentStep(prev => Math.max(prev - 1, 1)); // Don't go below step 1
  }, []);

  const calculateAttributeCost = useCallback((template: AttributeTemplate, level: number) => {
    const costPerLevel = template.cost_per_level || 2;
    return costPerLevel * level;
  }, []);

  const calculateEffectiveLevel = useCallback((level: number, enhancements: AttributeEnhancement[] = [], limiters: AttributeLimiter[] = [], attributeName?: string) => {
    const enhancementPicks = enhancements.reduce((total, enhancement) => total + (enhancement.template?.picks || 0), 0);
    const limiterPicks = limiters.reduce((total, limiter) => {
      const pickCount = limiter.assignments ?? limiter.template?.picks ?? 0;
      return total + pickCount;
    }, 0);
    const rawEffectiveLevel = level - enhancementPicks + limiterPicks;
    const isWeaponAttribute = attributeName?.toLowerCase().includes('weapon') || false;
    
    if (isWeaponAttribute) {
      return Math.max(-1, rawEffectiveLevel);
    } else {
      return Math.max(1, rawEffectiveLevel);
    }
  }, []);

  const addAttribute = useCallback((template: AttributeTemplate, level = 1, customInputs = {}, enhancements: AttributeEnhancement[] = [], limiters: AttributeLimiter[] = [], selectedOptions: string[] = [], notes: string = '') => {
    const cpCost = calculateAttributeCost(template, level);
    
    const newAttribute: CharacterAttribute = {
      id: uuidv4(),
      template,
      level,
      cpCost,
      notes: notes || '',
      source: 'custom',
      isCustom: true,
      customInputs: customInputs || {},
      enhancements: enhancements || [],
      defects: [],
      limiters: limiters || [],
      selectedOptions: selectedOptions || [],
    };

    setCharacter((prev: BesmCharacter) => ({
      ...prev,
      attributes: [...prev.attributes, newAttribute],
    }));
  }, [calculateAttributeCost]);

  const updateAttribute = useCallback((id: string, updates: Partial<CharacterAttribute>) => {
    setCharacter((prev: BesmCharacter) => {
      const attributeIndex = prev.attributes.findIndex(attr => attr.id === id);
      if (attributeIndex === -1) return prev;
      
      const currentAttribute = prev.attributes[attributeIndex];
      const updatedEnhancements = updates.enhancements || currentAttribute.enhancements || [];
      const updatedLimiters = updates.limiters || currentAttribute.limiters || [];
      const updatedLevel = updates.level !== undefined ? updates.level : currentAttribute.level;

      const prospectiveEffectiveLevel = calculateEffectiveLevel(updatedLevel, updatedEnhancements, updatedLimiters, currentAttribute.template.name);
      const isWeapon = currentAttribute.template.name.toLowerCase().includes('weapon');
      
      if (!isWeapon && prospectiveEffectiveLevel < 1) {
        addToast('Enhancement would reduce Effective Level below 1.', 'error');
        return prev;
      } else if (isWeapon && prospectiveEffectiveLevel < -1) {
        addToast('Enhancement would reduce Weapon Effective Level below -1.', 'error');
        return prev;
      }

      const newCpCost = calculateAttributeCost(currentAttribute.template, updatedLevel);
      
      const attributes = [...prev.attributes];
      attributes[attributeIndex] = {
        ...currentAttribute,
        ...updates,
        level: updatedLevel,
        enhancements: updatedEnhancements,
        limiters: updatedLimiters,
        selectedOptions: updates.selectedOptions || currentAttribute.selectedOptions,
        cpCost: newCpCost
      };
      
      return {
        ...prev,
        attributes,
      };
    });
  }, [calculateAttributeCost, addToast, calculateEffectiveLevel]);

  const saveAlternateFormConfig = useCallback((attributeId: string, config: AlternateFormConfig) => {
    setCharacter((prev: BesmCharacter) => {
      const idx = prev.attributes.findIndex(a => a.id === attributeId);
      if (idx === -1) return prev;
      const attr = prev.attributes[idx];
      const level = config.level ?? attr.level;
      const normalizedConfig: AlternateFormConfig = {
        ...config,
        level,
        budgetCP: computeAlternateFormBudget(level),
        spentCP: config.spentCP ?? 0,
        remainingCP: Math.max(0, computeAlternateFormBudget(level) - (config.spentCP ?? 0)),
      };
      const attributes = [...prev.attributes];
      attributes[idx] = {
        ...attr,
        alternateForm: normalizedConfig,
      };
      return { ...prev, attributes };
    });
  }, [computeAlternateFormBudget]);

  const removeAttribute = useCallback((id: string) => {
    setCharacter((prev: BesmCharacter) => ({
      ...prev,
      attributes: prev.attributes.filter((attr: CharacterAttribute) => attr.id !== id)
    }));
  }, []);

  const clearTemplates = useCallback(() => {
    setCharacter((prev: BesmCharacter) => ({
      ...prev,
      templates: {
        class: null,
        race: null,
        size: null,
      },
      characterClass: null,
      race: undefined,
      class: undefined,
      size: undefined,
    }));
  }, []);

  const getAttribute = useCallback((id: string): CharacterAttribute | undefined => {
    return character.attributes.find((attr: CharacterAttribute) => attr.id === id);
  }, [character.attributes]);

  const getAttributesByCategory = useCallback((category: string): CharacterAttribute[] => {
    return character.attributes.filter((attr: CharacterAttribute) => attr.template.category === category);
  }, [character.attributes]);

  const getTotalPointsSpent = useCallback((): number => {
    const attributesCost = character.attributes.reduce((total: number, attr: CharacterAttribute) => total + attr.cpCost, 0);
    const defectsRefund = character.defects.reduce((total: number, defect: CharacterDefect) => total + defect.cpRefund, 0);
    return attributesCost - defectsRefund;
  }, [character.attributes, character.defects]);

  const getAvailableCP = useCallback(() => character.availableCP, [character.availableCP]);

  const getTotalCP = useCallback(() => character.totalCP, [character.totalCP]);

  const setTotalCP = useCallback((points: number) => {
    setCharacter((prev: BesmCharacter) => ({
      ...prev,
      totalCP: points,
      availableCP: points - getTotalPointsSpent()
    }));
  }, [character, getTotalPointsSpent]);

  const setCharacterPoints = useCallback((points: number) => {
    setCharacter((prev: BesmCharacter) => ({
      ...prev,
      totalCP: points,
      availableCP: points - getTotalPointsSpent()
    }));
  }, [character, getTotalPointsSpent]);

  const updateStat = useCallback((stat: keyof BesmCharacter['stats'], value: number) => {
    setCharacter((prev: BesmCharacter) => ({
      ...prev,
      stats: {
        ...prev.stats,
        [stat]: value
      }
    }));
  }, []);

  const addDefect = useCallback((template: DefectTemplate, rank = 1, customInputs = {}) => {
    const cpRefund = (template.cp_refund || 0) * rank;
    const newDefect: CharacterDefect = {
      id: uuidv4(),
      template,
      rank,
      cpRefund,
      notes: '',
      source: 'custom',
      customInputs: customInputs || {},
    };
    
    setCharacter((prev: BesmCharacter) => ({
      ...prev,
      defects: [...prev.defects, newDefect],
      availableCP: prev.availableCP + newDefect.cpRefund
    }));
  }, []);

  const updateDefect = useCallback((id: string, updates: Partial<CharacterDefect>) => {
    setCharacter((prev: BesmCharacter) => {
      const defectIndex = prev.defects.findIndex((d: CharacterDefect) => d.id === id);
      if (defectIndex === -1) return prev;
      
      const currentDefect = prev.defects[defectIndex];
      const updatedRank = updates.rank !== undefined ? updates.rank : currentDefect.rank;
      const newCpRefund = (currentDefect.template.cp_refund || 0) * updatedRank;

      const updatedDefects = [...prev.defects];
      updatedDefects[defectIndex] = {
        ...currentDefect,
        ...updates,
        rank: updatedRank,
        cpRefund: newCpRefund,
      };
      
      return {
        ...prev,
        defects: updatedDefects
      };
    });
  }, []);

  const removeDefect = useCallback((id: string) => {
    setCharacter((prev: BesmCharacter) => ({
      ...prev,
      defects: prev.defects.filter((d: CharacterDefect) => d.id !== id),
    }));
  }, []);

  const applyClassTemplate = useCallback((template: ClassTemplate) => {
    setCharacter((prev: BesmCharacter) => ({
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
    setCharacter((prev: BesmCharacter) => ({
      ...prev,
      templates: {
        ...prev.templates,
        class: null
      },
      characterClass: null,
      class: undefined
    }));
  }, []);

  const resetCharacter = useCallback(() => {
    setCharacter(createEmptyBesmCharacter());
  }, []);

  return {
    character,
    nextStep,
    prevStep,
    goToStep,
    resetCharacter,
    updateCharacter,
    addAttribute,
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
    computeAlternateFormBudget,
    saveAlternateFormConfig,
    currentStep,
  };
};

export default useBesmCharacterBuilder;
