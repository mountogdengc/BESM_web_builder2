// Global type declarations for BESM Character Builder

// Declare modules for all component imports
declare module './components/besm-steps/Step1CharacterConcept' {
  import React from 'react';
  import { BesmCharacter } from './types/besm-character';
  
  export interface Step1CharacterConceptProps {
    character: BesmCharacter;
    onCharacterUpdate: (updates: Partial<BesmCharacter>) => void;
  }
  
  export const Step1CharacterConcept: React.FC<Step1CharacterConceptProps>;
}

declare module './components/besm-steps/Step2Stats' {
  import React from 'react';
  import { BesmCharacter } from './types/besm-character';
  
  export interface Step2StatsProps {
    character: BesmCharacter;
    onStatChange: (stat: 'body' | 'mind' | 'soul', value: number) => void;
  }
  
  export const Step2Stats: React.FC<Step2StatsProps>;
}

declare module './components/besm-steps/Step3Templates' {
  import React from 'react';
  import { BesmCharacter } from './types/besm-character';
  
  export interface Step3TemplatesProps {
    character: BesmCharacter;
    onTemplateSelect: (templateId: string, selected: boolean) => void;
  }
  
  export const Step3Templates: React.FC<Step3TemplatesProps>;
}

declare module './components/besm-steps/Step4Attributes' {
  import React from 'react';
  import { BesmCharacter } from './types/besm-character';
  
  export interface Step4AttributesProps {
    character: BesmCharacter;
    onAttributeAdd: (attributeId: string) => void;
    onAttributeRemove: (attributeId: string) => void;
    onAttributeLevelChange: (attributeId: string, level: number) => void;
  }
  
  export const Step4Attributes: React.FC<Step4AttributesProps>;
}

declare module './components/besm-steps/Step5Defects' {
  import React from 'react';
  import { BesmCharacter } from './types/besm-character';
  
  export interface Step5DefectsProps {
    character: BesmCharacter;
    onDefectAdd: (defectId: string) => void;
    onDefectRemove: (defectId: string) => void;
    onDefectLevelChange: (defectId: string, level: number) => void;
  }
  
  export const Step5Defects: React.FC<Step5DefectsProps>;
}

declare module './components/besm-steps/Step6Skills' {
  import React from 'react';
  import { BesmCharacter } from './types/besm-character';
  
  export interface Step6SkillsProps {
    character: BesmCharacter;
    onSkillAdd: (skillId: string) => void;
    onSkillRemove: (skillId: string) => void;
    onSkillLevelChange: (skillId: string, level: number) => void;
  }
  
  export const Step6Skills: React.FC<Step6SkillsProps>;
}

declare module './components/besm-steps/Step7FinalTouches' {
  import React from 'react';
  import { BesmCharacter } from './types/besm-character';
  
  export interface Step7FinalTouchesProps {
    character: BesmCharacter;
    onCharacterUpdate: (updates: Partial<BesmCharacter>) => void;
    onExport: () => void;
    onReset?: () => void;
  }
  
  export const Step7FinalTouches: React.FC<Step7FinalTouchesProps>;
}

declare module './components/CPDisplay' {
  import React from 'react';
  
  export interface CPDisplayProps {
    available: number;
    total: number;
  }
  
  export const CPDisplay: React.FC<CPDisplayProps>;
}
