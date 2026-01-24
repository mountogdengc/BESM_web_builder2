/**
 * Populates baseLevel values in race templates by backwards-calculating from current points
 * Formula: baseLevel = points / cost_per_level
 */

const fs = require('fs');
const path = require('path');

// Read the libraries
const attributesLibPath = path.join(__dirname, '../src/data/attributesLibrary.ts');
const raceTemplatesPath = path.join(__dirname, '../src/data/raceTemplatesLibrary.ts');

console.log('Reading library files...');

const attributesContent = fs.readFileSync(attributesLibPath, 'utf8');
const raceTemplatesContent = fs.readFileSync(raceTemplatesPath, 'utf8');

// Extract attribute costs (cost_per_level)
const attributeCosts = {};

// Split by createBaseAttribute to get each attribute definition
const attrBlocks = attributesContent.split('createBaseAttribute(');

attrBlocks.forEach((block, idx) => {
  if (idx === 0) return; // Skip the first element (file header)

  // Find the end of this createBaseAttribute call
  const endPattern = /\}\s*,\s*['"](?:special|physical|mental|social|supernatural)['"]\)/;
  const endMatch = block.search(endPattern);

  if (endMatch === -1) return;

  // Extract just this attribute's definition
  const attrDef = block.substring(0, endMatch);

  // Extract cost_per_level
  const costMatch = attrDef.match(/(?:cost_per_level|"cost_per_level"):\s*(\d+)/);

  // Extract the attribute's key - avoid matching nested keys in user_input_required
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

  const finalKeyMatch = allMatches.length > 0 ? allMatches[allMatches.length - 1] : null;

  if (finalKeyMatch && costMatch) {
    const key = finalKeyMatch[1];
    const cost = parseInt(costMatch[1], 10);
    attributeCosts[key] = cost;
    console.log(`Found attribute: ${key} = ${cost} CP/level`);
  }
});

console.log(`\nTotal attributes found: ${Object.keys(attributeCosts).length}`);

// Parse the race templates JSON
console.log('\nParsing race templates...');

// Extract the RACE_TEMPLATES_LIBRARY array content
const arrayStart = raceTemplatesContent.indexOf('export const RACE_TEMPLATES_LIBRARY: RaceTemplate[] = [');
if (arrayStart === -1) {
  console.error('Could not find RACE_TEMPLATES_LIBRARY declaration');
  process.exit(1);
}

// Find the opening '[' of the array
const equalsIdx = raceTemplatesContent.indexOf('= [', arrayStart);
const jsonStart = equalsIdx + 2;

// Find the closing ] of the array by bracket matching
const afterArrayStart = raceTemplatesContent.substring(jsonStart);
let bracketDepth = 0;
let jsonEnd = -1;

for (let i = 0; i < afterArrayStart.length; i++) {
  const char = afterArrayStart[i];
  if (char === '[' || char === '{') {
    bracketDepth++;
  } else if (char === ']') {
    bracketDepth--;
    if (bracketDepth === 0) {
      jsonEnd = jsonStart + i + 1;
      break;
    }
  } else if (char === '}') {
    bracketDepth--;
  }
}

if (jsonEnd === -1) {
  console.error('Could not find end of RACE_TEMPLATES_LIBRARY array');
  process.exit(1);
}

const jsonContent = raceTemplatesContent.substring(jsonStart, jsonEnd);
let raceTemplates;

try {
  // Remove comments from the JSON
  let cleanJson = jsonContent.replace(/\/\/[^\n]*/g, '');

  // Remove any trailing content after the final ]
  const lastBracket = cleanJson.lastIndexOf(']');
  if (lastBracket !== -1) {
    cleanJson = cleanJson.substring(0, lastBracket + 1);
  }

  console.log(`JSON length: ${cleanJson.length} characters`);
  raceTemplates = JSON.parse(cleanJson);
  console.log(`Found ${raceTemplates.length} race templates`);
} catch (error) {
  console.error('Error parsing race templates JSON:', error.message);
  console.error('Last 500 chars:', cleanJson.substring(cleanJson.length - 500));
  process.exit(1);
}

// Populate baseLevel for each attribute
console.log('\nPopulating baseLevel values...\n');

let updatedCount = 0;
let unchangedCount = 0;

raceTemplates.forEach((race) => {
  console.log(`\n=== ${race.race_name} ===`);

  // Process attributes
  if (race.attributes && race.attributes.length > 0) {
    race.attributes.forEach(attr => {
      const costPerLevel = attributeCosts[attr.key];

      if (costPerLevel === undefined) {
        console.warn(`  ⚠️ Unknown attribute key: "${attr.key}" for "${attr.custom_name}"`);
        return;
      }

      // Calculate baseLevel from current points
      const currentPoints = attr.points || 0;
      const calculatedBaseLevel = costPerLevel > 0 ? Math.round(currentPoints / costPerLevel) : 0;

      const oldBaseLevel = attr.baseLevel;
      attr.baseLevel = calculatedBaseLevel;

      if (calculatedBaseLevel !== oldBaseLevel) {
        console.log(`  ${attr.custom_name}: baseLevel ${oldBaseLevel} → ${calculatedBaseLevel} (from ${currentPoints} CP ÷ ${costPerLevel})`);
        updatedCount++;
      } else {
        unchangedCount++;
      }
    });
  }
});

console.log(`\n\n✅ Updated ${updatedCount} baseLevel values`);
console.log(`   Unchanged: ${unchangedCount}`);

// Write back the updated race templates
console.log('\n\nWriting updated race templates...');

const backupPath = raceTemplatesPath + '.backup.' + Date.now();
fs.writeFileSync(backupPath, raceTemplatesContent, 'utf8');
console.log(`Backup created: ${backupPath}`);

const header = raceTemplatesContent.substring(0, arrayStart);

// Find the footer (everything after the array)
let footerStart = raceTemplatesContent.indexOf('];', arrayStart);
if (footerStart === -1) {
  const arrayStartIdx = raceTemplatesContent.indexOf('= [', arrayStart) + 2;
  footerStart = raceTemplatesContent.indexOf('\n]', arrayStartIdx) + 2;
} else {
  footerStart += 2;
}
const footer = raceTemplatesContent.substring(footerStart);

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
console.log(`\nNext step: Run recalculateRaceTemplatePoints.cjs to verify calculations`);
