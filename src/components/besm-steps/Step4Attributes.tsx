import React, { useState, useEffect, CSSProperties } from 'react';
import { BesmCharacter, CharacterAttribute } from '../../types/besm-character';
import { AttributeTemplate, ATTRIBUTES_LIBRARY } from '../../data/attributesLibrary';

// Extended AttributeTemplate interface to include custom_inputs
interface ExtendedAttributeTemplate extends AttributeTemplate {
  custom_inputs?: Array<{
    label: string;
    key: string;
    type: string;
    placeholder?: string;
    min?: number;
    max?: number;
    options?: Array<{
      label: string;
      value: string;
    }>;
  }>;
}

interface Step4AttributesProps {
  character: BesmCharacter;
  onAttributeAdd: (attribute: AttributeTemplate, level: number, customInputs?: Record<string, any>) => void;
  onAttributeUpdate: (id: string, updates: { level: number; customInputs?: Record<string, any> }) => void;
  onAttributeRemove: (id: string) => void;
}

// Define styles as React inline styles objects
const styles: Record<string, CSSProperties> = {
  attributesStep: {
    maxWidth: '1000px',
    margin: '0 auto'
  },
  attributesInfo: {
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    padding: '16px',
    marginBottom: '24px'
  },
  cpSummary: {
    marginTop: '12px',
    padding: '8px',
    backgroundColor: '#007bff',
    color: 'white',
    borderRadius: '4px',
    fontSize: '0.9rem'
  },
  attributesContainer: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '24px',
    marginBottom: '24px'
  },
  searchFilterContainer: {
    display: 'flex',
    gap: '16px',
    marginBottom: '16px'
  },
  searchBox: {
    flex: 1
  },
  searchInput: {
    width: '100%',
    padding: '8px 12px',
    border: '1px solid #ced4da',
    borderRadius: '4px',
    fontSize: '1rem'
  },
  filterSelect: {
    width: '100%',
    padding: '8px 12px',
    border: '1px solid #ced4da',
    borderRadius: '4px',
    fontSize: '1rem'
  },
  attributesList: {
    height: '400px',
    overflowY: 'auto' as 'auto',
    backgroundColor: '#fff',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
  },
  attributeItem: {
    padding: '12px',
    borderBottom: '1px solid #e9ecef',
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  },
  attributeItemHover: {
    backgroundColor: '#f8f9fa'
  },
  attributeItemSelected: {
    backgroundColor: '#e9f7fe',
    borderLeft: '4px solid #007bff'
  },
  attributeHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '4px'
  },
  attributeName: {
    fontSize: '1rem',
    fontWeight: 'bold',
    margin: 0,
    fontFamily: "'Comic Sans MS', 'Comic Sans', cursive"
  },
  attributeCost: {
    fontSize: '0.8rem',
    backgroundColor: '#e9ecef',
    padding: '2px 6px',
    borderRadius: '4px'
  },
  attributeDescription: {
    fontSize: '0.85rem',
    color: '#6c757d'
  },
  attributeDetailsContainer: {
    backgroundColor: '#fff',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
    padding: '16px',
    height: '400px',
    overflowY: 'auto' as 'auto'
  },
  noAttributeSelected: {
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#6c757d',
    textAlign: 'center' as 'center',
    padding: '0 24px'
  },
  attributeTitle: {
    fontSize: '1.25rem',
    fontWeight: 'bold',
    margin: '0 0 8px',
    fontFamily: "'Comic Sans MS', 'Comic Sans', cursive"
  },
  attributeCostPerLevel: {
    fontSize: '0.9rem',
    color: '#6c757d',
    marginBottom: '16px'
  },
  attributeFullDescription: {
    fontSize: '0.9rem',
    marginBottom: '16px',
    padding: '12px',
    backgroundColor: '#f8f9fa',
    borderRadius: '4px',
    maxHeight: '150px',
    overflowY: 'auto' as 'auto'
  },
  attributeLevelSelector: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '16px'
  },
  attributeTotalCost: {
    fontWeight: 'bold'
  },
  customInputs: {
    marginBottom: '16px'
  },
  customInputField: {
    marginBottom: '8px'
  },
  customInputLabel: {
    display: 'block',
    fontSize: '0.9rem',
    marginBottom: '4px'
  },
  customInputElement: {
    width: '100%',
    padding: '6px 8px',
    border: '1px solid #ced4da',
    borderRadius: '4px',
    fontSize: '0.9rem'
  },
  addAttributeButton: {
    width: '100%',
    padding: '8px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  },
  addAttributeButtonHover: {
    backgroundColor: '#0069d9'
  },
  addAttributeButtonDisabled: {
    backgroundColor: '#6c757d',
    cursor: 'not-allowed'
  },
  selectedAttributes: {
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    padding: '16px'
  },
  noAttributes: {
    padding: '16px',
    textAlign: 'center' as 'center',
    color: '#6c757d'
  },
  selectedAttributesList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '16px',
    marginTop: '16px'
  },
  selectedAttributeItem: {
    backgroundColor: '#fff',
    borderRadius: '8px',
    padding: '12px',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)'
  },
  selectedAttributeHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px'
  },
  selectedAttributeName: {
    fontSize: '1rem',
    fontWeight: 'bold',
    margin: 0,
    fontFamily: "'Comic Sans MS', 'Comic Sans', cursive"
  },
  selectedAttributeActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px'
  },
  attributeLevelButton: {
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    border: 'none',
    backgroundColor: '#e9ecef',
    color: '#495057',
    fontWeight: 'bold',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0
  },
  attributeLevelButtonDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed'
  },
  selectedAttributeLevel: {
    fontSize: '0.9rem',
    margin: '0 4px'
  },
  removeAttributeButton: {
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    border: 'none',
    backgroundColor: '#dc3545',
    color: 'white',
    fontWeight: 'bold',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
    marginLeft: '4px'
  },
  removeAttributeButtonHover: {
    backgroundColor: '#c82333'
  },
  selectedAttributeCost: {
    fontSize: '0.85rem',
    color: '#6c757d',
    marginBottom: '4px'
  },
  selectedAttributeCustom: {
    fontSize: '0.85rem',
    backgroundColor: '#f8f9fa',
    padding: '4px 8px',
    borderRadius: '4px',
    marginTop: '4px'
  },
  customValue: {
    marginBottom: '2px'
  },
  customKey: {
    fontWeight: 'bold'
  },
  // Media query styles will be handled with useState and useEffect
};

