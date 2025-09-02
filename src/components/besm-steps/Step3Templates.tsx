import React, { useState, useEffect } from 'react';
import { AppliedTemplate } from '../../types/besm-character';
import { ClassTemplate, getAllClassTemplates } from '../../data/classTemplatesLibrary';
import { RaceTemplate, getAllRaceTemplates } from '../../data/raceTemplatesLibrary';
import { SizeTemplate, getAllSizeTemplates } from '../../data/sizeTemplatesLibrary';

interface Step3TemplatesProps {
  onClassTemplateChange: (template: ClassTemplate | null) => void;
  onRaceTemplateChange: (template: RaceTemplate | null) => void;
  onSizeTemplateChange: (template: SizeTemplate | null) => void;
  appliedTemplates?: AppliedTemplate[];
  onRemoveAppliedTemplate?: (appliedId: string) => void;
}

// Helper function to safely access attribute name
const getAttributeName = (attr: any): string => {
  if (!attr) return 'Unknown';
  if ('custom_name' in attr) return attr.custom_name;
  if ('name' in attr) return attr.name;
  if ('attribute' in attr && typeof attr.attribute === 'object' && attr.attribute !== null) {
    return getAttributeName(attr.attribute);
  }
  return 'Unknown';
};

// Helper function to safely access defect name
const getDefectName = (defect: any): string => {
  if (!defect) return 'Unknown';
  if ('custom_name' in defect) return defect.custom_name;
  if ('name' in defect) return defect.name;
  if ('defect' in defect && typeof defect.defect === 'object' && defect.defect !== null) {
    return getDefectName(defect.defect);
  }
  return 'Unknown';
};

// Helper function to get template name
const getTemplateName = (template: any): string => {
  if (!template) return '';
  if ('race_name' in template) return template.race_name;
  return template.name || '';
};

