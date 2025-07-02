import React, { useState, useEffect, CSSProperties } from 'react';
import { BesmCharacter } from '../../types/besm-character';
import { DefectTemplate, DEFECTS_LIBRARY } from '../../data/defectsLibrary';

// Define styles as React inline styles objects
const styles: Record<string, CSSProperties> = {
  defectsStep: {
    maxWidth: '1000px',
    margin: '0 auto'
  },
  defectsInfo: {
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
  defectsContainer: {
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
  defectsList: {
    height: '400px',
    overflowY: 'auto' as 'auto',
    backgroundColor: '#fff',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
  },
  defectItem: {
    padding: '12px',
    borderBottom: '1px solid #e9ecef',
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  },
  defectItemHover: {
    backgroundColor: '#f8f9fa'
  },
  defectItemSelected: {
    backgroundColor: '#fff3cd',
    borderLeft: '4px solid #ffc107'
  },
  defectHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '4px'
  },
  defectName: {
    fontSize: '1rem',
    fontWeight: 'bold',
    margin: 0,
    fontFamily: "'Comic Sans MS', 'Comic Sans', cursive"
  },
  defectType: {
    fontSize: '0.8rem',
    backgroundColor: '#ffc107',
    color: '#212529',
    padding: '2px 6px',
    borderRadius: '4px'
  },
  defectRefund: {
    fontSize: '0.85rem',
    color: '#28a745',
    fontWeight: 'bold',
    marginBottom: '4px'
  },
  defectDescription: {
    fontSize: '0.85rem',
    color: '#6c757d'
  },
  defectDetailsContainer: {
    backgroundColor: '#fff',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
    padding: '16px',
    height: '400px',
    overflowY: 'auto' as 'auto'
  },
  noDefectSelected: {
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#6c757d',
    textAlign: 'center' as 'center',
    padding: '0 24px'
  },
  defectTitle: {
    fontSize: '1.25rem',
    fontWeight: 'bold',
    margin: '0 0 8px',
    fontFamily: "'Comic Sans MS', 'Comic Sans', cursive"
  },
  defectTypeRefund: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '16px'
  },
  defectTypeLabel: {
    backgroundColor: '#ffc107',
    color: '#212529',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '0.85rem',
    fontWeight: 'bold'
  },
  defectRefundLabel: {
    backgroundColor: '#28a745',
    color: 'white',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '0.85rem',
    fontWeight: 'bold'
  },
  defectFullDescription: {
    fontSize: '0.9rem',
    marginBottom: '16px',
    padding: '12px',
    backgroundColor: '#f8f9fa',
    borderRadius: '4px',
    maxHeight: '150px',
    overflowY: 'auto' as 'auto'
  },
  defectRankSelector: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '16px'
  },
  defectRankInput: {
    width: '60px',
    padding: '4px 8px',
    border: '1px solid #ced4da',
    borderRadius: '4px',
    textAlign: 'center' as 'center'
  },
  defectTotalRefund: {
    fontWeight: 'bold',
    color: '#28a745'
  },
  addDefectButton: {
    width: '100%',
    padding: '8px',
    backgroundColor: '#ffc107',
    color: '#212529',
    border: 'none',
    borderRadius: '4px',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  },
  addDefectButtonHover: {
    backgroundColor: '#e0a800'
  },
  selectedDefects: {
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    padding: '16px'
  },
  noDefects: {
    padding: '16px',
    textAlign: 'center' as 'center',
    color: '#6c757d'
  },
  selectedDefectsList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '16px',
    marginTop: '16px'
  },
  selectedDefectItem: {
    backgroundColor: '#fff',
    borderRadius: '8px',
    padding: '12px',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)',
    borderLeft: '3px solid #ffc107'
  },
  selectedDefectHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px'
  },
  selectedDefectName: {
    fontSize: '1rem',
    fontWeight: 'bold',
    margin: 0,
    fontFamily: "'Comic Sans MS', 'Comic Sans', cursive"
  },
  selectedDefectActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px'
  },
  defectRankButton: {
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
  defectRankButtonDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed'
  },
  selectedDefectRank: {
    fontSize: '0.9rem',
    margin: '0 4px'
  },
  removeDefectButton: {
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
  removeDefectButtonHover: {
    backgroundColor: '#c82333'
  },
  selectedDefectRefund: {
    fontSize: '0.85rem',
    color: '#28a745',
    fontWeight: 'bold',
    marginBottom: '4px'
  },
  selectedDefectNotes: {
    fontSize: '0.85rem',
    backgroundColor: '#f8f9fa',
    padding: '4px 8px',
    borderRadius: '4px',
    marginTop: '4px',
    color: '#6c757d'
  }
};

