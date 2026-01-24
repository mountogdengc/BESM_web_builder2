/**
 * Recalculates all point values in race templates by referencing the attributes and defects libraries
 */

const fs = require('fs');
const path = require('path');

// Read the libraries
const attributesLibPath = path.join(__dirname, '../src/data/attributesLibrary.ts');
const defectsLibPath = path.join(__dirname, '../src/data/defectsLibrary.ts');
const raceTemplatesPath = path.join(__dirname, '../src/data/raceTemplatesLibrary.ts');

console.log('Reading library files...');

const attributesContent = fs.readFileSync(attributesLibPath, 'utf8');
const defectsContent = fs.readFileSync(defectsLibPath, 'utf8');
const raceTemplatesContent = fs.readFileSync(raceTemplatesPath, 'utf8');

// Extract attribute costs (cost_per_level)
// Two-pass approach: split by createBaseAttribute, then extract key and cost from each block
const attributeCosts = {};

// Split by createBaseAttribute to get each attribute definition
const attrBlocks = attributesContent.split('createBaseAttribute(');

let skippedNoEnd = 0;
let skippedNoKey = 0;
let skippedNoCost = 0;
let duplicates = 0;
let processed = 0;
let added = 0;

attrBlocks.forEach((block, idx) => {
  if (idx === 0) return; // Skip the first element (file header)
  processed++;

  // Find the end of this createBaseAttribute call
  const endPattern = /\}\s*,\s*['"](?:special|physical|mental|social|supernatural)['"]\)/;
  const endMatch = block.search(endPattern);

  if (endMatch === -1) {
    skippedNoEnd++;
    return; // Couldn't find the end
  }

  // Extract just this attribute's definition
  const attrDef = block.substring(0, endMatch);

  // Extract cost_per_level (handle both JS and JSON style)
  const costMatch = attrDef.match(/(?:cost_per_level|"cost_per_level"):\s*(\d+)/);

  // Extract the attribute's key
  // We need to avoid matching nested keys in user_input_required arrays
  // Strategy: Remove the user_input_required array content, then search for key
  let searchArea = attrDef;
  const userInputStart = attrDef.indexOf('user_input_required');
  if (userInputStart !== -1) {
    // Find the matching closing bracket for user_input_required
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
        // Exclude the array content but keep everything before and after
        searchArea = attrDef.substring(0, userInputStart) + attrDef.substring(arrayEnd);
      }
    }
  }

  // Find the key in the search area
  const allMatches = [
    ...searchArea.matchAll(/(?:^|[,\s])\s*key:\s*"([^"]+)"/g),  // JS style
    ...searchArea.matchAll(/(?:^|[,\s])\s*"key":\s*"([^"]+)"/g)  // JSON style
  ];

  const finalKeyMatch = allMatches.length > 0 ? allMatches[allMatches.length - 1] : null;

  if (!finalKeyMatch) {
    skippedNoKey++;
    return;
  }

  if (!costMatch) {
    skippedNoCost++;
    return;
  }

  const key = finalKeyMatch[1];
  const cost = parseInt(costMatch[1], 10);

  if (attributeCosts[key]) {
    duplicates++;
  } else {
    attributeCosts[key] = cost;
    added++;
    console.log(`Found attribute: ${key} = ${cost} CP/level`);
  }
});

console.log(`\nTotal attributes found: ${Object.keys(attributeCosts).length}`);

console.log(`\nTotal attributes found: ${Object.keys(attributeCosts).length}`);

// Extract defect refunds (cp_refund per rank)
const defectRefunds = {};
const defectRegex = /"name":\s*"([^"]+)"[^}]*?"key":\s*"([^"]+)"[^}]*?"rank_type":[^}]*?"cp_refund":\s*(\d+)/gs;

while ((match = defectRegex.exec(defectsContent)) !== null) {
  const [, name, key, refund] = match;
  defectRefunds[key] = parseInt(refund, 10);
  console.log(`Found defect: ${key} = ${refund} CP refund per rank`);
}

console.log(`\nTotal defects found: ${Object.keys(defectRefunds).length}`);

// Parse the race templates JSON
console.log('\nParsing race templates...');

// Extract the RACE_TEMPLATES_LIBRARY array content
// Find the start of the array
const arrayStart = raceTemplatesContent.indexOf('export const RACE_TEMPLATES_LIBRARY: RaceTemplate[] = [');
if (arrayStart === -1) {
  console.error('Could not find RACE_TEMPLATES_LIBRARY declaration');
  process.exit(1);
}

// Find the opening '[' of the array
const equalsIdx = raceTemplatesContent.indexOf('= [', arrayStart);
const jsonStart = equalsIdx + 2; // Start after '= '

// Find the closing ] of the array by searching from the end
// We'll look for the pattern: "]\n" followed by optional whitespace and possible closing braces
const afterArrayStart = raceTemplatesContent.substring(jsonStart);
let bracketDepth = 0;
let jsonEnd = -1;

