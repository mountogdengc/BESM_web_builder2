// Skills cost tables by genre and optional subgenre (scaffold)
// Keys should match exact names from the published tables.

export type GenreKey =
  | 'DEFAULT Multi-Genre'
  | 'Modern Day'
  | 'Fantasy & Future'
  | 'Historical';

export type ModernDaySubgenre =
  | 'Action Adventure'
  | 'Animal Adventure'
  | 'Classic Horror'
  | 'Detective'
  | 'Loony Cartoons'
  | 'Romantic Comedy'
  | 'Slice of Life'
  | 'Spy Thriller'
  | 'Supernatural Occult';

export const ModernDaySubgenres: ModernDaySubgenre[] = [
  'Action Adventure',
  'Animal Adventure',
  'Classic Horror',
  'Detective',
  'Loony Cartoons',
  'Romantic Comedy',
  'Slice of Life',
  'Spy Thriller',
  'Supernatural Occult',
];

// Each skill maps to an array of costs per rank [rank1..rank6]; for uniform costs, use [n, n, n, n, n, n]
export type SkillRankCosts = [number, number, number, number, number, number];

export type SkillsCostMap = { [skillName: string]: SkillRankCosts };
export interface SkillsCostsByGenre {
  [genre: string]: SkillsCostMap | { [subgenre: string]: SkillsCostMap };
}

// Starter table: DEFAULT Multi-Genre with placeholder values (1 SP per rank)
const onePerRank: SkillRankCosts = [1, 1, 1, 1, 1, 1];

