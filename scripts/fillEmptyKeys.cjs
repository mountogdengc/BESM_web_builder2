/**
 * Fills in empty keys in race templates by matching custom_name to attribute/defect names
 */

const fs = require('fs');
const path = require('path');

const attributesLibPath = path.join(__dirname, '../src/data/attributesLibrary.ts');
const defectsLibPath = path.join(__dirname, '../src/data/defectsLibrary.ts');
const raceTemplatesPath = path.join(__dirname, '../src/data/raceTemplatesLibrary.ts');

console.log('Reading library files...');

const attributesContent = fs.readFileSync(attributesLibPath, 'utf8');
const defectsContent = fs.readFileSync(defectsLibPath, 'utf8');
const raceTemplatesContent = fs.readFileSync(raceTemplatesPath, 'utf8');

// Build a map of attribute names to keys
const attributeNameToKey = {};

// Split by createBaseAttribute
const attrBlocks = attributesContent.split('createBaseAttribute(');

attrBlocks.forEach((block, idx) => {
  if (idx === 0) return;

  const endPattern = /\}\s*,\s*['"](?:special|physical|mental|social|supernatural)['"]\)/;
  const endMatch = block.search(endPattern);
  if (endMatch === -1) return;

  const attrDef = block.substring(0, endMatch);

  // Extract name (handle both JS and JSON style)
  const nameMatches = [
    ...attrDef.matchAll(/[^"]name:\s*"([^"]+)"/g),  // JS style
    ...attrDef.matchAll(/"name":\s*"([^"]+)"/g)      // JSON style
  ];
  const nameMatch = nameMatches.length > 0 ? nameMatches[0] : null;

  // Extract key - avoid matching nested keys in user_input_required
  let searchArea = attrDef;
  const userInputStart = attrDef.indexOf('user_input_required');
  if (userInputStart !== -1) {
    const arrayStart = attrDef.indexOf('[', userInputStart);
    if (arrayStart !== -1) {
      let depth = 0;
      let arrayEnd = -1;
      for (let i = arrayStart; i < attrDef.length; i++) {
        if (attrDef[i] === '[' || attrDef[i] === '{') depth++;
        else if (attrDef[i] === ']' || attrDef[i] === '}') {
          depth--;
          if (depth === 0 && attrDef[i] === ']') {
            arrayEnd = i + 1;
            break;
          }
        }
      }
      if (arrayEnd !== -1) {
        searchArea = attrDef.substring(0, userInputStart) + attrDef.substring(arrayEnd);
      }
    }
  }

  const allMatches = [
    ...searchArea.matchAll(/(?:^|[,\s])\s*key:\s*"([^"]+)"/g),
    ...searchArea.matchAll(/(?:^|[,\s])\s*"key":\s*"([^"]+)"/g)
  ];
  const keyMatch = allMatches.length > 0 ? allMatches[allMatches.length - 1] : null;

  if (nameMatch && keyMatch) {
    const name = nameMatch[1];
    const key = keyMatch[1];
    attributeNameToKey[name.toLowerCase()] = key;
    console.log(`Mapped attribute: "${name}" -> "${key}"`);
  }
});

console.log(`\nTotal attribute mappings: ${Object.keys(attributeNameToKey).length}`);

// Build a map of defect names to keys
const defectNameToKey = {};