export const Step4Attributes: React.FC<Step4AttributesProps> = ({
  character,
  onAttributeAdd,
  onAttributeUpdate,
  onAttributeRemove
}) => {
  const [attributes, setAttributes] = useState<ExtendedAttributeTemplate[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedAttribute, setSelectedAttribute] = useState<ExtendedAttributeTemplate | null>(null);
  const [editingAttribute, setEditingAttribute] = useState<CharacterAttribute | null>(null);
  const [attributeLevel, setAttributeLevel] = useState(1);
  const [customInputs, setCustomInputs] = useState<Record<string, any>>({});

  useEffect(() => {
    // Load all attributes
    setAttributes(ATTRIBUTES_LIBRARY);
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilterType(e.target.value);
  };

  const handleAttributeSelect = (attribute: ExtendedAttributeTemplate, existingAttribute?: CharacterAttribute) => {
    setSelectedAttribute(attribute);
    if (existingAttribute) {
      setEditingAttribute(existingAttribute);
      setAttributeLevel(existingAttribute.level);
      setCustomInputs(existingAttribute.customInputs || {});
    } else {
      setEditingAttribute(null);
      setAttributeLevel(1);
      setCustomInputs({});
    }
  };

  const handleLevelChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const level = parseInt(e.target.value);
    setAttributeLevel(level);
  };

  const handleCustomInputChange = (key: string, value: any) => {
    setCustomInputs(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleAddAttribute = () => {
    if (selectedAttribute) {
      if (editingAttribute) {
        // Update existing attribute
        onAttributeUpdate(editingAttribute.id, { 
          level: attributeLevel, 
          customInputs: Object.keys(customInputs).length > 0 ? customInputs : undefined 
        });
      } else {
        // Add new attribute
        onAttributeAdd(selectedAttribute, attributeLevel, Object.keys(customInputs).length > 0 ? customInputs : undefined);
      }
      setSelectedAttribute(null);
      setEditingAttribute(null);
      setAttributeLevel(1);
      setCustomInputs({});
    }
  };

  const handleUpdateAttribute = (attributeId: string, level: number, customInputs?: Record<string, any>) => {
    onAttributeUpdate(attributeId, { 
      level, 
      customInputs: customInputs || undefined 
    });  
    if (editingAttribute && editingAttribute.id === attributeId) {
      setEditingAttribute({
        ...editingAttribute,
        level,
        customInputs: customInputs || {}
      });
    }
  };

  const handleRemoveAttribute = (attributeId: string) => {
    onAttributeRemove(attributeId);
  };

  // Filter attributes based on search term and filter type
  const filteredAttributes = attributes.filter(attribute => {
    const matchesSearch = 
      attribute.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      attribute.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterType === 'all') {
      return matchesSearch;
    } else if (filterType === 'combat') {
      return matchesSearch && (
        attribute.name.toLowerCase().includes('combat') ||
        attribute.name.toLowerCase().includes('attack') ||
        attribute.name.toLowerCase().includes('defense') ||
        attribute.name.toLowerCase().includes('weapon') ||
        attribute.name.toLowerCase().includes('armour')
      );
    } else if (filterType === 'social') {
      return matchesSearch && (
        attribute.name.toLowerCase().includes('social') ||
        attribute.name.toLowerCase().includes('charisma') ||
        attribute.name.toLowerCase().includes('influence')
      );
    } else if (filterType === 'powers') {
      return matchesSearch && (
        attribute.name.toLowerCase().includes('power') ||
        attribute.name.toLowerCase().includes('energy') ||
        attribute.name.toLowerCase().includes('magic')
      );
    }
    
    return matchesSearch;
  });

  // Calculate the cost of the selected attribute at the current level
  const calculateAttributeCost = () => {
    if (!selectedAttribute || selectedAttribute.cost_per_level === null || selectedAttribute.cost_per_level === undefined) return 0;
    
    return selectedAttribute.cost_per_level * attributeLevel;
  };

  // Render custom inputs for the selected attribute if needed
  const renderCustomInputs = () => {
    if (!selectedAttribute || !selectedAttribute.custom_inputs) return null;
    
    return (
      <div style={styles.customInputs}>
        <h4>Additional Information</h4>
        {selectedAttribute.custom_inputs.map((input: {
          label: string;
          key: string;
          type: string;
          placeholder?: string;
          min?: number;
          max?: number;
          options?: Array<{
            label: string;
            value: string;
          }>;
        }, index: number) => (
          <div key={index} style={styles.customInputField}>
            <label>{input.label}</label>
            {input.type === 'text' && (
              <input
                type="text"
                value={customInputs[input.key] || ''}
                onChange={(e) => handleCustomInputChange(input.key, e.target.value)}
                placeholder={input.placeholder}
              />
            )}
            {input.type === 'number' && (
              <input
                type="number"
                value={customInputs[input.key] || 0}
                onChange={(e) => handleCustomInputChange(input.key, parseInt(e.target.value))}
                min={input.min}
                max={input.max}
              />
            )}
            {input.type === 'select' && (
              <select
                value={customInputs[input.key] || ''}
                onChange={(e) => handleCustomInputChange(input.key, e.target.value)}
              >
                <option value="">Select...</option>
                {input.options?.map((option: { label: string; value: string }, optIndex: number) => (
                  <option key={optIndex} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            )}
          </div>
        ))}
      </div>
    );
  };

  // Handle responsive layout with useState and useEffect
  const [isDesktop, setIsDesktop] = useState(window.innerWidth > 768);

  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth > 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div style={styles.attributesStep}>
      <h2 className="text-2xl font-bold mb-4">Character Attributes</h2>
      
      <div style={styles.attributesInfo}>
        <p>
          Attributes are special abilities, powers, and positive traits that define what your character can do.
          Each attribute costs Character Points based on its level.
        </p>
        <p style={styles.cpSummary}>
          Available CP: <strong>{character.availableCP}</strong> / 
          Total CP: <strong>{character.totalCP}</strong>
        </p>
      </div>
      
      <div style={{...styles.attributesContainer, gridTemplateColumns: isDesktop ? '1fr 1fr' : '1fr'}}>
        <div>
          <div style={styles.searchFilterContainer}>
            <div style={styles.searchBox}>
              <input
                type="text"
                placeholder="Search attributes..."
                value={searchTerm}
                onChange={handleSearchChange}
                style={styles.searchInput}
              />
            </div>
            
            <div>
              <select
                value={filterType}
                onChange={handleFilterChange}
                style={styles.filterSelect}
              >
                <option value="all">All Attributes</option>
                <option value="combat">Combat</option>
                <option value="social">Social</option>
                <option value="powers">Powers</option>
              </select>
            </div>
          </div>
          
          <div style={styles.attributesList}>
            {filteredAttributes.map(attribute => (
              <div 
                key={attribute.key}
                style={{
                  ...styles.attributeItem,
                  ...(selectedAttribute?.key === attribute.key ? styles.attributeItemSelected : {})
                }}
                onClick={() => handleAttributeSelect(attribute)}
              >
                <div style={styles.attributeHeader}>
                  <h3 style={styles.attributeName}>{attribute.name}</h3>
                  <div style={styles.attributeCost}>{attribute.cost_per_level} CP/level</div>
                </div>
                <div style={styles.attributeDescription}>{attribute.description.substring(0, 100)}...</div>
              </div>
            ))}
          </div>
        </div>
        
        <div style={styles.attributeDetailsContainer}>
          {selectedAttribute ? (
            <div>
              <h3 style={styles.attributeTitle}>{selectedAttribute.name}</h3>
              <div style={styles.attributeCostPerLevel}>Cost: {selectedAttribute.cost_per_level} CP per level</div>
              
              <div style={styles.attributeFullDescription}>
                {selectedAttribute.description}
              </div>
              
              <div style={styles.attributeLevelSelector}>
                <label>Level:</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={attributeLevel}
                  onChange={handleLevelChange}
                />
                <div style={styles.attributeTotalCost}>
                  Total Cost: {calculateAttributeCost()} CP
                </div>
              </div>
              
              {renderCustomInputs()}
              
              <button 
                style={{
                  ...styles.addAttributeButton,
                  ...(character.availableCP < calculateAttributeCost() ? styles.addAttributeButtonDisabled : {})
                }}
                onClick={handleAddAttribute}
                disabled={character.availableCP < calculateAttributeCost()}
              >
                {editingAttribute ? 'Update Attribute' : 'Add Attribute'}
              </button>
            </div>
          ) : (
            <div style={styles.noAttributeSelected}>
              <p>Select an attribute from the list to view details and add it to your character.</p>
            </div>
          )}
        </div>
      </div>
      
      <div style={styles.selectedAttributes}>
        <h3 className="text-xl font-bold mb-2" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>Selected Attributes</h3>
        
        {character.attributes.length === 0 ? (
          <div style={styles.noAttributes}>
            <p>No attributes selected yet. Choose attributes from the list above.</p>
          </div>
        ) : (
          <div style={styles.selectedAttributesList}>
            {character.attributes.map((attr, index) => (
              <div 
                key={attr.id} 
                style={{
                  ...styles.selectedAttributeItem,
                  ...(editingAttribute?.id === attr.id ? { border: '2px solid #007bff' } : {})
                }}
                onClick={() => {
                  const template = attributes.find(a => a.key === attr.template.id);
                  if (template) {
                    handleAttributeSelect(template, attr);
                  }
                }}
              >
                <div style={styles.selectedAttributeHeader}>
                  <h4 style={styles.selectedAttributeName}>{attr.template.name}</h4>
                  <div style={styles.selectedAttributeActions}>
                    <button 
                      style={{
                        ...styles.attributeLevelButton,
                        ...(attr.level <= 1 ? styles.attributeLevelButtonDisabled : {})
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUpdateAttribute(attr.id, Math.max(1, attr.level - 1), attr.customInputs);
                      }}
                      disabled={attr.level <= 1}
                    >
                      -
                    </button>
                    <span style={styles.selectedAttributeLevel}>Level {attr.level}</span>
                    <button 
                      style={{
                        ...styles.attributeLevelButton,
                        ...(character.availableCP < (attr.template.cost_per_level || 0) ? styles.attributeLevelButtonDisabled : {})
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUpdateAttribute(attr.id, attr.level + 1, attr.customInputs);
                      }}
                      disabled={character.availableCP < (attr.template.cost_per_level || 0)}
                    >
                      +
                    </button>
                    <button 
                      style={styles.removeAttributeButton}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveAttribute(attr.id);
                      }}
                    >
                      ×
                    </button>
                  </div>
                </div>
                <div style={styles.selectedAttributeCost}>
                  Cost: {attr.cpCost} CP ({attr.template.cost_per_level} × {attr.level})
                </div>
                {attr.customInputs && Object.keys(attr.customInputs).length > 0 && (
                  <div style={styles.selectedAttributeCustom}>
                    {Object.entries(attr.customInputs).map(([key, value]) => (
                      <div key={key} style={styles.customValue}>
                        <span style={styles.customKey}>{key}:</span> {value}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}  
          </div>
        )}
      </div>
    </div>
  );
};

export default Step4Attributes;