// Simple bracket matching to find the closing ]
for (let i = 0; i < afterArrayStart.length; i++) {
  const char = afterArrayStart[i];
  if (char === '[' || char === '{') {
    bracketDepth++;
  } else if (char === ']') {
    bracketDepth--;
    if (bracketDepth === 0) {
      jsonEnd = jsonStart + i + 1; // +1 to include the ]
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
const raceArrayMatch = [null, jsonContent];
let raceTemplates;
try {
  // Remove comments from the JSON
  let jsonContent = raceArrayMatch[1].replace(/\/\/[^\n]*/g, '');

  // Remove any trailing content after the final ]
  const lastBracket = jsonContent.lastIndexOf(']');
  if (lastBracket !== -1) {
    jsonContent = jsonContent.substring(0, lastBracket + 1);
  }

  console.log(`JSON length: ${jsonContent.length} characters`);
  raceTemplates = JSON.parse(jsonContent);
  console.log(`Found ${raceTemplates.length} race templates`);
} catch (error) {
  console.error('Error parsing race templates JSON:', error.message);
  console.error('Last 500 chars:', jsonContent.substring(jsonContent.length - 500));
  process.exit(1);
}

// Recalculate points for each race template
console.log('\nRecalculating points...\n');

raceTemplates.forEach((race, idx) => {
  console.log(`\n=== ${race.race_name} ===`);

  let totalPoints = 0;

  // Calculate stat points (2 points per stat level)
  if (race.stats && race.stats.length > 0) {
    race.stats.forEach(stat => {
      const bodyPoints = (stat.body_adj || 0) * 2;
      const mindPoints = (stat.mind_adj || 0) * 2;
      const soulPoints = (stat.soul_adj || 0) * 2;
      const statTotal = bodyPoints + mindPoints + soulPoints;

      if (statTotal > 0) {
        console.log(`Stats: Body ${stat.body_adj || 0} (${bodyPoints}), Mind ${stat.mind_adj || 0} (${mindPoints}), Soul ${stat.soul_adj || 0} (${soulPoints}) = ${statTotal} points`);
      }

      totalPoints += statTotal;
    });
  }

  // Calculate attribute points
  if (race.attributes && race.attributes.length > 0) {
    race.attributes.forEach(attr => {
      const costPerLevel = attributeCosts[attr.key];

      if (costPerLevel === undefined) {
        console.warn(`  ⚠️ Unknown attribute key: "${attr.key}" for "${attr.custom_name}"`);
        // Keep existing points if we can't find the cost
        totalPoints += attr.points || 0;
        return;
      }

      // Use baseLevel for CP calculation (actual level paid for)
      // Only fall back to level if baseLevel is undefined or null (not if it's 0!)
      const actualLevel = (attr.baseLevel !== undefined && attr.baseLevel !== null) ? attr.baseLevel : attr.level;
      const calculatedPoints = actualLevel * costPerLevel;

      // Update the attribute points
      const oldPoints = attr.points || 0;
      attr.points = calculatedPoints;

      if (calculatedPoints !== oldPoints) {
        console.log(`  ${attr.custom_name} [Base:${attr.baseLevel} Eff:${attr.level}]: ${oldPoints} → ${calculatedPoints} points`);
      }

      totalPoints += calculatedPoints;
    });
  }

  // Calculate defect refunds
  if (race.defects && race.defects.length > 0) {
    race.defects.forEach(defect => {
      const refundPerRank = defectRefunds[defect.key];

      if (refundPerRank === undefined) {
        console.warn(`  ⚠️ Unknown defect key: "${defect.key}" for "${defect.custom_name}"`);
        // Keep existing cp_refund if we can't find it
        totalPoints -= (defect.cp_refund || 0);
        return;
      }

      const calculatedRefund = defect.rank * refundPerRank;

      // Update the defect cp_refund
      const oldRefund = defect.cp_refund || 0;
      defect.cp_refund = calculatedRefund;

      if (calculatedRefund !== oldRefund) {
        console.log(`  ${defect.custom_name} Rank ${defect.rank}: -${oldRefund} → -${calculatedRefund} CP`);
      }

      totalPoints -= calculatedRefund;
    });
  }

  const oldTotal = race.totalPoints || 0;
  race.totalPoints = totalPoints;

  console.log(`\nTotal: ${oldTotal} → ${totalPoints} points`);
});

// Reconstruct the file
console.log('\n\nWriting updated race templates...');

// Create backup
const backupPath = raceTemplatesPath + '.backup.' + Date.now();
fs.writeFileSync(backupPath, raceTemplatesContent, 'utf8');
console.log(`Backup created: ${backupPath}`);

// Find the header (everything before the array)
const headerEnd = raceTemplatesContent.indexOf('export const RACE_TEMPLATES_LIBRARY: RaceTemplate[] = [');
const header = raceTemplatesContent.substring(0, headerEnd);

// Find the footer (everything after the array)
// Use the jsonEnd we calculated earlier (which points right after the closing ])
const footer = raceTemplatesContent.substring(jsonEnd);

// Format the JSON with proper indentation
const formattedJson = JSON.stringify(raceTemplates, null, 2)
  .split('\n')
  .map((line, idx) => {
    // Add back the comments for description fields
    if (line.includes('"description":') && idx > 0) {
      return '    // Shown on the template card in Step3Templates\n' + line;
    }
    return line;
  })
  .join('\n');

// Reconstruct the file
const newContent = header + 'export const RACE_TEMPLATES_LIBRARY: RaceTemplate[] = ' + formattedJson + footer;

fs.writeFileSync(raceTemplatesPath, newContent, 'utf8');

console.log('\n✅ Race templates updated successfully!');
console.log(`Updated ${raceTemplates.length} race templates`);
