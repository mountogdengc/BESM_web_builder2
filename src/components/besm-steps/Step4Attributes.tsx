import React, { useState, useEffect, CSSProperties } from 'react';
import { BesmCharacter } from '../../types/besm-character';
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
  onAttributeUpdate: (index: number, level: number, customInputs?: Record<string, any>) => void;
  onAttributeRemove: (index: number) => void;
}

// Define styles as React inline styles objects
// Updated styles with anime-inspired theme
const styles: Record<string, CSSProperties> = {
  attributesStep: {
    width: '100%',
    margin: '0 auto'
  },
  attributesInfo: {
    background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
    backdropFilter: 'blur(10px)',
    borderRadius: '12px',
    padding: '16px',
    marginBottom: '24px',
    border: '1px solid rgba(255,255,255,0.2)',
    boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
  },
  cpSummary: {
    marginTop: '12px',
    padding: '12px',
    background: 'linear-gradient(135deg, rgba(18,194,233,0.2) 0%, rgba(0,188,212,0.2) 100%)',
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontWeight: '500',
    color: '#fff',
    textShadow: '0 1px 2px rgba(0,0,0,0.2)',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    border: '1px solid rgba(255,255,255,0.2)'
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
    padding: '10px 15px',
    background: 'rgba(255,255,255,0.1)',
    border: '1px solid rgba(255,255,255,0.2)',
    borderRadius: '8px',
    fontSize: '1rem',
    color: '#fff',
    backdropFilter: 'blur(5px)',
    transition: 'all 0.3s ease',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  filterSelect: {
    width: '100%',
    padding: '10px 15px',
    background: 'rgba(255,255,255,0.1)',
    border: '1px solid rgba(255,255,255,0.2)',
    borderRadius: '8px',
    fontSize: '1rem',
    color: '#fff',
    backdropFilter: 'blur(5px)',
    transition: 'all 0.3s ease',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  attributesList: {
    height: '400px',
    overflowY: 'auto' as 'auto',
    background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
    borderRadius: '12px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
    border: '1px solid rgba(255,255,255,0.2)',
    backdropFilter: 'blur(10px)'
  },
  attributeItem: {
    padding: '15px',
    borderBottom: '1px solid rgba(255,255,255,0.1)',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  attributeItemHover: {
    background: 'linear-gradient(135deg, rgba(255,107,157,0.1) 0%, rgba(196,113,237,0.1) 100%)'
  },
  attributeItemSelected: {
    background: 'linear-gradient(135deg, rgba(255,107,157,0.2) 0%, rgba(196,113,237,0.2) 100%)',
    borderLeft: '4px solid #ff6b9d'
  },
  attributeHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '4px'
  },
  attributeName: {
    fontSize: '1.1rem',
    fontWeight: 'bold',
    margin: 0,
    fontFamily: "'Bangers', 'Orbitron', sans-serif",
    color: '#fff',
    textShadow: '0 1px 2px rgba(0,0,0,0.3)'
  },
  attributeCost: {
    fontSize: '0.8rem',
    background: 'linear-gradient(135deg, #ff6b9d 0%, #c471ed 100%)',
    padding: '4px 8px',
    borderRadius: '20px',
    color: '#fff',
    fontWeight: '600',
    boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
  },
  attributeDescription: {
    fontSize: '0.85rem',
    color: '#6c757d'
  },
  attributeDetailsContainer: {
    background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
    borderRadius: '12px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
    padding: '20px',
    height: '400px',
    overflowY: 'auto' as 'auto',
    border: '1px solid rgba(255,255,255,0.2)',
    backdropFilter: 'blur(10px)'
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
    fontSize: '1.4rem',
    fontWeight: 'bold',
    margin: '0 0 12px',
    fontFamily: "'Bangers', 'Orbitron', sans-serif",
    color: '#fff',
    textShadow: '0 2px 4px rgba(0,0,0,0.3)',
    letterSpacing: '1px'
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
    background: 'linear-gradient(135deg, #ff6b9d 0%, #c471ed 100%)',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '30px',
    cursor: 'pointer',
    fontSize: '1rem',
    fontWeight: 'bold',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
    position: 'relative',
    overflow: 'hidden',
    textTransform: 'uppercase',
    letterSpacing: '1px'
  },
  addAttributeButtonHover: {
    transform: 'translateY(-2px)',
    boxShadow: '0 6px 20px rgba(0,0,0,0.25)'
  },
  addAttributeButtonDisabled: {
    background: 'linear-gradient(135deg, #9e9e9e 0%, #757575 100%)',
    cursor: 'not-allowed',
    opacity: 0.7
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

  const handleAttributeSelect = (attribute: ExtendedAttributeTemplate) => {
    setSelectedAttribute(attribute);
    setAttributeLevel(1);
    setCustomInputs({});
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
      onAttributeAdd(selectedAttribute, attributeLevel, Object.keys(customInputs).length > 0 ? customInputs : undefined);
      setSelectedAttribute(null);
      setAttributeLevel(1);
      setCustomInputs({});
    }
  };

  const handleUpdateAttribute = (index: number, level: number, customInputs?: Record<string, any>) => {
    onAttributeUpdate(index, level, customInputs);
  };

  const handleRemoveAttribute = (index: number) => {
    onAttributeRemove(index);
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
    if (!selectedAttribute || selectedAttribute.cost_per_level === null) return 0;
    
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
    <div className="manga-panel">
      <h2 className="panel-title">Heroic Powers</h2>
      
      <div className="thought-bubble">
        Unleash your character's extraordinary abilities! Choose from a vast array of powers that will define your hero's unique fighting style and special techniques.
      </div>
      
      <div style={styles.cpSummary}>
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
          <span>✨ Available Power Points:</span> 
          <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{character.availableCP}</span> 
          <span>/</span> 
          <span>{character.totalCP}</span>
        </span>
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
                Add Attribute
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
        <h3 className="anime-subtitle" style={{ fontSize: '1.5rem', margin: '20px 0', textAlign: 'center' }}>Your Hero's Powers</h3>
        
        {character.attributes.length === 0 ? (
          <div className="speech-bubble" style={{ textAlign: 'center', maxWidth: '500px', margin: '0 auto' }}>
            <p>Your character hasn't awakened any special abilities yet. Choose powers from the list above to begin your hero's journey!</p>
          </div>
        ) : (
          <div style={styles.selectedAttributesList}>
            {character.attributes.map((attr, index) => (
              <div key={index} className="manga-card" style={{
                position: 'relative',
                transition: 'all 0.3s ease',
                transform: 'translateY(0)'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '10px',
                  borderBottom: '2px solid rgba(255,255,255,0.2)',
                  paddingBottom: '8px'
                }}>
                  <h4 className="anime-title" style={{ margin: 0, fontSize: '1.1rem' }}>{attr.template.name}</h4>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <button 
                      className="anime-button-small"
                      style={{
                        background: attr.level <= 1 ? 'rgba(255,255,255,0.1)' : 'linear-gradient(135deg, #ff6b9d 0%, #c471ed 100%)',
                        opacity: attr.level <= 1 ? 0.5 : 1
                      }}
                      onClick={() => handleUpdateAttribute(index, Math.max(1, attr.level - 1), attr.customInputs)}
                      disabled={attr.level <= 1}
                    >
                      -
                    </button>
                    <span className="stat-badge">{attr.level}</span>
                    <button 
                      className="anime-button-small"
                      style={{
                        background: character.availableCP < (attr.template.cost_per_level || 0) ? 'rgba(255,255,255,0.1)' : 'linear-gradient(135deg, #ff6b9d 0%, #c471ed 100%)',
                        opacity: character.availableCP < (attr.template.cost_per_level || 0) ? 0.5 : 1
                      }}
                      onClick={() => handleUpdateAttribute(index, attr.level + 1, attr.customInputs)}
                      disabled={character.availableCP < (attr.template.cost_per_level || 0)}
                    >
                      +
                    </button>
                    <button 
                      className="anime-button-small danger"
                      onClick={() => handleRemoveAttribute(index)}
                      style={{ marginLeft: '5px' }}
                    >
                      ×
                    </button>
                  </div>
                </div>
                <div style={{ 
                  fontSize: '0.9rem', 
                  color: 'rgba(255,255,255,0.8)',
                  marginBottom: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px'
                }}>
                  <span className="sparkle-effect">✨</span> 
                  <span>{attr.cpCost} CP</span> 
                  <span style={{ opacity: 0.7 }}>({attr.template.cost_per_level} × {attr.level})</span>
                </div>
                {attr.customInputs && Object.keys(attr.customInputs).length > 0 && (
                  <div style={{
                    background: 'rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    padding: '8px 12px',
                    fontSize: '0.85rem',
                    marginTop: '8px'
                  }}>
                    {Object.entries(attr.customInputs).map(([key, value]) => (
                      <div key={key} style={{ marginBottom: '4px' }}>
                        <span style={{ fontWeight: 'bold', color: '#ff6b9d' }}>{key}:</span> {value}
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
