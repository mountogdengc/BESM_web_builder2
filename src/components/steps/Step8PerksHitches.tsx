import React, { useState } from 'react';
import { Plus, Trash2, Search, Filter, X, Star, AlertTriangle, DollarSign, Zap } from 'lucide-react';
import { Character, RankPool } from '../../types/character';
import { PERKS, HITCHES, PERK_CATEGORIES, HITCH_CATEGORIES, Perk, Hitch } from '../../data/perksHitchesData';
import { usePow } from '../PowEffect';

interface Step8PerksHitchesProps {
  character: Character;
  onCharacterChange: (updates: Partial<Character>) => void;
  canSpendRank: (rank: keyof RankPool, amount?: number) => boolean;
  spendRank: (rank: keyof RankPool, amount?: number) => void;
  refundRank: (rank: keyof RankPool, amount?: number) => void;
}

export const Step8PerksHitches: React.FC<Step8PerksHitchesProps> = ({
  character,
  onCharacterChange,
  canSpendRank,
  spendRank,
  refundRank
}) => {
  const [showPerkBrowser, setShowPerkBrowser] = useState(false);
  const [showHitchBrowser, setShowHitchBrowser] = useState(false);
  const [selectedPerkCategory, setSelectedPerkCategory] = useState<string>('all');
  const [selectedHitchCategory, setSelectedHitchCategory] = useState<string>('all');
  const [perkSearchTerm, setPerkSearchTerm] = useState('');
  const [hitchSearchTerm, setHitchSearchTerm] = useState('');
  const [isAddingCustomPerk, setIsAddingCustomPerk] = useState(false);
  const [isAddingCustomHitch, setIsAddingCustomHitch] = useState(false);
  const [customPerkForm, setCustomPerkForm] = useState({
    name: '',
    description: '',
    effect: '',
    cost: 1
  });
  const [customHitchForm, setCustomHitchForm] = useState({
    name: '',
    description: '',
    effect: '',
    benefit: 1
  });

  const pow = usePow();
  // POW! on field focus helper
  const powOnFocus = () => {
    if (Math.random() > 0.7) pow(['ZAP!', 'BOOM!', 'WOW!'][Math.floor(Math.random() * 3)]);
  };

  // Calculate pick balance
  const totalPerkCost = character.perks.reduce((sum, perk) => sum + perk.pickCost, 0);
  const totalHitchBenefit = character.hitches.reduce((sum, hitch) => sum + hitch.pickValue, 0);
  const pickBalance = totalHitchBenefit - totalPerkCost;
  const gd10Owed = Math.max(0, -pickBalance);

  const filteredPerks = PERKS.filter(perk => {
    const matchesCategory = selectedPerkCategory === 'all' || perk.category === selectedPerkCategory;
    const matchesSearch = perk.name.toLowerCase().includes(perkSearchTerm.toLowerCase()) ||
                         perk.description.toLowerCase().includes(perkSearchTerm.toLowerCase()) ||
                         perk.effect.toLowerCase().includes(perkSearchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const filteredHitches = HITCHES.filter(hitch => {
    const matchesCategory = selectedHitchCategory === 'all' || hitch.category === selectedHitchCategory;
    const matchesSearch = hitch.name.toLowerCase().includes(hitchSearchTerm.toLowerCase()) ||
                         hitch.description.toLowerCase().includes(hitchSearchTerm.toLowerCase()) ||
                         hitch.effect.toLowerCase().includes(hitchSearchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleAddPerk = (perk: Perk, customCost?: number) => {
    const cost = customCost || perk.cost;
    
    // Check if we can afford this perk
    if (pickBalance < cost && !canSpendRank('GD10', cost - pickBalance)) {
      alert(`Cannot add perk - insufficient picks or GD10 ranks. This perk costs ${cost} picks.`);
      return;
    }

    const newPerk = {
      name: perk.name,
      pickCost: cost,
      description: perk.description
    };

    const newPerks = [...character.perks, newPerk];
    onCharacterChange({ 
      perks: newPerks,
      pickBalance: character.pickBalance - cost
    });
    
    // If we need to spend GD10 ranks
    const newBalance = pickBalance - cost;
    if (newBalance < 0) {
      spendRank('GD10', Math.abs(newBalance));
    }
    
    setShowPerkBrowser(false);
  };

  const handleAddHitch = (hitch: Hitch, customBenefit?: number) => {
    const benefit = customBenefit || hitch.benefit;
    
    const newHitch = {
      name: hitch.name,
      pickValue: benefit,
      description: hitch.description
    };

    const newHitches = [...character.hitches, newHitch];
    onCharacterChange({ 
      hitches: newHitches,
      pickBalance: character.pickBalance + benefit
    });
    
    // If this gives us enough picks to refund GD10 ranks
    const newBalance = pickBalance + benefit;
    const canRefund = Math.floor(newBalance / 1);
    if (canRefund > 0 && newBalance > 0) {
      // Don't automatically refund, let player choose
    }
    
    setShowHitchBrowser(false);
  };

  const handleRemovePerk = (index: number) => {
    const perk = character.perks[index];
    const newPerks = character.perks.filter((_, i) => i !== index);
    
    onCharacterChange({ 
      perks: newPerks,
      pickBalance: character.pickBalance + perk.pickCost
    });
    
    // If we can refund GD10 ranks
    const newBalance = pickBalance + perk.pickCost;
    if (newBalance > 0) {
      const canRefund = Math.floor(newBalance / 1);
      if (canRefund > 0) {
        refundRank('GD10', Math.min(canRefund, gd10Owed));
      }
    }
  };

  const handleRemoveHitch = (index: number) => {
    const hitch = character.hitches[index];
    const newHitches = character.hitches.filter((_, i) => i !== index);
    
    // Check if removing this hitch would require spending GD10 ranks
    const newBalance = pickBalance - hitch.pickValue;
    if (newBalance < 0 && !canSpendRank('GD10', Math.abs(newBalance))) {
      alert(`Cannot remove hitch - would require ${Math.abs(newBalance)} GD10 ranks to maintain balance.`);
      return;
    }
    
    onCharacterChange({ 
      hitches: newHitches,
      pickBalance: character.pickBalance - hitch.pickValue
    });
    
    // Spend GD10 ranks if needed
    if (newBalance < 0) {
      spendRank('GD10', Math.abs(newBalance));
    }
  };

  const handleAddCustomPerk = () => {
    if (!customPerkForm.name || !customPerkForm.description || !customPerkForm.effect) {
      alert('Please fill in all required fields.');
      return;
    }

    const cost = customPerkForm.cost;
    
    if (pickBalance < cost && !canSpendRank('GD10', cost - pickBalance)) {
      alert(`Cannot add perk - insufficient picks or GD10 ranks. This perk costs ${cost} picks.`);
      return;
    }

    const newPerk = {
      name: customPerkForm.name,
      pickCost: cost,
      description: `${customPerkForm.description}\n\nEffect: ${customPerkForm.effect}`
    };

    const newPerks = [...character.perks, newPerk];
    onCharacterChange({ 
      perks: newPerks,
      pickBalance: character.pickBalance - cost
    });
    
    // Spend GD10 ranks if needed
    const newBalance = pickBalance - cost;
    if (newBalance < 0) {
      spendRank('GD10', Math.abs(newBalance));
    }
    
    setCustomPerkForm({ name: '', description: '', effect: '', cost: 1 });
    setIsAddingCustomPerk(false);
  };

  const handleAddCustomHitch = () => {
    if (!customHitchForm.name || !customHitchForm.description || !customHitchForm.effect) {
      alert('Please fill in all required fields.');
      return;
    }

    const newHitch = {
      name: customHitchForm.name,
      pickValue: customHitchForm.benefit,
      description: `${customHitchForm.description}\n\nEffect: ${customHitchForm.effect}`
    };

    const newHitches = [...character.hitches, newHitch];
    onCharacterChange({ 
      hitches: newHitches,
      pickBalance: character.pickBalance + customHitchForm.benefit
    });
    
    setCustomHitchForm({ name: '', description: '', effect: '', benefit: 1 });
    setIsAddingCustomHitch(false);
  };

  const handleConvertPicksToGD10 = () => {
    if (pickBalance > 0) {
      const canConvert = Math.floor(pickBalance / 1);
      refundRank('GD10', canConvert);
      onCharacterChange({ pickBalance: pickBalance - canConvert });
    }
  };

  return (
    <div>
      <div className="form-group" style={{ textAlign: 'center', marginBottom: 24 }}>
        <h2 className="panel-title">Perks & Hitches</h2>
        <div className="speech-bubble" style={{ margin: '0 auto', maxWidth: 700 }}>
          Perks are advantages that cost negative picks, while Hitches are disadvantages that provide positive picks. Balance them or spend GD10 ranks to cover the difference.
        </div>
      </div>

      {/* Pick Balance Display */}
      <div className="mb-8 bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Pick Balance</h3>
            <p className="text-gray-600">Perks cost negative picks, Hitches provide positive picks</p>
          </div>
          <div className="text-right">
            <div className={`text-3xl font-bold ${
              pickBalance === 0 ? 'text-green-600' : 
              pickBalance > 0 ? 'text-blue-600' : 'text-red-600'
            }`}>
              {pickBalance > 0 ? '+' : ''}{pickBalance}
            </div>
            <div className="text-sm text-gray-600">Pick Balance</div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="bg-red-100 border border-red-200 rounded p-3">
            <div className="font-medium text-red-800">Perks Cost</div>
            <div className="text-xl font-bold text-red-900">-{totalPerkCost}</div>
          </div>
          <div className="bg-green-100 border border-green-200 rounded p-3">
            <div className="font-medium text-green-800">Hitches Benefit</div>
            <div className="text-xl font-bold text-green-900">+{totalHitchBenefit}</div>
          </div>
          <div className="bg-blue-100 border border-blue-200 rounded p-3">
            <div className="font-medium text-blue-800">Available GD10</div>
            <div className="text-xl font-bold text-blue-900">{character.availableRanks.GD10}</div>
          </div>
        </div>
        
        {pickBalance < 0 && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded">
            <p className="text-red-700 font-medium">
              You need {Math.abs(pickBalance)} more picks or {gd10Owed} GD10 ranks to balance your perks and hitches.
            </p>
          </div>
        )}
        
        {pickBalance > 0 && (
          <div className="mt-4 flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded">
            <p className="text-blue-700 font-medium">
              You have {pickBalance} unused picks that can be converted to GD10 ranks.
            </p>
            <button
              onClick={handleConvertPicksToGD10}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              Convert to {pickBalance} GD10
            </button>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-4 mb-8 justify-center">
        <button
          onClick={() => setShowPerkBrowser(true)}
          className="flex items-center space-x-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          <Star className="w-5 h-5" />
          <span>Browse Perks</span>
        </button>
        
        <button
          onClick={() => setShowHitchBrowser(true)}
          className="flex items-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <AlertTriangle className="w-5 h-5" />
          <span>Browse Hitches</span>
        </button>
        
        <button
          onClick={() => setIsAddingCustomPerk(true)}
          className="flex items-center space-x-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Custom Perk</span>
        </button>
        
        <button
          onClick={() => setIsAddingCustomHitch(true)}
          className="flex items-center space-x-2 px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Custom Hitch</span>
        </button>
      </div>

      {/* Current Perks and Hitches */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Current Perks */}
        <div>
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <Star className="w-5 h-5 mr-2 text-red-600" />
            Current Perks
          </h3>

          {character.perks.length === 0 ? (
            <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <Star className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500 text-sm">No perks selected yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {character.perks.map((perk, index) => (
                <div key={index} className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-semibold text-red-900">{perk.name}</h4>
                        <span className="px-2 py-1 bg-red-200 text-red-800 text-xs font-medium rounded">
                          -{perk.pickCost} picks
                        </span>
                      </div>
                      <p className="text-sm text-red-700">{perk.description}</p>
                    </div>
                    
                    <button
                      onClick={() => handleRemovePerk(index)}
                      className="p-1 text-red-500 hover:text-red-700 transition-colors"
                      title="Remove Perk"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Current Hitches */}
        <div>
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <AlertTriangle className="w-5 h-5 mr-2 text-green-600" />
            Current Hitches
          </h3>

          {character.hitches.length === 0 ? (
            <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <AlertTriangle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500 text-sm">No hitches selected yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {character.hitches.map((hitch, index) => (
                <div key={index} className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-semibold text-green-900">{hitch.name}</h4>
                        <span className="px-2 py-1 bg-green-200 text-green-800 text-xs font-medium rounded">
                          +{hitch.pickValue} picks
                        </span>
                      </div>
                      <p className="text-sm text-green-700">{hitch.description}</p>
                    </div>
                    
                    <button
                      onClick={() => handleRemoveHitch(index)}
                      className="p-1 text-green-500 hover:text-green-700 transition-colors"
                      title="Remove Hitch"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Perk Browser Modal */}
      {showPerkBrowser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-gray-900">Perk Browser</h3>
                <button
                  onClick={() => setShowPerkBrowser(false)}
                  className="p-2 text-gray-500 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center space-x-2">
                  <Filter className="w-4 h-4 text-gray-500" />
                  <select
                    value={selectedPerkCategory}
                    onChange={(e) => setSelectedPerkCategory(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    onFocus={powOnFocus}
                  >
                    <option value="all">All Categories</option>
                    {PERK_CATEGORIES.map(category => (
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
                    placeholder="Search perks..."
                    value={perkSearchTerm}
                    onChange={(e) => setPerkSearchTerm(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    onFocus={powOnFocus}
                  />
                </div>
              </div>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredPerks.map((perk) => {
                  const canAfford = pickBalance >= perk.cost || canSpendRank('GD10', perk.cost - pickBalance);
                  const alreadyHas = character.perks.some(p => p.name === perk.name);
                  
                  return (
                    <div key={perk.id} className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h4 className="text-lg font-semibold text-red-900">{perk.name}</h4>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="px-2 py-1 bg-red-200 text-red-800 text-xs font-medium rounded">
                              -{perk.cost} picks
                            </span>
                            <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded">
                              {PERK_CATEGORIES.find(c => c.id === perk.category)?.name}
                            </span>
                          </div>
                        </div>
                        
                        <button
                          onClick={() => handleAddPerk(perk)}
                          disabled={!canAfford || alreadyHas}
                          className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          {alreadyHas ? 'Owned' : 'Add'}
                        </button>
                      </div>
                      
                      <p className="text-sm text-red-700 mb-2">{perk.description}</p>
                      <div className="text-xs text-red-600 font-medium">
                        Effect: {perk.effect}
                      </div>
                      
                      {perk.prerequisites && perk.prerequisites.length > 0 && (
                        <div className="text-xs text-orange-600 mt-1">
                          <strong>Prerequisites:</strong> {perk.prerequisites.join(', ')}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              
              {filteredPerks.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-gray-500">No perks found matching your criteria.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Hitch Browser Modal */}
      {showHitchBrowser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-gray-900">Hitch Browser</h3>
                <button
                  onClick={() => setShowHitchBrowser(false)}
                  className="p-2 text-gray-500 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center space-x-2">
                  <Filter className="w-4 h-4 text-gray-500" />
                  <select
                    value={selectedHitchCategory}
                    onChange={(e) => setSelectedHitchCategory(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    onFocus={powOnFocus}
                  >
                    <option value="all">All Categories</option>
                    {HITCH_CATEGORIES.map(category => (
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
                    placeholder="Search hitches..."
                    value={hitchSearchTerm}
                    onChange={(e) => setHitchSearchTerm(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    onFocus={powOnFocus}
                  />
                </div>
              </div>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredHitches.map((hitch) => {
                  const alreadyHas = character.hitches.some(h => h.name === hitch.name);
                  
                  return (
                    <div key={hitch.id} className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h4 className="text-lg font-semibold text-green-900">{hitch.name}</h4>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="px-2 py-1 bg-green-200 text-green-800 text-xs font-medium rounded">
                              +{hitch.benefit} picks
                            </span>
                            <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded">
                              {HITCH_CATEGORIES.find(c => c.id === hitch.category)?.name}
                            </span>
                          </div>
                        </div>
                        
                        <button
                          onClick={() => handleAddHitch(hitch)}
                          disabled={alreadyHas}
                          className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          {alreadyHas ? 'Owned' : 'Add'}
                        </button>
                      </div>
                      
                      <p className="text-sm text-green-700 mb-2">{hitch.description}</p>
                      <div className="text-xs text-green-600 font-medium">
                        Effect: {hitch.effect}
                      </div>
                    </div>
                  );
                })}
              </div>
              
              {filteredHitches.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-gray-500">No hitches found matching your criteria.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Custom Perk Form */}
      {isAddingCustomPerk && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Create Custom Perk</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Perk Name *
              </label>
              <input
                type="text"
                value={customPerkForm.name}
                onChange={(e) => setCustomPerkForm({ ...customPerkForm, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Enhanced Reflexes, Lucky Break"
                onFocus={powOnFocus}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                value={customPerkForm.description}
                onChange={(e) => setCustomPerkForm({ ...customPerkForm, description: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Describe what this perk represents and how it manifests..."
                onFocus={powOnFocus}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Game Effect *
              </label>
              <textarea
                value={customPerkForm.effect}
                onChange={(e) => setCustomPerkForm({ ...customPerkForm, effect: e.target.value })}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., +1CS to Initiative rolls, +2CS to resist fear effects"
                onFocus={powOnFocus}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Pick Cost
              </label>
              <select
                value={customPerkForm.cost}
                onChange={(e) => setCustomPerkForm({ ...customPerkForm, cost: parseInt(e.target.value) })}
                className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                onFocus={powOnFocus}
              >
                <option value={1}>1 Pick (Minor advantage)</option>
                <option value={2}>2 Picks (Moderate advantage)</option>
                <option value={3}>3 Picks (Major advantage)</option>
                <option value={4}>4 Picks (Exceptional advantage)</option>
              </select>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={handleAddCustomPerk}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Add Perk
              </button>
              <button
                onClick={() => {
                  setIsAddingCustomPerk(false);
                  setCustomPerkForm({ name: '', description: '', effect: '', cost: 1 });
                }}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Hitch Form */}
      {isAddingCustomHitch && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Create Custom Hitch</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Hitch Name *
              </label>
              <input
                type="text"
                value={customHitchForm.name}
                onChange={(e) => setCustomHitchForm({ ...customHitchForm, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Chronic Pain, Overconfident"
                onFocus={powOnFocus}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                value={customHitchForm.description}
                onChange={(e) => setCustomHitchForm({ ...customHitchForm, description: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Describe what this hitch represents and how it affects the character..."
                onFocus={powOnFocus}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Game Effect *
              </label>
              <textarea
                value={customHitchForm.effect}
                onChange={(e) => setCustomHitchForm({ ...customHitchForm, effect: e.target.value })}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., -1CS to Endurance FEATs, must make Psyche FEAT to retreat"
                onFocus={powOnFocus}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Pick Benefit
              </label>
              <select
                value={customHitchForm.benefit}
                onChange={(e) => setCustomHitchForm({ ...customHitchForm, benefit: parseInt(e.target.value) })}
                className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                onFocus={powOnFocus}
              >
                <option value={1}>1 Pick (Minor disadvantage)</option>
                <option value={2}>2 Picks (Moderate disadvantage)</option>
                <option value={3}>3 Picks (Major disadvantage)</option>
                <option value={4}>4 Picks (Severe disadvantage)</option>
              </select>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={handleAddCustomHitch}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Add Hitch
              </button>
              <button
                onClick={() => {
                  setIsAddingCustomHitch(false);
                  setCustomHitchForm({ name: '', description: '', effect: '', benefit: 1 });
                }}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Guidelines */}
      <div className="space-y-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h4 className="font-semibold text-blue-800 mb-3">Perks & Hitches System</h4>
          <div className="text-sm text-blue-700 space-y-2">
            <ul className="space-y-1">
              <li>• <strong>Perks:</strong> Advantages that cost negative picks (PKS)</li>
              <li>• <strong>Hitches:</strong> Disadvantages that provide positive picks (PKS)</li>
              <li>• <strong>Balance:</strong> Perks and Hitches should balance out, or spend GD10 ranks</li>
              <li>• <strong>Cost:</strong> Each pick costs 1 GD10 rank if not balanced by hitches</li>
              <li>• <strong>Advancement:</strong> Additional perks/hitches can be gained through play</li>
            </ul>
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <h4 className="font-semibold text-yellow-800 mb-3">Creating Custom Perks & Hitches</h4>
          <div className="text-sm text-yellow-700 space-y-2">
            <p>When creating custom perks and hitches, consider:</p>
            <ul className="space-y-1 ml-4">
              <li>• <strong>Balance:</strong> The advantage/disadvantage should match the pick cost/benefit</li>
              <li>• <strong>Specificity:</strong> Avoid overly broad or vague effects</li>
              <li>• <strong>Story Integration:</strong> Should fit your character's background and concept</li>
              <li>• <strong>Game Impact:</strong> Consider how it will affect gameplay and other players</li>
              <li>• <strong>Judge Approval:</strong> Always get GM approval for custom perks and hitches</li>
            </ul>
          </div>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <h4 className="font-semibold text-green-800 mb-3">Pick Guidelines</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-green-700">
            <div>
              <p className="font-medium mb-2">Perk Costs:</p>
              <ul className="space-y-1">
                <li>• <strong>1 Pick:</strong> Minor advantage (+1CS to specific situations)</li>
                <li>• <strong>2 Picks:</strong> Moderate advantage (broader bonuses)</li>
                <li>• <strong>3 Picks:</strong> Major advantage (significant benefits)</li>
                <li>• <strong>4 Picks:</strong> Exceptional advantage (game-changing)</li>
              </ul>
            </div>
            <div>
              <p className="font-medium mb-2">Hitch Benefits:</p>
              <ul className="space-y-1">
                <li>• <strong>1 Pick:</strong> Minor disadvantage (occasional problems)</li>
                <li>• <strong>2 Picks:</strong> Moderate disadvantage (regular issues)</li>
                <li>• <strong>3 Picks:</strong> Major disadvantage (significant problems)</li>
                <li>• <strong>4 Picks:</strong> Severe disadvantage (constant challenges)</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};