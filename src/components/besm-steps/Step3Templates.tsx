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
    if (filterType === 'class') {
      return matchesSearch && template.name.toLowerCase().includes('class');
    }
    if (filterType === 'race') {
      return matchesSearch && template.name.toLowerCase().includes('race');
    }
    if (filterType === 'size') {
      return matchesSearch && template.name.toLowerCase().includes('size');
    }
    return matchesSearch;
  });

  return (
    <div className="templates-step">
      <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>Character Templates</h2>
      
      <div className="templates-info">
        <p>
          Templates provide pre-defined sets of stats, attributes, and defects for common character archetypes.
          Selecting a template will automatically apply its stats, attributes, and defects to your character.
        </p>
        <p>
          <strong>Note:</strong> Templates are optional. You can skip this step if you prefer to build your character from scratch.
        </p>
      </div>
      
      <div className="search-filter-container">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search templates..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="search-input"
          />
        </div>
        
        <div className="filter-box">
          <select
            value={filterType}
            onChange={handleFilterChange}
            className="filter-select"
          >
            <option value="all">All Templates</option>
            <option value="class">Class</option>
            <option value="race">Race</option>
            <option value="size">Size</option>
          </select>
        </div>
      </div>
      
      <div className="templates-grid">
        {/* No Template Option */}
        <div 
          className={`template-card ${selectedTemplate === null ? 'selected' : ''}`}
          onClick={() => handleTemplateSelect(null)}
        >
          <div className="template-header">
            <h3 className="template-name" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>No Template</h3>
            <div className="template-points">0 CP</div>
          </div>
          <div className="template-description">
            Build your character from scratch without using a template.
          </div>
        </div>
        
        {/* Template Cards */}
        {filteredTemplates.map(template => (
          <div 
            key={template.name}
            className={`template-card ${selectedTemplate?.name === template.name ? 'selected' : ''}`}
            onClick={() => handleTemplateSelect(template)}
          >
            <div className="template-header">
              <h3 className="template-name" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>{template.name}</h3>
              <div className="template-points">{template.totalPoints} CP</div>
            </div>
            
            <div className="template-stats">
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
        <div className="selected-template-details">
          <h3>Selected Template: {selectedTemplate.name}</h3>
          <p>Total CP Cost: {selectedTemplate.totalPoints}</p>
          
          <div className="template-details-grid">
            <div className="detail-section">
              <h4>Stats:</h4>
              <ul>
                {selectedTemplate.stats?.map((stat, index) => (
                  <li key={index}>
                    {stat.stat}: +{stat.value} ({stat.points} CP)
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="detail-section">
              <h4>Attributes:</h4>
              <ul>
                {selectedTemplate.attributes.map((attr, index) => (
                  <li key={index}>
                    {attr.name} (Level {attr.level}, {attr.points} CP)
                    {attr.details && <p className="detail-note">{attr.details}</p>}
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="detail-section">
              <h4>Defects:</h4>
              <ul>
                {selectedTemplate.defects.length > 0 ? (
                  selectedTemplate.defects.map((defect, index) => (
                    <li key={index}>
                      {defect.name} (Rank {defect.rank}, -{defect.cp_refund} CP)
                      {defect.details && <p className="detail-note">{defect.details}</p>}
                    </li>
                  ))
                ) : (
                  <li>None</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      )}
      
      <style>{`
        .templates-step {
          max-width: 900px;
          margin: 0 auto;
        }
        
        .templates-info {
          background-color: #f8f9fa;
          border-radius: 8px;
          padding: 16px;
          margin-bottom: 24px;
        }
        
        .search-filter-container {
          display: flex;
          gap: 16px;
          margin-bottom: 24px;
        }
        
        .search-box {
          flex: 1;
        }
        
        .search-input {
          width: 100%;
          padding: 8px 12px;
          border: 1px solid #ced4da;
          border-radius: 4px;
          font-size: 1rem;
        }
        
        .filter-select {
          width: 100%;
          padding: 8px 12px;
          border: 1px solid #ced4da;
          border-radius: 4px;
          font-size: 1rem;
        }
        
        .templates-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 16px;
          margin-bottom: 24px;
        }
        
        .template-card {
          background-color: #fff;
          border-radius: 8px;
          padding: 16px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          cursor: pointer;
          transition: all 0.2s;
          border: 2px solid transparent;
        }
        
        .template-card:hover {
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
          transform: translateY(-2px);
        }
        
        .template-card.selected {
          border-color: #007bff;
          background-color: #f0f7ff;
        }
        
        .template-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
          padding-bottom: 8px;
          border-bottom: 1px solid #e9ecef;
        }
        
        .template-name {
          font-size: 1.1rem;
          font-weight: bold;
          margin: 0;
        }
        
        .template-points {
          background-color: #007bff;
          color: white;
          padding: 4px 8px;
          border-radius: 12px;
          font-size: 0.8rem;
          font-weight: bold;
        }
        
        .template-description {
          color: #6c757d;
          font-size: 0.9rem;
          margin-bottom: 12px;
        }
        
        .template-stats {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 12px;
        }
        
        .template-stat {
          background-color: #e9ecef;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 0.8rem;
        }
        
        .stat-name {
          font-weight: bold;
          margin-right: 4px;
        }
        
        .template-attributes h4, .template-defects h4 {
          font-size: 0.9rem;
          font-weight: bold;
          margin: 8px 0 4px;
        }
        
        .template-attributes ul, .template-defects ul {
          list-style: none;
          padding: 0;
          margin: 0;
          font-size: 0.85rem;
        }
        
        .template-attributes li, .template-defects li {
          margin-bottom: 2px;
        }
        
        .selected-template-details {
          background-color: #f8f9fa;
          border-radius: 8px;
          padding: 16px;
          margin-top: 24px;
          border-left: 4px solid #007bff;
        }
        
        .template-details-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 16px;
          margin-top: 16px;
        }
        
        .detail-section h4 {
          font-size: 1rem;
          font-weight: bold;
          margin: 0 0 8px;
          padding-bottom: 4px;
          border-bottom: 1px solid #dee2e6;
        }
        
        .detail-section ul {
          list-style: none;
          padding: 0;
          margin: 0;
        }
        
        .detail-section li {
          margin-bottom: 4px;
        }
        
        .detail-note {
          font-size: 0.8rem;
          color: #6c757d;
          margin: 2px 0 0 12px;
        }
      `}</style>
    </div>
  );
};
