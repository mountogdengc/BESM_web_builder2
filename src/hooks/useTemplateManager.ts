import { useCallback } from 'react';
import { BesmCharacter, CharacterAttribute, CharacterDefect } from '../types/besm-character';
import { RaceTemplate, RaceTemplateAttribute, RaceTemplateDefect } from '../data/raceTemplatesLibrary';
import { ClassTemplate, ClassTemplateAttribute, ClassTemplateDefect } from '../data/classTemplatesLibrary';
import { SizeTemplate, SizeTemplateAttribute, SizeTemplateDefect } from '../data/sizeTemplatesLibrary';

type TemplateType = 'race' | 'class' | 'size';

type TemplateAttribute = RaceTemplateAttribute | ClassTemplateAttribute | SizeTemplateAttribute;
type TemplateDefect = RaceTemplateDefect | ClassTemplateDefect | SizeTemplateDefect;

export const useTemplateManager = (
  character: BesmCharacter,
  updateCharacter: (updates: Partial<BesmCharacter>) => void
) => {
  // Apply a template to the character
  const applyTemplate = useCallback((template: RaceTemplate | ClassTemplate | SizeTemplate) => {
    if (!template) return false;

    let cpSpent = 0;
    const newAttributes: CharacterAttribute[] = [];
    const newDefects: CharacterDefect[] = [];

    // Add attributes from template
    template.attributes.forEach((attr: TemplateAttribute) => {
      const points = 'points' in attr ? attr.points || 0 : 0;
      const level = 'level' in attr ? attr.level || 1 : 1;
      const customName = 'custom_name' in attr ? attr.custom_name : '';
      const key = 'key' in attr ? attr.key : '';
      const description = 'user_description' in attr 
        ? attr.user_description 
        : 'details' in attr 
          ? attr.details 
          : '';
      
      cpSpent += points;
      
      newAttributes.push({
        id: `attr-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: customName || 'Unnamed Attribute',
        level,
        points,
        description: description || '',
        cpCost: points,
        notes: ''
      });
    });

    // Add defects from template
    template.defects.forEach((defect: TemplateDefect) => {
      const cpRefund = 'cp_refund' in defect ? defect.cp_refund || 0 : 0;
      const rank = 'rank' in defect ? defect.rank || 1 : 1;
      const customName = 'custom_name' in defect ? defect.custom_name : '';
      const description = 'user_description' in defect 
        ? defect.user_description 
        : 'details' in defect 
          ? defect.details 
          : '';
      
      cpSpent -= cpRefund;
      
      newDefects.push({
        id: `defect-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: customName || 'Unnamed Defect',
        rank,
        cpRefund,
        description: description || '',
        notes: ''
      });
    });

    // Update character with template data
    const update: Partial<BesmCharacter> = {
      attributes: [...character.attributes, ...newAttributes],
      defects: [...character.defects, ...newDefects],
      availableCP: character.availableCP - cpSpent,
      totalPointsSpent: character.totalPointsSpent + cpSpent
    };

    // Set template-specific properties
    if (template.template === 'race') {
      update.race = template as RaceTemplate;
    } else if (template.template === 'class') {
      update.class = template as ClassTemplate;
    } else if (template.template === 'size') {
      const sizeTemplate = template as SizeTemplate;
      update.size = sizeTemplate;
      update.sizeModifiers = sizeTemplate.modifiers;
    }

    updateCharacter(update);
    return true;
  }, [character.attributes, character.defects, character.availableCP, character.totalPointsSpent, updateCharacter]);

  // Remove a template from the character
  const removeTemplate = useCallback((templateType: TemplateType) => {
    // Get the current template
    const currentTemplate = 
      templateType === 'race' ? character.race :
      templateType === 'class' ? character.class :
      character.size;

    if (!currentTemplate) return false;

    // Calculate CP to refund
    let cpRefund = 0;
    
    // Sum up attribute costs and defect refunds
    currentTemplate.attributes.forEach(attr => {
      cpRefund -= attr.points || 0;
    });
    
    currentTemplate.defects.forEach(defect => {
      cpRefund += defect.cp_refund || 0;
    });

    // Remove attributes and defects from this template
    const templateAttributeNames = new Set(
      currentTemplate.attributes.map(a => a.custom_name || a.name || '')
    );
    
    const templateDefectNames = new Set(
      currentTemplate.defects.map(d => d.custom_name || d.name || '')
    );
    
    const remainingAttributes = character.attributes.filter(
      attr => !templateAttributeNames.has(attr.template.name)
    );
    
    const remainingDefects = character.defects.filter(
      defect => !templateDefectNames.has(defect.template.name)
    );

    // Update character
    const update: Partial<BesmCharacter> = {
      attributes: remainingAttributes,
      defects: remainingDefects,
      availableCP: character.availableCP + cpRefund,
      totalPointsSpent: character.totalPointsSpent - cpRefund
    };

    // Clear the appropriate template reference
    if (templateType === 'race') {
      update.race = undefined;
    } else if (templateType === 'class') {
      update.class = undefined;
    } else if (templateType === 'size') {
      update.size = undefined;
      update.sizeModifiers = undefined;
    }

    updateCharacter(update);
    return true;
  }, [character, updateCharacter]);

  // Check if a template is applied
  const isTemplateApplied = useCallback((template: RaceTemplate | ClassTemplate | SizeTemplate): boolean => {
    if (!template) return false;
    
    const templateName = 'name' in template ? template.name : '';
    
    if (template.template === 'race') {
      return character.race && 'name' in character.race 
        ? character.race.name === templateName
        : false;
    } else if (template.template === 'class') {
      return character.class && 'name' in character.class
        ? character.class.name === templateName
        : false;
    } else if (template.template === 'size') {
      return character.size && 'name' in character.size
        ? character.size.name === templateName
        : false;
    }
    
    return false;
  }, [character.race, character.class, character.size]);

  return {
    applyTemplate,
    removeTemplate,
    isTemplateApplied
  };
};
