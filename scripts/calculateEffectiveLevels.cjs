/**
 * Calculates effective levels (level field) from baseLevel and enhancements/limiters
 * Formula: effective_level = baseLevel - (enhancement picks) + (limiter picks)
 */

const fs = require('fs');
const path = require('path');

// Read the libraries
const enhancementsLibPath = path.join(__dirname, '../src/data/enhancementsLibrary.ts');
const limitersLibPath = path.join(__dirname, '../src/data/limitersLibrary.ts');
const raceTemplatesPath = path.join(__dirname, '../src/data/raceTemplatesLibrary.ts');

console.log('Reading library files...');

const enhancementsContent = fs.readFileSync(enhancementsLibPath, 'utf8');
const limitersContent = fs.readFileSync(limitersLibPath, 'utf8');
const raceTemplatesContent = fs.readFileSync(raceTemplatesPath, 'utf8');

// Extract enhancement picks
const enhancementPicks = {};

// Parse enhancements - they're defined as JSON objects with "name", "key", "picks" fields
const enhancementRegex = /"name":\s*"([^"]+)"[^}]*?"key":\s*"([^"]+)"[^}]*?"picks":\s*(\d+)/gs;
let match;

while ((match = enhancementRegex.exec(enhancementsContent)) !== null) {
  const [, name, key, picks] = match;
  enhancementPicks[key] = parseInt(picks, 10);
  console.log(`Found enhancement: ${key} = ${picks} picks`);
}

console.log(`\nTotal enhancements found: ${Object.keys(enhancementPicks).length}`);

// Extract limiter picks
const limiterPicks = {};

// Parse limiters - TypeScript object literal format with name: "value"
const limiterRegex = /\{\s*name:\s*"([^"]+)"[^}]*?key:\s*"([^"]+)"[^}]*?picks:\s*(\d+)/gs;

while ((match = limiterRegex.exec(limitersContent)) !== null) {
  const [, name, key, picks] = match;
  limiterPicks[key] = parseInt(picks, 10);
  console.log(`Found limiter: ${key} = ${picks} picks`);
}

console.log(`\nTotal limiters found: ${Object.keys(limiterPicks).length}`);

// Parse the race templates JSON
console.log('\nParsing race templates...');

const arrayStart = raceTemplatesContent.indexOf('export const RACE_TEMPLATES_LIBRARY: RaceTemplate[] = [');
if (arrayStart === -1) {
  console.error('Could not find RACE_TEMPLATES_LIBRARY declaration');
  process.exit(1);
}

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

// Calculate effective levels
console.log('\nCalculating effective levels...\n');

let updatedCount = 0;
let unchangedCount = 0;

raceTemplates.forEach((race) => {
  console.log(`\n=== ${race.race_name} ===`);

  // Process attributes
  if (race.attributes && race.attributes.length > 0) {
    race.attributes.forEach(attr => {
      const baseLevel = (attr.baseLevel !== undefined && attr.baseLevel !== null) ? attr.baseLevel : attr.level;

      // Try to parse picks from user_description first
      let totalEnhancementPicks = 0;
      let totalLimiterPicks = 0;

      if (attr.user_description) {
        // Look for patterns like "Complete -5", "Potent -1", etc. (enhancements)
        const enhPattern = /([A-Za-z\s]+)\s+-(\d+)/g;
        let enhMatch;
        while ((enhMatch = enhPattern.exec(attr.user_description)) !== null) {
          const picks = parseInt(enhMatch[2], 10);
          totalEnhancementPicks += picks;
        }

        // Look for patterns like "Range +1", "Maximum +3", etc. (limiters)
        const limPattern = /([A-Za-z\s]+)\s+\+(\d+)/g;
        let limMatch;
        while ((limMatch = limPattern.exec(attr.user_description)) !== null) {
          const picks = parseInt(limMatch[2], 10);
          totalLimiterPicks += picks;
        }
      }

      // If no picks found in user_description, fall back to enhancements/limiters arrays
      if (totalEnhancementPicks === 0 && attr.enhancements && attr.enhancements.length > 0) {
        attr.enhancements.forEach(enhKey => {
          const picks = enhancementPicks[enhKey];
          if (picks !== undefined) {
            // For attributes like Resilient with multiple options, the enhancement applies per option
            // Check if this is a per-option enhancement (like "complete" for Resilient)
            const optionCount = (attr.options && attr.options.length > 0) ? attr.options.length : 1;

            // Special case for attributes that apply enhancements per option
            if (enhKey === 'complete' && attr.key === 'resilient') {
              const addedPicks = picks * optionCount;
              totalEnhancementPicks += addedPicks;
              console.log(`    DEBUG: ${attr.custom_name} - complete enhancement: ${picks} × ${optionCount} options = ${addedPicks} total picks`);
            } else {
              totalEnhancementPicks += picks;
            }
          } else {
            console.log(`    DEBUG: ${attr.custom_name} - enhancement "${enhKey}" not found in library`);
          }
        });
      }

      if (totalLimiterPicks === 0 && attr.limiters && attr.limiters.length > 0) {
        attr.limiters.forEach(limKey => {
          const picks = limiterPicks[limKey];
          if (picks !== undefined) {
            totalLimiterPicks += picks;
          }
        });
      }

      // Calculate effective level
      // effective_level = baseLevel - enhancement_picks + limiter_picks
      const calculatedEffectiveLevel = baseLevel - totalEnhancementPicks + totalLimiterPicks;

      const oldLevel = attr.level;
      attr.level = calculatedEffectiveLevel;

      if (calculatedEffectiveLevel !== oldLevel) {
        const enhInfo = totalEnhancementPicks > 0 ? ` -${totalEnhancementPicks} enh` : '';
        const limInfo = totalLimiterPicks > 0 ? ` +${totalLimiterPicks} lim` : '';
        console.log(`  ${attr.custom_name}: level ${oldLevel} → ${calculatedEffectiveLevel} (base:${baseLevel}${enhInfo}${limInfo})`);
        updatedCount++;
      } else {
        unchangedCount++;
      }
    });
  }
});

console.log(`\n\n✅ Updated ${updatedCount} effective levels`);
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
console.log(`\nNext step: Run recalculateRaceTemplatePoints.cjs to verify CP calculations`);
