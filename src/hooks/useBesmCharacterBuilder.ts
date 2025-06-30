import { useState, useCallback, useEffect } from 'react';
import { BesmCharacter, CharacterAttribute, CharacterDefect, createEmptyBesmCharacter } from '../types/besm-character';
import { AttributeTemplate, calculateAttributeCost } from '../data/attributesLibrary';
import { DefectTemplate, calculateDefectBonus } from '../data/defectsLibrary';
import { ClassTemplate } from '../data/classTemplatesLibrary';

export const useBesmCharacterBuilder = () => {
  const [character, setCharacter] = useState<BesmCharacter>(createEmptyBesmCharacter());
  const [currentStep, setCurrentStep] = useState(1);

  // Update character with partial data
  const updateCharacter = useCallback((updates: Partial<BesmCharacter>) => {
    setCharacter(prev => ({ ...prev, ...updates }));
  }, []);

  // Set character points
  const setCharacterPoints = useCallback((totalCP: number) => {
    updateCharacter({
      totalCP,
      availableCP: totalCP
    });
  }, [updateCharacter]);

  // Add or update a stat
  const updateStat = useCallback((stat: 'body' | 'mind' | 'soul', value: number) => {
    const currentValue = character.stats[stat];
    const cpDifference = (value - currentValue) * 3; // Each stat point costs 3 CP
    
    if (character.availableCP < cpDifference) {
      return false; // Not enough CP
    }
    
    setCharacter(prev => ({
      ...prev,
      stats: {
        ...prev.stats,
        [stat]: value
      },
      availableCP: prev.availableCP - cpDifference
    }));
    
    // Recalculate derived values
    recalculateDerivedValues();
    
    return true;
  }, [character.stats, character.availableCP]);

  // Add an attribute to the character
  const addAttribute = useCallback((template: AttributeTemplate, level: number, customInputs?: Record<string, any>) => {
    const cpCost = calculateAttributeCost(template, level, customInputs);
    
    if (character.availableCP < cpCost) {
      return false; // Not enough CP
    }
    
    const newAttribute: CharacterAttribute = {
      template,
      level,
      customInputs,
      cpCost
    };
    
    setCharacter(prev => ({
      ...prev,
      attributes: [...prev.attributes, newAttribute],
      availableCP: prev.availableCP - cpCost
    }));
    
    // Recalculate derived values
    recalculateDerivedValues();
    
    return true;
  }, [character.availableCP]);

  // Update an existing attribute
  const updateAttribute = useCallback((index: number, level: number, customInputs?: Record<string, any>) => {
    const attribute = character.attributes[index];
    if (!attribute) return false;
    
    const oldCost = attribute.cpCost;
    const newCost = calculateAttributeCost(attribute.template, level, customInputs);
    const cpDifference = newCost - oldCost;
    
    if (character.availableCP < cpDifference) {
      return false; // Not enough CP
    }
    
    const updatedAttributes = [...character.attributes];
    updatedAttributes[index] = {
      ...attribute,
      level,
      customInputs,
      cpCost: newCost
    };
    
    setCharacter(prev => ({
      ...prev,
      attributes: updatedAttributes,
      availableCP: prev.availableCP - cpDifference
    }));
    
    // Recalculate derived values
    recalculateDerivedValues();
    
    return true;
  }, [character.attributes, character.availableCP]);

  // Remove an attribute
  const removeAttribute = useCallback((index: number) => {
    const attribute = character.attributes[index];
    if (!attribute) return false;
    
    const updatedAttributes = character.attributes.filter((_, i) => i !== index);
    
    setCharacter(prev => ({
      ...prev,
      attributes: updatedAttributes,
      availableCP: prev.availableCP + attribute.cpCost
    }));
    
    // Recalculate derived values
    recalculateDerivedValues();
    
    return true;
  }, [character.attributes]);

  // Add a defect to the character
  const addDefect = useCallback((template: DefectTemplate, rank: number) => {
    const cpRefund = calculateDefectBonus(template, rank);
    
    const newDefect: CharacterDefect = {
      template,
      rank,
      cpRefund
    };
    
    setCharacter(prev => ({
      ...prev,
      defects: [...prev.defects, newDefect],
      availableCP: prev.availableCP + cpRefund
    }));
    
    // Recalculate derived values
    recalculateDerivedValues();
    
    return true;
  }, []);

  // Update an existing defect
  const updateDefect = useCallback((index: number, rank: number) => {
    const defect = character.defects[index];
    if (!defect) return false;
    
    const oldRefund = defect.cpRefund;
    const newRefund = calculateDefectBonus(defect.template, rank);
    const cpDifference = newRefund - oldRefund;
    
    const updatedDefects = [...character.defects];
    updatedDefects[index] = {
      ...defect,
      rank,
      cpRefund: newRefund
    };
    
    setCharacter(prev => ({
      ...prev,
      defects: updatedDefects,
      availableCP: prev.availableCP + cpDifference
    }));
    
    // Recalculate derived values
    recalculateDerivedValues();
    
    return true;
  }, [character.defects]);

  // Remove a defect
  const removeDefect = useCallback((index: number) => {
    const defect = character.defects[index];
    if (!defect) return false;
    
    const updatedDefects = character.defects.filter((_, i) => i !== index);
    
    setCharacter(prev => ({
      ...prev,
      defects: updatedDefects,
      availableCP: prev.availableCP - defect.cpRefund
    }));
    
    // Recalculate derived values
    recalculateDerivedValues();
    
    return true;
  }, [character.defects]);

  // Apply a character class template
  const applyClassTemplate = useCallback((template: ClassTemplate) => {
    // Calculate how many CP we need to refund from current attributes/defects
    let cpToRefund = 0;
    
    // Create new character with template applied
    const newCharacter: BesmCharacter = {
      ...character,
      characterClass: template,
      availableCP: character.totalCP // Reset available CP
    };
    
    // Apply template stats
    if (template.stats) {
      template.stats.forEach(stat => {
        switch(stat.stat.toLowerCase()) {
          case 'body':
            newCharacter.stats.body += stat.value;
            cpToRefund += stat.points;
            break;
          case 'mind':
            newCharacter.stats.mind += stat.value;
            cpToRefund += stat.points;
            break;
          case 'soul':
            newCharacter.stats.soul += stat.value;
            cpToRefund += stat.points;
            break;
        }
      });
    }
    
    // Apply template attributes
    const templateAttributes: CharacterAttribute[] = template.attributes.map(attr => {
      const attributeTemplate = {
        name: attr.name,
        key: attr.key,
        cost_per_level: attr.points / attr.level,
        relevant_stat: null,
        is_human_attribute: true,
        description: attr.details || '',
        source: 'Template',
        levels: {},
      } as AttributeTemplate;
      
      cpToRefund += attr.points;
      
      return {
        template: attributeTemplate,
        level: attr.level,
        customInputs: attr.details ? { details: attr.details } : undefined,
        cpCost: attr.points
      };
    });
    
    // Apply template defects
    const templateDefects: CharacterDefect[] = template.defects.map(defect => {
      const defectTemplate = {
        name: defect.name,
        key: defect.key,
        rank_type: 'Lesser' as const,
        cp_refund: defect.cp_refund,
        max_rank: 3,
        description: defect.details,
        source: 'Template',
        ranks: []
      } as DefectTemplate;
      
      cpToRefund -= defect.cp_refund;
      
      return {
        template: defectTemplate,
        rank: defect.rank,
        cpRefund: defect.cp_refund,
        notes: defect.details
      };
    });
    
    // Update character with template data
    newCharacter.attributes = [...character.attributes, ...templateAttributes];
    newCharacter.defects = [...character.defects, ...templateDefects];
    newCharacter.availableCP -= (template.totalPoints - cpToRefund);
    
    setCharacter(newCharacter);
    
    // Recalculate derived values
    recalculateDerivedValues();
    
    return true;
  }, [character]);

  // Remove the applied class template
  const removeClassTemplate = useCallback(() => {
    if (!character.characterClass) return false;
    
    // Remove template attributes and defects
    const templateAttributeKeys = character.characterClass.attributes.map(a => a.key);
    const templateDefectKeys = character.characterClass.defects.map(d => d.key);
    
    const filteredAttributes = character.attributes.filter(
      attr => !templateAttributeKeys.includes(attr.template.key)
    );
    
    const filteredDefects = character.defects.filter(
      defect => !templateDefectKeys.includes(defect.template.key)
    );
    
    // Reset stats to default
    const newCharacter: BesmCharacter = {
      ...character,
      characterClass: null,
      stats: {
        body: 5,
        mind: 5,
        soul: 5
      },
      attributes: filteredAttributes,
      defects: filteredDefects,
      availableCP: character.totalCP
    };
    
    // Recalculate available CP
    let usedCP = 0;
    
    // CP for stats
    usedCP += (newCharacter.stats.body - 5) * 3;
    usedCP += (newCharacter.stats.mind - 5) * 3;
    usedCP += (newCharacter.stats.soul - 5) * 3;
    
    // CP for attributes
    newCharacter.attributes.forEach(attr => {
      usedCP += attr.cpCost;
    });
    
    // CP refunded from defects
    newCharacter.defects.forEach(defect => {
      usedCP -= defect.cpRefund;
    });
    
    newCharacter.availableCP = newCharacter.totalCP - usedCP;
    
    setCharacter(newCharacter);
    
    // Recalculate derived values
    recalculateDerivedValues();
    
    return true;
  }, [character]);

  // Recalculate derived values based on stats, attributes, and defects
  const recalculateDerivedValues = useCallback(() => {
    // Base values from stats
    const healthPoints = character.stats.body * 10;
    const energyPoints = character.stats.soul * 10;
    let attackCombatValue = Math.floor((character.stats.body + character.stats.mind) / 2);
    let defenseCombatValue = Math.floor((character.stats.body + character.stats.soul) / 2);
    let damage = character.stats.body;
    let armorRating = 0;
    
    // Modify based on attributes
    character.attributes.forEach(attr => {
      const template = attr.template;
      const level = attr.level;
      
      // Apply stat modifiers from attributes
      if (template.stat_mods) {
        // Handle derived stat modifiers
        if (template.stat_mods.derived) {
          if (template.stat_mods.derived['Attack Combat Value']) {
            attackCombatValue += template.stat_mods.derived['Attack Combat Value'] * level;
          }
          if (template.stat_mods.derived['Defense Combat Value']) {
            defenseCombatValue += template.stat_mods.derived['Defense Combat Value'] * level;
          }
          if (template.stat_mods.derived['Damage']) {
            damage += template.stat_mods.derived['Damage'] * level;
          }
          if (template.stat_mods.derived['Armour Rating']) {
            armorRating += template.stat_mods.derived['Armour Rating'] * level;
          }
          if (template.stat_mods.derived['Health Points']) {
            // Additional HP from attributes
          }
          if (template.stat_mods.derived['Energy Points']) {
            // Additional EP from attributes
          }
        }
      }
      
      // Special handling for specific attributes
      switch (template.key) {
        case 'attack_mastery':
          attackCombatValue += level;
          break;
        case 'defence_mastery':
          defenseCombatValue += level;
          break;
        case 'armour':
          armorRating += level * 5;
          break;
        case 'tough':
          // Increases HP
          break;
      }
    });
    
    // Modify based on defects
    character.defects.forEach(defect => {
      const template = defect.template;
      const rank = defect.rank;
      
      // Apply stat modifiers from defects
      if (template.stat_mods) {
        // Handle derived stat modifiers
        // Similar to attributes but with negative effects
      }
      
      // Special handling for specific defects
      switch (template.key) {
        case 'weak_point':
          // Reduces effective armor
          break;
        case 'vulnerability':
          // Special handling for vulnerabilities
          break;
      }
    });
    
    setCharacter(prev => ({
      ...prev,
      derivedValues: {
        healthPoints,
        energyPoints,
        attackCombatValue,
        defenseCombatValue,
        damage,
        armorRating
      }
    }));
  }, [character.stats, character.attributes, character.defects]);

  // Navigation functions
  const nextStep = useCallback(() => {
    setCurrentStep(prev => Math.min(prev + 1, 7));
  }, []);

  const prevStep = useCallback(() => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  }, []);

  const goToStep = useCallback((step: number) => {
    setCurrentStep(Math.max(1, Math.min(step, 7)));
  }, []);

  const resetCharacter = useCallback(() => {
    setCharacter(createEmptyBesmCharacter());
    setCurrentStep(1);
  }, []);

  // Recalculate derived values whenever stats, attributes, or defects change
  useEffect(() => {
    recalculateDerivedValues();
  }, [character.stats, character.attributes, character.defects, recalculateDerivedValues]);

  return {
    character,
    currentStep,
    updateCharacter,
    setCharacterPoints,
    updateStat,
    addAttribute,
    updateAttribute,
    removeAttribute,
    addDefect,
    updateDefect,
    removeDefect,
    applyClassTemplate,
    removeClassTemplate,
    recalculateDerivedValues,
    nextStep,
    prevStep,
    goToStep,
    resetCharacter
  };
};
