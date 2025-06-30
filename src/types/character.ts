export interface Character {
  // Basic Info
  name: string;
  identity: string;
  description: string;
  
  // Step 1: Campaign
  campaignRank: 'street' | 'mid' | 'world' | 'godlike';
  
  // Step 2: Rank Pool
  rankPool: RankPool;
  availableRanks: RankPool;
  
  // Step 3: Origin
  origin: Origin | null;
  
  // Step 4: Abilities
  abilities: Abilities;
  
  // Step 5: Powers/Gear
  powers: Power[];
  gear: Gear[];
  stunts: Stunt[];
  
  // Step 6: Talents
  talents: Talent[];
  
  // Step 7: Contacts
  contacts: Contact[];
  
  // Step 8: Perks & Hitches
  perks: Perk[];
  hitches: Hitch[];
  pickBalance: number;
  
  // Step 9: Calling
  calling: string;
  
  // Step 10: Final Details
  side?: 'heroic' | 'villainous' | 'unaligned';
  baseOfOperations?: string;
  knownRelatives?: string;
  gender?: string;
  age?: number;
  height?: string;
  weight?: string;
  hairColor?: string;
  eyeColor?: string;
  appearance?: string;
  notes?: string;
  
  // Secondary Abilities
  health: number;
  mind: number;
  karma: number;
  resources: string;
  renown: number;
  
  // Rank Management
  aboveCapRanks: number; // Track how many abilities/powers are +1RS above campaign limit
  originBonusesUsed?: {
    fighting: boolean;
    agility: boolean;
    strength: boolean;
    endurance: boolean;
    reason: boolean;
    intuition: boolean;
    psyche: boolean;
    dynamic: boolean;
  };
  
  // Free bonuses from origin
  freeTalentsUsed?: number; // Track how many free talents have been used
  freeContactsUsed?: number; // Track how many free contacts have been used
}

export interface RankPool {
  FE02: number;
  PR04: number;
  TY06: number;
  GD10: number;
  EX20: number;
  RM30: number;
  IN40: number;
  AM50: number;
  MG75: number;
  UN100: number;
  AS150: number;
  LG200: number;
  WN500: number;
  DV1000: number;
  GL3000: number;
  CZ5000: number;
}

export interface Origin {
  id: string;
  name: string;
  description: string;
  bonuses: OriginBonus[];
  hitches: string[];
  special: string[];
}

export interface OriginBonus {
  type: 'ability' | 'renown' | 'talent' | 'contact';
  value: string;
  amount: number;
}

export interface Abilities {
  fighting: string;
  agility: string;
  strength: string;
  endurance: string;
  reason: string;
  intuition: string;
  psyche: string;
  dynamic: string;
}

export interface Power {
  name: string;
  rank: string;
  description: string;
  stunts: PowerStunt[];
  origin?: string;
  enhancements?: string[];
  limitations?: string[];
  category?: string;
}

export interface PowerStunt {
  name: string;
  rank: string;
  description: string;
}

export interface Stunt {
  name: string;
  associatedPower: string;
  description: string;
  featSuccesses: number; // Track how many times character has succeeded FEAT rolls
}

export interface Gear {
  name: string;
  rank: string;
  description: string;
}

export interface Talent {
  name: string;
  type: 'combat' | 'battle' | 'weapon' | 'mystical' | 'mental' | 'common' | 'professional' | 'special' | 'new';
  specialization?: string;
  description: string;
  isFree?: boolean; // Track if this talent was gained for free from origin
}

export interface Contact {
  id: string;
  name: string;
  type: string;
  subcategory?: string;
  relationship: string;
  identity: 'secret' | 'heroic' | 'both';
  customDescription?: string;
  isFree?: boolean; // Track if this contact was gained for free from origin
}

export interface Perk {
  name: string;
  pickCost: number;
  description: string;
}

export interface Hitch {
  name: string;
  pickValue: number;
  description: string;
}