import React, { useState } from 'react';
import { Plus, Trash2, Search, Filter, X, Star, Zap, Gift } from 'lucide-react';
import { Character, Talent as CharacterTalent, RankPool } from '../../types/character';
import { TALENTS, TALENT_CATEGORIES, TALENT_COSTS, Talent } from '../../data/talentsData';
import { usePow } from '../PowEffect';

interface Step6TalentsProps {
  character: Character;
  onTalentsChange: (talents: CharacterTalent[]) => void;
  canSpendRank: (rank: keyof RankPool, amount?: number) => boolean;
  spendRank: (rank: keyof RankPool, amount?: number) => void;
  refundRank: (rank: keyof RankPool, amount?: number) => void;
  getFreeTalentsAvailable?: () => number;
  useFreeTalent?: () => boolean;
  freeOriginTalent?: () => void;
}

export const Step6Talents: React.FC<Step6TalentsProps> = ({
  character,
  onTalentsChange,
  canSpendRank,
  spendRank,
  refundRank,
  getFreeTalentsAvailable,
  useFreeTalent,
  freeOriginTalent
}) => {
  const [showTalentBrowser, setShowTalentBrowser] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddingCustom, setIsAddingCustom] = useState(false);
  const [customTalentForm, setCustomTalentForm] = useState({
    name: '',
    description: '',
    effect: '',
    cost: 1,
    specialization: ''
  });

  const pow = usePow();

  const powOnFocus = () => {
    if (Math.random() > 0.7) pow(['ZAP!', 'BOOM!', 'WOW!'][Math.floor(Math.random() * 3)]);
  };

  const filteredTalents = TALENTS.filter(talent => {
    const matchesCategory = selectedCategory === 'all' || talent.category === selectedCategory;
    const matchesSearch = talent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         talent.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         talent.effect.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const freeTalentsAvailable = getFreeTalentsAvailable ? getFreeTalentsAvailable() : 0;

  const handleAddTalent = (talent: Talent, specialization?: string, useFree: boolean = false) => {
    const costRank = TALENT_COSTS[talent.cost as keyof typeof TALENT_COSTS] as keyof RankPool;
    
    // Check if we can use a free talent or need to spend ranks
    if (useFree && freeTalentsAvailable > 0) {
      // Use free talent from origin
      if (useFreeTalent && useFreeTalent()) {
        const newTalent: CharacterTalent = {
          name: specialization ? `${talent.name} (${specialization})` : talent.name,
          type: talent.category as any,
          specialization: specialization || talent.specialization,
          description: talent.description,
          isFree: true
        };

        const newTalents = [...character.talents, newTalent];
        onTalentsChange(newTalents);
        setShowTalentBrowser(false);
        return;
      }
    }
    
    // Check if we can spend the required rank
    if (!canSpendRank(costRank)) {
      alert(`Cannot add talent - insufficient ${costRank} ranks. This talent costs ${costRank}.`);
      return;
    }

    // Spend the rank
    spendRank(costRank);

    // Add the talent
    const newTalent: CharacterTalent = {
      name: specialization ? `${talent.name} (${specialization})` : talent.name,
      type: talent.category as any,
      specialization: specialization || talent.specialization,
      description: talent.description,
      isFree: false
    };

    const newTalents = [...character.talents, newTalent];
    onTalentsChange(newTalents);
    setShowTalentBrowser(false);
  };

  const handleAddCustomTalent = (useFree: boolean = false) => {
    if (!customTalentForm.name || !customTalentForm.description) {
      alert('Please fill in all required fields.');
      return;
    }

    // Check if we can use a free talent or need to spend ranks
    if (useFree && freeTalentsAvailable > 0) {
      if (useFreeTalent && useFreeTalent()) {
        const newTalent: CharacterTalent = {
          name: customTalentForm.specialization ? 
                `${customTalentForm.name} (${customTalentForm.specialization})` : 
                customTalentForm.name,
          type: 'special',
          specialization: customTalentForm.specialization,
          description: customTalentForm.description,
          isFree: true
        };

        const newTalents = [...character.talents, newTalent];
        onTalentsChange(newTalents);
        
        setCustomTalentForm({ name: '', description: '', effect: '', cost: 1, specialization: '' });
        setIsAddingCustom(false);
        return;
      }
    }

    const costRank = TALENT_COSTS[customTalentForm.cost as keyof typeof TALENT_COSTS] as keyof RankPool;
    
    if (!canSpendRank(costRank)) {
      alert(`Cannot add talent - insufficient ${costRank} ranks.`);
      return;
    }

    spendRank(costRank);

    const newTalent: CharacterTalent = {
      name: customTalentForm.specialization ? 
            `${customTalentForm.name} (${customTalentForm.specialization})` : 
            customTalentForm.name,
      type: 'special',
      specialization: customTalentForm.specialization,
      description: customTalentForm.description,
      isFree: false
    };

    const newTalents = [...character.talents, newTalent];
    onTalentsChange(newTalents);
    
    setCustomTalentForm({ name: '', description: '', effect: '', cost: 1, specialization: '' });
    setIsAddingCustom(false);
  };

  const handleRemoveTalent = (index: number) => {
    const talent = character.talents[index];
    
    if (talent.isFree) {
      // Free up the origin talent slot
      if (freeOriginTalent) {
        freeOriginTalent();
      }
    } else {
      // Determine the cost to refund
      const talentData = TALENTS.find(t => talent.name.includes(t.name));
      const cost = talentData?.cost || 1;
      const costRank = TALENT_COSTS[cost as keyof typeof TALENT_COSTS] as keyof RankPool;
      
      // Refund the rank
      refundRank(costRank);
    }
    
    // Remove the talent
    const newTalents = character.talents.filter((_, i) => i !== index);
    onTalentsChange(newTalents);
  };

  const getTalentCostDisplay = (cost: number) => {
    const rank = TALENT_COSTS[cost as keyof typeof TALENT_COSTS];
    return cost === 2 ? `${rank} (Double Cost)` : rank;
  };

  const canAffordTalent = (cost: number) => {
    const costRank = TALENT_COSTS[cost as keyof typeof TALENT_COSTS] as keyof RankPool;
    return canSpendRank(costRank) || freeTalentsAvailable > 0;
  };

  return (
    <div>
      <div className="form-group" style={{ textAlign: 'center', marginBottom: 24 }}>
        <h2 className="panel-title">Talents</h2>
        <div className="speech-bubble" style={{ margin: '0 auto', maxWidth: 700 }}>
          Talents are specialized skills and abilities that enhance your character's capabilities. Each talent typically grants a +1 Column Shift (CS) to specific types of FEATs and costs EX20 ranks, with some exceptional talents costing RM30 ranks.
        </div>
        {character.origin && freeTalentsAvailable > 0 && (
          <div className="speech-bubble" style={{ background: '#e0ffe0', color: '#008000', marginTop: 16 }}>
            <Gift style={{ marginRight: 8 }} />
            Your {character.origin.name} origin provides {freeTalentsAvailable} free talent{freeTalentsAvailable > 1 ? 's' : ''}!
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="form-group" style={{ display: 'flex', gap: 16, justifyContent: 'center', marginBottom: 32 }}>
        <button
          type="button"
          className="comic-button"
          onClick={() => { setShowTalentBrowser(true); pow(); }}
        >
          <Star style={{ marginRight: 8 }} /> Browse Talents
        </button>
        <button
          type="button"
          className="comic-button"
          onClick={() => { setIsAddingCustom(true); pow('ZAP!'); }}
        >
          <Plus style={{ marginRight: 8 }} /> Create Custom Talent
        </button>
      </div>

      {/* Current Talents */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Current Talents</h3>

        {character.talents.length === 0 ? (
          <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <Zap className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">No talents selected yet.</p>
            <p className="text-sm text-gray-400">Browse available talents or create custom ones to enhance your character's abilities.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {character.talents.map((talent, index) => (
              <div key={index} className={`border rounded-lg p-4 ${
                talent.isFree ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'
              }`}>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h4 className="text-lg font-semibold text-gray-900">{talent.name}</h4>
                      <span className={`inline-block px-2 py-1 text-xs font-medium rounded ${
                        talent.isFree 
                          ? 'bg-green-200 text-green-800' 
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {talent.isFree ? 'Free from Origin' : talent.type.charAt(0).toUpperCase() + talent.type.slice(1)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{talent.description}</p>
                    
                    {talent.specialization && (
                      <div className="mt-2">
                        <span className="text-xs font-medium text-purple-700">
                          Specialization: {talent.specialization}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  <button
                    onClick={() => handleRemoveTalent(index)}
                    className="p-2 text-gray-500 hover:text-red-600 transition-colors"
                    title="Remove Talent"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Talent Browser Modal */}
      {showTalentBrowser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-7xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-gray-900">Talent Browser</h3>
                <button
                  onClick={() => setShowTalentBrowser(false)}
                  className="p-2 text-gray-500 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              {freeTalentsAvailable > 0 && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Gift className="w-4 h-4 text-green-600" />
                    <span className="text-green-800 font-medium">
                      You have {freeTalentsAvailable} free talent{freeTalentsAvailable > 1 ? 's' : ''} from your origin!
                    </span>
                  </div>
                </div>
              )}
              
              {/* Filters */}
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center space-x-2">
                  <Filter className="w-4 h-4 text-gray-500" />
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    onFocus={powOnFocus}
                  >
                    <option value="all">All Categories</option>
                    {TALENT_CATEGORIES.map(category => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="flex items-center space-x-2 flex-1 max-w-md">
                  <Search className="w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    placeholder="Search talents..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    onFocus={powOnFocus}
                  />
                </div>
              </div>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredTalents.map((talent) => {
                  const canAfford = canAffordTalent(talent.cost);
                  const alreadyHas = character.talents.some(t => t.name.includes(talent.name));
                  
                  return (
                    <div key={talent.id} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h4 className="text-lg font-semibold text-gray-900">{talent.name}</h4>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded">
                              {getTalentCostDisplay(talent.cost)}
                            </span>
                            <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded">
                              {TALENT_CATEGORIES.find(c => c.id === talent.category)?.name}
                            </span>
                            {talent.cost === 2 && (
                              <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs font-medium rounded">
                                Double Cost
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-2">{talent.description}</p>
                      
                      <div className="text-xs text-green-700 font-medium mb-2">
                        Effect: {talent.effect}
                      </div>
                      
                      {talent.specialization && (
                        <div className="text-xs text-purple-600 mb-2">
                          <strong>Specialization:</strong> {talent.specialization}
                        </div>
                      )}
                      
                      {talent.prerequisites && talent.prerequisites.length > 0 && (
                        <div className="text-xs text-orange-600 mb-3">
                          <strong>Prerequisites:</strong> {talent.prerequisites.join(', ')}
                        </div>
                      )}
                      
                      <div className="flex space-x-2">
                        {freeTalentsAvailable > 0 && !alreadyHas && (
                          <button
                            onClick={() => {
                              if (talent.specialization && talent.specialization.includes('Choose')) {
                                const spec = prompt(`Enter specialization for ${talent.name}:`);
                                if (spec) handleAddTalent(talent, spec, true);
                              } else {
                                handleAddTalent(talent, undefined, true);
                              }
                            }}
                            className="flex-1 px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors"
                          >
                            Use Free
                          </button>
                        )}
                        
                        <button
                          onClick={() => {
                            if (talent.specialization && talent.specialization.includes('Choose')) {
                              const spec = prompt(`Enter specialization for ${talent.name}:`);
                              if (spec) handleAddTalent(talent, spec, false);
                            } else {
                              handleAddTalent(talent, undefined, false);
                            }
                          }}
                          disabled={!canAfford || alreadyHas}
                          className="flex-1 px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          {alreadyHas ? 'Owned' : 'Buy'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              
              {filteredTalents.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-gray-500">No talents found matching your criteria.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Custom Talent Form */}
      {isAddingCustom && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Create Custom Talent</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Talent Name *
              </label>
              <input
                type="text"
                value={customTalentForm.name}
                onChange={(e) => setCustomTalentForm({ ...customTalentForm, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Advanced Hacking, Combat Reflexes"
                onFocus={powOnFocus}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                value={customTalentForm.description}
                onChange={(e) => setCustomTalentForm({ ...customTalentForm, description: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Describe what this talent does and how it works..."
                onFocus={powOnFocus}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Specialization (Optional)
              </label>
              <input
                type="text"
                value={customTalentForm.specialization}
                onChange={(e) => setCustomTalentForm({ ...customTalentForm, specialization: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Computer Systems, Specific Weapon Type"
                onFocus={powOnFocus}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cost
              </label>
              <select
                value={customTalentForm.cost}
                onChange={(e) => setCustomTalentForm({ ...customTalentForm, cost: parseInt(e.target.value) })}
                className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                onFocus={powOnFocus}
              >
                <option value={1}>EX20 (Normal)</option>
                <option value={2}>RM30 (Double Cost)</option>
              </select>
            </div>
            
            <div className="flex space-x-3">
              {freeTalentsAvailable > 0 && (
                <button
                  onClick={() => handleAddCustomTalent(true)}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                >
                  Use Free Talent
                </button>
              )}
              
              <button
                onClick={() => handleAddCustomTalent(false)}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Buy Talent
              </button>
              
              <button
                onClick={() => {
                  setIsAddingCustom(false);
                  setCustomTalentForm({ name: '', description: '', effect: '', cost: 1, specialization: '' });
                }}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Talent Guidelines */}
      <div className="space-y-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h4 className="font-semibold text-blue-800 mb-3">Talent Categories</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm text-blue-700">
            {TALENT_CATEGORIES.map(category => (
              <div key={category.id}>
                <p className="font-medium">{category.name}:</p>
                <p className="text-xs">{category.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <h4 className="font-semibold text-green-800 mb-3">Talent Guidelines</h4>
          <div className="text-sm text-green-700 space-y-2">
            <ul className="space-y-1">
              <li>• <strong>Standard Cost:</strong> Most talents cost EX20 ranks</li>
              <li>• <strong>Double Cost:</strong> Exceptional talents cost RM30 ranks</li>
              <li>• <strong>Column Shift:</strong> Most talents provide +1CS to specific FEATs</li>
              <li>• <strong>Specializations:</strong> Some talents can be specialized for additional benefits</li>
              <li>• <strong>Stacking:</strong> Battle talents are cumulative, weapon talents are not</li>
              <li>• <strong>Prerequisites:</strong> Some talents require specific abilities or other talents</li>
              <li>• <strong>Origin Bonuses:</strong> Some origins provide free talents</li>
            </ul>
          </div>
        </div>

        {character.origin && (
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
            <h4 className="font-semibold text-purple-800 mb-3">Origin: {character.origin.name}</h4>
            <div className="text-sm text-purple-700 space-y-2">
              {character.origin.bonuses.filter(b => b.type === 'talent').map((bonus, index) => (
                <div key={index}>
                  <p>• <strong>Free Talent:</strong> {
                    bonus.value === 'free' ? 'Any talent of your choice' :
                    bonus.value === 'any' ? 'Any talent of your choice' :
                    bonus.value === 'mystical' ? 'Any mystical talent' :
                    bonus.value === 'training' ? 'Any training-related talent' :
                    bonus.value === 'origin_field' ? 'Any talent related to your origin field' :
                    bonus.value
                  }</p>
                </div>
              ))}
              <p className="text-xs mt-2">Free talents don't cost ranks and are marked with a green badge.</p>
            </div>
          </div>
        )}

        <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
          <h4 className="font-semibold text-purple-800 mb-3">Creating New Talents</h4>
          <div className="text-sm text-purple-700 space-y-2">
            <p>When creating custom talents, remember:</p>
            <ul className="space-y-1 ml-4">
              <li>• Should provide no more than +1RS to an Ability or +1CS to a FEAT</li>
              <li>• Should not be cumulative with other talents</li>
              <li>• Should fill a specific niche not covered by existing talents</li>
              <li>• Should be balanced and not overshadow existing abilities</li>
              <li>• Should fit the character's background and story</li>
            </ul>
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <h4 className="font-semibold text-yellow-800 mb-2">Martial Arts Progression</h4>
          <div className="text-sm text-yellow-700">
            <p className="mb-2">Martial Arts talents (A through L) can be combined for comprehensive fighting styles:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
              <div>
                <p><strong>A:</strong> Slam/Stun/KO regardless of stats</p>
                <p><strong>B:</strong> +1CS Fighting (unarmed)</p>
                <p><strong>C:</strong> +1CS Grappling/Dodging</p>
                <p><strong>D:</strong> Ignore Body Armor</p>
                <p><strong>E:</strong> +1 Initiative (unarmed)</p>
                <p><strong>F:</strong> Pressure points (Edged damage)</p>
              </div>
              <div>
                <p><strong>G:</strong> +1CS dodge, -1RS damage</p>
                <p><strong>H:</strong> Extra attack after first turn</p>
                <p><strong>I:</strong> +1RS healing, +1CS vs effects</p>
                <p><strong>J:</strong> +1CS Evasion</p>
                <p><strong>K:</strong> +1CS Blocking/Roll with Blow</p>
                <p><strong>L:</strong> +1RS damage, -1CS target resistance</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};