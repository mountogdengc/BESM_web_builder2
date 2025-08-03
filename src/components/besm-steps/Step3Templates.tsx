import React, { useState, useEffect } from 'react';
import { ClassTemplate, getAllClassTemplates } from '../../data/classTemplatesLibrary';
import { RaceTemplate, getAllRaceTemplates } from '../../data/raceTemplatesLibrary';
import { SizeTemplate, getAllSizeTemplates } from '../../data/sizeTemplatesLibrary';

interface Step3TemplatesProps {
  onClassTemplateChange: (template: ClassTemplate | null) => void;
  onRaceTemplateChange: (template: RaceTemplate | null) => void;
  onSizeTemplateChange: (template: SizeTemplate | null) => void;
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
  onSizeTemplateChange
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
    if (!searchTerm.trim()) return templates;
    const searchLower = searchTerm.toLowerCase();
    return templates.filter(template => {
      const name = getTemplateName(template);
      const description = 'description' in template ? String(template.description || '') : '';
      return name.toLowerCase().includes(searchLower) || description.toLowerCase().includes(searchLower);
    });
  })();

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
      />
      
      <div style={styles.selectedTemplatesSummary}>
        <h3 style={{...styles.detailHeader, marginBottom: '12px' }}>Selected Templates:</h3>
        <div style={styles.summaryGrid}>
          <div style={styles.summaryItem}>
            <h4 style={{ fontWeight: 'bold' }}>Class:</h4>
            <p>{selectedClass?.name || 'None'}</p>
          </div>
          <div style={styles.summaryItem}>
            <h4 style={{ fontWeight: 'bold' }}>Race:</h4>
            <p>{(selectedRace as any)?.race_name || 'None'}</p>
          </div>
          <div style={styles.summaryItem}>
            <h4 style={{ fontWeight: 'bold' }}>Size:</h4>
            <p style={{ textTransform: 'uppercase' }}>{selectedSize?.name || 'Medium'}</p>
          </div>
        </div>
      </div>
      
      <div style={styles.templatesGrid}>
        <div 
          style={{
            ...styles.templateCard,
            ...(((activeTab === 'class' && !selectedClass) || 
               (activeTab === 'race' && !selectedRace) ||
               (activeTab === 'size' && !selectedSize)) 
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
            (activeTab === 'class' && selectedClass === template) ||
            (activeTab === 'race' && selectedRace === template) ||
            (activeTab === 'size' && selectedSize === template);
            
          return (
            <div 
              key={templateName}
              style={{...styles.templateCard, ...(isSelected ? styles.templateCardSelected : {})}}
              onClick={() => {
                if (activeTab === 'class') handleClassSelect(template as ClassTemplate);
                else if (activeTab === 'race') handleRaceSelect(template as RaceTemplate);
                else handleSizeSelect(template as SizeTemplate);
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
                  {selectedTemplate.stats.map((stat: any, index: number) => (
                    <li key={index} style={styles.detailListItem}>
                      {stat.body_adj !== undefined && `Body: ${stat.body_adj > 0 ? '+' : ''}${stat.body_adj}`}
                      {stat.mind_adj !== undefined && `, Mind: ${stat.mind_adj > 0 ? '+' : ''}${stat.mind_adj}`}
                      {stat.soul_adj !== undefined && `, Soul: ${stat.soul_adj > 0 ? '+' : ''}${stat.soul_adj}`}
                      {stat.stat && (
                        <>{stat.stat}: +{stat.value} ({stat.points} CP)</>
                      )}
                    </li>
                  ))}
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