import jsPDF from 'jspdf';
import { PDFDocument, PDFForm, PDFTextField, PDFCheckBox, PDFDropdown } from 'pdf-lib';
import { Character } from '../types/character';

// Helper function to get rank number for calculations
const getRankNumber = (rank: string): number => {
  const rankMap: Record<string, number> = {
    'FE02': 2, 'PR04': 4, 'TY06': 6, 'GD10': 10, 'EX20': 20, 'RM30': 30,
    'IN40': 40, 'AM50': 50, 'MG75': 75, 'UN100': 100, 'AS150': 150,
    'LG200': 200, 'WN500': 500, 'DV1000': 1000, 'GL3000': 3000, 'CZ5000': 5000
  };
  return rankMap[rank] || 6;
};

// Calculate secondary abilities
const calculateSecondaryAbilities = (character: Character) => {
  const abilities = character.abilities;
  
  const health = getRankNumber(abilities.fighting) + 
                getRankNumber(abilities.agility) + 
                getRankNumber(abilities.strength) + 
                getRankNumber(abilities.endurance);
  
  const mind = getRankNumber(abilities.reason) + 
              getRankNumber(abilities.intuition) + 
              getRankNumber(abilities.psyche) + 
              getRankNumber(abilities.dynamic);
  
  const karma = getRankNumber(abilities.fighting) + 
               getRankNumber(abilities.agility) + 
               getRankNumber(abilities.strength) + 
               getRankNumber(abilities.endurance) +
               getRankNumber(abilities.reason) + 
               getRankNumber(abilities.intuition) + 
               getRankNumber(abilities.psyche) + 
               getRankNumber(abilities.dynamic);
  
  // Calculate initiative bonus (ranks above TY06)
  const rankValues = ['FE02', 'PR04', 'TY06', 'GD10', 'EX20', 'RM30', 'IN40', 'AM50', 'MG75', 'UN100', 'AS150', 'LG200', 'WN500', 'DV1000', 'GL3000', 'CZ5000'];
  const agilityIndex = Math.max(0, rankValues.indexOf(abilities.agility));
  const intuitionIndex = Math.max(0, rankValues.indexOf(abilities.intuition));
  const initiative = agilityIndex + intuitionIndex;
  
  return { health, mind, karma, initiative };
};

// Add text with proper positioning and wrapping
const addText = (pdf: jsPDF, text: string, x: number, y: number, options: {
  maxWidth?: number;
  fontSize?: number;
  fontStyle?: string;
  align?: 'left' | 'center' | 'right';
} = {}) => {
  const { maxWidth = 180, fontSize = 10, fontStyle = 'normal', align = 'left' } = options;
  
  pdf.setFontSize(fontSize);
  pdf.setFont('helvetica', fontStyle);
  
  if (maxWidth && text.length > 0) {
    const lines = pdf.splitTextToSize(text, maxWidth);
    pdf.text(lines, x, y, { align });
    return lines.length * (fontSize * 0.35); // Return height used
  } else {
    pdf.text(text, x, y, { align });
    return fontSize * 0.35; // Return height used
  }
};

// Add a section header
const addSectionHeader = (pdf: jsPDF, title: string, x: number, y: number) => {
  pdf.setFillColor(59, 130, 246); // Blue background
  pdf.rect(x, y - 5, 170, 8, 'F');
  pdf.setTextColor(255, 255, 255); // White text
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.text(title, x + 2, y + 1);
  pdf.setTextColor(0, 0, 0); // Reset to black
  return y + 10;
};

// Add a bordered box with content
const addInfoBox = (pdf: jsPDF, title: string, content: string, x: number, y: number, width: number = 80, height: number = 20) => {
  // Draw border
  pdf.setDrawColor(200, 200, 200);
  pdf.rect(x, y, width, height);
  
  // Add title
  pdf.setFontSize(8);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(100, 100, 100);
  pdf.text(title, x + 2, y + 4);
  
  // Add content
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(0, 0, 0);
  pdf.text(content, x + 2, y + 10);
  
  return y + height + 5;
};

// Helper function to safely set text field value
const setTextFieldValue = (form: PDFForm, fieldName: string, value: string) => {
  try {
    const field = form.getTextField(fieldName);
    field.setText(value || '');
  } catch (error) {
    console.warn(`Field "${fieldName}" not found in PDF form`);
  }
};

