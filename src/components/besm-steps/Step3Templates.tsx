import React, { useState, useEffect } from 'react';
import { BesmCharacter } from '../../types/besm-character';
import { ClassTemplate, getAllClassTemplates } from '../../data/classTemplatesLibrary';
import { RaceTemplate, getAllRaceTemplates } from '../../data/raceTemplatesLibrary';
import { SizeTemplate, getAllSizeTemplates } from '../../data/sizeTemplatesLibrary';

interface Step3TemplatesProps {
  character: BesmCharacter;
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
  character,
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
    // Load all templates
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

  // Get the currently selected template based on active tab
  const selectedTemplate = React.useMemo(() => {
    return activeTab === 'class' ? selectedClass : 
           activeTab === 'race' ? selectedRace : 
           selectedSize;
  }, [activeTab, selectedClass, selectedRace, selectedSize]);

  // Filter templates based on search term
  const filteredTemplates = (() => {
    const templates = activeTab === 'class' ? classTemplates :
                     activeTab === 'race' ? raceTemplates :
                     sizeTemplates;
                     
    if (!searchTerm.trim()) return templates;
    
    const searchLower = searchTerm.toLowerCase();
    return templates.filter(template => {
      const name = getTemplateName(template);
      const description = 'description' in template ? String(template.description || '') : '';
      
      return name.toLowerCase().includes(searchLower) ||
             description.toLowerCase().includes(searchLower);
    });
  })();

  return (
    <div className="templates-step">
      <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>Character Templates</h2>
      
      <div className="templates-info mb-4">
        <p className="mb-2">
          Templates provide pre-defined sets of stats, attributes, and defects for common character archetypes.
          Selecting a template will automatically apply its stats, attributes, and defects to your character.
        </p>
        <p className="text-sm text-gray-600">
          <strong>Note:</strong> Templates are optional. You can skip this step if you prefer to build your character from scratch.
        </p>
      </div>
      
      {/* Tab Navigation */}
      <div className="flex border-b border-gray-200 mb-4">
        <button
          className={`py-2 px-4 font-medium ${activeTab === 'class' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
          onClick={() => setActiveTab('class')}
        >
          Class Templates
        </button>
        <button
          className={`py-2 px-4 font-medium ${activeTab === 'race' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
          onClick={() => setActiveTab('race')}
        >
          Race Templates
        </button>
        <button
          className={`py-2 px-4 font-medium ${activeTab === 'size' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
          onClick={() => setActiveTab('size')}
        >
          Size Templates
        </button>
      </div>
      
      {/* Search */}
      <div className="mb-4">
        <input
          type="text"
          placeholder={`Search ${activeTab} templates...`}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      
      {/* Selected Templates Summary */}
      <div className="mb-6 p-4 bg-gray-50 rounded-md">
        <h3 className="font-bold mb-2">Selected Templates:</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <h4 className="font-medium">Class:</h4>
            <p className="text-sm">{selectedClass?.name || 'None'}</p>
          </div>
          <div>
            <h4 className="font-medium">Race:</h4>
            <p className="text-sm">{(selectedRace as any)?.race_name || 'None'}</p>
          </div>
          <div>
            <h4 className="font-medium">Size:</h4>
            <p className="text-sm">{selectedSize?.name || 'Medium'}</p>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* No Template Option */}
        <div 
          className={`p-4 border rounded-lg cursor-pointer transition-colors ${
            (activeTab === 'class' && selectedClass === null) || 
            (activeTab === 'race' && selectedRace === null) ||
            (activeTab === 'size' && selectedSize === null) 
              ? 'border-blue-500 bg-blue-50' 
              : 'border-gray-200 hover:border-blue-300'
          }`}
          onClick={() => {
            if (activeTab === 'class') handleClassSelect(null);
            else if (activeTab === 'race') handleRaceSelect(null);
            else handleSizeSelect(null);
          }}
        >
          <h3 className="font-bold">No {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Template</h3>
          <p className="text-sm text-gray-600">Build your character from scratch without using a template.</p>
        </div>
        
        {/* Template Cards */}
        {filteredTemplates.map(template => {
          const templateName = getTemplateName(template);
          const isSelected = 
            (activeTab === 'class' && selectedClass === template) ||
            (activeTab === 'race' && selectedRace === template) ||
            (activeTab === 'size' && selectedSize === template);
            
          return (
            <div 
              key={templateName}
              className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                isSelected 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-200 hover:border-blue-300'
              }`}
              onClick={() => {
                if (activeTab === 'class') handleClassSelect(template as ClassTemplate);
                else if (activeTab === 'race') handleRaceSelect(template as RaceTemplate);
                else handleSizeSelect(template as SizeTemplate);
              }}
            >
              <h3 className="font-bold">{templateName}</h3>
              <p className="text-sm text-gray-600">
                {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Template
              </p>
              
              <div className="mt-2 text-xs text-gray-500">
                <span className="mr-3">
                  {('attributes' in template ? template.attributes?.length || 0 : 0) + 
                   ('stats' in template ? template.stats?.length || 0 : 0)} Attributes
                </span>
                <span>{'defects' in template ? template.defects?.length || 0 : 0} Defects</span>
              </div>
              
              {template.attributes?.length > 0 && (
                <div className="mt-2">
                  <h4 className="text-xs font-medium">Attributes:</h4>
                  <ul className="text-xs">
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
        <div className="selected-template-details mt-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="text-lg font-bold mb-2">
            Selected {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}: 
            {getTemplateName(selectedTemplate)}
          </h3>
          
          {'totalPoints' in selectedTemplate && selectedTemplate.totalPoints && (
            <p className="text-sm text-gray-700 mb-4">Total CP Cost: {selectedTemplate.totalPoints}</p>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {'stats' in selectedTemplate && selectedTemplate.stats?.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">
                  {activeTab === 'race' ? 'Stat Adjustments' : 'Stats'}:
                </h4>
                <ul className="space-y-1">
                  {selectedTemplate.stats.map((stat: any, index: number) => (
                    <li key={index} className="text-sm">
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
              <div>
                <h4 className="font-medium mb-2">Attributes:</h4>
                <ul className="space-y-1">
                  {selectedTemplate.attributes.map((attr: any, index: number) => (
                    <li key={index} className="text-sm">
                      {getAttributeName(attr)}
                      {'level' in attr && ` (Level ${attr.level})`}
                      {'points' in attr && ` (${attr.points} CP)`}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            {selectedTemplate.defects?.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">Defects:</h4>
                <ul className="space-y-1">
                  {selectedTemplate.defects.map((defect: any, index: number) => (
                    <li key={index} className="text-sm">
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
