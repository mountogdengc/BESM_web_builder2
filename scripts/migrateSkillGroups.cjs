/*
  migrateSkillGroups.cjs
  - Scans src/data/classTemplatesLibrary.ts and src/data/raceTemplatesLibrary.ts
  - For each attribute object with "key": "skill_group", determines the correct
    specific key based on points/level ratio and/or group name in options/user_description.
  - Replaces the key string in-place to one of:
      skill_group_background | skill_group_field | skill_group_action
  - Creates a timestamped .bak alongside each modified file before writing.

  Heuristics:
  - If level>0 and points>0: ratio = Math.round(points/level)
      1 => background, 2 => field, 3 => action
  - Else (points missing or 0), infer from group name found in options[0] or user_description:
      Background: Academic, Artistic, Domestic, Occupation
      Field: Social, Street, Technical
      Action: Adventuring, Detective, Military, Business, Scientific
  - Fallback: if cannot determine, leave as legacy 'skill_group' and warn.
*/

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const files = [
  path.join(ROOT, 'src', 'data', 'classTemplatesLibrary.ts'),
  path.join(ROOT, 'src', 'data', 'raceTemplatesLibrary.ts'),
];

const backgroundGroups = new Set(['Academic', 'Artistic', 'Domestic', 'Occupation']);
const fieldGroups = new Set(['Social', 'Street', 'Technical']);
const actionGroups = new Set(['Adventuring', 'Detective', 'Military', 'Business', 'Scientific']);

function decideByRatio(points, level) {
  if (!Number.isFinite(points) || !Number.isFinite(level) || level <= 0 || points <= 0) return null;
  const ratio = Math.round(points / level);
  if (ratio === 1) return 'skill_group_background';
  if (ratio === 2) return 'skill_group_field';
  if (ratio === 3) return 'skill_group_action';
  return null;
}

function decideByGroupName(name) {
  if (!name) return null;
  const clean = String(name)
    .replace(/^\(/, '')
    .replace(/\)$/,'')
    .replace(/^Action:\s*/i,'')
    .trim();
  if (backgroundGroups.has(clean)) return 'skill_group_background';
  if (fieldGroups.has(clean)) return 'skill_group_field';
  if (actionGroups.has(clean)) return 'skill_group_action';
  return null;
}

function migrateFile(filePath) {
  let text = fs.readFileSync(filePath, 'utf8');
  let changes = 0;

  // We'll find each attribute object by locating occurrences of '"key": "skill_group"'
  // and then search backwards/forwards inside the enclosing { ... } for points, level and group name.
  let idx = 0;
  while (true) {
    const keyPos = text.indexOf('"key": "skill_group"', idx);
    if (keyPos === -1) break;

    // Find the start of the enclosing object '{'
    let start = keyPos;
    let braceDepth = 0;
    // walk backwards to find matching '{' that starts the object
    for (let i = keyPos; i >= 0; i--) {
      const ch = text[i];
      if (ch === '}') braceDepth++;
      else if (ch === '{') {
        if (braceDepth === 0) { start = i; break; }
        braceDepth--;
      }
    }

    // Find end of object by walking forward
    let end = keyPos;
    braceDepth = 0;
    for (let i = keyPos; i < text.length; i++) {
      const ch = text[i];
      if (ch === '{') braceDepth++;
      else if (ch === '}') {
        braceDepth--;
        if (braceDepth <= 0) { end = i; break; }
      }
    }

    const objStr = text.slice(start, end + 1);

    // Extract level and points
    const levelMatch = objStr.match(/"level"\s*:\s*(\d+)/);
    const pointsMatch = objStr.match(/"points"\s*:\s*(\d+)/);
    const level = levelMatch ? parseInt(levelMatch[1], 10) : NaN;
    const points = pointsMatch ? parseInt(pointsMatch[1], 10) : NaN;

    // Extract group name from options[0] or from user_description
    let groupName = null;
    const optionsMatch = objStr.match(/"options"\s*:\s*\[\s*"([^"]+)"/);
    if (optionsMatch) {
      groupName = optionsMatch[1];
    } else {
      const descMatch = objStr.match(/"user_description"\s*:\s*"\(([^)"]+)\)"/);
      if (descMatch) {
        groupName = descMatch[1];
      }
    }

    let newKey = decideByRatio(points, level);
    if (!newKey) newKey = decideByGroupName(groupName);

    if (!newKey) {
      console.warn(`[WARN] ${path.basename(filePath)}: could not determine specific key for object starting at ${start}. Leaving as 'skill_group'.`);
      idx = end + 1;
      continue;
    }

    // Replace the key value just within this object segment to avoid touching others
    const before = text.slice(0, start);
    const after = text.slice(end + 1);
    const replacedObj = objStr.replace(/("key"\s*:\s*")skill_group(")/, `$1${newKey}$2`);
    if (replacedObj !== objStr) {
      text = before + replacedObj + after;
      changes++;
      // Move idx past the replaced object to continue scanning
      idx = before.length + replacedObj.length;
    } else {
      // Fallback: if somehow not replaced, advance to avoid infinite loop
      idx = end + 1;
    }
  }

  if (changes > 0) {
    const bak = `${filePath}.${Date.now()}.bak`;
    fs.writeFileSync(bak, text, 'utf8'); // Note: saving modified content as .bak first for visibility
    // Actually, better to save backup of original
    fs.writeFileSync(bak, fs.readFileSync(filePath, 'utf8'));
    fs.writeFileSync(filePath, text, 'utf8');
    console.log(`[OK] ${path.basename(filePath)}: updated ${changes} occurrence(s). Backup saved to ${bak}`);
  } else {
    console.log(`[OK] ${path.basename(filePath)}: no changes needed.`);
  }
}

function main() {
  files.forEach(fp => {
    if (!fs.existsSync(fp)) {
      console.warn(`[SKIP] File not found: ${fp}`);
      return;
    }
    try {
      migrateFile(fp);
    } catch (e) {
      console.error(`[ERROR] Failed to migrate ${fp}:`, e.message);
      process.exitCode = 1;
    }
  });
}

if (require.main === module) {
  main();
}