// Helper function to safely set checkbox value
const setCheckboxValue = (form: PDFForm, fieldName: string, checked: boolean) => {
  try {
    const field = form.getCheckBox(fieldName);
    if (checked) {
      field.check();
    } else {
      field.uncheck();
    }
  } catch (error) {
    console.warn(`Checkbox "${fieldName}" not found in PDF form`);
  }
};

// Export character to form-fillable PDF
export const exportCharacterToFormFillablePDF = async (character: Character): Promise<void> => {
  try {
    // Fetch the form-fillable PDF template
    const response = await fetch('/ZCP-HEROIC-CHARACTER-SHEET-v3-Colour-Fillable.pdf');
    if (!response.ok) {
      throw new Error('Failed to load PDF template');
    }
    
    const existingPdfBytes = await response.arrayBuffer();
    
    // Load the PDF document
    const pdfDoc = await PDFDocument.load(existingPdfBytes);
    const form = pdfDoc.getForm();
    
    // Calculate secondary abilities
    const { health, mind, karma, initiative } = calculateSecondaryAbilities(character);
    
    // Fill basic character information
    setTextFieldValue(form, 'Hero Name', character.name);
    setTextFieldValue(form, 'Real Name', character.identity);
    setTextFieldValue(form, 'Player Name', ''); // Not tracked in our builder
    
    // Fill abilities (FASERIPD)
    setTextFieldValue(form, 'Fighting', character.abilities.fighting);
    setTextFieldValue(form, 'Agility', character.abilities.agility);
    setTextFieldValue(form, 'Strength', character.abilities.strength);
    setTextFieldValue(form, 'Endurance', character.abilities.endurance);
    setTextFieldValue(form, 'Reason', character.abilities.reason);
    setTextFieldValue(form, 'Intuition', character.abilities.intuition);
    setTextFieldValue(form, 'Psyche', character.abilities.psyche);
    setTextFieldValue(form, 'Dynamic', character.abilities.dynamic);
    
    // Fill secondary abilities
    setTextFieldValue(form, 'Health', health.toString());
    setTextFieldValue(form, 'Mind', mind.toString());
    setTextFieldValue(form, 'Karma', karma.toString());
    setTextFieldValue(form, 'Resources', character.resources);
    setTextFieldValue(form, 'Renown', character.renown.toString());
    
    // Fill origin information
    if (character.origin) {
      setTextFieldValue(form, 'Origin', character.origin.name);
    }
    
    // Fill calling
    if (character.calling) {
      setTextFieldValue(form, 'Calling', character.calling.split(' - ')[0]);
    }
    
    // Fill side checkboxes
    if (character.side) {
      setCheckboxValue(form, 'Heroic', character.side === 'heroic');
      setCheckboxValue(form, 'Villainous', character.side === 'villainous');
      setCheckboxValue(form, 'Unaligned', character.side === 'unaligned');
    }
    
    // Fill personal details
    setTextFieldValue(form, 'Gender', character.gender || '');
    setTextFieldValue(form, 'Age', character.age?.toString() || '');
    setTextFieldValue(form, 'Height', character.height || '');
    setTextFieldValue(form, 'Weight', character.weight || '');
    setTextFieldValue(form, 'Hair Color', character.hairColor || '');
    setTextFieldValue(form, 'Eye Color', character.eyeColor || '');
    setTextFieldValue(form, 'Base of Operations', character.baseOfOperations || '');
    setTextFieldValue(form, 'Known Relatives', character.knownRelatives || '');
    
    // Fill powers (combine into text fields)
    if (character.powers.length > 0) {
      const powersText = character.powers.map(p => `${p.name} (${p.rank}): ${p.description}`).join('\n\n');
      setTextFieldValue(form, 'Powers', powersText);
    }
    
    // Fill talents
    if (character.talents.length > 0) {
      const talentsText = character.talents.map(t => t.name).join(', ');
      setTextFieldValue(form, 'Talents', talentsText);
    }
    
    // Fill contacts
    if (character.contacts.length > 0) {
      const contactsText = character.contacts.map(c => 
        `${c.name} ${c.identity === 'secret' ? '(S)' : c.identity === 'heroic' ? '(H)' : ''}: ${c.relationship}`
      ).join('\n');
      setTextFieldValue(form, 'Contacts', contactsText);
    }
    
    // Fill perks and hitches
    if (character.perks.length > 0) {
      const perksText = character.perks.map(p => `${p.name}: ${p.description}`).join('\n');
      setTextFieldValue(form, 'Perks', perksText);
    }
    
    if (character.hitches.length > 0) {
      const hitchesText = character.hitches.map(h => `${h.name}: ${h.description}`).join('\n');
      setTextFieldValue(form, 'Hitches', hitchesText);
    }
    
    // Fill background and appearance
    setTextFieldValue(form, 'Background', character.description || '');
    setTextFieldValue(form, 'Appearance', character.appearance || '');
    setTextFieldValue(form, 'Notes', character.notes || '');
    
    // Save the filled PDF
    const pdfBytes = await pdfDoc.save();
    
    // Create blob and download
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `${character.name || 'Character'}_FormFillable.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up
    URL.revokeObjectURL(url);
    
  } catch (error) {
    console.error('Error filling form PDF:', error);
    throw new Error('Failed to export to form-fillable PDF. Please ensure the PDF template is available and try again.');
  }
};

// Original PDF export function (unchanged)
export const exportCharacterToPDF = async (character: Character): Promise<void> => {
  try {
    const pdf = new jsPDF('portrait', 'mm', 'a4');
    const { health, mind, karma, initiative } = calculateSecondaryAbilities(character);
    
    let yPos = 20;
    
    // Header
    pdf.setFillColor(30, 58, 138); // Dark blue background
    pdf.rect(0, 0, 210, 25, 'F');
    
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text('HEROIC RPG CHARACTER SHEET', 105, 15, { align: 'center' });
    
    pdf.setTextColor(0, 0, 0); // Reset to black
    yPos = 35;
    
    // Character Identity Section
    yPos = addSectionHeader(pdf, 'CHARACTER IDENTITY', 20, yPos);
    
    // Three columns for basic info
    addInfoBox(pdf, 'HERO NAME', character.name || 'Unnamed Hero', 20, yPos, 55, 15);
    addInfoBox(pdf, 'REAL NAME', character.identity || 'Unknown', 80, yPos, 55, 15);
    
    // Format side display
    const sideDisplay = character.side ? 
      character.side.charAt(0).toUpperCase() + character.side.slice(1) : 
      'Heroic';
    addInfoBox(pdf, 'SIDE', sideDisplay, 140, yPos, 50, 15);
    yPos += 20;
    
    addInfoBox(pdf, 'ORIGIN', character.origin?.name || 'None', 20, yPos, 55, 15);
    addInfoBox(pdf, 'CALLING', character.calling?.split(' - ')[0] || 'None', 80, yPos, 55, 15);
    addInfoBox(pdf, 'CAMPAIGN RANK', character.campaignRank.toUpperCase(), 140, yPos, 50, 15);
    yPos += 25;
    
    // Abilities Section
    yPos = addSectionHeader(pdf, 'ABILITIES (FASERIPD)', 20, yPos);
    
    // Two rows of abilities
    const abilities = [
      ['FIGHTING', character.abilities.fighting],
      ['AGILITY', character.abilities.agility],
      ['STRENGTH', character.abilities.strength],
      ['ENDURANCE', character.abilities.endurance]
    ];
    
    const abilities2 = [
      ['REASON', character.abilities.reason],
      ['INTUITION', character.abilities.intuition],
      ['PSYCHE', character.abilities.psyche],
      ['DYNAMIC', character.abilities.dynamic]
    ];
    
    // First row
    abilities.forEach(([name, value], index) => {
      addInfoBox(pdf, name, value, 20 + (index * 42.5), yPos, 40, 15);
    });
    yPos += 20;
    
    // Second row
    abilities2.forEach(([name, value], index) => {
      addInfoBox(pdf, name, value, 20 + (index * 42.5), yPos, 40, 15);
    });
    yPos += 25;
    
    // Secondary Abilities Section
    yPos = addSectionHeader(pdf, 'SECONDARY ABILITIES', 20, yPos);
    
    addInfoBox(pdf, 'HEALTH', health.toString(), 20, yPos, 40, 15);
    addInfoBox(pdf, 'MIND', mind.toString(), 65, yPos, 40, 15);
    addInfoBox(pdf, 'KARMA', karma.toString(), 110, yPos, 40, 15);
    addInfoBox(pdf, 'INITIATIVE', `+${initiative}`, 155, yPos, 35, 15);
    yPos += 20;
    
    addInfoBox(pdf, 'RESOURCES', character.resources, 20, yPos, 40, 15);
    addInfoBox(pdf, 'RENOWN', character.renown.toString(), 65, yPos, 40, 15);
    yPos += 25;
    
    // Powers Section
    if (character.powers.length > 0) {
      yPos = addSectionHeader(pdf, 'POWERS & EQUIPMENT', 20, yPos);
      
      character.powers.forEach((power, index) => {
        const powerText = `${power.name} (${power.rank}): ${power.description}`;
        const height = addText(pdf, powerText, 22, yPos + 5, { maxWidth: 166, fontSize: 9 });
        
        // Draw border around power
        pdf.setDrawColor(200, 200, 200);
        pdf.rect(20, yPos, 170, height + 5);
        
        yPos += height + 10;
        
        // Check if we need a new page
        if (yPos > 250) {
          pdf.addPage();
          yPos = 20;
        }
      });
      yPos += 5;
    }
    
    // Talents Section
    if (character.talents.length > 0) {
      if (yPos > 220) {
        pdf.addPage();
        yPos = 20;
      }
      
      yPos = addSectionHeader(pdf, 'TALENTS', 20, yPos);
      
      const talentsText = character.talents.map(t => t.name).join(', ');
      const height = addText(pdf, talentsText, 22, yPos + 5, { maxWidth: 166, fontSize: 9 });
      
      pdf.setDrawColor(200, 200, 200);
      pdf.rect(20, yPos, 170, height + 5);
      yPos += height + 15;
    }
    
    // Start new page for personal details
    pdf.addPage();
    yPos = 20;
    
    // Header for page 2
    pdf.setFillColor(30, 58, 138);
    pdf.rect(0, 0, 210, 25, 'F');
    
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text('CHARACTER DETAILS', 105, 15, { align: 'center' });
    
    pdf.setTextColor(0, 0, 0);
    yPos = 35;
    
    // Personal Information Section
    yPos = addSectionHeader(pdf, 'PERSONAL INFORMATION', 20, yPos);
    
    const personalDetails = [
      ['Base of Operations', character.baseOfOperations],
      ['Known Relatives', character.knownRelatives],
      ['Gender', character.gender],
      ['Age', character.age?.toString()],
      ['Height', character.height],
      ['Weight', character.weight],
      ['Hair Color', character.hairColor],
      ['Eye Color', character.eyeColor]
    ];
    
    personalDetails.forEach(([label, value]) => {
      if (value) {
        addInfoBox(pdf, label.toUpperCase(), value, 20, yPos, 170, 12);
        yPos += 17;
      }
    });
    yPos += 10;
    
    // Appearance Section
    if (character.appearance) {
      yPos = addSectionHeader(pdf, 'APPEARANCE', 20, yPos);
      
      const height = addText(pdf, character.appearance, 22, yPos + 5, { maxWidth: 166, fontSize: 9 });
      pdf.setDrawColor(200, 200, 200);
      pdf.rect(20, yPos, 170, height + 5);
      yPos += height + 15;
    }
    
    // Background Section
    if (character.description) {
      yPos = addSectionHeader(pdf, 'BACKGROUND', 20, yPos);
      
      const height = addText(pdf, character.description, 22, yPos + 5, { maxWidth: 166, fontSize: 9 });
      pdf.setDrawColor(200, 200, 200);
      pdf.rect(20, yPos, 170, height + 5);
      yPos += height + 15;
    }
    
    // Notes Section
    if (character.notes) {
      if (yPos > 220) {
        pdf.addPage();
        yPos = 20;
      }
      
      yPos = addSectionHeader(pdf, 'NOTES', 20, yPos);
      
      const height = addText(pdf, character.notes, 22, yPos + 5, { maxWidth: 166, fontSize: 9 });
      pdf.setDrawColor(200, 200, 200);
      pdf.rect(20, yPos, 170, height + 5);
    }
    
    // Footer
    pdf.setFontSize(8);
    pdf.setTextColor(100, 100, 100);
    pdf.text('Generated by Heroic RPG Character Builder', 105, 290, { align: 'center' });
    pdf.text('Heroic RPG © Andrew Collas • Licensed under CC BY-SA', 105, 295, { align: 'center' });
    
    // Save the PDF
    const fileName = `${character.name || 'Character'}_Sheet.pdf`;
    pdf.save(fileName);
    
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw new Error('Failed to generate PDF. Please try again.');
  }
};