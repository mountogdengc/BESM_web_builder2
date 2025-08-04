import { AttributeTemplate } from '../data/attributesLibrary';
import { DefectTemplate } from '../data/defectsLibrary';
import { EnhancementTemplate } from '../data/enhancementsLibrary';
import { LimiterTemplate } from '../data/limitersLibrary';
import { ClassTemplate } from '../data/classTemplatesLibrary';
import { RaceTemplate } from '../data/raceTemplatesLibrary';
import { SizeTemplate, SizeModifiers } from '../data/sizeTemplatesLibrary';

// Define the TemplateSource type
export type TemplateSource = 'base' | 'class' | 'race' | 'size' | string;

export interface BesmCharacter {
  // Basic Info
  name: string;
  identity: string;
  description: string;
  
  // Character Points
  totalCP: number;
  availableCP: number;
  
  // Stats
  stats: {
    body: number;
    mind: number;
    soul: number;
  };
  
  // Templates
  templates: {
    race: RaceTemplate | null;
    class: ClassTemplate | null;
    size: SizeTemplate | null;
  };
  sizeModifiers?: SizeModifiers;
  totalPointsSpent: number;
  // Keeping these for backward compatibility
  race?: RaceTemplate;
  class?: ClassTemplate;
  size?: SizeTemplate;
  characterClass: ClassTemplate | null;
  
  // Attributes & Defects
  attributes: CharacterAttribute[];
  defects: CharacterDefect[];
  skills: CharacterSkill[];
  
  // Derived Values
  derivedValues: {
    healthPoints: number;
    energyPoints: number;
    attackCombatValue: number;
    defenseCombatValue: number;
    damage: number;
    armorRating: number;
  };
  
  // Personal Details
  baseOfOperations?: string;
  knownRelatives?: string;
  gender?: string;
  age?: number;
  height?: string;
  weight?: string;
  hairColor?: string;
  eyeColor?: string;
  appearance?: string;
  background?: string;
  personality?: string;
  notes?: string;
}

export interface AttributeEnhancement {
  id: string;
  template: EnhancementTemplate;
  notes: string;
}

export interface AttributeDefect {
  id: string;
  template: DefectTemplate;
  rank: number;
  notes: string;
}

export interface AttributeLimiter {
  id: string;
  template: LimiterTemplate;
  assignments?: number; // number of assignments/picks selected by user
  notes: string;
}

export interface CharacterAttribute {
  id: string;
  template: AttributeTemplate;
  level: number;
  cpCost: number;
  notes: string;
  source: TemplateSource;
  isCustom: boolean;
  customInputs: Record<string, any>;
  enhancements: AttributeEnhancement[];
  defects: AttributeDefect[];
  limiters: AttributeLimiter[];
  selectedOptions?: string[];
}

export interface CharacterDefect {
  id: string;
  template: DefectTemplate;
  rank: number;
  cpRefund: number;
  notes: string;
  source: TemplateSource;
  customInputs?: Record<string, any>;
}

export interface CharacterSkill {
  id: string;
  name: string;
  description: string;
  level: number;
  cpCost: number;
  attribute: string;
  notes: string;
  source: TemplateSource;
  customInputs?: Record<string, any>;
  category?: string;
}

// Helper function to create an empty BESM character
export function createEmptyBesmCharacter(totalCP: number = 80): BesmCharacter {
  return {
    name: '',
    identity: '',
    description: '',
    totalCP: totalCP,
    availableCP: totalCP,
    stats: {
      body: 5,
      mind: 5,
      soul: 5,
    },
    templates: {
      class: null,
      race: null,
      size: null,
    },
    characterClass: null,
    race: undefined,
    class: undefined,
    size: undefined,
    sizeModifiers: undefined,
    totalPointsSpent: 0,
    attributes: [],
    defects: [],
    skills: [],
    derivedValues: {
      healthPoints: 25,
      energyPoints: 25,
      attackCombatValue: 5,
      defenseCombatValue: 5,
      damage: 5,
      armorRating: 0,
    },
    baseOfOperations: '',
    background: '',
    notes: '',
  };
}