export const skillsCostsByGenre: SkillsCostsByGenre = {
  'DEFAULT Multi-Genre': {
    Acrobatics: onePerRank,
    Acting: onePerRank,
    'Animal Training': onePerRank,
    Architecture: onePerRank,
    'Area Knowledge': onePerRank,
    Art: onePerRank,
    Athletics: onePerRank,
    Artisan: onePerRank,
    'Biological Sciences': onePerRank,
    Boating: onePerRank,
    Burglary: onePerRank,
    Business: onePerRank,
    Civilization: onePerRank,
    Climbing: onePerRank,
    Computers: onePerRank,
    'Controlled Breathing': onePerRank,
    'Cultural Arts': onePerRank,
    Demolitions: onePerRank,
    Disguise: onePerRank,
    'Domestic Arts': onePerRank,
    Driving: onePerRank,
    Engineering: onePerRank,
    'Environmental Sciences': onePerRank,
    Electronics: onePerRank,
    Empathy: onePerRank,
    Etiquette: onePerRank,
    Forgery: onePerRank,
    Gaming: onePerRank,
    Interrogation: onePerRank,
    Intimidation: onePerRank,
    Languages: onePerRank,
    Law: onePerRank,
    Leadership: onePerRank,
    Listening: onePerRank,
    Mechanics: onePerRank,
    Medical: onePerRank,
    'Military Sciences': onePerRank,
    Naturopathy: onePerRank,
    Navigation: onePerRank,
    Occult: onePerRank,
    Occupation: onePerRank,
    'Performing Arts': onePerRank,
    Persuasion: onePerRank,
    'Physical Sciences': onePerRank,
    Piloting: onePerRank,
    Poisons: onePerRank,
    'Police Sciences': onePerRank,
    Powerlifting: onePerRank,
    Religion: onePerRank,
    Riding: onePerRank,
    Search: onePerRank,
    Seduction: onePerRank,
    'Sleight of Hand': onePerRank,
    'Social Sciences': onePerRank,
    Sports: onePerRank,
    Stealth: onePerRank,
    'Street Sense': onePerRank,
    Survival: onePerRank,
    Swimming: onePerRank,
    'Urban Tracking': onePerRank,
    'Unique Skill': onePerRank,
    'Visual Arts': onePerRank,
    'Wilderness Tracking': onePerRank,
    Weapons: onePerRank,
    Writing: onePerRank,
  },
  // Modern Day supports multiple subgenres; scaffold empty maps to be transcribed
  'Modern Day': {
    'Action Adventure': {
      Acrobatics: [3,3,3,3,3,3],
      Acting: [1,1,1,1,1,1],
      'Animal Training': [2,2,2,2,2,2],
      Architecture: [1,1,1,1,1,1],
      'Area Knowledge': [2,2,2,2,2,2],
      Art: [1,1,1,1,1,1],
      Athletics: [1,1,1,1,1,1],
      Artisan: [1,1,1,1,1,1],
      'Biological Sciences': [1,1,1,1,1,1],
      Boating: [2,2,2,2,2,2],
      Burglary: [2,2,2,2,2,2],
      Business: [1,1,1,1,1,1],
      Civilization: [1,1,1,1,1,1],
      Climbing: [2,2,2,2,2,2],
      Computers: [3,3,3,3,3,3],
      'Controlled Breathing': [1,1,1,1,1,1],
      'Cultural Arts': [1,1,1,1,1,1],
      Demolitions: [3,3,3,3,3,3],
      Disguise: [2,2,2,2,2,2],
      'Domestic Arts': [1,1,1,1,1,1],
      Driving: [3,3,3,3,3,3],
      Engineering: [1,1,1,1,1,1],
      'Environmental Sciences': [1,1,1,1,1,1],
      Electronics: [2,2,2,2,2,2],
      Empathy: [1,1,1,1,1,1],
      Etiquette: [1,1,1,1,1,1],
      Forgery: [1,1,1,1,1,1],
      Gaming: [1,1,1,1,1,1],
      Interrogation: [2,2,2,2,2,2],
      Intimidation: [3,3,3,3,3,3],
      Languages: [1,1,1,1,1,1],
      Law: [1,1,1,1,1,1],
      Leadership: [2,2,2,2,2,2],
      Listening: [1,1,1,1,1,1],
      Mechanics: [2,2,2,2,2,2],
      Medical: [2,2,2,2,2,2],
      'Military Sciences': [2,2,2,2,2,2],
      Naturopathy: [1,1,1,1,1,1],
      Navigation: [1,1,1,1,1,1],
      Occult: [1,1,1,1,1,1],
      Occupation: [1,1,1,1,1,1],
      'Performing Arts': [3,3,3,3,3,3],
      Persuasion: [3,3,3,3,3,3],
      'Physical Sciences': [1,1,1,1,1,1],
      Piloting: [2,2,2,2,2,2],
      Poisons: [1,1,1,1,1,1],
      'Police Sciences': [1,1,1,1,1,1],
      Powerlifting: [2,2,2,2,2,2],
      Religion: [1,1,1,1,1,1],
      Riding: [1,1,1,1,1,1],
      Search: [2,2,2,2,2,2],
      Seduction: [2,2,2,2,2,2],
      'Sleight of Hand': [2,2,2,2,2,2],
      'Social Sciences': [1,1,1,1,1,1],
      Sports: [1,1,1,1,1,1],
      Stealth: [2,2,2,2,2,2],
      'Street Sense': [2,2,2,2,2,2],
      Survival: [2,2,2,2,2,2],
      Swimming: [1,1,1,1,1,1],
      'Urban Tracking': [2,2,2,2,2,2],
      'Visual Arts': [1,1,1,1,1,1],
      'Wilderness Tracking': [1,1,1,1,1,1],
      Weapons: [1,1,1,1,1,1],
      Writing: [1,1,1,1,1,1],
      'Unique Skill': [1,1,1,1,1,1],
    },
    'Animal Adventure': {
      Acrobatics: [3,3,3,3,3,3],
      'Animal Training': [2,2,2,2,2,2],
      Architecture: [2,2,2,2,2,2],
      'Area Knowledge': [3,3,3,3,3,3],
      Artisan: [1,1,1,1,1,1],
      'Biological Sciences': [2,2,2,2,2,2],
      Boating: [1,1,1,1,1,1],
      Burglary: [2,2,2,2,2,2],
      Business: [1,1,1,1,1,1],
      Civilization: [1,1,1,1,1,1],
      Climbing: [2,2,2,2,2,2],
      Computers: [1,1,1,1,1,1],
      'Controlled Breathing': [1,1,1,1,1,1],
      'Cultural Arts': [1,1,1,1,1,1],
      Demolitions: [2,2,2,2,2,2],
      Disguise: [2,2,2,2,2,2],
      'Domestic Arts': [1,1,1,1,1,1],
      Driving: [1,1,1,1,1,1],
      Engineering: [2,2,2,2,2,2],
      'Environmental Sciences': [1,1,1,1,1,1],
      Electronics: [1,1,1,1,1,1],
      Empathy: [2,2,2,2,2,2],
      Etiquette: [1,1,1,1,1,1],
      Forgery: [1,1,1,1,1,1],
      Gaming: [1,1,1,1,1,1],
      Interrogation: [2,2,2,2,2,2],
      Intimidation: [2,2,2,2,2,2],
      Languages: [1,1,1,1,1,1],
      Law: [1,1,1,1,1,1],
      Leadership: [2,2,2,2,2,2],
      Listening: [3,3,3,3,3,3],
      Mechanics: [1,1,1,1,1,1],
      Medical: [2,2,2,2,2,2],
      'Military Sciences': [2,2,2,2,2,2],
      Naturopathy: [1,1,1,1,1,1],
      Navigation: [1,1,1,1,1,1],
      Occult: [1,1,1,1,1,1],
      Occupation: [1,1,1,1,1,1],
      'Performing Arts': [2,2,2,2,2,2],
      Persuasion: [1,1,1,1,1,1],
      'Physical Sciences': [1,1,1,1,1,1],
      Piloting: [1,1,1,1,1,1],
      Poisons: [1,1,1,1,1,1],
      'Police Sciences': [2,2,2,2,2,2],
      Powerlifting: [2,2,2,2,2,2],
      Religion: [1,1,1,1,1,1],
      Riding: [2,2,2,2,2,2],
      Search: [2,2,2,2,2,2],
      Seduction: [2,2,2,2,2,2],
      'Sleight of Hand': [2,2,2,2,2,2],
      'Social Sciences': [1,1,1,1,1,1],
      Sports: [1,1,1,1,1,1],
      Stealth: [2,2,2,2,2,2],
      'Street Sense': [2,2,2,2,2,2],
      Survival: [3,3,3,3,3,3],
      Swimming: [1,1,1,1,1,1],
      'Urban Tracking': [3,3,3,3,3,3],
      'Visual Arts': [1,1,1,1,1,1],
      'Wilderness Tracking': [1,1,1,1,1,1],
      Writing: [1,1,1,1,1,1],
    },
    'Classic Horror': {},
    Detective: {},
    'Loony Cartoons': {},
    'Romantic Comedy': {},
    'Slice of Life': {},
    'Spy Thriller': {},
    'Supernatural Occult': {},
  },
  'Fantasy & Future': {},
  Historical: {},
};

