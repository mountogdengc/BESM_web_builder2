import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

// Get the current directory in ES module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Define interfaces for the race template structure
interface RaceTemplateAttribute {
  custom_name: string;
  key: string;
  level: number;
  points: number;
  baseLevel: number;
  user_description: string | null;
  enhancements: string[];
  limiters: string[];
  options: string[];
  user_input: string | null;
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
  cp_refund: number;
  user_description: string | null;
  enhancements: string[];
  limiters: string[];
  options: string[];
  user_input: string | null;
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

function normalizeRaceTemplate(template: any): RaceTemplate {
  // Ensure template has required fields
  const normalizedTemplate: any = {
    ...template,
    race_name: template.race_name || 'Unnamed Race',
    template: template.template || 'race',
    baseSize: {
      size_rank: template.baseSize?.size_rank ?? template.baseSize?.rank ?? 0,
      size_name: template.baseSize?.size_name ?? template.baseSize?.name ?? 'Medium',
    },
    stats: template.stats || [],
    attributes: template.attributes || [],
    defects: template.defects || []
  };

  // Normalize stats
  const stats: RaceTemplateStat[] = normalizedTemplate.stats.map((stat: any) => ({
    body_adj: stat.body_adj ?? null,
    mind_adj: stat.mind_adj ?? null,
    soul_adj: stat.soul_adj ?? null,
    ...(stat.stat && { stat: stat.stat }),
    ...(stat.value && { value: stat.value }),
    ...(stat.points && { points: stat.points }),
  }));

  // Normalize attributes with all required fields
  const attributes: RaceTemplateAttribute[] = normalizedTemplate.attributes.map((attr: any) => ({
    custom_name: attr.custom_name ?? attr.name ?? '',
    key: attr.key || '',
    level: attr.level ?? 0,
    points: attr.points ?? 0,
    baseLevel: attr.baseLevel ?? 0,
    user_description: attr.user_description ?? null,
    enhancements: Array.isArray(attr.enhancements) ? attr.enhancements : [],
    limiters: Array.isArray(attr.limiters) ? attr.limiters : [],
    options: Array.isArray(attr.options) ? attr.options : [],
    user_input: attr.user_input ?? null,
  }));

  // Normalize defects with all required fields
  const defects: RaceTemplateDefect[] = normalizedTemplate.defects.map((defect: any) => ({
    custom_name: defect.custom_name ?? defect.name ?? '',
    key: defect.key || '',
    rank: defect.rank ?? 0,
    cp_refund: defect.cp_refund ?? 0,
    user_description: defect.user_description ?? null,
    enhancements: Array.isArray(defect.enhancements) ? defect.enhancements : [],
    limiters: Array.isArray(defect.limiters) ? defect.limiters : [],
    options: Array.isArray(defect.options) ? defect.options : [],
    user_input: defect.user_input ?? null,
  }));

  // Create normalized template
  const result: RaceTemplate = {
    race_name: normalizedTemplate.race_name || 'Unnamed Race',
    template: 'race',
    baseSize: {
      size_rank: normalizedTemplate.baseSize.size_rank,
      size_name: normalizedTemplate.baseSize.size_name,
    },
    stats,
    attributes,
    defects,
    // Preserve any additional properties
    ...Object.fromEntries(
      Object.entries(normalizedTemplate)
        .filter(([key]) => !['race_name', 'template', 'baseSize', 'stats', 'attributes', 'defects', 'name'].includes(key))
        .map(([key, value]) => [key, value])
    ) as Record<string, any>,
  };

  // Remove any undefined values
  return JSON.parse(JSON.stringify(result));
}

// Normalize all race templates
function normalizeAllRaceTemplates() {
  try {
    console.log('Starting race template normalization...');
    
    // Read the race templates file
    const filePath = path.join(__dirname, '../src/data/raceTemplatesLibrary.ts');
    console.log(`Reading file: ${filePath}`);
    
    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found: ${filePath}`);
    }
    
    const content = fs.readFileSync(filePath, 'utf-8');
    console.log('File read successfully');
    
    // Extract the array of race templates using a regex
    console.log('Extracting race templates...');
    const match = content.match(/export const raceTemplates: RaceTemplate\[\] = (\[.*?\]);/s);
    if (!match || !match[1]) {
      throw new Error('Could not find race templates array in the file');
    }
    
    console.log('Parsing templates...');
    // Use a safer JSON.parse with a reviver function instead of eval
    const templates = JSON.parse(match[1].replace(/\/\*.*?\*\//gs, '')
      .replace(/\/\/(.*?)(?=\r?\n|$)/g, '')
      .replace(/([\w\d_]+):/g, '"$1":')
      .replace(/'/g, '"'));
    
    console.log(`Found ${templates.length} templates to normalize`);
    
    const normalizedTemplates = templates.map((t: any, i: number) => {
      console.log(`Normalizing template ${i + 1}/${templates.length}: ${t.race_name || 'Unnamed'}`);
      return normalizeRaceTemplate(t);
    });
    
    // Create backup
    const backupPath = filePath.replace(/\.ts$/, `.${Date.now()}.bak`);
    console.log(`Creating backup at: ${backupPath}`);
    fs.copyFileSync(filePath, backupPath);
    
    // Generate new content with proper formatting
    console.log('Generating normalized content...');
    const newContent = `// Auto-generated by normalizeRaceTemplates.ts
// Original file backed up to ${path.basename(backupPath)}
// Generated at: ${new Date().toISOString()}

export const raceTemplates: RaceTemplate[] = ${JSON.stringify(normalizedTemplates, null, 2).replace(/"([^"]+)":/g, '$1:')};`;
    
    // Write the new content
    console.log('Writing normalized content to file...');
    fs.writeFileSync(filePath, newContent, 'utf-8');
    
    console.log('✅ Successfully normalized race templates');
    console.log(`✅ Backup saved to: ${backupPath}`);
  } catch (error) {
    console.error('❌ Error normalizing race templates:');
    if (error instanceof Error) {
      console.error(error.message);
      console.error(error.stack);
    } else {
      console.error(error);
    }
    process.exit(1);
  }
}

// Run the normalization if this file is executed directly
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log('=== Race Template Normalization Tool ===');
  normalizeAllRaceTemplates();
}

// Export for potential programmatic use
export { normalizeRaceTemplate, normalizeAllRaceTemplates, type RaceTemplate, type RaceTemplateAttribute, type RaceTemplateDefect, type RaceTemplateStat };
console.log('Successfully normalized race templates!');
