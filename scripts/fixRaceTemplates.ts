import * as fs from 'fs';
import * as path from 'path';

// Path to the race templates file
const templatesPath = path.join(__dirname, '../src/data/raceTemplatesLibrary.ts');

// Read the file
console.log(`Reading file: ${templatesPath}`);
const content = fs.readFileSync(templatesPath, 'utf8');

// Create a backup
const backupPath = `${templatesPath}.${Date.now()}.bak`;
fs.copyFileSync(templatesPath, backupPath);
console.log(`Created backup at: ${backupPath}`);

// Define interfaces
interface RaceTemplateAttribute {
  custom_name: string;
  key: string;
  level: number;
  points?: number;
  baseLevel?: number;
  user_description: string | null;
  enhancements: string[];
  limiters: string[];
  options: string[];
  user_input: string | null;
  name?: string; // For backward compatibility
}

interface RaceTemplateStat {
  body_adj: number | null;
  mind_adj: number | null;
  soul_adj: number | null;
  stat?: string;
  value?: number;
  points?: number;
}

interface RaceTemplateDefect {
  custom_name: string;
  key: string;
  rank: number;
  cp_refund?: number;
  user_description: string | null;
  enhancements: string[];
  limiters: string[];
  options: string[];
  user_input: string | null;
  name?: string; // For backward compatibility
}

interface RaceTemplate {
  race_name: string;
  template: string;
  baseSize: {
    size_rank: number;
    size_name: string;
    rank?: number;
    name?: string;
  };
  stats: RaceTemplateStat[];
  attributes: RaceTemplateAttribute[];
  defects: RaceTemplateDefect[];
  totalPoints?: number;
}

// Function to normalize a single attribute
function normalizeAttribute(attr: any): RaceTemplateAttribute {
  return {
    custom_name: attr.custom_name || attr.name || '',
    key: attr.key || '',
    level: attr.level || 0,
    points: attr.points || 0,
    baseLevel: attr.baseLevel || 0,
    user_description: attr.user_description || null,
    enhancements: Array.isArray(attr.enhancements) ? attr.enhancements : [],
    limiters: Array.isArray(attr.limiters) ? attr.limiters : [],
    options: Array.isArray(attr.options) ? attr.options : [],
    user_input: attr.user_input || null
  };
}

// Function to normalize a single defect
function normalizeDefect(defect: any): RaceTemplateDefect {
  return {
    custom_name: defect.custom_name || defect.name || '',
    key: defect.key || '',
    rank: defect.rank || 0,
    cp_refund: defect.cp_refund || 0,
    user_description: defect.user_description || null,
    enhancements: Array.isArray(defect.enhancements) ? defect.enhancements : [],
    limiters: Array.isArray(defect.limiters) ? defect.limiters : [],
    options: Array.isArray(defect.options) ? defect.options : [],
    user_input: defect.user_input || null
  };
}

// Function to normalize a single race template
function normalizeRaceTemplate(template: any): RaceTemplate {
  // Handle baseSize with backward compatibility
  const baseSize = {
    size_rank: template.baseSize?.size_rank ?? template.baseSize?.rank ?? 0,
    size_name: template.baseSize?.size_name ?? template.baseSize?.name ?? 'Medium',
    ...(template.baseSize?.rank !== undefined && { rank: template.baseSize.rank }),
    ...(template.baseSize?.name !== undefined && { name: template.baseSize.name })
  };

  // Remove any undefined values
  Object.keys(baseSize).forEach(key => {
    if (baseSize[key] === undefined) {
      delete baseSize[key];
    }
  });

  // Normalize the template
  return {
    race_name: template.race_name || 'Unnamed Race',
    template: 'race',
    baseSize,
    stats: (template.stats || []).map((stat: any) => ({
      body_adj: stat.body_adj ?? null,
      mind_adj: stat.mind_adj ?? null,
      soul_adj: stat.soul_adj ?? null,
      ...(stat.stat !== undefined && { stat: stat.stat }),
      ...(stat.value !== undefined && { value: stat.value }),
      ...(stat.points !== undefined && { points: stat.points })
    })),
    attributes: (template.attributes || []).map(normalizeAttribute),
    defects: (template.defects || []).map(normalizeDefect),
    ...(template.totalPoints !== undefined && { totalPoints: template.totalPoints })
  };
}