const defectRegex = /"name":\s*"([^"]+)"[^}]*?"key":\s*"([^"]+)"/gs;
let match;

while ((match = defectRegex.exec(defectsContent)) !== null) {
  const name = match[1];
  const key = match[2];
  defectNameToKey[name.toLowerCase()] = key;
  console.log(`Mapped defect: "${name}" -> "${key}"`);
}

console.log(`\nTotal defect mappings: ${Object.keys(defectNameToKey).length}`);

// Manual mappings for special cases and aliases
const manualAttributeMap = {
  'gear': 'items',
  'skill group': 'skill_group_background',  // Default to background
  'melee attack': 'melee_attack',
  'melee defence': 'melee_defence',
  'ranged attack': 'ranged_attack',
  'ranged defence': 'ranged_defence',
  'weapon': 'weapon',  // For "Weapon: Something"
  'unique attribute': 'unique_attribute',
  'immutable': 'unaffected',  // Immutable is often represented as Unaffected
  'immunity': 'unaffected',  // Immunity is also Unaffected
  'supersense': 'sixth_sense',  // These might be related
};

const manualDefectMap = {
  'unique defect': 'unique_defect',
};

console.log('\nManual mappings added for special cases');

// Load race templates
const arrayStart = raceTemplatesContent.indexOf('export const RACE_TEMPLATES_LIBRARY: RaceTemplate[] = [');
const equalsIdx = raceTemplatesContent.indexOf('= [', arrayStart);
const jsonStart = equalsIdx + 2;

const utilityFuncMarker = '// Utility functions';
const utilityIdx = raceTemplatesContent.indexOf(utilityFuncMarker, jsonStart);
const beforeUtilitySection = raceTemplatesContent.substring(jsonStart, utilityIdx);
const lastBracket = beforeUtilitySection.lastIndexOf(']');
const jsonEnd = jsonStart + lastBracket + 1;

const jsonContent = raceTemplatesContent.substring(jsonStart, jsonEnd);
let cleanJson = jsonContent.replace(/\/\/[^\n]*/g, '');
const finalBracket = cleanJson.lastIndexOf(']');
if (finalBracket !== -1) {
  cleanJson = cleanJson.substring(0, finalBracket + 1);
}

const raceTemplates = JSON.parse(cleanJson);

console.log(`\nFound ${raceTemplates.length} race templates`);
console.log('\nFilling empty keys...\n');

let filledCount = 0;
let notFoundCount = 0;
const notFound = [];

raceTemplates.forEach((race) => {
  console.log(`\n=== ${race.race_name} ===`);

  // Process attributes
  if (race.attributes) {
    race.attributes.forEach((attr) => {
      if (attr.key === '') {
        // Try to match by custom_name
        const baseName = attr.custom_name
          .replace(/:.*/,'')  // Remove everything after colon (e.g., "Melee Attack: Swords" -> "Melee Attack")
          .replace(/\(.*\)/, '')  // Remove parenthetical content
          .trim();

        const searchName = baseName.toLowerCase();

        // Check manual map first
        let foundKey = manualAttributeMap[searchName];

        // Then check automatic map
        if (!foundKey) {
          foundKey = attributeNameToKey[searchName];
        }

        if (foundKey) {
          attr.key = foundKey;
          filledCount++;
          console.log(`  ✓ ${attr.custom_name} -> ${foundKey}`);
        } else {
          notFoundCount++;
          notFound.push({ race: race.race_name, type: 'attribute', name: attr.custom_name });
          console.log(`  ✗ ${attr.custom_name} (not found)`);
        }
      }
    });
  }

  // Process defects
  if (race.defects) {
    race.defects.forEach((defect) => {
      if (defect.key === '') {
        const baseName = defect.custom_name
          .replace(/:.*/,'')
          .replace(/\(.*\)/, '')
          .trim();

        const searchName = baseName.toLowerCase();

        // Check manual map first
        let foundKey = manualDefectMap[searchName];

        // Then check automatic map
        if (!foundKey) {
          foundKey = defectNameToKey[searchName];
        }

        if (foundKey) {
          defect.key = foundKey;
          filledCount++;
          console.log(`  ✓ ${defect.custom_name} -> ${foundKey}`);
        } else {
          notFoundCount++;
          notFound.push({ race: race.race_name, type: 'defect', name: defect.custom_name });
          console.log(`  ✗ ${defect.custom_name} (not found)`);
        }
      }
    });
  }
});

console.log(`\n\n✅ Filled ${filledCount} empty keys`);
console.log(`⚠️  Could not find ${notFoundCount} keys`);

if (notFound.length > 0) {
  console.log('\nNot found:');
  notFound.forEach((item) => {
    console.log(`  - ${item.race}: ${item.type} "${item.name}"`);
  });
}

// Write back the updated race templates
console.log('\n\nWriting updated race templates...');

const backupPath = raceTemplatesPath + '.backup.' + Date.now();
fs.writeFileSync(backupPath, raceTemplatesContent, 'utf8');
console.log(`Backup created: ${backupPath}`);

const header = raceTemplatesContent.substring(0, arrayStart);
const footer = raceTemplatesContent.substring(jsonEnd);

const formattedJson = JSON.stringify(raceTemplates, null, 2)
  .split('\n')
  .map((line) => {
    if (line.includes('"description":') && !line.includes('user_description')) {
      return '    // Shown on the template card in Step3Templates\n' + line;
    }
    return line;
  })
  .join('\n');

const newContent = header + 'export const RACE_TEMPLATES_LIBRARY: RaceTemplate[] = ' + formattedJson + footer;

fs.writeFileSync(raceTemplatesPath, newContent, 'utf8');

console.log('\n✅ Race templates updated successfully!');
console.log(`\nNext step: Run recalculateRaceTemplatePoints.cjs to update point values`);