export const Step3Templates: React.FC<Step3TemplatesProps> = ({
  onClassTemplateChange,
  onRaceTemplateChange,
  onSizeTemplateChange,
  appliedTemplates = [],
  onRemoveAppliedTemplate,
}) => {
  const [classTemplates, setClassTemplates] = useState<ClassTemplate[]>([]);
  const [raceTemplates, setRaceTemplates] = useState<RaceTemplate[]>([]);
  const [sizeTemplates, setSizeTemplates] = useState<SizeTemplate[]>([]);
  
  const [selectedClass, setSelectedClass] = useState<ClassTemplate | null>(null);
  const [selectedRace, setSelectedRace] = useState<RaceTemplate | null>(null);
  const [selectedSize, setSelectedSize] = useState<SizeTemplate | null>(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'class' | 'race' | 'size'>('class');

  useEffect(() => {
    setClassTemplates(getAllClassTemplates());
    setRaceTemplates(getAllRaceTemplates());
    setSizeTemplates(getAllSizeTemplates());
  }, []);

  // Hydrate local selections from appliedTemplates when entering the step
  // or when template libraries finish loading. This ensures summary and card
  // highlighting persist after navigation.
  useEffect(() => {
    if (!appliedTemplates || appliedTemplates.length === 0) return;

    const findByName = <T extends any>(list: T[], getName: (t: T) => string, name?: string | null) => {
      if (!name) return null;
      const target = name.trim().toLowerCase();
      return list.find((t) => getName(t)?.toLowerCase() === target) || null;
    };

    const appliedClass = appliedTemplates.find((t) => t.type === 'class');
    const appliedRace = appliedTemplates.find((t) => t.type === 'race');
    const appliedSize = appliedTemplates.find((t) => t.type === 'size');

    // Only set if not already selected (avoid overriding an in-progress change)
    if (!selectedClass && classTemplates.length) {
      const match = findByName(classTemplates, (t: any) => getTemplateName(t), appliedClass?.name);
      if (match) setSelectedClass(match as ClassTemplate);
    }
    if (!selectedRace && raceTemplates.length) {
      const match = findByName(raceTemplates, (t: any) => getTemplateName(t), appliedRace?.name);
      if (match) setSelectedRace(match as RaceTemplate);
    }
    if (!selectedSize && sizeTemplates.length) {
      const match = findByName(sizeTemplates, (t: any) => getTemplateName(t), appliedSize?.name);
      if (match) setSelectedSize(match as SizeTemplate);
    }
  }, [appliedTemplates, classTemplates, raceTemplates, sizeTemplates, selectedClass, selectedRace, selectedSize]);

  const handleClassSelect = (template: ClassTemplate | null) => {
    setSelectedClass(template);
    onClassTemplateChange(template);
  };
  
  const handleRaceSelect = (template: RaceTemplate | null) => {
    setSelectedRace(template);
    onRaceTemplateChange(template);
  };
  
  const handleSizeSelect = (template: SizeTemplate | null) => {
    setSelectedSize(template);
    onSizeTemplateChange(template);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const selectedTemplate = React.useMemo(() => {
    return activeTab === 'class' ? selectedClass :
           activeTab === 'race' ? selectedRace :
           selectedSize;
  }, [activeTab, selectedClass, selectedRace, selectedSize]);

  const filteredTemplates = (() => {
    const templates = activeTab === 'class' ? classTemplates :
                     activeTab === 'race' ? raceTemplates :
                     sizeTemplates;
    // Hide pseudo-races that are actually Alternate Forms
    const baseFiltered = activeTab === 'race'
      ? templates.filter((t: any) => t.race_name !== 'WEREWOLF - WOLF FORM')
      : templates;
    if (!searchTerm.trim()) return baseFiltered;
    const searchLower = searchTerm.toLowerCase();
    return baseFiltered.filter(template => {
      const name = getTemplateName(template);
      const description = 'description' in template ? String(template.description || '') : '';
      return name.toLowerCase().includes(searchLower) || description.toLowerCase().includes(searchLower);
    });
  })();

  // Fallback names from appliedTemplates for display when local selections are null
  const appliedClassNames = (appliedTemplates || [])
    .filter(t => t.type === 'class' && t.name)
    .map(t => t.name.trim())
    .filter(Boolean);
  const appliedRaceNames = (appliedTemplates || [])
    .filter(t => t.type === 'race' && t.name)
    .map(t => t.name.trim())
    .filter(Boolean);
  const appliedSizeName = appliedTemplates?.find(t => t.type === 'size')?.name;
  const joinDedupe = (arr: string[]) => {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const n of arr) {
      const k = n.toLowerCase();
      if (!seen.has(k)) { seen.add(k); out.push(n); }
    }
    return out.join(' ');
  };
  const appliedClassJoined = joinDedupe(appliedClassNames);
  const appliedRaceJoined = joinDedupe(appliedRaceNames);

  // Helpers to work with applied templates for highlight/toggle
  const isApplied = (type: 'class' | 'race', name: string) =>
    (appliedTemplates || []).some(t => t.type === type && (t.name || '').toLowerCase() === name.toLowerCase());

  const removeAppliedByName = (type: 'class' | 'race', name: string) => {
    if (!onRemoveAppliedTemplate) return;
    const matches = (appliedTemplates || [])
      .filter(t => t.type === type && (t.name || '').toLowerCase() === name.toLowerCase());
    const last = matches[matches.length - 1];
    if (last) onRemoveAppliedTemplate(last.id);
  };

  const styles: { [key: string]: React.CSSProperties } = {
    templatesStep: {
      maxWidth: '900px',
      margin: '0 auto',
      padding: '0 10px',
      fontFamily: 'var(--font-main)',
      color: 'var(--besm-dark-text)',
    },
    header: {
      fontFamily: "'Permanent Marker', cursive",
      color: 'var(--besm-pink)',
      textShadow: '1px 1px 0px var(--besm-light-bg)',
      letterSpacing: '1px',
      textTransform: 'uppercase',
      marginBottom: '24px',
      textAlign: 'center',
    },
    templatesInfo: {
      backgroundColor: 'var(--besm-light-bg)',
      borderRadius: '8px',
      padding: '16px',
      marginBottom: '24px',
      border: '2px solid var(--besm-purple)',
    },
    tabContainer: {
      display: 'flex',
      borderBottom: '2px solid var(--besm-light-gray)',
      marginBottom: '24px',
    },
    tabButton: {
      padding: '10px 20px',
      fontFamily: "'Bangers', cursive",
      fontSize: '1.2rem',
      letterSpacing: '1px',
      cursor: 'pointer',
      backgroundColor: 'transparent',
      border: 'none',
      color: 'var(--besm-drk-blue)',
      borderBottom: '4px solid transparent',
      marginBottom: '-2px',
    },
    tabButtonActive: {
      color: 'var(--besm-pink)',
      borderBottom: '4px solid var(--besm-pink)',
    },
    searchInput: {
      width: '100%',
      padding: '12px',
      border: '2px solid var(--besm-purple)',
      borderRadius: '8px',
      fontSize: '1rem',
      marginBottom: '24px',
      fontFamily: "'Comic Neue', cursive",
    },
    selectedTemplatesSummary: {
      padding: '16px',
      backgroundColor: 'var(--besm-light-bg)',
      borderRadius: '8px',
      marginBottom: '24px',
      border: '2px solid var(--besm-purple)',
    },
    appliedList: {
      marginTop: '12px',
      borderTop: '1px dashed var(--besm-light-gray)',
      paddingTop: '12px',
    },
    appliedItem: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: '#fff',
      border: '1px solid var(--besm-light-gray)',
      borderRadius: '6px',
      padding: '8px 12px',
      marginBottom: '8px',
    },
    removeBtn: {
      backgroundColor: 'var(--besm-pink)',
      color: '#fff',
      border: 'none',
      borderRadius: '4px',
      padding: '6px 10px',
      cursor: 'pointer',
      fontFamily: "'Bangers', cursive",
      letterSpacing: '0.5px',
    },
    summaryGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '16px',
    },
    summaryItem: {
      fontFamily: "'Comic Neue', cursive",
      color: 'var(--besm-dark-text)',
    },
    templatesGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
      gap: '16px',
    },
    templateCard: {
      backgroundColor: '#fff',
      color: 'var(--besm-dark-text)',
      border: '2px solid var(--besm-purple)',
      borderRadius: '8px',
      padding: '16px',
      cursor: 'pointer',
      transition: 'all 0.2s ease-in-out',
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    },
    templateCardSelected: {
      border: '2px solid var(--besm-pink)',
      backgroundColor: 'var(--besm-light-pink-bg)',
      transform: 'translateY(-2px)',
    },
    selectedTemplateDetails: {
      backgroundColor: 'var(--besm-light-bg)',
      borderRadius: '8px',
      padding: '24px',
      marginTop: '24px',
      border: '2px solid var(--besm-pink)',
    },
    detailSection: {
      marginBottom: '16px',
    },
    detailHeader: {
      fontFamily: "'Bangers', cursive",
      fontSize: '1.2rem',
      color: 'var(--besm-drk-blue)',
      marginBottom: '8px',
    },
    detailList: {
      listStyle: 'none',
      paddingLeft: '0',
      color: 'var(--besm-dark-text)',
    },
    detailListItem: {
      fontFamily: "'Comic Neue', cursive",
      marginBottom: '4px',
      color: 'var(--besm-dark-text)',
    },
  };

  // Render helpers for stat adjustments: omit null/undefined and 0; add '+' for positives
  const formatAdj = (label: string, v: number | null | undefined): string | null => {
    if (v == null || v === 0) return null;
    const sign = v > 0 ? '+' : '';
    return `${label}: ${sign}${v}`;
  };

  const renderStatAdjustments = (s: any): string | null => {
    const parts = [
      formatAdj('Body', s.body_adj),
      formatAdj('Mind', s.mind_adj),
      formatAdj('Soul', s.soul_adj),
    ].filter(Boolean) as string[];

    if (parts.length) return parts.join(', ');

    if (s.stat && s.value != null) {
      const sign = s.value > 0 ? '+' : '';
      const cp = s.points != null ? ` (${s.points} CP)` : '';
      return `${s.stat}: ${sign}${s.value}${cp}`;
    }
    return null;
  };

  return (
    <div style={styles.templatesStep}>
      <h2 style={styles.header}>Character Templates</h2>
      
      <div style={styles.templatesInfo}>
        <p style={{ marginBottom: '8px' }}>
          Templates provide pre-defined sets of stats, attributes, and defects for common character archetypes.
          Selecting a template will automatically apply its costs to your character.
        </p>
        <p style={{ fontSize: '0.9rem' }}>
          <strong>Note:</strong> Templates are optional. You can skip this step if you prefer to build your character from scratch.
        </p>
      </div>
      
      <div style={styles.tabContainer}>
        <button
          style={{...styles.tabButton, ...(activeTab === 'class' ? styles.tabButtonActive : {})}}
          onClick={() => setActiveTab('class')}
        >
          Class
        </button>
        <button
          style={{...styles.tabButton, ...(activeTab === 'race' ? styles.tabButtonActive : {})}}
          onClick={() => setActiveTab('race')}
        >
          Race
        </button>
        <button
          style={{...styles.tabButton, ...(activeTab === 'size' ? styles.tabButtonActive : {})}}
          onClick={() => setActiveTab('size')}
        >
          Size
        </button>
      </div>
      
      <input
        type="text"
        placeholder={`Search ${activeTab} templates...`}
        value={searchTerm}
        onChange={handleSearchChange}
        style={styles.searchInput}
        className="sheet-input"
      />
      
      <div style={styles.selectedTemplatesSummary}>
        <h3 style={{...styles.detailHeader, marginBottom: '12px' }}>Selected Templates:</h3>
        <div style={styles.summaryGrid}>
          <div style={styles.summaryItem}>
            <h4 style={{ fontWeight: 'bold' }}>Class:</h4>
            <p>{appliedClassJoined || 'None'}</p>
          </div>
          <div style={styles.summaryItem}>
            <h4 style={{ fontWeight: 'bold' }}>Race:</h4>
            <p>{appliedRaceJoined || 'None'}</p>
          </div>
          <div style={styles.summaryItem}>
            <h4 style={{ fontWeight: 'bold' }}>Size:</h4>
            <p style={{ textTransform: 'uppercase' }}>{selectedSize?.name || appliedSizeName || 'Medium'}</p>
          </div>
        </div>
        {/* Applied Templates list removed; removal now handled by clicking highlighted cards */}
      </div>
      
      <div style={styles.templatesGrid}>
        <div 
          style={{
            ...styles.templateCard,
            ...(((activeTab === 'class' && appliedClassNames.length === 0) || 
               (activeTab === 'race' && appliedRaceNames.length === 0) ||
               (activeTab === 'size' && !selectedSize && !appliedSizeName)) 
              ? styles.templateCardSelected 
              : {}),
          }}
          onClick={() => {
            if (activeTab === 'class') handleClassSelect(null);
            else if (activeTab === 'race') handleRaceSelect(null);
            else handleSizeSelect(null);
          }}
        >
          <h3 style={{...styles.detailHeader, fontSize: '1.1rem'}}>No {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Template</h3>
          <p style={{fontFamily: "'Comic Neue', cursive"}}>Build your character from scratch without this template.</p>
        </div>
        
        {filteredTemplates.map(template => {
          const templateName = getTemplateName(template);
          const isSelected = 
            (activeTab === 'class' && isApplied('class', templateName)) ||
            (activeTab === 'race' && isApplied('race', templateName)) ||
            (activeTab === 'size' && selectedSize === template);
            
          return (
            <div 
              key={templateName}
              style={{...styles.templateCard, ...(isSelected ? styles.templateCardSelected : {})}}
              onClick={() => {
                if (activeTab === 'class') {
                  isApplied('class', templateName)
                    ? removeAppliedByName('class', templateName)
                    : handleClassSelect(template as ClassTemplate);
                } else if (activeTab === 'race') {
                  isApplied('race', templateName)
                    ? removeAppliedByName('race', templateName)
                    : handleRaceSelect(template as RaceTemplate);
                } else {
                  handleSizeSelect(template as SizeTemplate);
                }
              }}
            >
              <h3 style={{...styles.detailHeader, fontSize: '1.1rem'}}>{templateName}</h3>
              <p style={{fontFamily: "'Comic Neue', cursive", marginBottom: '12px'}}>
                {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Template
              </p>
              
              {template.attributes?.length > 0 && (
                <div>
                  <h4 style={{fontWeight: 'bold', fontSize: '0.9rem'}}>Attributes:</h4>
                  <ul style={{...styles.detailList, fontSize: '0.9rem'}}>
                    {template.attributes.slice(0, 3).map((attr, index) => (
                      <li key={index}>
                        {getAttributeName(attr)}
                        {'level' in attr && ` (Level ${attr.level})`}
                      </li>
                    ))}
                    {template.attributes.length > 3 && <li>+{template.attributes.length - 3} more</li>}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
      
      {selectedTemplate && (
        <div style={styles.selectedTemplateDetails}>
          <h3 style={{...styles.detailHeader, textAlign: 'left', fontSize: '1.5rem', color: 'var(--besm-pink)'}}>
            {getTemplateName(selectedTemplate)}
          </h3>
          
          {'totalPoints' in selectedTemplate && selectedTemplate.totalPoints != null && (
            <p style={{fontWeight: 'bold', color: 'var(--besm-purple)', marginBottom: '16px'}}>Total CP Cost: {selectedTemplate.totalPoints}</p>
          )}
          
          <div style={styles.summaryGrid}>
            {'stats' in selectedTemplate && selectedTemplate.stats?.length > 0 && (
              <div style={styles.detailSection}>
                <h4 style={styles.detailHeader}>
                  {activeTab === 'race' ? 'Stat Adjustments' : 'Stats'}:
                </h4>
                <ul style={styles.detailList}>
                  {selectedTemplate.stats.map((stat: any, index: number) => {
                    const text = renderStatAdjustments(stat);
                    if (!text) return null;
                    return (
                      <li key={index} style={styles.detailListItem}>
                        {text}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
            
            {selectedTemplate.attributes?.length > 0 && (
              <div style={styles.detailSection}>
                <h4 style={styles.detailHeader}>Attributes:</h4>
                <ul style={styles.detailList}>
                  {selectedTemplate.attributes.map((attr: any, index: number) => (
                    <li key={index} style={styles.detailListItem}>
                      {getAttributeName(attr)}
                      {'level' in attr && ` (Level ${attr.level})`}
                      {'points' in attr && ` (${attr.points} CP)`}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            {selectedTemplate.defects?.length > 0 && (
              <div style={styles.detailSection}>
                <h4 style={styles.detailHeader}>Defects:</h4>
                <ul style={styles.detailList}>
                  {selectedTemplate.defects.map((defect: any, index: number) => (
                    <li key={index} style={styles.detailListItem}>
                      {getDefectName(defect)}
                      {'rank' in defect && ` (Rank ${defect.rank})`}
                      {'cp_refund' in defect && ` (-${defect.cp_refund} CP)`}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};