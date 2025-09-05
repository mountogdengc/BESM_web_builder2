import React, { useEffect, useState, useRef } from 'react';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { BesmCharacter } from '../../types/besm-character';
import { useToast } from '../../contexts/ToastContext';

interface Step7FinalTouchesProps {
  character: BesmCharacter;
  onCharacterChange: (updates: Partial<BesmCharacter>) => void;
  onExport: () => void;
  onReset?: () => void;
}

export const Step7FinalTouches: React.FC<Step7FinalTouchesProps> = ({
  character,
  onCharacterChange,
  onExport,
  onReset
}) => {
  const { addToast } = useToast();
  const [notes, setNotes] = useState(character.notes || '');
  const [appearance, setAppearance] = useState(character.appearance || '');
  const [background, setBackground] = useState(character.background || '');
  const [personality, setPersonality] = useState(character.personality || '');
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  
  const handleSaveChanges = () => {
    onCharacterChange({
      notes,
      appearance,
      background,
      personality
    });
    try { addToast('Character details saved.', 'success'); } catch {}
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImportFileChange: React.ChangeEventHandler<HTMLInputElement> = async (e) => {
    try {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const text = await file.text();
      const parsed = JSON.parse(text);
      // Validate & sanitize
      const sanitized = (() => {
        const clampLen = (s: any, max = 2000) => String(s ?? '').slice(0, max);
        const isNum = (v: any) => typeof v === 'number' && isFinite(v);
        const ensureStats = (obj: any) => {
          const body = isNum(obj?.body) ? obj.body : 0;
          const mind = isNum(obj?.mind) ? obj.mind : 0;
          const soul = isNum(obj?.soul) ? obj.soul : 0;
          return { body, mind, soul };
        };
        if (!parsed || typeof parsed !== 'object') return null;
        // Require minimal fields: stats object, attributes/defects arrays if present
        if (parsed.stats && typeof parsed.stats !== 'object') return null;
        if (parsed.attributes && !Array.isArray(parsed.attributes)) return null;
        if (parsed.defects && !Array.isArray(parsed.defects)) return null;

        const out: Partial<BesmCharacter> = {} as any;
        if ('name' in parsed) (out as any).name = clampLen(parsed.name, 128);
        if ('description' in parsed) (out as any).description = clampLen(parsed.description);
        if ('notes' in parsed) (out as any).notes = clampLen(parsed.notes);
        if ('appearance' in parsed) (out as any).appearance = clampLen(parsed.appearance);
        if ('background' in parsed) (out as any).background = clampLen(parsed.background);
        if ('personality' in parsed) (out as any).personality = clampLen(parsed.personality);
        if ('totalCP' in parsed && isNum(parsed.totalCP)) (out as any).totalCP = parsed.totalCP;
        if ('availableCP' in parsed && isNum(parsed.availableCP)) (out as any).availableCP = parsed.availableCP;

        // Stats
        if ('stats' in parsed) (out as any).stats = ensureStats(parsed.stats);

        // Attributes (minimal safe copy of fields we use directly in UI/calcs)
        if (Array.isArray(parsed.attributes)) {
          (out as any).attributes = parsed.attributes.slice(0, 200).map((a: any) => ({
            id: clampLen(a?.id || '' , 64),
            template: a?.template && typeof a.template === 'object' ? {
              key: clampLen(a.template.key || '' , 128),
              name: clampLen(a.template.name || '' , 256),
              cost_per_level: isNum(a.template.cost_per_level) ? a.template.cost_per_level : 0,
            } : undefined,
            level: isNum(a?.level) ? a.level : 1,
            cpCost: isNum(a?.cpCost) ? a.cpCost : 0,
            notes: clampLen(a?.notes || '' , 2000),
            enhancements: Array.isArray(a?.enhancements) ? a.enhancements : [],
            limiters: Array.isArray(a?.limiters) ? a.limiters : [],
            selectedOptions: Array.isArray(a?.selectedOptions) ? a.selectedOptions.slice(0, 50).map((s: any) => clampLen(s, 128)) : [],
            customInputs: a?.customInputs && typeof a.customInputs === 'object' ? a.customInputs : {},
          }));
        }

        // Defects
        if (Array.isArray(parsed.defects)) {
          (out as any).defects = parsed.defects.slice(0, 200).map((d: any) => ({
            id: clampLen(d?.id || '' , 64),
            template: d?.template && typeof d.template === 'object' ? {
              key: clampLen(d.template.key || '' , 128),
              name: clampLen(d.template.name || '' , 256),
              cp_refund: isNum(d.template.cp_refund) ? d.template.cp_refund : 0,
            } : undefined,
            rank: isNum(d?.rank) ? d.rank : 1,
            cpRefund: isNum(d?.cpRefund) ? d.cpRefund : 0,
            notes: clampLen(d?.notes || '' , 2000),
            customInputs: d?.customInputs && typeof d.customInputs === 'object' ? d.customInputs : {},
          }));
        }

        // Templates block if present (shallow sanity only)
        if (parsed.templates && typeof parsed.templates === 'object') {
          (out as any).templates = {
            class: (parsed.templates as any).class || null,
            race: (parsed.templates as any).race || null,
            size: (parsed.templates as any).size || null,
          };
        }

        return out;
      })();

      if (!sanitized) {
        alert('Invalid character JSON structure.');
        try { addToast('Import failed: invalid structure.', 'error'); } catch {}
        return;
      }

      onCharacterChange(sanitized);
      try { addToast('Character imported successfully.', 'success'); } catch {}
    } catch (err) {
      console.error('Import failed', err);
      alert('Failed to import character JSON. Please ensure the file is a valid export.');
      try { addToast('Import failed. Please check the JSON file.', 'error'); } catch {}
    } finally {
      // Reset input so selecting the same file again triggers change
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleListPdfFields = async () => {
    try {
      const url = '/BESM4_character_sheets_corrected.pdf';
      const res = await fetch(url);
      const bytes = await res.arrayBuffer();
      const pdfDoc = await PDFDocument.load(bytes);
      const form = pdfDoc.getForm();
      const fields = form.getFields();
      const info = fields.map((f: any) => ({ name: f.getName?.() || 'unknown', type: f?.constructor?.name || 'Field' }));
      const w = window.open('', '_blank');
      if (!w) return;
      w.document.write(`<!doctype html><html><head><meta charset='utf-8'><title>PDF Fields</title></head><body><pre>${
        JSON.stringify(info, null, 2)
      }</pre><script>console.log('PDF Fields:', ${JSON.stringify(info)});</script></body></html>`);
      w.document.close();
    } catch (e) {
      console.error('List PDF fields failed', e);
      alert('Could not list PDF fields. Ensure the PDF is accessible and has AcroForm fields.');
    }
  };

  // Calculate derived values for display
  const healthPoints = character.derivedValues.healthPoints;
  const energyPoints = character.derivedValues.energyPoints;
  const attackCombat = character.derivedValues.attackCombatValue;
  const defenseCombat = character.derivedValues.defenseCombatValue;
  
  // Tiered stat cost per BESM rule used elsewhere: 2/pt to 12, then 4/pt after
  const statCostTotal = (value: number) => {
    if (value <= 0) return 0;
    return value <= 12 ? value * 2 : 24 + (value - 12) * 4;
  };
  // Calculate total CP spent
  const statsCost = (
    statCostTotal(character.stats.body) +
    statCostTotal(character.stats.mind) +
    statCostTotal(character.stats.soul)
  );
  const attributesCost = character.attributes.reduce((total, attr) => total + attr.cpCost, 0);
  const defectsCost = character.defects.reduce((total, defect) => total - defect.cpRefund, 0); // Defects give CP back
  
  const handlePrintWorksheet = () => {
    const attrsRows = character.attributes.length
      ? character.attributes
          .map(a => `<tr><td class="col-name">${a.template.name}</td><td class="col-mid">L${a.level}</td><td class="col-amt">${a.cpCost} CP</td></tr>`)
          .join('')
      : '';

    const defectsRows = character.defects.length
      ? character.defects
          .map(d => `<tr><td class="col-name">${d.template.name}</td><td class="col-mid">Rank ${d.rank}</td><td class="col-amt">-${Math.abs(d.cpRefund)} CP</td></tr>`)
          .join('')
      : '';

    const html = `<!doctype html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>${character.name || 'Character'} — CP Worksheet</title>
        <style>
          body{font-family: Arial, sans-serif; color:#111; padding:14px; font-size:11px; line-height:1.18}
          h1{margin:0 0 3px; font-size:16px}
          h2{margin:0 0 2px; font-size:13px}
          .section{margin:6px 0}
          .row{display:flex; justify-content:space-between; margin:0}
          .total{font-weight:bold}
          table{width:100%; border-collapse:collapse; margin:1px 0; font-size:11px}
          td{padding:0 2px; vertical-align:top}
          .tbl-narrow td{padding:0 2px}
          .col-name{text-align:left}
          .col-mid{text-align:center; width:48px; white-space:nowrap}
          .col-amt{text-align:right; width:52px; white-space:nowrap}
          .right-total{display:flex; justify-content:flex-end; gap:4px; margin-top:2px}
          .right-total .label{font-weight:bold}
        </style>
      </head>
      <body>
        <h1>${character.name || 'Unnamed Character'}</h1>
        <div class="section">
          <h2>Stats</h2>
          <table class="tbl-narrow">
            <tbody>
              <tr><td class="col-name">Body</td><td class="col-amt">${character.stats.body}</td></tr>
              <tr><td class="col-name">Mind</td><td class="col-amt">${character.stats.mind}</td></tr>
              <tr><td class="col-name">Soul</td><td class="col-amt">${character.stats.soul}</td></tr>
            </tbody>
          </table>
          <div class="right-total"><div class="label">Stats Cost</div><div>${statsCost} CP</div></div>
        </div>
        <div class="section">
          <h2>Attributes</h2>
          ${character.attributes.length ? `<table><tbody>${attrsRows}</tbody></table>` : '<div>No attributes selected</div>'}
          <div class="right-total"><div class="label">Attributes Cost</div><div>${attributesCost} CP</div></div>
        </div>
        <div class="section">
          <h2>Defects</h2>
          ${character.defects.length ? `<table><tbody>${defectsRows}</tbody></table>` : '<div>No defects selected</div>'}
          <div class="right-total"><div class="label">Defects Refund</div><div>-${Math.abs(defectsCost)} CP</div></div>
        </div>
        <div class="section">
          <div class="right-total"><div class="label">Total Spent</div><div>${character.totalCP - character.availableCP} CP</div></div>
          <div class="right-total"><div class="label">Remaining</div><div>${character.availableCP} CP</div></div>
        </div>
        <script>window.onload = () => window.print();</script>
      </body>
      </html>`;

    const w = window.open('', '_blank');
    if (!w) return;
    w.document.open();
    w.document.write(html);
    w.document.close();
  };

  const handleExportPdfAndPrint = async () => {
    try {
      const url = '/BESM4_character_sheets_corrected.pdf';
      const res = await fetch(url);
      const bytes = await res.arrayBuffer();
      const pdfDoc = await PDFDocument.load(bytes);
      const form = pdfDoc.getForm();
      const helv = await pdfDoc.embedStandardFont(StandardFonts.Helvetica);

      // Helpers to set text fields safely (with aliases) and log results
      const entries: { field: string; value: string; ok: boolean }[] = [];
      const logSet = (field: string, value: string, ok: boolean) => {
        console.log(`[PDF Fill][Export] ${field} <= "${value}" => ${ok ? 'OK' : 'MISS'}`);
        entries.push({ field, value, ok });
      };
      const trySet = (name: string, value: string) => {
        try { form.getTextField(name).setText(value); logSet(name, value, true); } catch { logSet(name, value, false); }
      };
      const trySetAny = (names: string[], value: string) => {
        for (const n of names) {
          try {
            form.getTextField(n).setText(value);
            logSet(n, value, true);
            return true;
          } catch {}
        }
        console.log(`[PDF Fill][Export] Aliases ${JSON.stringify(names)} all MISS for value "${value}"`);
        return false;
      };
      
      // Top header fields
      trySetAny(['CHARACTER NAME', 'NAME'], character.name || '');
      trySetAny(['PLAYER NAME', 'PLAYER'], (character as any).playerName || '');
      trySetAny(['GM NAME', 'GAMEMASTER', 'GAME MASTER'], (character as any).gmName || '');
      trySetAny(['CHARACTER POINTS', 'CP', 'TOTAL CP'], String(character.totalCP ?? ''));
      // Templates/basic identity (prefer templates.* if present). Support multiple selections via appliedTemplates
      const appliedClassNames: string[] = ((character as any).appliedTemplates || [])
        .filter((t: any) => t.type === 'class' && t.name)
        .map((t: any) => String(t.name));
      const appliedRaceNames: string[] = ((character as any).appliedTemplates || [])
        .filter((t: any) => t.type === 'race' && t.name)
        .map((t: any) => String(t.name));
      const uniq = (arr: string[]) => {
        const seen = new Set<string>();
        const out: string[] = [];
        for (const s of arr) { const k = s.trim(); if (k && !seen.has(k.toLowerCase())) { seen.add(k.toLowerCase()); out.push(k); } }
        return out;
      };
      const singleRaceName = (character.templates?.race as any)?.race_name
        || (character.templates?.race as any)?.name
        || (typeof (character as any).race === 'string' ? (character as any).race : (character as any).race?.name)
        || '';
      const singleClassName = (character.templates?.class as any)?.class_name
        || (character.templates?.class as any)?.name
        || (typeof character.characterClass === 'string' ? character.characterClass : (character.characterClass as any)?.name)
        || '';
      const raceName = uniq([singleRaceName, ...appliedRaceNames]).join(' ');
      const className = uniq([singleClassName, ...appliedClassNames]).join(' ');
      const sizeName = (character.templates?.size as any)?.name
        || (typeof (character as any).size === 'string' ? (character as any).size : (character as any).size?.name)
        || 'MEDIUM';
      // Race/Species aliases
      trySetAny(['RACE', 'SPECIES', 'RACE/SPECIES', 'RACE - SPECIES'], raceName);
      // Class/Occupation aliases
      trySetAny(['CLASS', 'OCCUPATION', 'CLASS/OCCUPATION', 'CLASS OCCUPATION'], className);
      // Habitat/Homeworld aliases
      trySetAny(['HABITAT', 'HOMEWORLD', 'HOME WORLD', 'HOME PLANET'], (character as any).habitat || '');
      // Gender, Height, Weight aliases
      trySetAny(['GENDER', 'SEX'], (character as any).gender || '');
      trySetAny(['HEIGHT'], (character as any).height || '');
      trySetAny(['WEIGHT'], (character as any).weight || '');
      const sizeText = (character as any).sizeText
        || [sizeName, (character as any).height, (character as any).weight, (character as any).gender]
             .filter(Boolean)
             .join(' / ');
      trySet('SIZE-HEIGHT-WEIGHT', sizeText);
      
      // Core stats and derived (try common aliases)
      console.log('[PDF Fill][Export] Values:', {
        body: character.stats.body,
        mind: character.stats.mind,
        soul: character.stats.soul,
        hp: character.derivedValues.healthPoints,
        ep: character.derivedValues.energyPoints,
        acv: character.derivedValues.attackCombatValue,
        dcv: character.derivedValues.defenseCombatValue,
        damage: (character as any).derivedValues?.damageMultiplier ?? character.derivedValues.damage
      });
      trySetAny(['BODY', 'Body'], String(character.stats.body));
      trySetAny(['MIND', 'Mind'], String(character.stats.mind));
      trySetAny(['SOUL', 'Soul'], String(character.stats.soul));
      trySetAny(['HEALTH POINTS', 'HEALTH', 'HP'], String(character.derivedValues.healthPoints));
      trySetAny(['ENERGY POINTS', 'ENERGY', 'EP'], String(character.derivedValues.energyPoints));
      trySetAny(['ACV', 'ATTACK COMBAT', 'ATTACK VALUE', 'ATTACK COMBAT VALUE'], String(character.derivedValues.attackCombatValue));
      trySetAny(['DCV', 'DEFENSE COMBAT', 'DEFENCE COMBAT', 'DEFENSE VALUE', 'DEFENCE VALUE', 'DEFENSE COMBAT VALUE'], String(character.derivedValues.defenseCombatValue));
      // Damage Multiplier: map from derived damage value if multiplier not explicitly present
      const dmgMult = (character as any).derivedValues?.damageMultiplier ?? character.derivedValues.damage;
      trySetAny(['DAMAGE MULTIPLIER', 'DM', 'DAMAGE', 'DAMAGE MULT'], String(dmgMult ?? ''));

      // collected entries available in console; not stored in state
      
      // Game notes: combine notes, background, personality
      const notesBlock = [character.notes, character.background, character.personality].filter(Boolean).join('\n\n');
      trySet('GAME NOTES', notesBlock);
      
      // Attributes list (up to 20): map to ATTRIBUTE.i, LEVEL.i, POINTS.i
      const attrs = character.attributes.slice(0, 20);
      for (let i = 0; i < 20; i++) {
        const a = attrs[i];
        const name = a ? a.template.name : '';
        const level = a ? String(a.level) : '';
        const points = a ? String(a.cpCost) : '';
        const idx = i.toString();
        trySet(`ATTRIBUTE.${idx}`, name);
        // handle field numbering quirk: has LEVEL.0..18 and LEVEL.19.0
        if (i === 19) {
          trySet('LEVEL.19.0', level);
          trySet('POINTS.19.0', points);
        } else {
          trySet(`LEVEL.${idx}`, level);
          trySet(`POINTS.${idx}`, points);
        }
      }
      
      // Defects list (up to 8): map to DEFECT.i, RANK.i, BP.i
      const defects = character.defects.slice(0, 8);
      for (let i = 0; i < 8; i++) {
        const d = defects[i];
        const dname = d ? d.template.name : '';
        const drank = d ? String(d.rank) : '';
        const dpoints = d ? String(d.cpRefund) : '';
        const idx = i.toString();
        trySet(`DEFECT.${idx}`, dname);
        trySet(`RANK.${idx}`, drank);
        trySet(`BP.${idx}`, dpoints);
      }

      // Improve compatibility of filled fields in viewers
      form.updateFieldAppearances(helv);
      // Optionally flatten so text is baked in and always visible
      try { form.flatten(); } catch {}
      const filled = await pdfDoc.save();
      const blob = new Blob([filled], { type: 'application/pdf' });
      const objectUrl = URL.createObjectURL(blob);

      // Ensure appearances are updated and text flattened for visibility across viewers
      try { form.updateFieldAppearances(helv); } catch {}
      try { form.flatten(); } catch {}

      // Open printable viewer
      const printWin = window.open('', '_blank');
      if (!printWin) return;
      printWin.document.write(`<!doctype html><html><body style="margin:0">
        <iframe src="${objectUrl}#view=Fit" style="border:0;width:100vw;height:100vh" onload="this.contentWindow.focus(); this.contentWindow.print();"></iframe>
      </body></html>`);
      printWin.document.close();
    } catch (e) {
      console.error('PDF export failed', e);
      alert('Could not generate PDF. Please ensure the PDF has form fields and try again.');
    }
  };

  const handleGeneratePdfPreview = async () => {
    try {
      const url = '/BESM4_character_sheets_corrected.pdf';
      const res = await fetch(url);
      const bytes = await res.arrayBuffer();
      const pdfDoc = await PDFDocument.load(bytes);
      const form = pdfDoc.getForm();
      const helv = await pdfDoc.embedStandardFont(StandardFonts.Helvetica);
      
      // Debug capture of field writes
      const entries: { field: string; value: string; ok: boolean }[] = [];
      const logSetPrev = (field: string, value: string, ok: boolean) => {
        console.log(`[PDF Fill][Preview] ${field} <= "${value}" => ${ok ? 'OK' : 'MISS'}`);
        entries.push({ field, value, ok });
      };
      const trySet = (name: string, value: string) => {
        try { form.getTextField(name).setText(value); logSetPrev(name, value, true); } catch { logSetPrev(name, value, false); }
      };
      const trySetAny = (names: string[], value: string) => {
        for (const n of names) {
          try {
            form.getTextField(n).setText(value);
            logSetPrev(n, value, true);
            return true;
          } catch {}
        }
        console.log(`[PDF Fill][Preview] Aliases ${JSON.stringify(names)} all MISS for value "${value}"`);
        return false;
      };

      // Top header fields
      trySetAny(['CHARACTER NAME', 'NAME'], character.name || '');
      trySetAny(['PLAYER NAME', 'PLAYER'], (character as any).playerName || '');
      trySetAny(['GM NAME', 'GAMEMASTER', 'GAME MASTER'], (character as any).gmName || '');
      trySetAny(['CHARACTER POINTS', 'CP', 'TOTAL CP'], String(character.totalCP ?? ''));
      // Prefer templates.* first, then legacy fields; support multiple names via appliedTemplates
      const appliedClassNamesPrev: string[] = ((character as any).appliedTemplates || [])
        .filter((t: any) => t.type === 'class' && t.name)
        .map((t: any) => String(t.name));
      const appliedRaceNamesPrev: string[] = ((character as any).appliedTemplates || [])
        .filter((t: any) => t.type === 'race' && t.name)
        .map((t: any) => String(t.name));
      const uniqPrev = (arr: string[]) => {
        const seen = new Set<string>();
        const out: string[] = [];
        for (const s of arr) { const k = s.trim(); if (k && !seen.has(k.toLowerCase())) { seen.add(k.toLowerCase()); out.push(k); } }
        return out;
      };

      const singleRaceNamePrev = (character.templates?.race as any)?.race_name
        || (character.templates?.race as any)?.name
        || (typeof (character as any).race === 'string' ? (character as any).race : (character as any).race?.name)
        || '';
      const singleClassNamePrev = (character.templates?.class as any)?.name
        || (typeof character.characterClass === 'string' ? character.characterClass : (character.characterClass as any)?.name)
        || '';
      const raceName = uniqPrev([singleRaceNamePrev, ...appliedRaceNamesPrev]).join(' ');
      const className = uniqPrev([singleClassNamePrev, ...appliedClassNamesPrev]).join(' ');
      const sizeName = (character.templates?.size as any)?.name
        || (typeof (character as any).size === 'string' ? (character as any).size : (character as any).size?.name)
        || 'MEDIUM';
      trySetAny(['RACE', 'SPECIES', 'RACE/SPECIES', 'RACE - SPECIES'], raceName);
      trySetAny(['CLASS', 'OCCUPATION', 'CLASS/OCCUPATION', 'CLASS OCCUPATION'], className);
      trySetAny(['HABITAT', 'HOMEWORLD', 'HOME WORLD', 'HOME PLANET'], (character as any).habitat || '');
      trySetAny(['GENDER', 'SEX'], (character as any).gender || '');
      trySetAny(['HEIGHT'], (character as any).height || '');
      trySetAny(['WEIGHT'], (character as any).weight || '');
      const sizeText = (character as any).sizeText
        || [sizeName, (character as any).height, (character as any).weight, (character as any).gender]
             .filter(Boolean)
             .join(' / ');
      trySet('SIZE-HEIGHT-WEIGHT', sizeText);

      console.log('[PDF Fill][Preview] Values:', {
        body: character.stats.body,
        mind: character.stats.mind,
        soul: character.stats.soul,
        hp: character.derivedValues.healthPoints,
        ep: character.derivedValues.energyPoints,
        acv: character.derivedValues.attackCombatValue,
        dcv: character.derivedValues.defenseCombatValue,
        damage: (character as any).derivedValues?.damageMultiplier ?? character.derivedValues.damage
      });
      trySetAny(['BODY', 'Body'], String(character.stats.body));
      trySetAny(['MIND', 'Mind'], String(character.stats.mind));
      trySetAny(['SOUL', 'Soul'], String(character.stats.soul));
      trySetAny(['HEALTH POINTS', 'HEALTH', 'HP'], String(character.derivedValues.healthPoints));
      trySetAny(['ENERGY POINTS', 'ENERGY', 'EP'], String(character.derivedValues.energyPoints));
      trySetAny(['ACV', 'ATTACK COMBAT', 'ATTACK VALUE', 'ATTACK COMBAT VALUE'], String(character.derivedValues.attackCombatValue));
      trySetAny(['DCV', 'DEFENSE COMBAT', 'DEFENCE COMBAT', 'DEFENSE VALUE', 'DEFENCE VALUE', 'DEFENSE COMBAT VALUE'], String(character.derivedValues.defenseCombatValue));
      const dmgMult = (character as any).derivedValues?.damageMultiplier ?? character.derivedValues.damage;
      trySetAny(['DAMAGE MULTIPLIER', 'DM', 'DAMAGE', 'DAMAGE MULT'], String(dmgMult ?? ''));

      const notesBlock = [character.notes, character.background, character.personality].filter(Boolean).join('\n\n');
      trySet('GAME NOTES', notesBlock);

      const attrs = character.attributes.slice(0, 20);
      for (let i = 0; i < 20; i++) {
        const a = attrs[i];
        const name = a ? a.template.name : '';
        const level = a ? String(a.level) : '';
        const points = a ? String(a.cpCost) : '';
        const idx = i.toString();
        trySet(`ATTRIBUTE.${idx}`, name);
        if (i === 19) {
          trySet('LEVEL.19.0', level);
          trySet('POINTS.19.0', points);
        } else {
          trySet(`LEVEL.${idx}`, level);
          trySet(`POINTS.${idx}`, points);
        }
      }

      const defects = character.defects.slice(0, 8);
      for (let i = 0; i < 8; i++) {
        const d = defects[i];
        const dname = d ? d.template.name : '';
        const drank = d ? String(d.rank) : '';
        const dpoints = d ? String(d.cpRefund) : '';
        const idx = i.toString();
        trySet(`DEFECT.${idx}`, dname);
        trySet(`RANK.${idx}`, drank);
        trySet(`BP.${idx}`, dpoints);
      }

      form.updateFieldAppearances(helv);
      try { form.flatten(); } catch {}
      const filled = await pdfDoc.save();
      const blob = new Blob([filled], { type: 'application/pdf' });
      const objectUrl = URL.createObjectURL(blob);
      setPdfPreviewUrl(prev => {
        if (prev) URL.revokeObjectURL(prev);
        return objectUrl;
      });
      // collected entries available in console; not stored in state
    } catch (e) {
      console.error('PDF preview generation failed', e);
      alert('Could not generate PDF preview. Please ensure the PDF has form fields and try again.');
    }
  };

  // Auto-generate preview when character changes and cleanup URL on unmount
  useEffect(() => {
    handleGeneratePdfPreview();
    return () => {
      if (pdfPreviewUrl) URL.revokeObjectURL(pdfPreviewUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [character]);

  // Detect mobile (iOS/Android) to switch away from iframe, which often fails with blob: URLs
  useEffect(() => {
    const ua = navigator.userAgent || '';
    const mobile = /iPhone|iPad|iPod|Android/i.test(ua);
    setIsMobile(mobile);
  }, []);

  return (
    <div className="final-touches-step">
      <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>Final Touches</h2>

      {/* Inline filled PDF preview displayed above action buttons */}
      {pdfPreviewUrl && (
        <div className="pdf-preview" style={{ marginBottom: '16px' }}>
          <h4 className="section-title" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>Filled Sheet Preview</h4>
          <div style={{ border: '1px solid #e5e7eb', borderRadius: 4, overflow: 'hidden' }}>
            {!isMobile ? (
              <iframe
                src={`${pdfPreviewUrl}#view=FitH`}
                title="Filled Character Sheet Preview"
                style={{ width: '100%', height: '80vh', border: 0 }}
              />
            ) : (
              <div style={{ padding: 12 }}>
                <object
                  data={pdfPreviewUrl}
                  type="application/pdf"
                  aria-label="Filled Character Sheet PDF"
                  style={{ width: '100%', height: '70vh' }}
                >
                  {/* Fallback content when object embed fails */}
                </object>
                <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <a
                    href={pdfPreviewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="export-button"
                    style={{ padding: '8px 12px', backgroundColor: '#0ea5e9', color: 'white', borderRadius: 4 }}
                  >
                    Open PDF in New Tab
                  </a>
                  <a
                    href={pdfPreviewUrl}
                    download={(character.name || 'character') + '-sheet.pdf'}
                    className="export-button"
                    style={{ padding: '8px 12px', backgroundColor: '#22c55e', color: 'white', borderRadius: 4 }}
                  >
                    Download PDF
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="character-summary" style={{ display: 'none' }}>
        <div className="character-header">
          <div className="character-identity">
            <h3 className="character-name" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>{character.name || 'Unnamed Character'}</h3>
            <div className="character-identity-text">{character.identity || 'No identity set'}</div>
          </div>
          
          <div className="character-cp">
            <div className="cp-total">Total CP: {character.totalCP}</div>
            <div className="cp-spent">Spent CP: {character.totalCP - character.availableCP}</div>
            <div className="cp-available">Available CP: {character.availableCP}</div>
          </div>
        </div>
        
        <div className="character-stats-section">
          <h4 className="section-title" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>Stats & Derived Values</h4>
          
          <div className="stats-grid">
            <div className="stat-box">
              <div className="stat-name">Body</div>
              <div className="stat-value">{character.stats.body}</div>
            </div>
            <div className="stat-box">
              <div className="stat-name">Mind</div>
              <div className="stat-value">{character.stats.mind}</div>
            </div>
            <div className="stat-box">
              <div className="stat-name">Soul</div>
              <div className="stat-value">{character.stats.soul}</div>
            </div>
            
            <div className="stat-box">
              <div className="stat-name">Health Points</div>
              <div className="stat-value">{healthPoints}</div>
            </div>
            <div className="stat-box">
              <div className="stat-name">Energy Points</div>
              <div className="stat-value">{energyPoints}</div>
            </div>
            <div className="stat-box">
              <div className="stat-name">Attack Combat</div>
              <div className="stat-value">{attackCombat}</div>
            </div>
            <div className="stat-box">
              <div className="stat-name">Defense Combat</div>
              <div className="stat-value">{defenseCombat}</div>
            </div>
          </div>
        </div>
        
        <div className="character-cp-breakdown">
          <h4 className="section-title" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>Character Points Breakdown</h4>
          
          <div className="cp-breakdown-table">
            <div className="cp-row">
              <div className="cp-category">Stats</div>
              <div className="cp-amount">{statsCost} CP</div>
            </div>
            <div className="cp-row">
              <div className="cp-category">Attributes</div>
              <div className="cp-amount">{attributesCost} CP</div>
            </div>
            <div className="cp-row">
              <div className="cp-category">Defects</div>
              <div className="cp-amount">-{Math.abs(defectsCost)} CP</div>
            </div>
            <div className="cp-row total">
              <div className="cp-category">Total Spent</div>
              <div className="cp-amount">{character.totalCP - character.availableCP} CP</div>
            </div>
            <div className="cp-row remaining">
              <div className="cp-category">Remaining</div>
              <div className="cp-amount">{character.availableCP} CP</div>
            </div>
          </div>
        </div>
        
        <div className="character-lists">
          <div className="attributes-section">
            <h4 className="section-title" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>Attributes</h4>
            {character.attributes.length === 0 ? (
              <div className="empty-list">No attributes selected</div>
            ) : (
              <ul className="attributes-list">
                {character.attributes.map((attr, index) => (
                  <li key={index} className="attribute-item">
                    <span className="item-name">{attr.template.name}</span>
                    <span className="item-level">Level {attr.level}</span>
                    <span className="item-cost">{attr.cpCost} CP</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          
          <div className="defects-section">
            <h4 className="section-title" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>Defects</h4>
            {character.defects.length === 0 ? (
              <div className="empty-list">No defects selected</div>
            ) : (
              <ul className="defects-list">
                {character.defects.map((defect, index) => (
                  <li key={index} className="defect-item">
                    <span className="item-name">{defect.template.name}</span>
                    <span className="item-level">Rank {defect.rank}</span>
                    <span className="item-refund">-{defect.cpRefund} CP</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          
          {/* Skills are purchased through an Attribute in this builder; no separate skills list */}
        </div>
      </div>
      
      <div className="character-details" style={{ display: 'none' }}>
        <h4 className="section-title" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>Character Details</h4>
        
        <div className="details-grid">
          <div className="detail-section">
            <label className="detail-label">Appearance</label>
            <textarea
              className="detail-textarea"
              value={appearance}
              onChange={(e) => setAppearance(e.target.value)}
              placeholder="Describe your character's physical appearance..."
            />
          </div>
          
          <div className="detail-section">
            <label className="detail-label">Personality</label>
            <textarea
              className="detail-textarea"
              value={personality}
              onChange={(e) => setPersonality(e.target.value)}
              placeholder="Describe your character's personality traits..."
            />
          </div>
          
          <div className="detail-section">
            <label className="detail-label">Background</label>
            <textarea
              className="detail-textarea"
              value={background}
              onChange={(e) => setBackground(e.target.value)}
              placeholder="Describe your character's history and background..."
            />
          </div>
          
          <div className="detail-section">
            <label className="detail-label">Notes</label>
            <textarea
              className="detail-textarea"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Additional notes about your character..."
            />
          </div>
        </div>
        
        <div className="save-changes">
          <button 
            className="save-button"
            onClick={handleSaveChanges}
          >
            Save Details
          </button>
        </div>
      </div>
      
      <div className="export-section">
        <h4 className="section-title" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>Export Character</h4>
        <p className="export-info">
          Your character is complete! You can now export your character sheet for use in your BESM 4th Edition game.
        </p>
        
        <div className="export-buttons">
          <button 
            className="export-button"
            onClick={onExport}
          >
            Export Character Sheet
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            style={{ display: 'none' }}
            onChange={handleImportFileChange}
          />
          <button
            className="export-button"
            style={{ marginLeft: '12px', backgroundColor: '#059669' }}
            onClick={handleImportClick}
          >
            Import Character (JSON)
          </button>
          <button
            className="export-button"
            style={{ marginLeft: '12px', backgroundColor: '#64748b' }}
            onClick={handleListPdfFields}
          >
            List PDF Fields
          </button>
          <button
            className="export-button"
            style={{ marginLeft: '12px', backgroundColor: '#0ea5e9' }}
            onClick={handlePrintWorksheet}
          >
            Print CP Worksheet
          </button>
          <button
            className="export-button"
            style={{ marginLeft: '12px', backgroundColor: '#22c55e' }}
            onClick={handleExportPdfAndPrint}
          >
            Fill PDF & Print
          </button>
          
          {onReset && (
            <button
              onClick={onReset}
              className="reset-button"
              style={{
                marginLeft: '12px',
                padding: '12px 24px',
                backgroundColor: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                fontWeight: 'bold',
                fontSize: '1.1rem',
                cursor: 'pointer',
                transition: 'background-color 0.2s'
              }}
            >
              Reset Character
            </button>
          )}
        </div>
      </div>
      
    </div>
  );
};
