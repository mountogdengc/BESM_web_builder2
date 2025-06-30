import React, { useState } from 'react';
import { Plus, Trash2, Edit, Book, Zap, Search, Filter, X } from 'lucide-react';
import { Character, Power, RankPool, Stunt } from '../../types/character';
import { RANK_VALUES } from '../../data/gameData';
import { PREMADE_POWERS, POWER_CATEGORIES, PremadePower } from '../../data/premadePowers';
import { ORIGINS } from '../../data/gameData';
import { usePow } from '../PowEffect';

interface Step5PowersProps {
  character: Character;
  onPowersChange: (powers: Power[]) => void;
  onStuntsChange: (stunts: Stunt[]) => void;
  canSpendRank: (rank: keyof RankPool, amount?: number) => boolean;
  canUseAboveLimitRank: (rank: string) => boolean;
  isAboveCampaignLimit: (rank: string) => boolean;
  useAboveLimitRank: () => void;
  freeAboveLimitRank: () => void;
}

export const Step5Powers: React.FC<Step5PowersProps> = ({
  character,
  onPowersChange,
  onStuntsChange,
  canSpendRank,
  canUseAboveLimitRank,
  isAboveCampaignLimit,
  useAboveLimitRank,
  freeAboveLimitRank
}) => {
  const [isAddingPower, setIsAddingPower] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [showPremadePowers, setShowPremadePowers] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddingStunt, setIsAddingStunt] = useState(false);
  const [editingStuntIndex, setEditingStuntIndex] = useState<number | null>(null);
  const [stuntForm, setStuntForm] = useState<{
    name: string;
    associatedPower: string;
    description: string;
    featSuccesses: number;
  }>({
    name: '',
    associatedPower: '',
    description: '',
    featSuccesses: 0
  });
  const [powerForm, setPowerForm] = useState<{
    name: string;
    rank: string;
    description: string;
    origin: string;
    enhancements: string[];
    limitations: string[];
    category: string;
  }>({
    name: '',
    rank: 'TY06',
    description: '',
    origin: '',
    enhancements: [],
    limitations: [],
    category: ''
  });
  const [originType, setOriginType] = useState<'preset' | 'custom'>('preset');
  const [selectedOrigin, setSelectedOrigin] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const pow = usePow();

  // Common suggestions for enhancements and limitations
  const COMMON_ENHANCEMENTS = [
    "Accurate",
    "Affect the Real World",
    "Affects Insubstantial (ghosts)",
    "Affects Others",
    "Explosive",
    "Indirect",
    "Precise",
    "Split Effect",
    "Subtle Effect",
    "Trigger"
  ];
  const COMMON_LIMITATIONS = [
    "Additional time required",
    "Affects only (group)",
    "Decreased duration",
    "Feedback",
    "Foci",
    "Permanent / Always On",
    "No Range",
    "Sense Dependent",
    "Triggered Only",
    "Unreliable"
  ];

  const getAvailableRanks = () => {
    return RANK_VALUES.filter(rank => {
      if (rank === 'TY06') return true;
      
      // Check if this rank is above campaign limit
      if (isAboveCampaignLimit(rank)) {
        return canUseAboveLimitRank(rank);
      }
      
      return canSpendRank(rank as keyof RankPool);
    });
  };

  const filteredPremadePowers = PREMADE_POWERS.filter(power => {
    const matchesCategory = selectedCategory === 'all' || power.category === selectedCategory;
    const matchesSearch = power.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         power.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleAddPower = () => {
    if (powerForm.name && powerForm.description) {
      if (isAboveCampaignLimit(powerForm.rank)) {
        useAboveLimitRank();
      }
      const newPower: Power = {
        ...powerForm,
        stunts: []
      };
      if (powerForm.category === 'other') {
        newPower.category = customCategory;
      }
      const newPowers = [...character.powers, newPower];
      onPowersChange(newPowers);
      setPowerForm({ name: '', rank: 'TY06', description: '', origin: '', enhancements: [], limitations: [], category: '' });
      setCustomCategory('');
      setIsAddingPower(false);
    }
  };

  const handleAddPremadePower = (premadePower: PremadePower) => {
    const rank = premadePower.baseRank;
    
    // Check if we can spend this rank
    if (rank !== 'TY06' && !canSpendRank(rank as keyof RankPool)) {
      // Check if it's above campaign limit and we can use it
      if (isAboveCampaignLimit(rank) && !canUseAboveLimitRank(rank)) {
        alert('Cannot add this power - insufficient ranks or above campaign limit restrictions.');
        return;
      }
    }
    
    // Track above-limit usage
    if (isAboveCampaignLimit(rank)) {
      useAboveLimitRank();
    }
    
    const newPower: Power = {
      name: premadePower.name,
      rank: rank,
      description: premadePower.description,
      stunts: []
    };
    
    const newPowers = [...character.powers, newPower];
    onPowersChange(newPowers);
    setShowPremadePowers(false);
  };

  const handleEditPower = (index: number) => {
    const power = character.powers[index];
    setPowerForm({
      name: power.name,
      rank: power.rank,
      description: power.description,
      origin: power.origin || '',
      enhancements: power.enhancements || [],
      limitations: power.limitations || [],
      category: POWER_CATEGORIES.some(c => c.name === power.category) ? (power.category || '') : 'other'
    });
    setCustomCategory(POWER_CATEGORIES.some(c => c.name === power.category) ? '' : (power.category || ''));
    if (power.origin && ORIGINS.some(o => o.name === power.origin)) {
      setOriginType('preset');
      setSelectedOrigin(power.origin);
    } else {
      setOriginType('custom');
      setSelectedOrigin('');
    }
    setEditingIndex(index);
    setIsAddingPower(true);
  };

  const handleUpdatePower = () => {
    if (editingIndex !== null && powerForm.name && powerForm.description) {
      const oldPower = character.powers[editingIndex];
      const wasAboveLimit = isAboveCampaignLimit(oldPower.rank);
      const willBeAboveLimit = isAboveCampaignLimit(powerForm.rank);
      if (wasAboveLimit && !willBeAboveLimit) {
        freeAboveLimitRank();
      } else if (!wasAboveLimit && willBeAboveLimit) {
        useAboveLimitRank();
      }
      const newPowers = [...character.powers];
      const updatedPower = {
        ...powerForm,
        stunts: newPowers[editingIndex].stunts
      };
      if (powerForm.category === 'other') {
        updatedPower.category = customCategory;
      }
      newPowers[editingIndex] = updatedPower;
      onPowersChange(newPowers);
      setPowerForm({ name: '', rank: 'TY06', description: '', origin: '', enhancements: [], limitations: [], category: '' });
      setCustomCategory('');
      setEditingIndex(null);
      setIsAddingPower(false);
    }
  };

  const handleDeletePower = (index: number) => {
    const power = character.powers[index];
    
    // Free above-limit tracking if this power was above limit
    if (isAboveCampaignLimit(power.rank)) {
      freeAboveLimitRank();
    }
    
    const newPowers = character.powers.filter((_, i) => i !== index);
    onPowersChange(newPowers);
  };

  const cancelEdit = () => {
    setPowerForm({ name: '', rank: 'TY06', description: '', origin: '', enhancements: [], limitations: [], category: '' });
    setCustomCategory('');
    setOriginType('preset');
    setSelectedOrigin('');
    setEditingIndex(null);
    setIsAddingPower(false);
  };

  const handleAddStunt = () => {
    if (stuntForm.name && stuntForm.associatedPower && stuntForm.description) {
      const newStunt: Stunt = {
        ...stuntForm
      };
      const newStunts = [...character.stunts, newStunt];
      onStuntsChange(newStunts);
      setStuntForm({ name: '', associatedPower: '', description: '', featSuccesses: 0 });
      setIsAddingStunt(false);
    }
  };

  const handleEditStunt = (index: number) => {
    const stunt = character.stunts[index];
    setStuntForm({
      name: stunt.name,
      associatedPower: stunt.associatedPower,
      description: stunt.description,
      featSuccesses: stunt.featSuccesses
    });
    setEditingStuntIndex(index);
    setIsAddingStunt(true);
  };

  const handleUpdateStunt = () => {
    if (editingStuntIndex !== null && stuntForm.name && stuntForm.associatedPower && stuntForm.description) {
      const newStunts = [...character.stunts];
      newStunts[editingStuntIndex] = stuntForm;
      onStuntsChange(newStunts);
      setStuntForm({ name: '', associatedPower: '', description: '', featSuccesses: 0 });
      setEditingStuntIndex(null);
      setIsAddingStunt(false);
    }
  };

  const handleDeleteStunt = (index: number) => {
    const newStunts = character.stunts.filter((_, i) => i !== index);
    onStuntsChange(newStunts);
  };

  const cancelStuntEdit = () => {
    setStuntForm({ name: '', associatedPower: '', description: '', featSuccesses: 0 });
    setEditingStuntIndex(null);
    setIsAddingStunt(false);
  };

  const availableRanks = getAvailableRanks();

  // POW! on field focus helper
  const powOnFocus = () => {
    if (Math.random() > 0.7) pow(['ZAP!', 'BOOM!', 'WOW!'][Math.floor(Math.random() * 3)]);
  };

  return (
    <div>
      <div className="form-group" style={{ textAlign: 'center', marginBottom: 24 }}>
        <h2 className="panel-title">Powers & Gear</h2>
        <div className="speech-bubble" style={{ margin: '0 auto', maxWidth: 700 }}>
          Define your character's supernatural abilities and equipment. Each power costs the rank at which it's purchased. You can create custom powers or choose from pre-made options.
        </div>
      </div>

      {/* Action Buttons */}
      <div className="form-group" style={{ display: 'flex', gap: 16, justifyContent: 'center', marginBottom: 32 }}>
        <button
          type="button"
          className="comic-button"
          onClick={() => { setIsAddingPower(true); pow(); }}
        >
          <Plus style={{ marginRight: 8 }} /> Create Custom Power
        </button>
        <button
          type="button"
          className="comic-button"
          onClick={() => { setShowPremadePowers(true); pow('ZAP!'); }}
        >
          <Book style={{ marginRight: 8 }} /> Browse Pre-made Powers
        </button>
      </div>

      {/* Pre-made Powers Modal */}
      {showPremadePowers && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-gray-900">Pre-made Powers</h3>
                <button
                  onClick={() => setShowPremadePowers(false)}
                  className="p-2 text-gray-500 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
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
                    {POWER_CATEGORIES.map(category => (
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
                    placeholder="Search powers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    onFocus={powOnFocus}
                  />
                </div>
              </div>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredPremadePowers.map((power) => {
                  const canAdd = power.baseRank === 'TY06' || 
                                canSpendRank(power.baseRank as keyof RankPool) ||
                                (isAboveCampaignLimit(power.baseRank) && canUseAboveLimitRank(power.baseRank));
                  
                  return (
                    <div key={power.id} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="text-lg font-semibold text-gray-900">{power.name}</h4>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className={`px-2 py-1 text-blue-800 text-xs font-medium rounded ${
                              isAboveCampaignLimit(power.baseRank) ? 'bg-orange-200 text-orange-800' : 'bg-blue-100'
                            }`}>
                              {power.baseRank}{isAboveCampaignLimit(power.baseRank) ? ' (+1RS)' : ''}
                            </span>
                            <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded">
                              {POWER_CATEGORIES.find(c => c.id === power.category)?.name}
                            </span>
                          </div>
                        </div>
                        
                        <button
                          onClick={() => handleAddPremadePower(power)}
                          disabled={!canAdd}
                          className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          Add
                        </button>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-3">{power.description}</p>
                      
                      {power.potentialUses.length > 0 && (
                        <div className="mb-3">
                          <h5 className="text-xs font-semibold text-gray-700 mb-1">Potential Uses:</h5>
                          <ul className="text-xs text-gray-600 space-y-1">
                            {power.potentialUses.slice(0, 3).map((use, index) => (
                              <li key={index}>• {use}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      {power.powerStunts.length > 0 && (
                        <div>
                          <h5 className="text-xs font-semibold text-purple-700 mb-1">Power Stunts:</h5>
                          <ul className="text-xs text-purple-600 space-y-1">
                            {power.powerStunts.slice(0, 2).map((stunt, index) => (
                              <li key={index}>• {stunt}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              
              {filteredPremadePowers.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-gray-500">No powers found matching your criteria.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Current Powers */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Current Powers</h3>

        {character.powers.length === 0 ? (
          <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <Zap className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">No powers added yet.</p>
            <p className="text-sm text-gray-400">Create custom powers or browse pre-made options to get started.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {character.powers.map((power, index) => {
              const isAboveLimit = isAboveCampaignLimit(power.rank);
              
              return (
                <div key={index} className={`bg-white border rounded-lg p-6 transition-colors ${
                  isAboveLimit ? 'border-orange-300 bg-orange-50' : 'border-gray-200'
                }`}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h4 className="text-lg font-semibold text-gray-900">{power.name}</h4>
                        <span className={`px-2 py-1 text-sm font-medium rounded ${
                          isAboveLimit 
                            ? 'bg-orange-200 text-orange-800' 
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {power.rank}{isAboveLimit ? ' (+1RS)' : ''}
                        </span>
                        {power.category && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded ml-2">
                            {power.category}
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600">{power.description}</p>
                      {power.origin && (
                        <p className="text-xs text-gray-500 mt-1"><span className="font-semibold">Origin/Source:</span> {power.origin}</p>
                      )}
                      {power.enhancements && power.enhancements.length > 0 && (
                        <div className="mt-2">
                          <span className="font-semibold text-green-700 text-xs">Enhancements:</span>
                          <ul className="list-disc list-inside text-xs text-green-800">
                            {power.enhancements.map((enh, i) => (
                              <li key={i}>{enh}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {power.limitations && power.limitations.length > 0 && (
                        <div className="mt-2">
                          <span className="font-semibold text-orange-700 text-xs">Limitations:</span>
                          <ul className="list-disc list-inside text-xs text-orange-800">
                            {power.limitations.map((lim, i) => (
                              <li key={i}>{lim}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-2 ml-4">
                      <button
                        onClick={() => handleEditPower(index)}
                        className="p-2 text-gray-500 hover:text-blue-600 transition-colors"
                        title="Edit Power"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeletePower(index)}
                        className="p-2 text-gray-500 hover:text-red-600 transition-colors"
                        title="Delete Power"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  {power.stunts.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <h5 className="text-sm font-medium text-gray-700 mb-2">Power Stunts:</h5>
                      <div className="space-y-2">
                        {power.stunts.map((stunt, stuntIndex) => (
                          <div key={stuntIndex} className="flex items-center space-x-2 text-sm">
                            <span className="font-medium text-gray-900">{stunt.name}</span>
                            <span className="text-gray-500">({stunt.rank})</span>
                            <span className="text-gray-600">- {stunt.description}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Stunts Section */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Stunts</h3>
        
        {/* Action Buttons */}
        <div className="form-group" style={{ display: 'flex', gap: 16, justifyContent: 'center', marginBottom: 32 }}>
          <button
            type="button"
            className="comic-button"
            onClick={() => { setIsAddingStunt(true); pow(); }}
          >
            <Plus style={{ marginRight: 8 }} /> Add Stunt
          </button>
        </div>

        {/* Current Stunts */}
        <div className="mb-8">
          {character.stunts.length === 0 ? (
            <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <Zap className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">No stunts added yet.</p>
              <p className="text-sm text-gray-400">Add stunts to track advanced power techniques and FEAT roll progress.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {character.stunts.map((stunt, index) => (
                <div key={index} className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h4 className="text-lg font-semibold text-gray-900">{stunt.name}</h4>
                        <span className="px-2 py-1 bg-purple-100 text-purple-800 text-sm font-medium rounded">
                          {stunt.featSuccesses}/10 Mastery
                        </span>
                      </div>
                      <p className="text-gray-600 mb-2">{stunt.description}</p>
                      <p className="text-xs text-gray-500">
                        <span className="font-semibold">Associated Power:</span> {stunt.associatedPower}
                      </p>
                    </div>
                    
                    <div className="flex items-center space-x-2 ml-4">
                      <button
                        onClick={() => handleEditStunt(index)}
                        className="p-2 text-gray-500 hover:text-blue-600 transition-colors"
                        title="Edit Stunt"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteStunt(index)}
                        className="p-2 text-gray-500 hover:text-red-600 transition-colors"
                        title="Delete Stunt"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add/Edit Stunt Form */}
        {isAddingStunt && (
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {editingStuntIndex !== null ? 'Edit Stunt' : 'Add Stunt'}
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Stunt Name
                </label>
                <input
                  type="text"
                  value={stuntForm.name}
                  onChange={(e) => setStuntForm({ ...stuntForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Sonic Boom, Teleport Dodge, Energy Shield"
                  onFocus={powOnFocus}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Associated Power
                </label>
                <input
                  type="text"
                  value={stuntForm.associatedPower}
                  onChange={(e) => setStuntForm({ ...stuntForm, associatedPower: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Sonic Manipulation, Teleportation, Energy Blast"
                  onFocus={powOnFocus}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={stuntForm.description}
                  onChange={(e) => setStuntForm({ ...stuntForm, description: e.target.value })}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Describe how this stunt works, what makes it special, and how it differs from the base power..."
                  onFocus={powOnFocus}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  FEAT Roll Successes
                </label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  value={stuntForm.featSuccesses}
                  onChange={(e) => setStuntForm({ ...stuntForm, featSuccesses: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="0"
                  onFocus={powOnFocus}
                />
                <p className="mt-1 text-xs text-gray-500">
                  Track successful FEAT rolls (0-10). After 10 successes, the stunt is mastered.
                </p>
              </div>
              
              <div className="flex space-x-3">
                <button
                  onClick={editingStuntIndex !== null ? handleUpdateStunt : handleAddStunt}
                  className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
                >
                  {editingStuntIndex !== null ? 'Update Stunt' : 'Add Stunt'}
                </button>
                <button
                  onClick={cancelStuntEdit}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Power Form */}
      {isAddingPower && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {editingIndex !== null ? 'Edit Power' : 'Create Custom Power'}
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Power Name
              </label>
              <input
                type="text"
                value={powerForm.name}
                onChange={(e) => setPowerForm({ ...powerForm, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Sonic Manipulation, Flight, Energy Blast"
                onFocus={powOnFocus}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rank
              </label>
              <select
                value={powerForm.rank}
                onChange={(e) => setPowerForm({ ...powerForm, rank: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                onFocus={powOnFocus}
              >
                {availableRanks.map(rank => {
                  const isAboveLimit = isAboveCampaignLimit(rank);
                  return (
                    <option key={rank} value={rank}>
                      {rank}{isAboveLimit ? ' (+1RS)' : ''}
                    </option>
                  );
                })}
              </select>
              {isAboveCampaignLimit(powerForm.rank) && (
                <p className="mt-1 text-xs text-orange-600">
                  This rank is +1RS above the campaign limit
                </p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={powerForm.description}
                onChange={(e) => setPowerForm({ ...powerForm, description: e.target.value })}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Describe how this power works, what it can do, and any special effects..."
                onFocus={powOnFocus}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Power Origin/Source
              </label>
              <select
                value={originType === 'preset' ? (selectedOrigin || '') : 'other'}
                onChange={e => {
                  if (e.target.value === 'other') {
                    setOriginType('custom');
                    setPowerForm({ ...powerForm, origin: '' });
                  } else {
                    setOriginType('preset');
                    setSelectedOrigin(e.target.value);
                    setPowerForm({ ...powerForm, origin: e.target.value });
                  }
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 mb-2"
                onFocus={powOnFocus}
              >
                <option value="">Select an origin...</option>
                {ORIGINS.map(origin => (
                  <option key={origin.id} value={origin.name}>{origin.name}</option>
                ))}
                <option value="other">Other (enter custom origin)</option>
              </select>
              {originType === 'custom' && (
                <input
                  type="text"
                  value={powerForm.origin}
                  onChange={e => setPowerForm({ ...powerForm, origin: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., mutation, technology, magic, alien origin"
                  onFocus={powOnFocus}
                />
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Power Category/Group
              </label>
              <select
                value={powerForm.category}
                onChange={e => setPowerForm({ ...powerForm, category: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 mb-2"
                onFocus={powOnFocus}
              >
                <option value="">Select a category...</option>
                {POWER_CATEGORIES.map(cat => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                ))}
                <option value="other">Other (enter custom category)</option>
              </select>
              {powerForm.category === 'other' && (
                <input
                  type="text"
                  value={customCategory}
                  onChange={e => setCustomCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter custom category/group"
                  onFocus={powOnFocus}
                />
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Enhancements (optional)</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {COMMON_ENHANCEMENTS.map(suggestion => (
                  <button
                    key={suggestion}
                    type="button"
                    className="px-2 py-1 bg-blue-100 text-blue-800 rounded hover:bg-blue-200 text-xs"
                    onClick={() => {
                      if (!powerForm.enhancements.includes(suggestion)) {
                        setPowerForm({ ...powerForm, enhancements: [...powerForm.enhancements, suggestion] });
                      }
                    }}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
              {powerForm.enhancements.map((enh, idx) => (
                <div key={idx} className="flex items-center mb-2">
                  <input
                    type="text"
                    value={enh}
                    onChange={e => {
                      const newEnh = [...powerForm.enhancements];
                      newEnh[idx] = e.target.value;
                      setPowerForm({ ...powerForm, enhancements: newEnh });
                    }}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Describe an enhancement..."
                    onFocus={powOnFocus}
                  />
                  <button
                    type="button"
                    className="ml-2 px-2 py-1 bg-red-200 text-red-800 rounded hover:bg-red-300"
                    onClick={() => {
                      const newEnh = powerForm.enhancements.filter((_, i) => i !== idx);
                      setPowerForm({ ...powerForm, enhancements: newEnh });
                    }}
                  >Remove</button>
                </div>
              ))}
              <button
                type="button"
                className="mt-1 px-3 py-1 bg-green-200 text-green-800 rounded hover:bg-green-300"
                onClick={() => setPowerForm({ ...powerForm, enhancements: [...powerForm.enhancements, ''] })}
              >Add Enhancement</button>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Limitations (optional)</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {COMMON_LIMITATIONS.map(suggestion => (
                  <button
                    key={suggestion}
                    type="button"
                    className="px-2 py-1 bg-orange-100 text-orange-800 rounded hover:bg-orange-200 text-xs"
                    onClick={() => {
                      if (!powerForm.limitations.includes(suggestion)) {
                        setPowerForm({ ...powerForm, limitations: [...powerForm.limitations, suggestion] });
                      }
                    }}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
              {powerForm.limitations.map((lim, idx) => (
                <div key={idx} className="flex items-center mb-2">
                  <input
                    type="text"
                    value={lim}
                    onChange={e => {
                      const newLim = [...powerForm.limitations];
                      newLim[idx] = e.target.value;
                      setPowerForm({ ...powerForm, limitations: newLim });
                    }}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Describe a limitation..."
                    onFocus={powOnFocus}
                  />
                  <button
                    type="button"
                    className="ml-2 px-2 py-1 bg-red-200 text-red-800 rounded hover:bg-red-300"
                    onClick={() => {
                      const newLim = powerForm.limitations.filter((_, i) => i !== idx);
                      setPowerForm({ ...powerForm, limitations: newLim });
                    }}
                  >Remove</button>
                </div>
              ))}
              <button
                type="button"
                className="mt-1 px-3 py-1 bg-green-200 text-green-800 rounded hover:bg-green-300"
                onClick={() => setPowerForm({ ...powerForm, limitations: [...powerForm.limitations, ''] })}
              >Add Limitation</button>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={editingIndex !== null ? handleUpdatePower : handleAddPower}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                {editingIndex !== null ? 'Update Power' : 'Add Power'}
              </button>
              <button
                onClick={cancelEdit}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Campaign Rank Limits */}
      <div className="bg-orange-50 border border-orange-200 rounded-lg p-6">
        <h4 className="font-semibold text-orange-800 mb-2">Campaign Rank Limits</h4>
        <ul className="text-sm text-orange-700 space-y-1">
          <li>• You can have <strong>one</strong> power at +1 Rank Shift above the campaign limit</li>
          <li>• This applies to both abilities and powers combined</li>
          <li>• Above-limit powers are marked with <span className="px-1 py-0.5 bg-orange-200 text-orange-800 text-xs rounded">+1RS</span></li>
          <li>• This ensures balanced gameplay and encourages teamwork</li>
        </ul>
      </div>
    </div>
  );
};