// Extract the race templates array using a simple regex
const match = content.match(/export const RACE_TEMPLATES_LIBRARY: RaceTemplate\[\] = (\[.*?\])(?=;\s*(?:\/\/|\/\*|$))/s);
if (!match) {
  console.error('Could not find RACE_TEMPLATES_LIBRARY in the file');
  process.exit(1);
}

// Parse the JSON array using eval (safe in this context since we control the input)
let templates: any[];
try {
  // Clean up the content to make it valid JSON
  const jsonContent = match[1]
    .replace(/\/\*[\s\S]*?\*\//g, '') // Remove block comments
    .replace(/\/\/.*$/gm, '') // Remove line comments
    .replace(/([\w\d_]+):/g, '"$1":') // Add quotes around property names
    .replace(/'/g, '\\"') // Escape single quotes
    .replace(/,\s*([}\]])/g, '$1') // Remove trailing commas
    .replace(/\n/g, '') // Remove newlines
    .replace(/\s+/g, ' '); // Normalize whitespace
    
  templates = JSON.parse(jsonContent);
} catch (error) {
  console.error('Error parsing race templates:', error);
  process.exit(1);
}

// Normalize all templates
console.log(`Normalizing ${templates.length} race templates...`);
const normalizedTemplates = templates.map((template, index) => {
  console.log(`Normalizing template ${index + 1}/${templates.length}: ${template.race_name || 'Unnamed'}`);
  return normalizeRaceTemplate(template);
});

// Generate the new file content
const newContent = `// Auto-generated by fixRaceTemplates.ts
// Original file backed up to ${path.basename(backupPath)}
// Generated at: ${new Date().toISOString()}

export interface RaceTemplateAttribute {
  custom_name: string;
  key: string;
  level: number;
  points?: number;
  baseLevel?: number;
  user_description: string | null;
  enhancements: string[];
  limiters: string[];
  options: string[];
  user_input: string | null;
}

export interface RaceTemplateStat {
  body_adj: number | null;
  mind_adj: number | null;
  soul_adj: number | null;
  stat?: string;
  value?: number;
  points?: number;
}

export interface RaceTemplateDefect {
  custom_name: string;
  key: string;
  rank: number;
  cp_refund?: number;
  user_description: string | null;
  enhancements: string[];
  limiters: string[];
  options: string[];
  user_input: string | null;
}

export interface RaceTemplate {
  race_name: string;
  template: string;
  baseSize: {
    size_rank: number;
    size_name: string;
    rank?: number;
    name?: string;
  };
  stats: RaceTemplateStat[];
  attributes: RaceTemplateAttribute[];
  defects: RaceTemplateDefect[];
  totalPoints?: number;
}

export const RACE_TEMPLATES_LIBRARY: RaceTemplate[] = ${JSON.stringify(normalizedTemplates, null, 2)};

// Utility functions
export function getRaceTemplateByName(name: string): RaceTemplate | undefined {
  return RACE_TEMPLATES_LIBRARY.find(race => race.race_name === name);
}

export function getRaceTemplateByKey(key: string): RaceTemplate | undefined {
  return RACE_TEMPLATES_LIBRARY.find(race => 
    race.race_name.toLowerCase().replace(/\\s+/g, '-') === key.toLowerCase()
  );
}

export function searchRaceTemplates(query: string): RaceTemplate[] {
  const searchTerm = query.toLowerCase();
  return RACE_TEMPLATES_LIBRARY.filter(race => 
    race.race_name.toLowerCase().includes(searchTerm) ||
    race.attributes.some(attr => 
      (attr.custom_name || '').toLowerCase().includes(searchTerm) ||
      (attr.user_description || '').toLowerCase().includes(searchTerm)
    )
  );
}

export function getAllRaceTemplates(): RaceTemplate[] {
  return [...RACE_TEMPLATES_LIBRARY];
}`;

// Write the new content
fs.writeFileSync(templatesPath, newContent, 'utf8');
console.log('Successfully normalized race templates!');
