import React from 'react';
import { BesmCharacter } from '../../types/besm-character';

// Step1CharacterConcept declarations
export interface Step1CharacterConceptProps {
  character: BesmCharacter;
  onCharacterUpdate: (updates: Partial<BesmCharacter>) => void;
}
export const Step1CharacterConcept: React.FC<Step1CharacterConceptProps>;

// Step2Stats declarations
export interface Step2StatsProps {
  character: BesmCharacter;
  onStatChange: (stat: 'body' | 'mind' | 'soul', value: number) => void;
}
export const Step2Stats: React.FC<Step2StatsProps>;

// Step3Templates declarations
export interface Step3TemplatesProps {
  character: BesmCharacter;
  onTemplateSelect: (templateId: string, selected: boolean) => void;
}
export const Step3Templates: React.FC<Step3TemplatesProps>;

// Step4Attributes declarations
export interface Step4AttributesProps {
  character: BesmCharacter;
  onAttributeAdd: (attributeId: string) => void;
  onAttributeRemove: (attributeId: string) => void;
  onAttributeLevelChange: (attributeId: string, level: number) => void;
}
export const Step4Attributes: React.FC<Step4AttributesProps>;

// Step5Defects declarations
export interface Step5DefectsProps {
  character: BesmCharacter;
  onDefectAdd: (defectId: string) => void;
  onDefectRemove: (defectId: string) => void;
  onDefectLevelChange: (defectId: string, level: number) => void;
}
export const Step5Defects: React.FC<Step5DefectsProps>;

// Step6Skills declarations
export interface Step6SkillsProps {
  character: BesmCharacter;
  onSkillAdd: (skillId: string) => void;
  onSkillRemove: (skillId: string) => void;
  onSkillLevelChange: (skillId: string, level: number) => void;
}
export const Step6Skills: React.FC<Step6SkillsProps>;

// Step7FinalTouches declarations
export interface Step7FinalTouchesProps {
  character: BesmCharacter;
  onCharacterUpdate: (updates: Partial<BesmCharacter>) => void;
  onExport: () => void;
  onReset?: () => void;
}
export const Step7FinalTouches: React.FC<Step7FinalTouchesProps>;