function resolveCostMap(
  genre: GenreKey | string | undefined,
  subgenre?: string | null
): SkillsCostMap | undefined {
  const activeGenre = genre && skillsCostsByGenre[genre] ? genre : 'DEFAULT Multi-Genre';
  const node = skillsCostsByGenre[activeGenre];
  if (!node) return skillsCostsByGenre['DEFAULT Multi-Genre'] as SkillsCostMap;
  // If node is a nested subgenre map
  if (typeof node === 'object' && node !== null && !('Acrobatics' in node)) {
    const subMap = (node as Record<string, SkillsCostMap>)[subgenre || ''];
    return subMap || (skillsCostsByGenre['DEFAULT Multi-Genre'] as SkillsCostMap);
  }
  return node as SkillsCostMap;
}

export function getSkillRankCost(
  genre: GenreKey | string | undefined,
  skillName: string,
  rank: number,
  subgenre?: string | null
): number {
  const safeRank = Math.min(6, Math.max(1, Math.floor(rank)));
  const idx = safeRank - 1;
  const bySkill = resolveCostMap(genre, subgenre) || {};
  const costs = bySkill[skillName] || (skillsCostsByGenre['DEFAULT Multi-Genre'] as SkillsCostMap)[skillName];
  if (costs && costs[idx] != null) return costs[idx];
  return 1;
}

export function getSkillCostsArray(
  genre: GenreKey | string | undefined,
  skillName: string,
  subgenre?: string | null
): SkillRankCosts {
  const bySkill = resolveCostMap(genre, subgenre) || {};
  return bySkill[skillName] || (skillsCostsByGenre['DEFAULT Multi-Genre'] as SkillsCostMap)[skillName] || [1, 1, 1, 1, 1, 1];
}
