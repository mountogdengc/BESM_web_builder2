import { AttributeTemplate } from '../data/attributesLibrary';
import { DefectTemplate } from '../data/defectsLibrary';
import { ClassTemplate } from '../data/classTemplatesLibrary';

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
  characterClass: ClassTemplate | null;
  
  // Attributes & Defects
  attributes: CharacterAttribute[];
  defects: CharacterDefect[];
  
  // Skills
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

export interface CharacterAttribute {
  template: AttributeTemplate;
  level: number;
  customInputs?: Record<string, any>;
  cpCost: number;
  notes?: string;
}

export interface CharacterDefect {
  template: DefectTemplate;
  rank: number;
  cpRefund: number;
  notes?: string;
}

export interface CharacterSkill {
  name: string;
  level: number;
  specialization?: string;
  cpCost: number;
}

// Helper function to create an empty BESM character
export const createEmptyBesmCharacter = (totalCP: number = 80): BesmCharacter => {
  return {
    name: '',
    identity: '',
    description: '',
    totalCP,
    availableCP: totalCP,
    stats: {
      body: 1,
      mind: 1,
      soul: 1
    },
    characterClass: null,
    attributes: [],
    defects: [],
    skills: [],
    derivedValues: {
      healthPoints: 40,
      energyPoints: 40,
      attackCombatValue: 0,
      defenseCombatValue: 0,
      damage: 0,
      armorRating: 0
    },
    appearance: '',
    background: '',
    personality: '',
    notes: ''
  };
};
