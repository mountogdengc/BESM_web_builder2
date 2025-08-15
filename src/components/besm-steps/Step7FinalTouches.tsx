import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { BesmCharacter } from '../../types/besm-character';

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
  const [notes, setNotes] = useState(character.notes || '');
  const [appearance, setAppearance] = useState(character.appearance || '');
  const [background, setBackground] = useState(character.background || '');
  const [personality, setPersonality] = useState(character.personality || '');
  
  const handleSaveChanges = () => {
    onCharacterChange({
      notes,
      appearance,
      background,
      personality
    });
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
    const attrsHtml = character.attributes.length
      ? `<ul>${character.attributes
          .map(a => `<li>${a.template.name} — L${a.level} — ${a.cpCost} CP</li>`)
          .join('')}</ul>`
      : '<div>No attributes selected</div>';

    const defectsHtml = character.defects.length
      ? `<ul>${character.defects
          .map(d => `<li>${d.template.name} — Rank ${d.rank} — -${d.cpRefund} CP</li>`)
          .join('')}</ul>`
      : '<div>No defects selected</div>';

    const html = `<!doctype html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>${character.name || 'Character'} — CP Worksheet</title>
        <style>
          body{font-family: Arial, sans-serif; color:#111; padding:24px}
          h1,h2{margin:0 0 8px}
          .section{margin:16px 0}
          .row{display:flex; justify-content:space-between; margin:4px 0}
          ul{margin:6px 0 0 20px}
          .total{font-weight:bold; border-top:1px solid #ccc; padding-top:6px}
        </style>
      </head>
      <body>
        <h1>${character.name || 'Unnamed Character'}</h1>
        <div class="section">
          <h2>Stats</h2>
          <div class="row"><div>Body</div><div>${character.stats.body}</div></div>
          <div class="row"><div>Mind</div><div>${character.stats.mind}</div></div>
          <div class="row"><div>Soul</div><div>${character.stats.soul}</div></div>
          <div class="row total"><div>Stats Cost</div><div>${statsCost} CP</div></div>
        </div>
        <div class="section">
          <h2>Attributes</h2>
          ${attrsHtml}
          <div class="row total"><div>Attributes Cost</div><div>${attributesCost} CP</div></div>
        </div>
        <div class="section">
          <h2>Defects</h2>
          ${defectsHtml}
          <div class="row total"><div>Defects Refund</div><div>-${Math.abs(defectsCost)} CP</div></div>
        </div>
        <div class="section">
          <div class="row total"><div>Total Spent</div><div>${character.totalCP - character.availableCP} CP</div></div>
          <div class="row total"><div>Remaining</div><div>${character.availableCP} CP</div></div>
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

      // Helper to set text fields safely
      const trySet = (name: string, value: string) => {
        try { form.getTextField(name).setText(value); } catch {}
      };
      
      // Top header fields
      trySet('CHARACTER NAME', character.name || '');
      trySet('PLAYER NAME', (character as any).playerName || '');
      trySet('GM NAME', (character as any).gmName || '');
      trySet('CHARACTER POINTS', String(character.totalCP ?? ''));
      // Templates/basic identity (prefer templates.* if present)
      const raceName = (character.templates?.race as any)?.name
        || (typeof (character as any).race === 'string' ? (character as any).race : (character as any).race?.name)
        || '';
      const className = (character.templates?.class as any)?.name
        || (typeof character.characterClass === 'string' ? character.characterClass : (character.characterClass as any)?.name)
        || '';
      const sizeName = (character.templates?.size as any)?.name
        || (typeof (character as any).size === 'string' ? (character as any).size : (character as any).size?.name)
        || '';
      trySet('RACE', raceName);
      trySet('CLASS', className);
      trySet('HABITAT', (character as any).habitat || '');
      const sizeText = (character as any).sizeText
        || [sizeName, (character as any).height, (character as any).weight].filter(Boolean).join(' ');
      trySet('SIZE-HEIGHT-WEIGHT', sizeText);
      
      // Core stats and derived
      trySet('BODY', String(character.stats.body));
      trySet('MIND', String(character.stats.mind));
      trySet('SOUL', String(character.stats.soul));
      trySet('HEALTH POINTS', String(character.derivedValues.healthPoints));
      trySet('ENERGY POINTS', String(character.derivedValues.energyPoints));
      trySet('ACV', String(character.derivedValues.attackCombatValue));
      trySet('DCV', String(character.derivedValues.defenseCombatValue));
      // Damage Multiplier: map from derived damage value if multiplier not explicitly present
      const dmgMult = (character as any).derivedValues?.damageMultiplier ?? character.derivedValues.damage;
      trySet('DAMAGE MULTIPLIER', String(dmgMult ?? ''));
      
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
      try { (form as any).updateFieldAppearances?.(); } catch {}
      // Optionally flatten so text is baked in and always visible
      try { form.flatten(); } catch {}
      const filled = await pdfDoc.save();
      const blob = new Blob([filled], { type: 'application/pdf' });
      const objectUrl = URL.createObjectURL(blob);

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

  return (
    <div className="final-touches-step">
      <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>Final Touches</h2>
      
      <div className="character-summary">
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
      
      <div className="character-details">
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