interface Step5DefectsProps {
  character: BesmCharacter;
  onDefectAdd: (defect: DefectTemplate, rank: number) => void;
  onDefectUpdate: (index: number, rank: number) => void;
  onDefectRemove: (index: number) => void;
}

export const Step5Defects: React.FC<Step5DefectsProps> = ({
  character,
  onDefectAdd,
  onDefectUpdate,
  onDefectRemove
}) => {
  const [defects, setDefects] = useState<DefectTemplate[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedDefect, setSelectedDefect] = useState<DefectTemplate | null>(null);
  const [defectRank, setDefectRank] = useState(1);

  useEffect(() => {
    // Load all defects
    setDefects(DEFECTS_LIBRARY);
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilterType(e.target.value);
  };

  const handleDefectSelect = (defect: DefectTemplate) => {
    setSelectedDefect(defect);
    setDefectRank(1);
  };

  const handleRankChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rank = parseInt(e.target.value);
    setDefectRank(rank);
  };

  const handleAddDefect = () => {
    if (selectedDefect) {
      onDefectAdd(selectedDefect, defectRank);
      setSelectedDefect(null);
      setDefectRank(1);
    }
  };

  // Filter defects based on search term and filter type
  const filteredDefects = defects.filter(defect => {
    const matchesSearch = 
      defect.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      defect.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterType === 'all') {
      return matchesSearch;
    } else if (filterType === 'lesser') {
      return matchesSearch && defect.rank_type === 'Lesser';
    } else if (filterType === 'greater') {
      return matchesSearch && defect.rank_type === 'Greater';
    } else if (filterType === 'social') {
      return matchesSearch && (
        defect.name.toLowerCase().includes('social') ||
        defect.description.toLowerCase().includes('social')
      );
    } else if (filterType === 'physical') {
      return matchesSearch && (
        defect.name.toLowerCase().includes('physical') ||
        defect.description.toLowerCase().includes('physical')
      );
    }
    
    return matchesSearch;
  });

  // Calculate the CP refund of the selected defect at the current rank
  const calculateDefectRefund = () => {
    if (!selectedDefect) return 0;
    
    // Calculate the refund based on the defect's cp_refund value and the selected rank
    return selectedDefect.cp_refund * defectRank;
  };

  return (
    <div style={styles.defectsStep}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>Character Defects</h2>
      
      <div style={styles.defectsInfo}>
        <p>
          Defects are disadvantages, flaws, or limitations that your character has.
          Each defect gives you back Character Points based on its rank and severity.
        </p>
        <p style={styles.cpSummary}>
          Available CP: <strong>{character.availableCP}</strong> / 
          Total CP: <strong>{character.totalCP}</strong>
        </p>
      </div>
      
      <div style={styles.defectsContainer}>
        <div>
          <div style={styles.searchFilterContainer}>
            <div style={styles.searchBox}>
              <input
                type="text"
                placeholder="Search defects..."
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
                <option value="all">All Defects</option>
                <option value="lesser">Lesser Defects</option>
                <option value="greater">Greater Defects</option>
                <option value="social">Social Defects</option>
                <option value="physical">Physical Defects</option>
              </select>
            </div>
          </div>
          
          <div style={{
            height: '400px',
            overflowY: 'auto',
            backgroundColor: '#fff',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
          }}>
            {filteredDefects.length === 0 ? (
              <div style={{
                padding: '16px',
                textAlign: 'center',
                color: '#6c757d'
              }}>No defects found matching your search.</div>
            ) : (
              filteredDefects.map(defect => (
                <div 
                  key={defect.key} 
                  style={{
                    padding: '12px',
                    borderBottom: '1px solid #e9ecef',
                    cursor: 'pointer',
                    transition: 'background-color 0.2s',
                    ...(selectedDefect?.key === defect.key ? {
                      backgroundColor: '#fff3cd',
                      borderLeft: '4px solid #ffc107'
                    } : {})
                  }}
                  onClick={() => handleDefectSelect(defect)}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '4px'
                  }}>
                    <h3 style={{
                      fontSize: '1rem',
                      fontWeight: 'bold',
                      margin: 0
                    }}>{defect.name}</h3>
                    <span style={{
                      fontSize: '0.8rem',
                      backgroundColor: '#ffc107',
                      color: '#212529',
                      padding: '2px 6px',
                      borderRadius: '4px'
                    }}>{defect.rank_type}</span>
                  </div>
                  <div style={{
                    fontSize: '0.85rem',
                    color: '#28a745',
                    fontWeight: 'bold',
                    marginBottom: '4px'
                  }}>
                    CP Refund: {defect.cp_refund} CP per rank
                  </div>
                  <div style={{
                    fontSize: '0.85rem',
                    color: '#6c757d'
                  }}>
                    {defect.description.substring(0, 100)}...
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        
        <div style={{
          backgroundColor: '#fff',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
          padding: '16px',
          height: '400px',
          overflowY: 'auto'
        }}>
          {!selectedDefect ? (
            <div style={{
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#6c757d',
              textAlign: 'center',
              padding: '0 24px'
            }}>
              <p>Select a defect from the list to view details and add it to your character.</p>
            </div>
          ) : (
            <>
              <h3 style={{
                fontSize: '1.25rem',
                fontWeight: 'bold',
                margin: '0 0 8px'
              }}>{selectedDefect.name}</h3>
              
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                margin: '0 0 16px'
              }}>
                <span style={{
                  backgroundColor: '#ffc107',
                  color: '#212529',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  fontSize: '0.85rem',
                  fontWeight: 'bold'
                }}>{selectedDefect.rank_type}</span>
                <span style={{
                  backgroundColor: '#28a745',
                  color: 'white',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  fontSize: '0.85rem',
                  fontWeight: 'bold'
                }}>
                  CP Refund: {selectedDefect.cp_refund} CP per rank
                </span>
              </div>
              
              <div style={{
                fontSize: '0.9rem',
                margin: '0 0 16px',
                padding: '12px',
                backgroundColor: '#f8f9fa',
                borderRadius: '4px',
                maxHeight: '150px',
                overflowY: 'auto'
              }}>
                {selectedDefect.description}
              </div>
              
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                margin: '0 0 16px'
              }}>
                <label>Rank:</label>
                <input 
                  type="number" 
                  min="1" 
                  max={selectedDefect.max_rank || 5}
                  value={defectRank}
                  onChange={handleRankChange}
                  style={{
                    width: '60px',
                    padding: '4px 8px',
                    border: '1px solid #ced4da',
                    borderRadius: '4px',
                    textAlign: 'center'
                  }}
                />
                <span style={{
                  fontWeight: 'bold',
                  color: '#28a745'
                }}>
                  Total CP Refund: {calculateDefectRefund()} CP
                </span>
              </div>
              
              <button 
                style={{
                  width: '100%',
                  padding: '8px',
                  backgroundColor: '#ffc107',
                  color: '#212529',
                  border: 'none',
                  borderRadius: '4px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s'
                }}
                onClick={handleAddDefect}
              >
                Add Defect to Character
              </button>
            </>
          )}
        </div>
      </div>
      
      <div style={styles.selectedDefects}>
        <h3 className="text-xl font-bold mb-2" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>Selected Defects</h3>
        
        {character.defects.length === 0 ? (
          <div style={styles.noDefects}>
            <p>No defects selected yet. Choose defects from the list above.</p>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '16px',
            marginTop: '16px'
          }}>
            {character.defects.map((defect, index) => (
              <div key={`${defect.key}-${index}`} style={{
                backgroundColor: '#fff',
                borderRadius: '8px',
                padding: '12px',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)',
                borderLeft: '3px solid #ffc107'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '8px'
                }}>
                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 'bold',
                    margin: 0,
                    fontFamily: "'Comic Sans MS', 'Comic Sans', cursive"
                  }}>{defect.name}</h4>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    <button 
                      style={{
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
                        padding: 0,
                        ...(defect.rank <= 1 ? {
                          opacity: 0.5,
                          cursor: 'not-allowed'
                        } : {})
                      }}
                      onClick={() => onDefectUpdate(index, Math.max(1, defect.rank - 1))}
                      disabled={defect.rank <= 1}
                    >
                      -
                    </button>
                    <span style={{
                      fontSize: '0.9rem',
                      margin: '0 4px'
                    }}>{defect.rank}</span>
                    <button 
                      style={{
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
                        padding: 0,
                        ...(defect.rank >= (defect.max_rank || 5) ? {
                          opacity: 0.5,
                          cursor: 'not-allowed'
                        } : {})
                      }}
                      onClick={() => onDefectUpdate(index, Math.min(defect.max_rank || 5, defect.rank + 1))}
                      disabled={defect.rank >= (defect.max_rank || 5)}
                    >
                      +
                    </button>
                    <button 
                      style={{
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
                      }}
                      onClick={() => onDefectRemove(index)}
                    >
                      ×
                    </button>
                  </div>
                </div>
                <div style={{
                  fontSize: '0.85rem',
                  color: '#28a745',
                  fontWeight: 'bold',
                  marginBottom: '4px'
                }}>
                  CP Refund: {defect.cpRefund} ({defect.template.cp_refund} CP × {defect.rank})
                </div>
                {defect.notes && (
                  <div style={{
                    fontSize: '0.85rem',
                    backgroundColor: '#f8f9fa',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    marginTop: '4px',
                    color: '#6c757d'
                  }}>
                    Notes: {defect.notes}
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
