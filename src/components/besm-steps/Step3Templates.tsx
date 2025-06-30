import React, { useState, useEffect } from 'react';
import { BesmCharacter } from '../../types/besm-character';
import { ClassTemplate, getAllClassTemplates } from '../../data/classTemplatesLibrary';

interface Step3TemplatesProps {
  character: BesmCharacter;
  onTemplateChange: (template: ClassTemplate | null) => void;
}

export const Step3Templates: React.FC<Step3TemplatesProps> = ({
  character,
  onTemplateChange
}) => {
  const [templates, setTemplates] = useState<ClassTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<ClassTemplate | null>(character.characterClass);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    // Load all templates
    const allTemplates = getAllClassTemplates();
    setTemplates(allTemplates);
  }, []);

  const handleTemplateSelect = (template: ClassTemplate | null) => {
    setSelectedTemplate(template);
    onTemplateChange(template);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilterType(e.target.value);
  };

  // Filter templates based on search term and filter type
  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterType === 'all') {
      return matchesSearch;
    }
    
    // Add more filter types as needed
    return matchesSearch;
  });

  return (
    <div className="manga-panel">
      <h2 className="panel-title">Character Archetypes</h2>
      
      <div className="thought-bubble">
        Choose from legendary anime archetypes or forge your own path! Each template comes with pre-defined stats, attributes, and defects to jumpstart your character's journey.
      </div>
      
      <div style={{ display: 'flex', gap: '20px', margin: '25px 0', flexWrap: 'wrap' }}>
        <div style={{ flex: '1', minWidth: '250px' }}>
          <input
            type="text"
            placeholder="🔍 Search for your destiny..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="anime-input"
            style={{ width: '100%' }}
          />
        </div>
        
        <div style={{ width: '200px' }}>
          <select
            value={filterType}
            onChange={handleFilterChange}
            className="anime-select"
            style={{ width: '100%' }}
          >
            <option value="all">✨ All Archetypes</option>
            <option value="combat">⚔️ Combat</option>
            <option value="social">🗣️ Social</option>
            <option value="technical">🔧 Technical</option>
          </select>
        </div>
      </div>
      
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '25px',
        margin: '30px 0'
      }}>
        {/* No Template Option */}
        <div 
          className={selectedTemplate === null ? 'manga-card selected-card' : 'manga-card'}
          onClick={() => handleTemplateSelect(null)}
          style={{
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            transform: selectedTemplate === null ? 'translateY(-5px)' : 'none'
          }}
        >
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '15px',
            borderBottom: '2px solid rgba(255,255,255,0.3)',
            paddingBottom: '10px'
          }}>
            <h3 className="anime-title" style={{ margin: 0, fontSize: '1.2rem' }}>Blank Slate</h3>
            <div className="stat-badge">0 CP</div>
          </div>
          <div style={{ fontSize: '14px', lineHeight: '1.5' }}>
            Begin with a clean canvas and craft your unique anime protagonist from the ground up.
          </div>
        </div>
        
        {/* Template Cards */}
        {filteredTemplates.map(template => (
          <div 
            key={template.name}
            className={selectedTemplate?.name === template.name ? 'manga-card selected-card' : 'manga-card'}
            onClick={() => handleTemplateSelect(template)}
            style={{
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              transform: selectedTemplate?.name === template.name ? 'translateY(-5px)' : 'none',
              background: selectedTemplate?.name === template.name ? 
                'linear-gradient(135deg, rgba(255,107,157,0.2) 0%, rgba(196,113,237,0.2) 100%)' : 
                'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)'
            }}
          >
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '15px',
              borderBottom: '2px solid rgba(255,255,255,0.3)',
              paddingBottom: '10px'
            }}>
              <h3 className="anime-title" style={{ margin: 0, fontSize: '1.2rem' }}>{template.name}</h3>
              <div className="stat-badge">{template.totalPoints} CP</div>
            </div>
            <div style={{ fontSize: '14px', lineHeight: '1.5', marginBottom: '15px' }}>
              {template.stats && template.stats.map((stat, index) => (
                <div key={index} className="template-stat">
                  <span className="stat-name">{stat.stat}:</span>
                  <span className="stat-value">+{stat.value}</span>
                </div>
              ))}
            </div>
            
            <div className="template-attributes">
              <h4>Attributes:</h4>
              <ul>
                {template.attributes.map((attr, index) => (
                  <li key={index}>
                    {attr.name} (Level {attr.level})
                  </li>
                ))}
              </ul>
            </div>
            
            {template.defects.length > 0 && (
              <div className="template-defects">
                <h4>Defects:</h4>
                <ul>
                  {template.defects.map((defect, index) => (
                    <li key={index}>
                      {defect.name} (Rank {defect.rank})
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
      </div>
      
      {selectedTemplate && (
        <div className="manga-panel" style={{ marginTop: '30px' }}>
          <h3 className="panel-title">Selected Archetype: {selectedTemplate.name}</h3>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '20px',
            marginTop: '20px'
          }}>
            <div>
              <h4 className="anime-subtitle">Base Stats</h4>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '10px' }}>
                {selectedTemplate.stats && selectedTemplate.stats.map((stat, index) => (
                  <div key={index} className="stat-hexagon">
                    <span style={{ fontWeight: 'bold' }}>{stat.stat}</span>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stat.value}</div>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="anime-subtitle">Attributes</h4>
              <ul className="anime-list">
                {selectedTemplate.attributes.map((attr, index) => (
                  <li key={index}>{attr.name} ({attr.level})</li>
                ))}
              </ul>
            </div>
            
            <div>
              <h4 className="anime-subtitle">Defects</h4>
              <ul className="anime-list">
                {selectedTemplate.defects.map((defect, index) => (
                  <li key={index}>{defect.name} ({defect.rank})</li>
                ))}
              </ul>
            </div>
          </div>
          
          <div className="speech-bubble" style={{ marginTop: '20px' }}>
            <p>This template costs {selectedTemplate.totalPoints} CP. Your remaining CP will be adjusted accordingly.</p>
          </div>
        </div>
      )}
    </div>
  );
};
