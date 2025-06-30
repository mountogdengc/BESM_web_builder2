import React, { useState, useEffect, CSSProperties } from 'react';
import { BesmCharacter } from '../../types/besm-character';
import { DefectTemplate, DEFECTS_LIBRARY } from '../../data/defectsLibrary';

// Define styles as React inline styles objects
// Updated styles with anime-inspired theme
const styles: Record<string, CSSProperties> = {
  defectsStep: {
    width: '100%',
    margin: '0 auto'
  },
  defectsInfo: {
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
    background: 'linear-gradient(135deg, rgba(255,107,157,0.2) 0%, rgba(196,113,237,0.2) 100%)',
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontWeight: '500',
    color: '#fff',
    textShadow: '0 1px 2px rgba(0,0,0,0.2)',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    border: '1px solid rgba(255,255,255,0.2)'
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
  defectsList: {
    height: '400px',
    overflowY: 'auto' as 'auto',
    background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
    borderRadius: '12px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
    border: '1px solid rgba(255,255,255,0.2)',
    backdropFilter: 'blur(10px)'
  },
  defectItem: {
    padding: '15px',
    borderBottom: '1px solid rgba(255,255,255,0.1)',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  defectItemHover: {
    background: 'linear-gradient(135deg, rgba(255,107,157,0.1) 0%, rgba(196,113,237,0.1) 100%)'
  },
  defectItemSelected: {
    background: 'linear-gradient(135deg, rgba(255,193,7,0.2) 0%, rgba(255,152,0,0.2) 100%)',
    borderLeft: '4px solid #ffc107'
  },
  defectHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '4px'
  },
  defectName: {
    fontSize: '1.1rem',
    fontWeight: 'bold',
    margin: 0,
    fontFamily: "'Bangers', 'Orbitron', sans-serif",
    color: '#fff',
    textShadow: '0 1px 2px rgba(0,0,0,0.3)'
  },
  defectType: {
    fontSize: '0.8rem',
    background: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)',
    color: '#fff',
    padding: '4px 8px',
    borderRadius: '20px',
    fontWeight: '600',
    boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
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
    background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
    borderRadius: '12px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
    padding: '20px',
    height: '400px',
    overflowY: 'auto' as 'auto',
    border: '1px solid rgba(255,255,255,0.2)',
    backdropFilter: 'blur(10px)'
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
    fontSize: '1.4rem',
    fontWeight: 'bold',
    margin: '0 0 12px',
    fontFamily: "'Bangers', 'Orbitron', sans-serif",
    color: '#fff',
    textShadow: '0 2px 4px rgba(0,0,0,0.3)',
    letterSpacing: '1px'
  },
  defectTypeRefund: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '16px'
  },
  defectTypeLabel: {
    background: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)',
    color: '#fff',
    padding: '6px 10px',
    borderRadius: '20px',
    fontSize: '0.85rem',
    fontWeight: 'bold',
    boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
  },
  defectRefundLabel: {
    background: 'linear-gradient(135deg, #28a745 0%, #20c997 100%)',
    color: 'white',
    padding: '6px 10px',
    borderRadius: '20px',
    fontSize: '0.85rem',
    fontWeight: 'bold',
    boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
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
    padding: '10px',
    background: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: '30px',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    textShadow: '0 1px 2px rgba(0,0,0,0.2)'
  },
  addDefectButtonHover: {
    transform: 'translateY(-2px)',
    boxShadow: '0 6px 20px rgba(0,0,0,0.25)'
  },
  selectedDefects: {
    background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
    borderRadius: '12px',
    padding: '20px',
    border: '1px solid rgba(255,255,255,0.2)',
    boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
  },
  noDefects: {
    padding: '20px',
    textAlign: 'center' as 'center',
    color: 'rgba(255,255,255,0.7)'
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
    <div className="manga-panel">
      <h2 className="panel-title">Character Flaws</h2>
      
      <div className="thought-bubble">
        Every hero has weaknesses! Choose your character's flaws and limitations to add depth to your story and gain extra Character Points.
      </div>
      
      <div style={styles.cpSummary}>
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
          <span>💫 Available Power Points:</span> 
          <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{character.availableCP}</span> 
          <span>/</span> 
          <span>{character.totalCP}</span>
        </span>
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
        <h3 className="anime-subtitle" style={{ fontSize: '1.5rem', margin: '20px 0', textAlign: 'center' }}>Your Hero's Weaknesses</h3>
        
        {character.defects.length === 0 ? (
          <div className="speech-bubble" style={{ textAlign: 'center', maxWidth: '500px', margin: '0 auto' }}>
            <p>Your character has no flaws yet. Every great hero has weaknesses - choose some from above to add depth to your story!</p>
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
